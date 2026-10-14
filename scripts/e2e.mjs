// End-to-end test over real MCP stdio against dist/bundle.cjs (what the .mcpb runs).
// Needs DeckCraft installed. Usage: npm run build && npm run test:e2e
// E2E_BUNDLE=<path to bundle.cjs> tests another build (e.g. the contents of an unpacked .mcpb).
// E2E_LIVE=1 also opens the DeckCraft app with its control channel and drives it (then leaves it open).
// Writes its own synthetic picture into a temp folder whose name has spaces and accents (no personal files).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { deflateSync } from 'zlib';

const out = mkdtempSync(join(tmpdir(), 'dk-e2e-'));
const src = join(out, 'Presentaciones ñandú (prueba)');
mkdirSync(src, { recursive: true });

// --- tiny PNG writer: a 400×200 picture (2:1) so proportional placement can be checked
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(path, w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = pixel(x, y);
    const o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const picture = join(src, 'fotografía.png');
png(picture, 400, 200, (x, y) => (x < 200 ? [242, 107, 29] : [30, 43, 60]).map((v) => (y % 40 < 20 ? v : 255 - v)));

const bundle = process.env.E2E_BUNDLE || fileURLToPath(new URL('../dist/bundle.cjs', import.meta.url));
const client = new Client({ name: 'deckcraft-e2e', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [bundle], stderr: 'inherit' }));

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '  OK ' : '  FAIL'} ${label}`);
  if (!ok) failures++;
};
const call = async (name, args) => {
  const r = await client.callTool({ name, arguments: args });
  const text = r.content.find((c) => c.type === 'text')?.text ?? '{}';
  const body = JSON.parse(text);
  body.__images = r.content.filter((c) => c.type === 'image').length;
  if (r.isError) console.log(`     ! ${name}: ${body.error ?? body.results?.find((x) => !x.success)?.error ?? text.slice(0, 300)}`);
  return body;
};
console.log(`bundle: ${bundle}\nout: ${out}`);

const { tools } = await client.listTools();
console.log(`tools (${tools.length}): ${tools.map((t) => t.name).sort().join(', ')}`);
check(tools.length === 9, `${tools.length} tools`);
check(!JSON.stringify(tools.map((t) => t.inputSchema)).includes('"items":['), 'no JSON Schema tuples (Z.ai/GLM error 1210)');

const st = await call('get_deckcraft_status', {});
check(st.ready && /0\.\d/.test(st.version) && st.commands > 150, `status: ${st.version} · ${st.commands} commands`);
const tr = await call('list_deckcraft_catalog', { kind: 'transitions', filter: 'push' });
check(tr.count >= 1, 'catalog transitions');
const th = await call('list_deckcraft_catalog', { kind: 'themes' });
check(th.themes?.some((t) => t.name === 'Ember') && th.color_schemes?.includes('Ocean') && th.font_schemes?.length > 3, 'catalog themes, colour and font schemes');

// ---------------------------------------------------------------- create_presentation
const deck = await call('create_presentation', {
  name: 'Plan de ventas',
  theme: 'Ember',
  slide_numbers: true,
  footer: 'ACME S.A.S.',
  transition: 'fade',
  title: 'Plan de ventas 2026',
  author: 'Equipo',
  slides: [
    { title: 'Plan de ventas 2026', subtitle: 'Equipo comercial · ñandú' },
    { title: 'Objetivos', bullets: ['Crecer 12 %', { text: 'Colombia y Perú', level: 1 }, { text: 'Canal online', level: 2 }, 'Reducir costos'], notes: 'Hablar de cada objetivo.', animate_bullets: 'fade' },
    { title: 'Ventas', bullets: ['Q3 fue el mejor'], chart: { type: 'column', categories: ['Q1', 'Q2', 'Q3'], series: [{ name: '2026', values: [10, 12, 15] }], legend: 'bottom' } },
    { title: 'Regiones', table: { rows: [['Región', 'Ventas'], ['Norte', '1.200'], ['Sur', '950']] } },
    { title: 'Foto', image: { path: picture } },
    { title: 'Gracias', layout: 'sectionHeader', subtitle: 'Preguntas', background: '#1E2B3C' },
  ],
  formats: ['pptx', 'pdf', 'png', 'outline'],
  output_dir: out,
  preview_slides: 2,
});
const outs = Object.fromEntries((deck.outputs ?? []).map((o) => [o.format, o]));
check(deck.success && deck.slides === 6 && ['pptx', 'pdf', 'outline'].every((f) => existsSync(outs[f]?.path)), `create_presentation: 6 slides, ${Object.keys(outs).join('+')}`);
check(outs.png?.files?.length === 6 && outs.png.files.every((f) => existsSync(f)) && /_1\.png$/.test(outs.png.files[0]), 'one PNG per slide (<name>_1.png...)');
check(deck.__images === 2, 'pictures of the first slides');
check(deck.files_markdown?.includes('file:///'), 'files_markdown links');

const info = await call('get_presentation_info', { input_path: outs.pptx.path, review: true });
const sl = info.slides ?? [];
const text = (n) => (sl[n - 1]?.shapes ?? []).map((x) => x.text ?? '').join('|');
check(sl.length === 6 && sl[0].layout === 'Title Slide' && text(1).includes('ñandú'), 'title slide with subtitle');
check(text(2).includes('Canal online') && sl[1].notes === 'Hablar de cada objetivo.' && sl[1].animations === 1, 'bullets, notes, bullet animation');
check(sl[2].layout === 'Two Content' && sl[2].shapes.some((x) => x.kind === 'chart'), 'bullets + chart in two columns');
check(sl[3].shapes.some((x) => x.kind === 'table' && x.table?.[2]?.[1] === '950'), 'table with its cells');
const pic = sl[4].shapes.find((x) => x.kind === 'picture');
check(pic && Math.abs(pic.box[2] / pic.box[3] - 2) < 0.05, `picture kept in proportion (${pic?.box?.join(',')})`);
check(sl.every((x) => !(x.shapes ?? []).some((s) => s.kind === 'placeholder' && !s.text && ['obj', 'body', 'subTitle'].includes(s.placeholder))), 'no empty placeholders left');
check(sl.every((x) => x.transition === 'fade'), 'transition on every slide');
check(text(2).includes('ACME S.A.S.') && !text(1).includes('ACME'), 'footer on slides, not on the title slide');
const outline = readFileSync(outs.outline.path, 'utf-8');
check(outline.includes('Objetivos') && outline.includes('\t\tColombia y Perú'), 'outline with bullet levels');

// ---------------------------------------------------------------- edit / convert / render
const ed = await call('edit_presentation', {
  input_path: outs.pptx.path,
  replace: [{ find: 'ACME', replace: 'Ñandú Corp' }, { find: 'norte', replace: 'North' }],
  delete_slides: [6],
  add_slides: [{ title: 'Agenda', bullets: ['Contexto', 'Plan'] }],
  add_at: 0,
  notes: [{ slide: 1, text: 'Empezar aquí' }],
  color_scheme: 'Ocean',
  output_dir: out,
});
const edInfo = await call('get_presentation_info', { input_path: ed.results?.[0]?.outputs?.[0]?.path ?? out });
const es = edInfo.slides ?? [];
check(ed.success && ed.results[0].replaced >= 5 && es.length === 6, `edit_presentation: ${ed.results?.[0]?.replaced} replacements, 6 slides`);
check(es[0]?.title === 'Agenda' && es[0].notes === 'Empezar aquí' && !es.some((x) => x.title === 'Gracias'), 'slide added at the start with notes, slide deleted');
check(JSON.stringify(es).includes('Ñandú Corp') && JSON.stringify(es).includes('North') && JSON.stringify(es).includes('Canal online'), 'replaced in footers and table cells, levels kept');
const cv = await call('convert_presentation', { input_path: outs.pptx.path, formats: ['pdf', 'deckcraft'], pdf_layout: 'handouts', handouts_per_page: 3, output_dir: join(out, 'conv') });
check(cv.success && cv.results[0].outputs.every((o) => existsSync(o.path)), 'convert_presentation: handouts pdf + deckcraft');
const back = await call('get_presentation_info', { input_path: cv.results[0].outputs[1].path, details: false });
check(back.slides?.length === 6, 'deckcraft file reopens');
const rd = await call('render_slides', { input_path: outs.pptx.path, slides: '2-3', save: true, output_dir: out });
check(rd.success && rd.__images === 2 && rd.files?.length === 2 && rd.files.every((f) => existsSync(f)), 'render_slides: 2 images + 2 PNG files');

// ---------------------------------------------------------------- run commands
const run = await call('run_deckcraft_commands', {
  steps: [
    { id: 'add_slide', params: { layout: 'titleOnly', title: 'Comandos' } },
    { id: 'add_shape', params: { preset: 'star5', x: 380, y: 180, w: 200, h: 200, fill: '#F2C14E' } },
    { id: 'shape.line', params: { ids: ['$steps[1].id'], color: '#1E2B3C', width: 3 } },
  ],
  formats: ['pptx'],
  name: 'comandos',
  output_dir: out,
  preview_slides: '2',
});
check(run.success && run.completed === 3 && existsSync(run.outputs?.[0]?.path) && run.__images === 1, 'run_deckcraft_commands: 3 steps + pptx + picture');

// ---------------------------------------------------------------- safety
const a1 = await call('convert_presentation', { input_path: outs.pptx.path, formats: ['pdf'], output_dir: join(out, 'twice') });
const a2 = await call('convert_presentation', { input_path: outs.pptx.path, formats: ['pdf'], output_dir: join(out, 'twice') });
check(a2.results?.[0]?.outputs?.[0]?.path?.endsWith('Plan de ventas_2.pdf') && existsSync(a1.results[0].outputs[0].path), 'existing output kept (writes _2)');
const rel = await call('get_presentation_info', { input_path: 'relativo.pptx' });
check(rel.success === false && /absolute/.test(rel.error), 'relative paths rejected');
check(statSync(picture).size > 100 && statSync(outs.pptx.path).size === outs.pptx.bytes, 'inputs left untouched');

if (process.env.E2E_LIVE) {
  const op = await call('open_in_deckcraft', { paths: [outs.pptx.path], control: true });
  check(op.success && op.listening, 'open_in_deckcraft with control channel');
  const live = await call('run_deckcraft_commands', { live: true, steps: [{ id: 'inspect_document', params: {} }] });
  check(live.success && live.results[0].result?.slides?.length > 0, 'live: inspect the open deck');
}

await client.close();
console.log(failures ? `\n${failures} FAILED (${out})` : `\nALL OK (${out})`);
process.exit(failures ? 1 : 0);
