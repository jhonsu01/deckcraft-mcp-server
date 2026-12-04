import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { cleanEnv, connectorDir, resolveInstall, resolveInt } from '../../src/config.js';
import { resolveOutputPath, sameFile } from '../../src/paths.js';
import { parseCommands, substitute } from '../../src/tools/advanced.js';
import { collectInputs, nameStem, parsePages } from '../../src/tools/common.js';
import { fitBox, imageSize } from '../../src/images.js';
import { isDark, slideSchema } from '../../src/tools/presentations.js';

const noTuples = (schema: z.ZodType) => {
  const s = JSON.stringify(z.toJSONSchema(schema));
  expect(s).not.toContain('prefixItems');
  expect(s).not.toMatch(/"items":\[/);
};

describe('config', () => {
  it('treats unfilled MCPB placeholders as unset', () => {
    expect(cleanEnv('${user_config.deckcraft_dir}')).toBeUndefined();
    expect(resolveInt('${user_config.control_port}', 7990, 65535)).toBe(7990);
  });
  it('Windows: install folder, an .exe inside it, or nothing', () => {
    const exists = (p: string) => /^D:\\X\\deckcraft(-cli)?\.exe$/i.test(p);
    const r = resolveInstall({ DECKCRAFT_DIR: 'D:\\X' }, exists, 'win32', 'C:\\Users\\u');
    expect([r.cli, r.app]).toEqual(['D:\\X\\deckcraft-cli.exe', 'D:\\X\\deckcraft.exe']);
    const pf = (p: string) => p === 'C:\\Program Files\\DeckCraft\\deckcraft-cli.exe';
    expect(resolveInstall({ ProgramFiles: 'C:\\Program Files' }, pf, 'win32').cli).toBe('C:\\Program Files\\DeckCraft\\deckcraft-cli.exe');
  });
  it('Linux: deb/rpm, tar.gz root, AppImage app', () => {
    const deb = new Set(['/usr/bin/deckcraft-cli', '/usr/bin/deckcraft']);
    const r = resolveInstall({}, (p) => deb.has(p), 'linux', '/home/u');
    expect([r.cli, r.app]).toEqual(['/usr/bin/deckcraft-cli', '/usr/bin/deckcraft']);
    const tar = new Set(['/opt/x/deckcraft-0.6.1-linux-x86_64/bin/deckcraft-cli']);
    expect(resolveInstall({ DECKCRAFT_DIR: '/opt/x/deckcraft-0.6.1-linux-x86_64' }, (p) => tar.has(p), 'linux', '/home/u').cli).toBe('/opt/x/deckcraft-0.6.1-linux-x86_64/bin/deckcraft-cli');
    const img = '/home/u/deckcraft-0.6.1-linux-x86_64.AppImage';
    expect(resolveInstall({ DECKCRAFT_APP: img }, (p) => p === img, 'linux', '/home/u').app).toBe(img);
  });
  it('macOS: DeckCraft.app plus the separate CLI zip', () => {
    const files = new Set(['/Applications/DeckCraft.app/Contents/MacOS/DeckCraft', '/usr/local/bin/deckcraft-cli']);
    const r = resolveInstall({}, (p) => files.has(p), 'darwin', '/Users/u');
    expect([r.cli, r.app]).toEqual(['/usr/local/bin/deckcraft-cli', '/Applications/DeckCraft.app/Contents/MacOS/DeckCraft']);
    expect(connectorDir({}, 'darwin', '/Users/u')).toBe('/Users/u/Library/Application Support/deckcraft-mcp-server');
  });
});

describe('paths and inputs', () => {
  it('never overwrites, POSIX case-sensitive', () => {
    const exists = (p: string) => p === 'D:\\d\\a.pdf';
    expect(resolveOutputPath({ inputPath: 'D:\\d\\a.xyz', ext: 'pdf', exists, platform: 'win32' })).toEqual({ path: 'D:\\d\\a_2.pdf' });
    expect(resolveOutputPath({ inputPath: '/d/a.xyz', ext: 'pdf', outputPath: '/d/out.png', platform: 'linux' })).toHaveProperty('error');
    expect(sameFile('/a/A.x', '/a/a.x', 'linux')).toBe(false);
  });
  it('keeps dots in output names, dropping only a known extension', () => {
    expect(nameStem('mix-1.0.1', ['wav'])).toBe('mix-1.0.1');
    expect(nameStem('song.WAV', ['wav'])).toBe('song');
  });
  it('parses ranges', () => {
    expect(parsePages('1-3, 5, 9', 6)).toEqual([1, 2, 3, 5]);
    expect(() => parsePages('x', 3)).toThrow(/range/i);
  });
  it('collects inputs from a folder, skipping Office lock files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unit-'));
    for (const f of ['b.PPTX', 'a.pptx', '~$a.pptx', 'c.zzz']) writeFileSync(join(dir, f), 'x');
    expect(collectInputs([], dir, ['pptx']).map((p) => p.slice(dir.length + 1))).toEqual(['a.pptx', 'b.PPTX']);
    expect(() => collectInputs(['rel.x'])).toThrow(/absolute/);
  });
});

describe('run_*_commands references', () => {
  it('replaces $steps values', () => {
    expect(substitute({ a: '$steps[0].tracks[0]', b: ['$steps[1].id'], c: '$x' }, [{ tracks: [4] }, { id: 7 }])).toEqual({ a: 4, b: [7], c: '$x' });
    expect(() => substitute('$steps[3].id', [])).toThrow();
  });
});

describe('slides', () => {
  it('slide schema has no JSON Schema tuples (Z.ai / GLM rejects them with error 1210)', () => {
    noTuples(z.array(slideSchema));
    expect(slideSchema.parse({ bullets: ['a', { text: 'b', level: 1 }] }).bullets).toHaveLength(2);
  });
  it('tells dark backgrounds', () => {
    expect(isDark('#1E2B3C')).toBe(true);
    expect(isDark('#000000')).toBe(true);
    expect(isDark('#FFFCF7')).toBe(false);
    expect(isDark('#F2C14E')).toBe(false);
    expect(isDark('accent1')).toBe(false);
  });
  it('reads image sizes and fits them in a box', () => {
    const dir = mkdtempSync(join(tmpdir(), 'img-'));
    const png = Buffer.alloc(33);
    png.writeUInt32BE(0x89504e47, 0);
    png.writeUInt32BE(400, 16);
    png.writeUInt32BE(200, 20);
    writeFileSync(join(dir, 'a.png'), png);
    writeFileSync(join(dir, 'b.gif'), Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x40, 0x00, 0x20, 0x00]));
    writeFileSync(join(dir, 'c.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x00, 0x96, 0x01, 0x2c, 0x03, 0, 0, 0, 0]));
    expect(imageSize(join(dir, 'a.png'))).toEqual({ width: 400, height: 200 });
    expect(imageSize(join(dir, 'b.gif'))).toEqual({ width: 64, height: 32 });
    expect(imageSize(join(dir, 'c.jpg'))).toEqual({ width: 300, height: 150 });
    expect(fitBox([0, 0, 100, 100], { width: 400, height: 200 })).toEqual([0, 25, 100, 50]);
    expect(fitBox([10, 10, 50, 50])).toEqual([10, 10, 50, 50]);
  });
});

describe('engine command list', () => {
  it('reads the 0.20 text listing and the older JSON one', () => {
    const text = [
      'file.new — New Presentation: {theme?: name, template?: starter name, size?: [w,h] pt, blank?: bool}',
      'file.templates — Starter Templates → [{name, summary, theme, slides}]',
      'file.open — Open…: {path}',
      'edit.undo — Undo',
    ].join('\r\n');
    expect(parseCommands(text)).toEqual([
      { id: 'file.new', label: 'New Presentation', params: '{theme?: name, template?: starter name, size?: [w,h] pt, blank?: bool}' },
      { id: 'file.templates', label: 'Starter Templates', params: '→ [{name, summary, theme, slides}]' },
      { id: 'file.open', label: 'Open…', params: '{path}' },
      { id: 'edit.undo', label: 'Undo', params: null },
    ]);
    expect(parseCommands('[{"id":"a.b","label":"A"}]')).toEqual([{ id: 'a.b', label: 'A' }]);
  });
});
