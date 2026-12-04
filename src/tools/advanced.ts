import { execFile, spawn } from 'child_process';
import { mkdirSync } from 'fs';
import * as net from 'net';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { COMMAND_TIMEOUT_SEC, CONTROL_PORT, connectorDir, resolveInstall } from '../config.js';
import { DeckCraftSession, runCli, withSession } from '../engine.js';
import { toEnginePath } from '../paths.js';
import { READ, collectInputs, errorResult, json, needDir, parsePages, withPreview } from './common.js';
import { DECKS, IMAGES, LAYOUTS, OUTPUTS, Output, THEMES, deckSummary, exportAll, exportSchema, renders } from './presentations.js';

interface CommandDef {
  id: string;
  label: string;
  location?: string;
  where?: string;
  params?: string | null;
  shortcut?: string | null;
}

let commandCache: CommandDef[] | undefined;
/**
 * `deckcraft-cli commands`: a JSON array up to 0.19, one line per command from 0.20 on
 * (`id — Label: {params} → answer`, or `id — Label` without parameters).
 */
export function parseCommands(out: string): CommandDef[] {
  const text = out.trim();
  if (text.startsWith('[')) return JSON.parse(text) as CommandDef[];
  const list: CommandDef[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^(\S+)\s+—\s+(.*)$/.exec(line.trim());
    if (!m) continue;
    // the label ends at ": " (parameters follow) or " → " (only an answer follows)
    const p = /^(.*?)(?::\s+(.*)|\s+(→.*))?$/.exec(m[2])!;
    list.push({ id: m[1], label: p[1].trim(), params: (p[2] ?? p[3] ?? '').trim() || null });
  }
  return list;
}

/** Every engine command. */
async function engineCommands(): Promise<CommandDef[]> {
  if (!commandCache) commandCache = parseCommands(await runCli(['commands']));
  return commandCache;
}

export function controlPortOpen(port = CONTROL_PORT, timeoutMs = 800): Promise<boolean> {
  return new Promise((resolve) => {
    const sock = net.connect({ host: '127.0.0.1', port });
    const done = (ok: boolean) => {
      sock.destroy();
      resolve(ok);
    };
    sock.setTimeout(timeoutMs, () => done(false));
    sock.once('connect', () => done(true));
    sock.once('error', () => done(false));
  });
}

function appRunning(): Promise<boolean> {
  return new Promise((resolve) => {
    if (process.platform === 'win32') {
      execFile('tasklist', ['/FI', 'IMAGENAME eq deckcraft.exe', '/NH'], { windowsHide: true }, (err, out) => resolve(!err && /deckcraft\.exe/i.test(out)));
    } else {
      // exact process name: never matches our own deckcraft-cli engines
      execFile('pgrep', ['-xi', 'deckcraft'], (err, out) => resolve(!err && out.trim().length > 0));
    }
  });
}

/** Replace "$steps[N].path.to[0]" with a value returned by step N (0-based), e.g. "$steps[1].id". */
export function substitute(value: unknown, steps: unknown[] = []): unknown {
  if (typeof value === 'string') {
    const st = /^\$steps\[(\d+)\]((?:\.[A-Za-z_]\w*|\[\d+\])*)$/.exec(value);
    if (st) {
      let cur: unknown = steps[Number(st[1])];
      for (const part of st[2].match(/\.[A-Za-z_]\w*|\[\d+\]/g) ?? []) {
        const key = part.startsWith('.') ? part.slice(1) : Number(part.slice(1, -1));
        cur = cur && typeof cur === 'object' ? (cur as Record<string | number, unknown>)[key] : undefined;
      }
      if (cur === undefined) throw new Error(`${value} is not available (step results so far: ${steps.length}).`);
      return cur;
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => substitute(v, steps));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, substitute(v, steps)]));
  return value;
}

/** Engine tools a step can call by name (anything else is a command id run with `run_command`). */
const ENGINE_TOOLS = new Set([
  'new_presentation', 'open_presentation', 'save_presentation', 'export', 'inspect_document', 'inspect_slide', 'add_slide', 'go_to_slide',
  'add_shape', 'add_text_box', 'set_text', 'insert_picture', 'insert_table', 'insert_chart', 'select', 'pointer', 'select_tool', 'key', 'type_text',
]);

export function registerAdvancedTools(server: McpServer): void {
  server.registerTool(
    'list_deckcraft_catalog',
    {
      title: 'List commands, themes, layouts, shapes, transitions, animations, formats',
      description:
        'What DeckCraft can do: commands (the engine commands with parameters and ribbon place, for run_deckcraft_commands), themes ' +
        '(themes, colour schemes and font schemes), layouts, shapes (preset names), transitions, animations (effects) and formats.',
      inputSchema: {
        kind: z.enum(['commands', 'themes', 'layouts', 'shapes', 'transitions', 'animations', 'formats']),
        filter: z.string().optional().describe('Case-insensitive text to match (id, label, place or category).'),
      },
      annotations: READ,
    },
    async (args) => {
      try {
        const f = (args.filter ?? '').toLowerCase();
        const match = (...parts: unknown[]) => !f || parts.some((p) => String(p ?? '').toLowerCase().includes(f));
        if (args.kind === 'formats') return json({ success: true, open: DECKS, pictures: IMAGES, save: OUTPUTS });
        if (args.kind === 'layouts') return json({ success: true, layouts: LAYOUTS });
        if (args.kind === 'commands') {
          const l = (await engineCommands()).filter((c) => match(c.id, c.label, c.location ?? c.where));
          return json({ success: true, count: l.length, commands: l.slice(0, 300).map((c) => ({ id: c.id, label: c.label, place: c.location ?? c.where, params: c.params || null })), truncated: l.length > 300 });
        }
        const id = { themes: 'design.themes', shapes: 'shape.presets', transitions: 'transition.list', animations: 'animation.list' }[args.kind];
        const r = await withSession(async (s) => {
          await s.json('new_presentation', {});
          return s.cmd(id, {});
        });
        if (args.kind === 'themes') {
          return json({
            success: true,
            themes: ((r?.themes ?? []) as { name: string; major: string; minor: string; colors: string[] }[]).map((t) => ({ name: t.name, fonts: `${t.major} / ${t.minor}`, colors: t.colors })),
            color_schemes: r?.colorSchemes,
            font_schemes: r?.fontSchemes,
          });
        }
        const list = (Array.isArray(r) ? r : []).filter((x: any) => match(x.id ?? x.name, x.label, x.category ?? x.class));
        return json({ success: true, count: list.length, [args.kind]: list });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'run_deckcraft_commands',
    {
      title: 'Run DeckCraft engine commands',
      description:
        'Advanced: run any DeckCraft engine commands in order (slide.*, shape.*, text.*, format.*, design.*, transition.*, animation.*, ' +
        'table.*, chart.*, insert.*, picture.*, comment.*, section.*...) plus the engine tools add_slide / go_to_slide / add_shape / ' +
        'add_text_box / set_text / insert_picture / insert_table / insert_chart / inspect_slide / inspect_document / select / key / ' +
        'type_text (step id = the tool name), on a new or an opened presentation, then save. Coordinates are points (16:9 = 960×540). ' +
        'Parameters can use "$steps[N].field" for a value returned by step N (0-based). With live=true the steps drive the open DeckCraft ' +
        'app instead.',
      inputSchema: {
        steps: z.array(z.object({ id: z.string(), params: z.record(z.string(), z.any()).optional() })).max(5000).default([]),
        stop_on_error: z.boolean().default(true),
        open_path: z.string().optional().describe('Absolute .pptx / .deckcraft to open first (never saved over; save a copy with formats).'),
        theme: z.enum(THEMES).optional().describe('Theme of the new presentation when there is no open_path.'),
        formats: z.array(z.enum(OUTPUTS)).max(6).optional().describe('Save the result (needs output_dir or output_path).'),
        name: z.string().default('deckcraft'),
        ...exportSchema,
        output_dir: z.string().optional(),
        output_path: z.string().optional(),
        overwrite: z.boolean().default(false),
        preview_slides: z.string().optional().describe('Return pictures of these slides, e.g. "1-2".'),
        live: z.boolean().default(false).describe(`Drive the open DeckCraft app (control port ${CONTROL_PORT}) instead of a headless engine.`),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        if (args.live && !(await controlPortOpen())) throw new Error(`DeckCraft is not listening on port ${CONTROL_PORT}: call open_in_deckcraft with control=true first.`);
        const dir = args.formats?.length ? needDir(args) : undefined;
        return await withSession(
          async (s: DeckCraftSession) => {
            if (args.open_path) {
              const [file] = collectInputs([args.open_path], undefined, DECKS);
              await s.json('open_presentation', { path: toEnginePath(file) });
            } else if (!args.live) await s.json('new_presentation', args.theme ? { theme: args.theme } : {});
            const values: unknown[] = [];
            const results: Record<string, unknown>[] = [];
            let failed = 0;
            for (const step of args.steps) {
              try {
                const params = substitute(step.params ?? {}, values) as Record<string, unknown>;
                const out = ENGINE_TOOLS.has(step.id) ? await s.json(step.id, params) : await s.cmd(step.id, params);
                values.push(out);
                results.push({ id: step.id, ok: true, result: out });
              } catch (e) {
                failed++;
                values.push(undefined);
                results.push({ id: step.id, ok: false, error: e instanceof Error ? e.message : String(e) });
                if (args.stop_on_error) break;
              }
            }
            let outputs: unknown[] | undefined;
            if (args.formats?.length && !failed) {
              outputs = await exportAll(s, { stemSource: path.join(dir!, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats as Output[], args);
            }
            let imgs: { data: string; mimeType: string }[] = [];
            if (args.preview_slides) {
              const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
              imgs = await renders(s, parsePages(args.preview_slides, count).slice(0, 8)).catch(() => []);
            }
            const presentation = args.live ? undefined : await deckSummary(s, false).catch(() => undefined);
            return withPreview({ success: !failed, completed: results.length - failed, failed_steps: failed, results, ...(outputs ? { outputs } : {}), ...(presentation ? { presentation } : {}) }, imgs, !!failed);
          },
          args.live ? String(CONTROL_PORT) : undefined,
        );
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'open_in_deckcraft',
    {
      title: 'Open in DeckCraft',
      description:
        'Open presentations in the DeckCraft desktop app to present or keep editing by hand. With control=true the app also starts its ' +
        'loopback-only control channel so run_deckcraft_commands live=true can drive it.',
      inputSchema: {
        paths: z.array(z.string()).max(20).default([]).describe('Absolute .pptx / .deckcraft files to open.'),
        control: z.boolean().default(false),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const files = args.paths.length ? collectInputs(args.paths, undefined, DECKS) : [];
        const install = resolveInstall();
        if (!install.app) throw new Error('DeckCraft desktop app not found. Set DECKCRAFT_DIR (or DECKCRAFT_APP).');
        const extra = args.control && !(await controlPortOpen()) ? ['--control', String(CONTROL_PORT)] : [];
        // run it from this connector's folder: GPU drivers drop log folders into the working directory
        const cwd = connectorDir();
        mkdirSync(cwd, { recursive: true });
        const child = spawn(install.app, [...extra, ...files], { cwd, detached: true, stdio: 'ignore', windowsHide: false });
        child.on('error', () => undefined);
        child.unref();
        let listening: boolean | undefined;
        if (extra.length) {
          const deadline = Date.now() + 20_000;
          while (!(listening = await controlPortOpen()) && Date.now() < deadline) await new Promise((r) => setTimeout(r, 500));
          if (!listening) throw new Error(`DeckCraft started but is not listening on port ${CONTROL_PORT} after 20 s (it may have closed). Start it by hand with: deckcraft --control ${CONTROL_PORT}`);
        }
        return json({ success: true, app: install.app, opened: files, ...(extra.length || args.control ? { control_port: CONTROL_PORT, listening: listening ?? true } : {}) });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_deckcraft_status',
    {
      title: 'DeckCraft status',
      description: 'Check the DeckCraft installation: platform, executables, version, engine commands, themes, formats, whether the app is running / listening for control.',
      inputSchema: {},
      annotations: READ,
    },
    async () => {
      const install = resolveInstall();
      const status: Record<string, unknown> = { ready: !!install.cli, platform: `${install.platform} ${process.arch}`, install_dir: install.dir, cli: install.cli ?? null, app: install.app ?? null };
      try {
        if (!install.cli) throw new Error(`deckcraft-cli not found (searched ${install.searched.length} folders). Install DeckCraft or set DECKCRAFT_DIR / DECKCRAFT_CLI.`);
        status['version'] = (await runCli(['--version'])).split('\n')[0].trim();
        status['commands'] = (await engineCommands()).length;
        status['themes'] = THEMES;
        status['app_running'] = await appRunning();
        status['control_port'] = CONTROL_PORT;
        status['control_listening'] = await controlPortOpen();
        status['save_formats'] = OUTPUTS;
        status['timeout_sec'] = COMMAND_TIMEOUT_SEC;
        return json(status);
      } catch (e) {
        return json({ ...status, ready: false, error: e instanceof Error ? e.message : String(e) }, true);
      }
    },
  );
}
