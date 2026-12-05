<p align="center"><img src="icon.png" width="120" alt="DeckCraft-Bridge-Symbol"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Lass Claude Präsentationen mit dem auf deinem Computer installierten <b>DeckCraft</b> erstellen — <b>Windows, macOS und Linux</b>:<br>
  Folien mit Aufzählungen, Bildern, Diagrammen, Tabellen und Notizen, Designs und Übergänge, PowerPoint-pptx, pdf, Folienbilder und Gliederungen.
</p>

---

## Warum

[DeckCraft](https://github.com/storytold/deckcraft) ist eine quelloffene Präsentations-App der PowerPoint-Klasse mit einer CLI ohne Oberfläche (`deckcraft-cli`), 226 Befehlen, acht Designs, PowerPoint-`.pptx`-Import und -Export und einem MCP-Modus. Dieser [Model Context Protocol](https://modelcontextprotocol.io)-Server macht aus dieser Engine **Datei-rein / Datei-raus-Werkzeuge** für Claude, sodass du zum Beispiel fragen kannst:

> *„Erstelle eine Präsentation mit 6 Folien, einem Umsatzdiagramm und einer Tabelle nach Regionen, als PPTX und PDF."*
> *„Mach aus dieser Gliederung Folien mit dem Design Harbor, Foliennummern und Notizen."*
> *„Ersetze in allen Präsentationen in `D:\Präsentationen` 'ACME GmbH' durch 'ACME AG' und füge eine Fußzeile hinzu."*
> *„Exportiere diese Präsentation als Notizenseiten und als ein PNG pro Folie."*
> *„Lies diese pptx und fasse jede Folie zusammen."*

Geschwister von [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) und [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plattformen

| Betriebssystem | Zu installierendes DeckCraft-Paket | Wo der Server es findet (ohne Einrichtung) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI oder portables Zip | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ Geprüft (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` oder `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ Geprüft (Debian 12, ohne Oberfläche) |
| **macOS** 11+ (Apple Silicon und Intel) | `.dmg` (die App) **plus** `deckcraft-cli-<version>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Unterstützt, noch nicht auf einem Mac getestet |

Alle Downloads: [DeckCraft-Releases](https://github.com/storytold/deckcraft/releases) (es gibt auch ein FreeBSD-tar.gz; setzen Sie `DECKCRAFT_DIR` darauf). An jedem anderen Ort: `DECKCRAFT_DIR` (Ordner, `.tar.gz`-Wurzel oder `DeckCraft.app`) oder `DECKCRAFT_CLI` setzen.

- **macOS:** Das DMG enthält nur die App. Entpacken Sie das separate `deckcraft-cli`-Zip und verschieben Sie `deckcraft-cli` nach `/usr/local/bin` (oder setzen Sie `DECKCRAFT_CLI` darauf). Beim ersten Start wird Apples Notarisierung online geprüft.
- **Linux:** AppImage und Flatpak enthalten nur die App, nicht `deckcraft-cli`; verwenden Sie deb, rpm oder tar.gz. Für eine AppImage-App setzen Sie `DECKCRAFT_APP`, damit `open_in_deckcraft` sie starten kann. Auf einem Server ohne GPU nutzte die geprüfte Einrichtung `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Funktionsweise

| Teil | Was es ist |
| --- | --- |
| **DeckCraft-Engine** (`deckcraft-cli mcp`) | DeckCrafts eigene Engine: Layouts, Platzhalter, Text, Formen, Bilder, Diagramme, Tabellen, Designs, Übergänge, Animationen und die Writer für PPTX / PDF / PNG / Gliederung. Für jeden Auftrag frisch und **ohne Oberfläche** gestartet, sodass sie nie die DeckCraft-App oder eine geöffnete Präsentation berührt. |
| **MCP-Server** (Node.js) | 9 übergeordnete Werkzeuge. Baut Präsentationen aus einer Folienliste: wählt das Layout, füllt die Platzhalter, setzt Aufzählungsebenen, platziert Bild, Diagramm oder Tabelle im freien Inhaltsbereich (Bilder im richtigen Seitenverhältnis), entfernt leere Platzhalter, macht Text auf dunklem Hintergrund weiß, prüft jede Ausgabe vorab und liefert **Bilder der Folien** zur Kontrolle. |
| **Live-App** (optional) | `open_in_deckcraft control=true` startet die App mit ihrem nur lokalen Steuerkanal (Port 7990) und `run_deckcraft_commands live=true` steuert sie. Schließe die App, wenn du fertig bist. |

## Werkzeuge

| Werkzeug | Was es tut |
| --- | --- |
| `create_presentation` | Eine neue Präsentation aus Folien (Titel, Untertitel, Aufzählungen mit Ebenen in einer oder zwei Spalten, Bild, Diagramm, Tabelle, Formen, Textfelder, Notizen, Hintergrund, Übergang, Aufzählungsanimation) oder aus einer Gliederung; Design, Farb- und Schriftschemata, 16:9 oder 4:3, Foliennummern, Fußzeile, Eigenschaften |
| `edit_presentation` | Eine Präsentation, eine Liste oder ein Ordner: Suchen und Ersetzen (Titel, Text, Formen, Tabellenzellen, Fußzeilen), Design, Farb- und Schriftschemata, Folien an beliebiger Stelle hinzufügen oder löschen, Notizen, Übergänge, Nummern und Fußzeile; als neue Kopie gespeichert |
| `convert_presentation` | Eine Präsentation, eine Liste oder ein Ordner → pptx, pdf (Folien, Notizenseiten, Handzettel mit 1-9 pro Seite), deckcraft, png / jpeg pro Folie, Gliederung |
| `get_presentation_info` | Folien mit Layout, jeder Form (ID, Art, Rahmen, Text), Tabellen, Diagrammen, Notizen, Übergängen und Animationen; Design, Schriften, Größe; optional Rechtschreib- und Barrierefreiheitsprüfung |
| `render_slides` | Folien, die Claude gezeigt und optional als PNG gespeichert werden |
| `list_deckcraft_catalog` | 226 Befehle mit Parametern, Designs und Farb- / Schriftschemata, Layouts, Formvorlagen, Übergänge, Animationen, Formate |
| `run_deckcraft_commands` | Beliebige Engine-Befehle plus `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`... in einer Sitzung (Verweise `$steps[N].feld`), ohne Oberfläche oder live, danach speichern |
| `open_in_deckcraft` | Öffnet Präsentationen in der DeckCraft-App, optional mit dem Steuerkanal |
| `get_deckcraft_status` | Plattform, Installation, Version, Befehle, Designs, App / Steuerport |

| | |
| --- | --- |
| **Öffnet** | PowerPoint .pptx (auch .pptm, .potx), .deckcraft; fügt PNG, JPEG, GIF, BMP, WebP und SVG ein |
| **Speichert** | pptx, pdf (Folien, Notizenseiten, Handzettel), deckcraft, png / jpeg pro Folie, Textgliederung |

Koordinaten sind **Punkte** auf der Folie (eine 16:9-Folie ist 960 × 540 pt); ein Bild, Diagramm oder eine Tabelle ohne Rahmen füllt den freien Inhaltsbereich. Designs: DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## Beispiel

```json
{
  "name": "Q4 plan",
  "theme": "Ember",
  "slide_numbers": true,
  "footer": "ACME Inc.",
  "transition": "fade",
  "slides": [
    { "title": "Q4 plan", "subtitle": "Sales team · October" },
    { "title": "Goals", "bullets": ["Grow 12 %", { "text": "Colombia and Peru", "level": 1 }, "Cut costs 5 %"],
      "notes": "One minute per goal.", "animate_bullets": "fade" },
    { "title": "Sales by quarter", "bullets": ["Q3 was the best quarter"],
      "chart": { "type": "column", "categories": ["Q1", "Q2", "Q3"],
                 "series": [{ "name": "2025", "values": [9, 10, 11] }, { "name": "2026", "values": [10, 12, 15] }], "legend": "bottom" } },
    { "title": "Results by region", "table": { "rows": [["Region", "Sales", "Change"], ["North", "1,200", "+8 %"], ["South", "950", "+15 %"]] } },
    { "title": "Our team", "bullets": ["Design", "Engineering"], "image": { "path": "C:\\Pictures\\team.jpg" } },
    { "title": "Thank you", "layout": "sectionHeader", "subtitle": "Questions?", "background": "#1E2B3C" }
  ],
  "formats": ["pptx", "pdf"],
  "output_dir": "C:\\Decks"
}
```

## Voraussetzungen

- **DeckCraft** mit `deckcraft-cli` (getestet mit **0.20.0**); siehe [Plattformen](#plattformen)
- Node.js ≥ 20 (bei `.mcpb`-Installationen in Claude Desktop enthalten)

## Installation

### Claude Desktop (empfohlen, alle Plattformen)

1. Laden Sie `deckcraft-mcp-server.mcpb` aus dem [neuesten Release](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest) herunter.
2. Doppelklicken Sie darauf (oder ziehen Sie sie in Claude Desktop → *Einstellungen → Erweiterungen*) und klicken Sie auf **Installieren**.
3. Optional: Liegt DeckCraft nicht an einem Standardort, geben Sie in den Einstellungen der Erweiterung den Ordner oder den Pfad zu `deckcraft-cli` an.

### Sunsam Code

Installiere **DeckCraft Bridge** aus dem Marketplace von [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) oder zieh die `.mcpb` in *MCP → Erweiterung installieren*.

### Codex (OpenAI)

**Empfohlen — der Marketplace (erhält Updates):** *Plugins → Hinzufügen → Marketplace hinzufügen*, Quelle `jhonsu01/craft-marketplace`, Referenz `main`, dann **DeckCraft Bridge** aus **Craft Bridges** installieren ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Neue Versionen kommen durch Aktualisieren des Marketplace. Oder das Zip hochladen (Codex speichert es in Ihrem Konto und lehnt ein neueres Zip mit demselben Namen ab):

1. Laden Sie `deckcraft-mcp-server-<version>-codex.zip` aus dem [neuesten Release](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest) herunter.
2. In Codex: *Plugins → Hinzufügen → Neues Plugin*, das Zip wählen und auf **Plugin hinzufügen** klicken.
3. Codex startet den Server mit `node`, daher muss Node.js ≥ 20 im `PATH` liegen. Liegt DeckCraft nicht an einem Standardort, setzen Sie `DECKCRAFT_DIR` oder `DECKCRAFT_CLI` als Systemumgebungsvariablen (Codex hat für lokale Plugins kein Einstellungsformular).

### DeepSeek Harness

1. *Plugins → Add plugin*, `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` eingeben, auf **Install** und dann auf **Enable now** klicken.
2. Harness startet den Server mit seinem eigenen MCP-Client und `node` (Node.js ≥ 20 im `PATH`); die Werkzeuge erscheinen als `mcp__deckcraft__<werkzeug>`, die Ausgabedateien als Karten, die sich in Harness öffnen.
3. Harness aktualisiert Plugins noch nicht selbst: Zum Aktualisieren das Plugin deinstallieren und mit derselben Adresse neu installieren.

### Claude Code / andere MCP-Clients

```bash
git clone https://github.com/jhonsu01/deckcraft-mcp-server.git
cd deckcraft-mcp-server
npm install
npm run build
```

Windows:

```bash
claude mcp add deckcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux:

```bash
claude mcp add deckcraft -- node "$PWD/dist/bundle.cjs"
```

## Konfiguration

| Variable | Bedeutung |
| --- | --- |
| `DECKCRAFT_DIR` | DeckCraft-Ordner, eine seiner ausführbaren Dateien, eine `.tar.gz`-Wurzel (mit `bin/`) oder `DeckCraft.app`. Standard: automatische Erkennung |
| `DECKCRAFT_CLI` | Pfad zu `deckcraft-cli` / `deckcraft-cli.exe` (hat Vorrang vor `DECKCRAFT_DIR`) |
| `DECKCRAFT_APP` | Pfad der Desktop-App, wenn sie woanders liegt (z. B. ein Linux-AppImage) |
| `DECKCRAFT_CONTROL_PORT` | Steuerport der Desktop-App (Standard 7990) |
| `DECKCRAFT_MCP_TIMEOUT` | Maximale Sekunden pro Engine-Aufruf (Standard 3600) |

## Sicherheit

- Dateien werden **nie überschrieben**, außer mit `overwrite: true`: in Ordnern wird ein freier Name (`_2`) verwendet und ein vorhandener `output_path` ist ein Fehler. Eingaben werden nur gelesen; eine bearbeitete Datei wird nur als neue Kopie gespeichert (`_edited`).
- Alle Pfade müssen absolut sein. Die Engine läuft ohne Oberfläche und berührt die DeckCraft-App nie, außer mit `live: true`.
- Alles läuft lokal ohne Netzwerkzugriff. Jeder Auftrag nutzt eine eigene Engine in einem temporären Ordner, der am Ende gelöscht wird.

## Entwicklung

```bash
npm run build       # TypeScript + Ein-Datei-Bundle (dist/bundle.cjs)
npm test            # Unit-Tests (Pfadlogik für Windows, macOS und Linux)
npm run test:e2e    # 28 End-to-End-Prüfungen (30 mit `E2E_LIVE=1`) über echtes MCP-stdio (synthetisches Bild)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # Plugin-Zip für Codex / DeepSeek Harness
```

Linux-Test in Docker (zuerst `deckcraft-<version>-linux-x86_64.tar.gz` entpacken):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/pfad/zu/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Lizenz

Apache-2.0. DeckCraft ist © seiner Autoren (Storytold), MIT oder Apache-2.0.
Dieses Projekt ist weder mit DeckCraft noch mit Storytold verbunden oder von ihnen unterstützt. PowerPoint ist eine Marke von Microsoft.
