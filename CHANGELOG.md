# Changelog

## [1.0.2] - 2026-12-05
### Fixed
- `DECKCRAFT_DIR` naming a folder called like the app (e.g. `D:\Tools\DeckCraft`) was taken for the macOS executable and
  the folder above it was searched, so `deckcraft-cli` was not found. Now that only happens when the folder does not
  hold the CLI.
### Added
- DeckCraft is also found in `C:\Program Files\ArtCraft\DeckCraft`, where the ArtCraft Launcher installs the Craft apps.
### Verified
- Windows 11: unit tests (new install-detection tests fail on 1.0.1) and every end-to-end check pass.

## [1.0.1] - 2026-12-04
### Fixed
- `get_deckcraft_status` and `list_deckcraft_catalog kind=commands` work with DeckCraft 0.20, whose
  `deckcraft-cli commands` lists one command per line instead of JSON (the status failed with "is not valid JSON").
  Both formats are read.
### Verified
- DeckCraft 0.20.0 on Windows 11: 28/28 end-to-end checks plus the live check; 16 unit tests.

## [1.0.0] - 2026-10-14
### Added
- First release: 9 tools over DeckCraft's headless engine (`deckcraft-cli mcp`) for Windows, macOS and Linux:
  `create_presentation`, `edit_presentation`, `convert_presentation`, `get_presentation_info`, `render_slides`,
  `list_deckcraft_catalog`, `run_deckcraft_commands`, `open_in_deckcraft` and `get_deckcraft_status`.
- Decks from a list of slides: layout chosen from the content, title, subtitle, bullets with levels in one or two
  columns, pictures kept in proportion, charts, tables, shapes, text boxes, speaker notes, backgrounds (white text on dark
  ones), transitions and bullet animations; or from an outline. Themes, colour and font schemes, 16:9 or 4:3, slide
  numbers and footers (not on the title slide). Empty placeholders are removed.
- Find and replace in titles, text, shapes, table cells and footers (bullet levels kept), slides added anywhere or
  deleted, notes, themes and transitions on existing PowerPoint files.
- Output to pptx, pdf (slides, notes pages, handouts), deckcraft, png / jpeg per slide (<name>_1.png...) and outlines,
  with pictures of the slides returned to check them.
- Packages: `deckcraft-mcp-server.mcpb` (Claude Desktop, Sunsam Code) and `deckcraft-mcp-server-<version>-codex.zip`
  (Codex and DeepSeek Harness, also published in the Craft Bridges marketplace).
### Verified
- DeckCraft 0.6.1 on Windows 11 (28 end-to-end checks plus 2 driving the live app) and on Debian 12 in Docker, headless
  (28/28); the `.mcpb` tested unpacked. macOS is supported by the path logic but not yet tested on a Mac.
