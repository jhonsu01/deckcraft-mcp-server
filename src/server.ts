import { readFileSync } from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAdvancedTools } from './tools/advanced.js';
import { registerPresentationTools } from './tools/presentations.js';
import { LINK_INSTRUCTIONS } from './links.js';

/** serverInfo.version comes from package.json (reachable as ../package.json from dist/ and src/). */
export function readPackageVersion(): string {
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const pkg = JSON.parse(readFileSync(path.resolve(dir, '../package.json'), 'utf-8')) as { version?: unknown };
    if (typeof pkg.version === 'string' && pkg.version) return pkg.version;
  } catch {
    // package.json not shipped next to the bundle: still start
  }
  return '0.0.0-unknown';
}

export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'deckcraft-mcp-server', version: readPackageVersion() },
    {
      instructions:
        'Makes and edits slide decks with the engine of the locally installed DeckCraft (Windows, macOS, Linux), an open-source ' +
        'PowerPoint-class presentation app: presentations from a list of slides (title, subtitle, bullets with levels in one or two ' +
        'columns, pictures, charts, tables, shapes, text boxes, speaker notes, backgrounds, transitions and bullet animations) or from an ' +
        'outline, with themes, colour and font schemes, slide numbers and footers; find and replace, new and deleted slides, notes and ' +
        'theme changes in existing PowerPoint files; conversion to pptx, pdf (slides, notes pages, handouts), png / jpeg per slide and ' +
        'outlines; slide pictures to check the result. Coordinates are points on the slide (16:9 = 960×540). All paths must be absolute; ' +
        'inputs are only read; files are never overwritten unless overwrite is true. The engine runs headless and never touches the ' +
        'DeckCraft app unless live=true. list_deckcraft_catalog lists commands, themes, layouts, shapes, transitions and animations; ' +
        'run_deckcraft_commands runs any engine command.' +
        ' ' +
        LINK_INSTRUCTIONS,
    },
  );
  registerPresentationTools(server);
  registerAdvancedTools(server);
  return server;
}
