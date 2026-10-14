import { readdirSync } from 'fs';
import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { DeckCraftSession, withSession } from '../engine.js';
import { fitBox, imageSize } from '../images.js';
import { toEnginePath } from '../paths.js';
import { READ, WRITE, collectInputs, errorResult, json, needDir, outputFor, outputSchema, parsePages, size, targetFor, withPreview } from './common.js';

// ---------------------------------------------------------------- formats

export const DECKS = ['pptx', 'deckcraft', 'pptm', 'potx'];
export const IMAGES = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg'];
export const OUTPUTS = ['pptx', 'pdf', 'deckcraft', 'png', 'jpeg', 'outline'] as const;
export type Output = (typeof OUTPUTS)[number];
const NAME_EXTS = [...DECKS, 'pdf', 'png', 'jpg', 'jpeg', 'txt'];
const EXT: Record<Output, string> = { pptx: 'pptx', pdf: 'pdf', deckcraft: 'deckcraft', png: 'png', jpeg: 'jpg', outline: 'txt' };

export const THEMES = ['DeckCraft', 'Harbor', 'Ember', 'Meadow', 'Nocturne', 'Paper', 'Coral Reef', 'Slate'] as const;
export const LAYOUTS = ['title', 'titleAndContent', 'sectionHeader', 'twoContent', 'comparison', 'titleOnly', 'blank', 'contentWithCaption', 'pictureWithCaption'] as const;

export const formatsSchema = z
  .array(z.enum(OUTPUTS))
  .min(1)
  .max(6)
  .describe('Outputs: pptx (PowerPoint), pdf, deckcraft (DeckCraft\'s own file), png / jpeg (one image per slide: <name>1.png...) and outline (the slide titles and text as .txt).');

export const exportSchema = {
  pdf_layout: z.enum(['slides', 'notes', 'handouts']).default('slides').describe('pdf: slides, notes pages (slide + speaker notes) or handouts.'),
  handouts_per_page: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(6), z.literal(9)]).optional().describe('pdf handouts: slides per page.'),
  scale: z.number().positive().max(6).optional().describe('png / jpeg: pixels per point (default 2 = 1920×1080 for 16:9).'),
};

// ---------------------------------------------------------------- slide schema

const bulletSchema = z.union([z.string(), z.object({ text: z.string(), level: z.number().int().min(0).max(8).default(0).describe('0 = top level, 1 = indented once...') })]);

const visualBox = {
  x: z.number().optional().describe('Left (pt; a 16:9 slide is 960×540). Without a box the visual fills the free content area.'),
  y: z.number().optional(),
  w: z.number().positive().optional(),
  h: z.number().positive().optional(),
};

export const slideSchema = z.object({
  layout: z
    .enum(LAYOUTS)
    .optional()
    .describe('Default: title for a first slide with only a title / subtitle, twoContent for bullets plus a picture / chart / table, titleAndContent for bullets, titleOnly for a visual alone.'),
  title: z.string().optional(),
  subtitle: z.string().optional().describe('title and sectionHeader layouts: the line under the title.'),
  bullets: z.array(bulletSchema).max(60).optional().describe('Bulleted points (a string, or {text, level} to indent).'),
  right_bullets: z.array(bulletSchema).max(60).optional().describe('twoContent / comparison: the second column.'),
  image: z.object({ path: z.string().describe('Absolute PNG, JPEG, GIF, BMP, WebP or SVG.'), ...visualBox }).optional().describe('A picture, kept in proportion inside its box.'),
  chart: z
    .object({
      type: z.string().default('column').describe('column, bar, line, pie, doughnut, area, scatter, stackedColumn...'),
      categories: z.array(z.string()).min(1).max(200),
      series: z.array(z.object({ name: z.string().optional(), values: z.array(z.number()).max(200) })).min(1).max(20),
      title: z.string().optional().describe('Chart title (default: none).'),
      legend: z.enum(['bottom', 'top', 'left', 'right', 'none']).optional(),
      data_labels: z.boolean().optional(),
      ...visualBox,
    })
    .optional(),
  table: z
    .object({
      rows: z.array(z.array(z.string())).min(1).max(60).describe('Cell texts, row by row; the first row is the header.'),
      header: z.boolean().default(true),
      style: z.string().optional().describe('medium2-accent1 (default), light1-accent2, dark1-tx1, grid, none...'),
      ...visualBox,
    })
    .optional(),
  shapes: z
    .array(
      z.object({
        preset: z.string().default('rect').describe('rect, roundRect, ellipse, triangle, diamond, rightArrow, chevron, star5, heart, cloud, line... (list_deckcraft_catalog kind=shapes).'),
        x: z.number(),
        y: z.number(),
        w: z.number().positive(),
        h: z.number().positive(),
        text: z.string().optional(),
        fill: z.string().optional().describe('#RRGGBB or accent1..6.'),
        line: z.string().optional().describe('Outline colour or "none".'),
      }),
    )
    .max(50)
    .optional(),
  text_boxes: z
    .array(
      z.object({
        text: z.string(),
        x: z.number(),
        y: z.number(),
        w: z.number().positive(),
        h: z.number().positive().optional(),
        size: z.number().positive().max(400).optional().describe('Font size (pt).'),
        color: z.string().optional(),
        align: z.enum(['left', 'center', 'right', 'justify']).optional(),
      }),
    )
    .max(50)
    .optional(),
  notes: z.string().optional().describe('Speaker notes.'),
  background: z.string().optional().describe('Background colour (#RRGGBB). On a dark background the text turns white unless text_color is given.'),
  text_color: z.string().optional().describe('Colour of the title, subtitle and bullets (#RRGGBB).'),
  transition: z.string().optional().describe('fade, push, wipe, split, reveal, cover, uncover, morph... (list_deckcraft_catalog kind=transitions).'),
  animate_bullets: z.string().optional().describe('Bring the bullets in one by one with this entrance effect: fade, fly, zoom, wipe, appear...'),
  hidden: z.boolean().optional(),
});
export type SlideSpec = z.infer<typeof slideSchema>;

export const deckSchema = {
  theme: z.enum(THEMES).optional().describe('Theme (colours and fonts).'),
  color_scheme: z.string().optional().describe('Colour scheme: a theme name or Grayscale, Ocean, Sunset, Forest, Berry.'),
  font_scheme: z.string().optional().describe('Font scheme: Inter, Classic, Geometric, Editorial, Humanist, Friendly, Neutral, Office Compatible, Times / Arial.'),
  slide_numbers: z.boolean().optional().describe('Slide numbers in the footer (not on the title slide).'),
  footer: z.string().optional().describe('Footer text on every slide (not on the title slide).'),
  transition: z.string().optional().describe('Transition for every slide (a slide\'s own `transition` wins).'),
  title: z.string().optional().describe('Document title (properties).'),
  author: z.string().optional(),
};

// ---------------------------------------------------------------- building

type Box = [number, number, number, number];
interface Shape {
  id: number;
  kind: string;
  placeholder?: string;
  box: Box;
  text?: string;
  table?: { cells: string[][]; rows: number; cols: number };
  chart?: { title?: string; type?: string };
}

/** Relative luminance below 0.4: white text reads better on it. */
export function isDark(color: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255) < 0.4;
}

const bulletText = (b: z.infer<typeof bulletSchema>) => (typeof b === 'string' ? b : b.text).replace(/\n/g, ' ');
const bulletLevel = (b: z.infer<typeof bulletSchema>) => (typeof b === 'string' ? 0 : b.level);

export async function slideShapes(s: DeckCraftSession, index?: number): Promise<{ shapes: Shape[]; index: number }> {
  const r = await s.json('inspect_slide', index === undefined ? {} : { index });
  return { shapes: r?.shapes ?? [], index: r?.index };
}

async function slideSize(s: DeckCraftSession): Promise<[number, number]> {
  const d = await s.json('inspect_document', {});
  return (d?.slideSize as [number, number]) ?? [960, 540];
}

/** Text in a placeholder, then indent the paragraphs whose level > 0. */
async function setBullets(s: DeckCraftSession, id: number, items: z.infer<typeof bulletSchema>[]): Promise<void> {
  await s.cmd('text.set', { id, text: items.map(bulletText).join('\n') });
  const levels = items.map(bulletLevel);
  if (!levels.some((l) => l > 0)) return;
  for (const [p, level] of levels.entries()) {
    if (!level) continue;
    await s.cmd('text.edit', { id, at: [p, 0] });
    for (let i = 0; i < level; i++) await s.cmd('format.indent', {});
  }
  await s.cmd('text.exit', {});
}

function chooseLayout(sl: SlideSpec, first: boolean): (typeof LAYOUTS)[number] {
  if (sl.layout) return sl.layout;
  const visual = !!(sl.image || sl.chart || sl.table);
  const bullets = !!sl.bullets?.length;
  if (bullets && (visual || sl.right_bullets?.length)) return 'twoContent';
  if (bullets) return 'titleAndContent';
  if (visual) return sl.title ? 'titleOnly' : 'blank';
  if (first || sl.subtitle) return sl.subtitle || first ? 'title' : 'sectionHeader';
  return sl.title ? 'titleOnly' : 'blank';
}

const isTitle = (p?: string) => p === 'title' || p === 'ctrTitle';
const isSubtitle = (p?: string) => p === 'subTitle';
const isContent = (p?: string) => !!p && !isTitle(p) && !['dt', 'ftr', 'sldNum', 'hdr', 'sldImg'].includes(p);

/** Add one slide (after the current one) from its description. Returns its index. */
export async function addSlide(s: DeckCraftSession, sl: SlideSpec, opts: { first: boolean; transition?: string }, warnings: string[]): Promise<number> {
  const layout = chooseLayout(sl, opts.first);
  const added = await s.json('add_slide', { layout, ...(sl.title ? { title: sl.title } : {}) });
  const index: number = added?.index;
  const [W, H] = await slideSize(s);
  let { shapes } = await slideShapes(s, index);
  const title = shapes.find((x) => isTitle(x.placeholder));
  const content = shapes.filter((x) => x.kind === 'placeholder' && isContent(x.placeholder));
  const used = new Set<number>();
  if (title) used.add(title.id);

  // subtitle: the subtitle placeholder (title slide) or the body of a section header
  if (sl.subtitle) {
    const sub = shapes.find((x) => isSubtitle(x.placeholder)) ?? content[0];
    if (sub) {
      await s.cmd('text.set', { id: sub.id, text: sl.subtitle });
      used.add(sub.id);
    } else warnings.push(`slide ${index + 1}: layout ${layout} has no place for the subtitle`);
  }
  const free = content.filter((x) => !used.has(x.id) && !isSubtitle(x.placeholder));
  const bodies: Shape[] = [];
  if (sl.bullets?.length) {
    const ph = free.shift();
    if (ph) {
      await setBullets(s, ph.id, sl.bullets);
      used.add(ph.id);
      bodies.push(ph);
    } else warnings.push(`slide ${index + 1}: layout ${layout} has no content placeholder for the bullets`);
  }
  if (sl.right_bullets?.length) {
    const ph = free.shift();
    if (ph) {
      await setBullets(s, ph.id, sl.right_bullets);
      used.add(ph.id);
      bodies.push(ph);
    } else warnings.push(`slide ${index + 1}: layout ${layout} has no second column for right_bullets`);
  }

  // the area a visual without its own box goes into: a free content placeholder, else the space under the title
  const freeArea = (): Box => {
    const ph = free.shift();
    if (ph) {
      used.delete(ph.id);
      return ph.box;
    }
    const top = title ? title.box[1] + title.box[3] + 12 : 36;
    const left = title ? title.box[0] : 48;
    return [left, top, W - left * 2, Math.max(60, H - top - 36)];
  };
  const boxOf = (v: { x?: number; y?: number; w?: number; h?: number }): Box | undefined => (v.x !== undefined && v.y !== undefined && v.w && v.h ? [v.x, v.y, v.w, v.h] : undefined);

  if (sl.image) {
    const [file] = collectInputs([sl.image.path], undefined, IMAGES);
    const box = fitBox(boxOf(sl.image) ?? freeArea(), path.extname(file).toLowerCase() === '.svg' ? undefined : imageSize(file));
    await s.json('insert_picture', { path: toEnginePath(file), x: box[0], y: box[1], w: box[2], h: box[3] });
  }
  if (sl.chart) {
    const c = sl.chart;
    const box = boxOf(c) ?? freeArea();
    const r = await s.cmd('insert.chart', { type: c.type, rect: box, categories: c.categories, series: c.series.map((x, i) => ({ name: x.name ?? `Series ${i + 1}`, values: x.values })) });
    const id = r?.id;
    await s.cmd('chart.options', {
      id,
      title: c.title ?? null,
      ...(c.legend ? { legend: c.legend === 'none' ? null : c.legend[0] } : {}),
      ...(c.data_labels !== undefined ? { dataLabels: c.data_labels } : {}),
    });
  }
  if (sl.table) {
    const t = sl.table;
    const cols = Math.max(...t.rows.map((r) => r.length));
    const area = boxOf(t) ?? freeArea();
    const h = t.h ?? Math.min(area[3], t.rows.length * 34);
    const r = await s.json('insert_table', { rows: t.rows.length, cols, data: t.rows.map((row) => Array.from({ length: cols }, (_, i) => row[i] ?? '')), x: area[0], y: area[1], w: area[2], h });
    const id = r?.id;
    if (t.style) await s.cmd('table.style', { id, style: t.style });
    if (!t.header) await s.cmd('table.options', { id, headerRow: false });
  }
  for (const sh of sl.shapes ?? []) {
    await s.json('add_shape', { preset: sh.preset, x: sh.x, y: sh.y, w: sh.w, h: sh.h, ...(sh.text ? { text: sh.text } : {}), ...(sh.fill ? { fill: sh.fill } : {}), ...(sh.line ? { line: sh.line } : {}) });
  }
  for (const tb of sl.text_boxes ?? []) {
    await s.json('add_text_box', { text: tb.text, x: tb.x, y: tb.y, w: tb.w, ...(tb.h ? { h: tb.h } : {}), ...(tb.size ? { size: tb.size } : {}), ...(tb.color ? { color: tb.color } : {}), ...(tb.align ? { align: tb.align } : {}) });
  }

  // placeholders left empty would show "Click to add text" in PowerPoint: remove them
  ({ shapes } = await slideShapes(s, index));
  const empty = shapes.filter((x) => x.kind === 'placeholder' && !used.has(x.id) && !(x.text ?? '').trim() && (isContent(x.placeholder) || isSubtitle(x.placeholder)));
  if (empty.length) await s.cmd('edit.delete', { ids: empty.map((x) => x.id) });

  if (sl.notes) await s.cmd('slide.notes', { text: sl.notes, index });
  if (sl.background) await s.cmd('design.background', { color: sl.background, index });
  const textColor = sl.text_color ?? (sl.background && isDark(sl.background) ? '#FFFFFF' : undefined);
  if (textColor) {
    const ids = shapes.filter((x) => x.kind === 'placeholder' && used.has(x.id)).map((x) => x.id);
    if (ids.length) {
      await s.cmd('edit.select', { ids });
      await s.cmd('format.color', { color: textColor });
      await s.cmd('edit.select', { ids: [] }).catch(() => undefined);
    }
  }
  const transition = sl.transition ?? opts.transition;
  if (transition) await s.cmd('transition.set', { kind: transition, index });
  if (sl.animate_bullets && bodies.length) {
    for (const b of bodies) {
      await s.cmd('animation.add', { effect: sl.animate_bullets, class: 'entrance', start: 'onClick', ids: [b.id] });
      await s.cmd('animation.options', { textBuild: 'byParagraph' }).catch((e) => warnings.push(`slide ${index + 1}: ${e instanceof Error ? e.message : e}`));
    }
  }
  if (sl.hidden) await s.cmd('slide.hide', { index, hidden: true });
  return index;
}

/** Theme, colours, fonts, footer and properties of the active presentation. */
export async function applyDeck(s: DeckCraftSession, a: { theme?: string; color_scheme?: string; font_scheme?: string; title?: string; author?: string }): Promise<void> {
  if (a.theme) await s.cmd('design.theme', { name: a.theme });
  if (a.color_scheme) await s.cmd('design.colors', { name: a.color_scheme });
  if (a.font_scheme) await s.cmd('design.fonts', { name: a.font_scheme });
  if (a.title || a.author) await s.cmd('file.properties', { ...(a.title ? { title: a.title } : {}), ...(a.author ? { author: a.author } : {}) });
}

/** Slide numbers and footer on every slide there is (call it after adding the slides). */
export async function applyFooter(s: DeckCraftSession, a: { slide_numbers?: boolean; footer?: string }): Promise<void> {
  if (a.slide_numbers !== undefined || a.footer !== undefined) {
    await s.cmd('design.headerFooter', {
      slideNumber: !!a.slide_numbers,
      footer: !!a.footer,
      ...(a.footer ? { footerText: a.footer } : {}),
      hideOnTitle: true,
      all: true,
    });
  }
}

export interface Exported {
  path: string;
  format: string;
  bytes?: number;
  files?: string[];
  slides?: number;
}

/** Save the active presentation once per format (never over an existing file unless overwrite). */
export async function exportAll(
  s: DeckCraftSession,
  base: { stemSource: string; name?: string; suffix: string; output_dir?: string; output_path?: string; overwrite?: boolean },
  formats: Output[],
  o: { pdf_layout?: string; handouts_per_page?: number; scale?: number },
): Promise<Exported[]> {
  const b = { ...base, exts: NAME_EXTS };
  const out: Exported[] = [];
  for (const [i, f] of formats.entries()) {
    if ((f === 'png' || f === 'jpeg') && i === 0 && base.output_path) throw new Error('output_path cannot name png / jpeg output (one file per slide); use output_dir.');
    // png / jpeg: the engine numbers the slides after the name, so "<name>_" gives <name>_1.png, <name>_2.png...
    const target = targetFor(i, EXT[f], b, f === 'png' || f === 'jpeg' ? '_' : '');
    if (f === 'png' || f === 'jpeg') {
      // the engine numbers the slides itself: <stem>1.png, <stem>2.png...; check none of them exists
      const dir = path.dirname(target);
      const stem = path.basename(target).replace(/\.[^.]+$/, '');
      const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
      if (!base.overwrite) {
        const clash = readdirSync(dir).find((n) => new RegExp(`^${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\d+\\.${EXT[f]}$`, 'i').test(n));
        if (clash) throw new Error(`File already exists (set overwrite: true): ${path.join(dir, clash)}`);
      }
      const r = await s.json('export', { path: toEnginePath(target), format: f, all: true, ...(o.scale ? { scale: o.scale } : { scale: 2 }) });
      const files = ((r?.files as string[]) ?? []).map((x) => path.resolve(x));
      out.push({ path: files[0] ?? target, format: f, files: files.length ? files : undefined, slides: count });
      continue;
    }
    const params: Record<string, unknown> = { path: toEnginePath(target), format: f };
    if (f === 'pdf') {
      if (o.pdf_layout && o.pdf_layout !== 'slides') params['layout'] = o.pdf_layout;
      if (o.handouts_per_page) params['perPage'] = o.handouts_per_page;
    }
    await s.json('export', params);
    out.push({ path: target, format: f, bytes: size(target) });
  }
  return out;
}

/** Slide images (1-based numbers) as MCP images. */
export async function renders(s: DeckCraftSession, slides: number[], scale = 0.5): Promise<{ data: string; mimeType: string }[]> {
  const imgs: { data: string; mimeType: string }[] = [];
  for (const n of slides) {
    const r = await s.call('render_slide', { slide: n - 1, scale });
    const img = r.content.find((c) => c.type === 'image');
    if (img?.data) imgs.push({ data: img.data, mimeType: img.mimeType ?? 'image/png' });
  }
  return imgs;
}

/** Titles, layouts, texts, tables, charts, pictures and notes of every slide. */
export async function deckSummary(s: DeckCraftSession, withText = true): Promise<Record<string, unknown>> {
  const d = await s.json('inspect_document', {});
  const slides: unknown[] = [];
  for (const sl of d?.slides ?? []) {
    const entry: Record<string, unknown> = { number: sl.index + 1, title: sl.title || undefined, layout: sl.layout, ...(sl.hidden ? { hidden: true } : {}), ...(sl.transition ? { transition: sl.transition } : {}), ...(sl.animations ? { animations: sl.animations } : {}) };
    if (withText) {
      const { shapes } = await slideShapes(s, sl.index);
      entry['shapes'] = shapes.map((x) => ({
        id: x.id,
        kind: x.kind,
        ...(x.placeholder ? { placeholder: x.placeholder } : {}),
        box: x.box.map((v) => Math.round(v)),
        ...(x.text ? { text: x.text } : {}),
        ...(x.table ? { table: x.table.cells } : {}),
        ...(x.chart ? { chart: { type: x.chart.type, title: x.chart.title } } : {}),
      }));
    }
    if (sl.notes) entry['notes'] = sl.notes;
    slides.push(entry);
  }
  return { title: d?.title, theme: d?.theme, fonts: d?.fonts, slide_size: d?.slideSize, sections: d?.sections, media: (d?.media ?? []).length, slides };
}

// ---------------------------------------------------------------- tools

export function registerPresentationTools(server: McpServer): void {
  server.registerTool(
    'create_presentation',
    {
      title: 'Create a presentation',
      description:
        'Build a slide deck with DeckCraft (a PowerPoint-class presentation app) from a list of slides: title, subtitle, bullets with ' +
        'levels (one or two columns), a picture, a chart (column, bar, line, pie, doughnut, area, scatter...), a table, shapes and text ' +
        'boxes, speaker notes, background colour, transition and bullet animation; theme, colour and font schemes, slide size, slide ' +
        'numbers and footer. Or from a plain-text outline (one slide per top-level line). Saves PowerPoint pptx, pdf (slides, notes or ' +
        'handouts), deckcraft, png / jpeg per slide or an outline, and returns pictures of the first slides to check them.',
      inputSchema: {
        name: z.string().default('presentation').describe('File name without extension.'),
        ...deckSchema,
        slide_size: z.enum(['widescreen', 'standard']).default('widescreen').describe('widescreen 16:9 (960×540 pt) or standard 4:3 (720×540 pt).'),
        slides: z.array(slideSchema).max(300).default([]),
        outline: z.string().optional().describe('Alternative to slides: an outline, one slide title per line and its points indented with a tab below it.'),
        formats: formatsSchema.default(['pptx']),
        ...exportSchema,
        ...outputSchema,
        preview_slides: z.number().int().min(0).max(8).default(3).describe('Return pictures of this many first slides.'),
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const dir = needDir(args);
        if (!args.slides.length && !args.outline) throw new Error('Give `slides` or an `outline`.');
        return await withSession(async (s) => {
          const warnings: string[] = [];
          await s.json('new_presentation', { blank: true, ...(args.theme ? { theme: args.theme } : {}) });
          if (args.slide_size !== 'widescreen') await s.cmd('design.slideSize', { preset: args.slide_size, scale: 'ensureFit' });
          await applyDeck(s, { ...args, theme: undefined });
          if (args.outline) await s.cmd('slide.fromOutline', { text: args.outline });
          for (const [i, sl] of args.slides.entries()) await addSlide(s, sl, { first: i === 0 && !args.outline, transition: args.transition }, warnings);
          await applyFooter(s, args);
          if (args.outline && args.transition) {
            const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
            for (let i = 0; i < count; i++) await s.cmd('transition.set', { kind: args.transition, index: i });
          }
          const outputs = await exportAll(s, { stemSource: path.join(dir, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, args);
          const summary = await deckSummary(s, false);
          const count = (summary['slides'] as unknown[]).length;
          const imgs = args.preview_slides ? await renders(s, parsePages(`1-${Math.min(args.preview_slides, count)}`, count)) : [];
          return withPreview({ success: true, slides: count, outputs, presentation: summary, ...(warnings.length ? { warnings } : {}) }, imgs);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'edit_presentation',
    {
      title: 'Edit a presentation',
      description:
        'Open PowerPoint or DeckCraft presentations (one, a list or a folder) and change them: find and replace text in titles, text ' +
        'boxes, shapes and table cells, apply a theme, colour or font scheme, add slides (same description as create_presentation) at a ' +
        'position, delete slides, set speaker notes, transitions, slide numbers and footer. Saved as new copies; the originals are only read.',
      inputSchema: {
        input_path: z.string().optional(),
        input_paths: z.array(z.string()).max(200).optional(),
        input_dir: z.string().optional().describe('Every .pptx / .deckcraft directly in this folder.'),
        replace: z.array(z.object({ find: z.string().min(1), replace: z.string(), match_case: z.boolean().default(false) })).max(100).optional(),
        ...deckSchema,
        delete_slides: z.array(z.number().int().min(1)).max(300).optional().describe('Slide numbers (1-based) to delete.'),
        add_slides: z.array(slideSchema).max(300).optional(),
        add_at: z.number().int().min(0).optional().describe('Insert the new slides after this slide number (0 = at the start; default at the end).'),
        notes: z.array(z.object({ slide: z.number().int().min(1), text: z.string() })).max(300).optional().describe('Speaker notes by slide number (after deletions and additions).'),
        formats: formatsSchema.default(['pptx']),
        suffix: z.string().default('_edited'),
        ...exportSchema,
        ...outputSchema,
        preview_slides: z.number().int().min(0).max(8).default(1),
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const files = collectInputs([...(args.input_path ? [args.input_path] : []), ...(args.input_paths ?? [])], args.input_dir, DECKS);
        if (files.length > 1 && args.output_path) throw new Error('output_path only works with one presentation; use output_dir.');
        const results: unknown[] = [];
        let firstImgs: { data: string; mimeType: string }[] = [];
        for (const [fi, file] of files.entries()) {
          try {
            results.push(
              await withSession(async (s) => {
                const warnings: string[] = [];
                await s.json('open_presentation', { path: toEnginePath(file) });
                let replaced = 0;
                for (const r of args.replace ?? []) replaced += await replaceText(s, r.find, r.replace, r.match_case);
                for (const n of [...new Set(args.delete_slides ?? [])].sort((a, b) => b - a)) await s.cmd('slide.delete', { index: n - 1 });
                await applyDeck(s, args);
                if (args.add_slides?.length) {
                  const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
                  const at = Math.min(args.add_at ?? count, count);
                  if (at > 0) await s.json('go_to_slide', { index: at - 1 });
                  else if (count > 0) {
                    // before the first slide: add after it, then move the new slides up front
                    await s.json('go_to_slide', { index: 0 });
                  }
                  const added: number[] = [];
                  for (const sl of args.add_slides) added.push(await addSlide(s, sl, { first: false, transition: args.transition }, warnings));
                  if (at === 0 && count > 0) for (const [k, idx] of added.entries()) await s.cmd('slide.move', { from: idx, to: k });
                }
                await applyFooter(s, args);
                if (args.transition) {
                  const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
                  for (let i = 0; i < count; i++) await s.cmd('transition.set', { kind: args.transition, index: i });
                }
                for (const n of args.notes ?? []) await s.cmd('slide.notes', { index: n.slide - 1, text: n.text });
                const outputs = await exportAll(s, { stemSource: file, suffix: args.suffix, output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, args);
                const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
                if (fi === 0 && args.preview_slides) firstImgs = await renders(s, parsePages(`1-${Math.min(args.preview_slides, count)}`, count));
                return { input: file, success: true, slides: count, ...(args.replace?.length ? { replaced } : {}), outputs, ...(warnings.length ? { warnings } : {}) };
              }),
            );
          } catch (e) {
            results.push({ input: file, success: false, error: e instanceof Error ? e.message : String(e) });
          }
        }
        const failed = results.filter((r: any) => !r.success).length;
        return withPreview({ success: failed === 0, processed: files.length, failed, results }, firstImgs, failed === files.length);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'convert_presentation',
    {
      title: 'Convert presentations',
      description:
        'Convert PowerPoint (.pptx) or DeckCraft (.deckcraft) presentations (one, a list or a folder) to pdf (slides, notes pages or ' +
        'handouts), pptx, deckcraft, png / jpeg images of every slide, or a text outline.',
      inputSchema: {
        input_path: z.string().optional(),
        input_paths: z.array(z.string()).max(500).optional(),
        input_dir: z.string().optional(),
        formats: formatsSchema.default(['pdf']),
        suffix: z.string().default(''),
        ...exportSchema,
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const files = collectInputs([...(args.input_path ? [args.input_path] : []), ...(args.input_paths ?? [])], args.input_dir, DECKS);
        if (files.length > 1 && args.output_path) throw new Error('output_path only works with one presentation; use output_dir.');
        const results: unknown[] = [];
        for (const file of files) {
          try {
            results.push(
              await withSession(async (s) => {
                await s.json('open_presentation', { path: toEnginePath(file) });
                const outputs = await exportAll(s, { stemSource: file, suffix: args.suffix, output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, args);
                return { input: file, success: true, outputs };
              }),
            );
          } catch (e) {
            results.push({ input: file, success: false, error: e instanceof Error ? e.message : String(e) });
          }
        }
        const failed = results.filter((r: any) => !r.success).length;
        return json({ success: failed === 0, converted: files.length - failed, failed, results }, failed === files.length);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_presentation_info',
    {
      title: 'Presentation info',
      description:
        'Slides of a PowerPoint or DeckCraft file: titles, layouts, every shape with its id, kind, box and text, tables, charts, speaker ' +
        'notes, transitions and animations, plus theme, fonts, slide size and sections. Optionally a spelling and accessibility review.',
      inputSchema: {
        input_path: z.string(),
        details: z.boolean().default(true).describe('Include the shapes of every slide (false: titles, layouts and notes only).'),
        review: z.boolean().default(false).describe('Also list spelling and accessibility issues.'),
      },
      annotations: READ,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, DECKS);
        return json(
          await withSession(async (s) => {
            await s.json('open_presentation', { path: toEnginePath(file) });
            const info: Record<string, unknown> = { success: true, input: file, bytes: size(file), ...(await deckSummary(s, args.details)) };
            if (args.review) {
              info['spelling'] = await s.cmd('review.spelling', {}).catch(() => undefined);
              info['accessibility'] = await s.cmd('review.accessibility', {}).catch(() => undefined);
            }
            return info;
          }),
        );
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'render_slides',
    {
      title: 'Render slides',
      description: 'Pictures of slides of a PowerPoint or DeckCraft file to look at them: up to 8 images and, with save=true, PNG files (<name>_s<N>.png).',
      inputSchema: {
        input_path: z.string(),
        slides: z.string().default('1').describe('1-based slide numbers, e.g. "1-3,5".'),
        scale: z.number().positive().max(2).default(0.75).describe('Pixels per point of the returned images (1 = 960×540).'),
        save: z.boolean().default(false),
        save_scale: z.number().positive().max(6).default(2),
        ...outputSchema,
      },
      annotations: READ,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, DECKS);
        return await withSession(async (s) => {
          await s.json('open_presentation', { path: toEnginePath(file) });
          const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
          const nums = parsePages(args.slides, count);
          const imgs = await renders(s, nums.slice(0, 8), args.scale);
          const saved: string[] = [];
          if (args.save) {
            for (const n of nums) {
              const out = outputFor(file, 'png', `_s${n}`, { output_dir: args.output_dir, overwrite: args.overwrite });
              await s.json('export', { path: toEnginePath(out), format: 'png', slide: n - 1, scale: args.save_scale });
              saved.push(out);
            }
          }
          return withPreview({ success: true, input: file, slide_count: count, slides: nums, ...(saved.length ? { files: saved } : {}) }, imgs);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );
}

/** Replace text in every shape and table cell; returns the number of replacements. */
async function replaceText(s: DeckCraftSession, find: string, repl: string, matchCase: boolean): Promise<number> {
  const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
  const count = ((await s.json('inspect_document', {}))?.slides ?? []).length;
  let n = 0;
  for (let i = 0; i < count; i++) {
    await s.json('go_to_slide', { index: i });
    const { shapes } = await slideShapes(s, i);
    for (const sh of shapes) {
      if (sh.text && re.test(sh.text)) {
        re.lastIndex = 0;
        n += (sh.text.match(re) ?? []).length;
        await s.cmd('text.set', { id: sh.id, text: sh.text.replace(re, repl) });
      }
      re.lastIndex = 0;
      for (const [r, row] of (sh.table?.cells ?? []).entries()) {
        for (const [c, cell] of row.entries()) {
          if (cell && re.test(cell)) {
            re.lastIndex = 0;
            n += (cell.match(re) ?? []).length;
            await s.cmd('text.set', { id: sh.id, cell: [r, c], text: cell.replace(re, repl) });
          }
          re.lastIndex = 0;
        }
      }
    }
  }
  return n;
}
