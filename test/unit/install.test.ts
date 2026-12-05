import { describe, expect, it } from 'vitest';
import { resolveInstall } from '../../src/config.js';

describe('install detection (Windows folders and DECKCRAFT_DIR)', () => {
  const win = (cli: string, env: NodeJS.ProcessEnv = { ProgramFiles: 'C:\\Program Files' }) => resolveInstall(env, (p) => p === cli, 'win32', 'C:\\Users\\u');
  it('finds deckcraft-cli in Program Files and in the ArtCraft Launcher folder', () => {
    expect(win('C:\\Program Files\\DeckCraft\\deckcraft-cli.exe').cli).toBe('C:\\Program Files\\DeckCraft\\deckcraft-cli.exe');
    expect(win('C:\\Program Files\\ArtCraft\\DeckCraft\\deckcraft-cli.exe').cli).toBe('C:\\Program Files\\ArtCraft\\DeckCraft\\deckcraft-cli.exe');
  });
  it('takes DECKCRAFT_DIR naming a folder called like the app', () => {
    const cli = 'D:\\Tools\\DeckCraft\\deckcraft-cli.exe';
    expect(win(cli, { DECKCRAFT_DIR: 'D:\\Tools\\DeckCraft' }).cli).toBe(cli);
  });
  it('still takes DECKCRAFT_DIR naming the executable itself', () => {
    const cli = 'D:\\Tools\\DeckCraft\\deckcraft-cli.exe';
    expect(win(cli, { DECKCRAFT_DIR: cli }).cli).toBe(cli);
    const mac = resolveInstall({ DECKCRAFT_DIR: '/Applications/DeckCraft.app' }, (p) => p === '/Applications/DeckCraft.app/Contents/MacOS/deckcraft-cli', 'darwin', '/Users/u');
    expect(mac.cli).toBe('/Applications/DeckCraft.app/Contents/MacOS/deckcraft-cli');
  });
});
