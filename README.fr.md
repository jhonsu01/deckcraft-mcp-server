<p align="center"><img src="icon.png" width="120" alt="Icône de DeckCraft Bridge"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Laissez Claude créer des présentations avec le <b>DeckCraft</b> installé sur votre ordinateur — <b>Windows, macOS et Linux</b> :<br>
  diapositives avec puces, images, graphiques, tableaux et notes, thèmes et transitions, PowerPoint pptx, pdf, images des diapositives et plans.
</p>

---

## Pourquoi

[DeckCraft](https://github.com/storytold/deckcraft) est une application de présentation open source de la classe de PowerPoint, avec une CLI sans interface (`deckcraft-cli`), 226 commandes, huit thèmes, l'import et l'export PowerPoint `.pptx` et un mode MCP. Ce serveur [Model Context Protocol](https://modelcontextprotocol.io) transforme ce moteur en **outils fichier en entrée / fichier en sortie** pour Claude, pour demander par exemple :

> *« Fais une présentation de 6 diapositives avec un graphique des ventes et un tableau par région, en PPTX et PDF. »*
> *« Transforme ce plan en diapositives avec le thème Harbor, des numéros de diapositive et des notes. »*
> *« Dans toutes les présentations de `D:\Présentations`, remplace « ACME SARL » par « ACME SAS » et ajoute un pied de page. »*
> *« Exporte cette présentation en pages de notes et en un PNG par diapositive. »*
> *« Lis ce pptx et résume chaque diapositive. »*

Frère de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) et [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plateformes

| OS | Paquet DeckCraft à installer | Où le serveur le trouve (sans configuration) | État |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portable | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ Vérifié (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ Vérifié (Debian 12, sans interface) |
| **macOS** 11+ (Apple silicon et Intel) | `.dmg` (l'application) **plus** `deckcraft-cli-<version>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Pris en charge, pas encore testé sur un Mac |

Tous les téléchargements : [versions de DeckCraft](https://github.com/storytold/deckcraft/releases) (il existe aussi un tar.gz pour FreeBSD ; pointez `DECKCRAFT_DIR` dessus). Ailleurs : définissez `DECKCRAFT_DIR` (dossier, racine du `.tar.gz` ou `DeckCraft.app`) ou `DECKCRAFT_CLI`.

- **macOS :** le DMG ne contient que l'application. Décompressez le zip séparé de `deckcraft-cli` et déplacez `deckcraft-cli` vers `/usr/local/bin` (ou pointez `DECKCRAFT_CLI` dessus). Le premier lancement vérifie en ligne la notarisation d'Apple.
- **Linux :** l'AppImage et le Flatpak ne contiennent que l'application, pas `deckcraft-cli` ; utilisez le deb, le rpm ou le tar.gz. Pour une application AppImage, définissez `DECKCRAFT_APP` pour que `open_in_deckcraft` puisse la lancer. Sur un serveur sans GPU, la configuration vérifiée utilisait `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Fonctionnement

| Élément | Ce que c'est |
| --- | --- |
| **Moteur DeckCraft** (`deckcraft-cli mcp`) | Le moteur de DeckCraft lui-même : dispositions, espaces réservés, texte, formes, images, graphiques, tableaux, thèmes, transitions, animations et écrivains PPTX / PDF / PNG / plan. Démarré à neuf et **sans interface** pour chaque tâche : il ne touche jamais l'app DeckCraft ni une présentation ouverte. |
| **Serveur MCP** (Node.js) | 9 outils de haut niveau. Construit les présentations à partir d'une liste de diapositives : choisit la disposition, remplit les espaces réservés, règle les niveaux de puces, place l'image, le graphique ou le tableau dans la zone de contenu libre (images en proportion), supprime les espaces vides, passe le texte en blanc sur fond sombre, vérifie chaque sortie au préalable et renvoie des **images des diapositives** pour les contrôler. |
| **App en direct** (facultatif) | `open_in_deckcraft control=true` lance l'app avec son canal de contrôle local uniquement (port 7990) et `run_deckcraft_commands live=true` la pilote. Fermez l'app quand vous avez fini. |

## Outils

| Outil | Ce qu'il fait |
| --- | --- |
| `create_presentation` | Une nouvelle présentation à partir de diapositives (titre, sous-titre, puces à niveaux sur une ou deux colonnes, image, graphique, tableau, formes, zones de texte, notes, arrière-plan, transition, animation des puces) ou d'un plan ; thème, jeux de couleurs et de polices, 16:9 ou 4:3, numéros de diapositive, pied de page, propriétés |
| `edit_presentation` | Une présentation, une liste ou un dossier : rechercher et remplacer (titres, texte, formes, cellules de tableau, pieds de page), thème, jeux de couleurs et de polices, diapositives ajoutées à n'importe quelle position ou supprimées, notes, transitions, numéros et pied de page ; enregistrée comme nouvelle copie |
| `convert_presentation` | Une présentation, une liste ou un dossier → pptx, pdf (diapositives, pages de notes, documents de 1 à 9 par page), deckcraft, png / jpeg par diapositive, plan |
| `get_presentation_info` | Diapositives avec leur disposition, chaque forme (id, type, cadre, texte), tableaux, graphiques, notes, transitions et animations ; thème, polices, taille ; vérification facultative de l'orthographe et de l'accessibilité |
| `render_slides` | Diapositives montrées à Claude et éventuellement enregistrées en PNG |
| `list_deckcraft_catalog` | 226 commandes avec paramètres, thèmes et jeux de couleurs / polices, dispositions, formes prédéfinies, transitions, animations, formats |
| `run_deckcraft_commands` | N'importe quelles commandes du moteur plus `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`... dans une session (références `$steps[N].champ`), sans interface ou en direct, puis enregistrement |
| `open_in_deckcraft` | Ouvre des présentations dans l'app DeckCraft, éventuellement avec le canal de contrôle |
| `get_deckcraft_status` | Plateforme, installation, version, commandes, thèmes, app / port de contrôle |

| | |
| --- | --- |
| **Ouvre** | PowerPoint .pptx (aussi .pptm, .potx), .deckcraft ; insère PNG, JPEG, GIF, BMP, WebP et SVG |
| **Enregistre** | pptx, pdf (diapositives, pages de notes, documents), deckcraft, png / jpeg par diapositive, plan texte |

Les coordonnées sont des **points** sur la diapositive (une 16:9 mesure 960 × 540 pt) ; une image, un graphique ou un tableau sans cadre remplit la zone de contenu libre. Thèmes : DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## Exemple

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

## Prérequis

- **DeckCraft** avec `deckcraft-cli` (testé avec **0.20.0**) ; voir [Plateformes](#plateformes)
- Node.js ≥ 20 (fourni avec Claude Desktop pour les installations `.mcpb`)

## Installation

### Claude Desktop (recommandé, toutes plateformes)

1. Téléchargez `deckcraft-mcp-server.mcpb` depuis la [dernière version](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. Double-cliquez dessus (ou glissez-le dans Claude Desktop → *Paramètres → Extensions*) et cliquez sur **Installer**.
3. Facultatif : si DeckCraft n'est pas à un emplacement standard, indiquez son dossier ou le chemin de `deckcraft-cli` dans les paramètres de l'extension.

### Sunsam Code

Installez **DeckCraft Bridge** depuis la marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou déposez le `.mcpb` dans *MCP → Installer une extension*.

### Codex (OpenAI)

**Recommandé — le marketplace (reçoit les mises à jour) :** *Plugins → Ajouter → Ajouter un marketplace*, source `jhonsu01/craft-marketplace`, référence `main`, puis installez **DeckCraft Bridge** depuis **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Les nouvelles versions arrivent en actualisant le marketplace. Ou envoyez le zip (Codex le garde dans votre compte et refuse un zip plus récent portant le même nom) :

1. Téléchargez `deckcraft-mcp-server-<version>-codex.zip` depuis la [dernière version](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. Dans Codex : *Plugins → Ajouter → Nouveau plugin*, choisissez le zip et cliquez sur **Ajouter le plugin**.
3. Codex lance le serveur avec `node` : Node.js ≥ 20 doit donc être dans le `PATH`. Si DeckCraft n'est pas à un emplacement standard, définissez `DECKCRAFT_DIR` ou `DECKCRAFT_CLI` comme variables d'environnement système (Codex n'a pas de formulaire de paramètres pour les plugins locaux).

### DeepSeek Harness

1. *Plugins → Add plugin*, saisissez `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` puis cliquez sur **Install**, puis sur **Enable now**.
2. Harness lance le serveur avec son propre client MCP et `node` (Node.js ≥ 20 dans le `PATH`) ; les outils apparaissent sous la forme `mcp__deckcraft__<outil>` et les fichiers produits comme des cartes qui s'ouvrent dans Harness.
3. Harness ne met pas encore les plugins à jour tout seul : pour mettre à jour, désinstallez le plugin puis réinstallez-le avec la même adresse.

### Claude Code / autres clients MCP

```bash
git clone https://github.com/jhonsu01/deckcraft-mcp-server.git
cd deckcraft-mcp-server
npm install
npm run build
```

Windows :

```bash
claude mcp add deckcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux :

```bash
claude mcp add deckcraft -- node "$PWD/dist/bundle.cjs"
```

## Configuration

| Variable | Signification |
| --- | --- |
| `DECKCRAFT_DIR` | Dossier de DeckCraft, l'un de ses exécutables, la racine d'un `.tar.gz` (avec `bin/`) ou `DeckCraft.app`. Par défaut : détection automatique |
| `DECKCRAFT_CLI` | Chemin de `deckcraft-cli` / `deckcraft-cli.exe` (prioritaire sur `DECKCRAFT_DIR`) |
| `DECKCRAFT_APP` | Chemin de l'application de bureau si elle est ailleurs (par ex. une AppImage Linux) |
| `DECKCRAFT_CONTROL_PORT` | Port de contrôle de l'application de bureau (7990 par défaut) |
| `DECKCRAFT_MCP_TIMEOUT` | Nombre maximal de secondes par appel au moteur (3600 par défaut) |

## Sécurité

- Les fichiers ne sont **jamais écrasés** sans `overwrite: true` : dans un dossier, un nom libre (`_2`) est utilisé et un `output_path` existant est une erreur. Les entrées sont seulement lues ; un fichier modifié est enregistré uniquement comme nouvelle copie (`_edited`).
- Tous les chemins doivent être absolus. Le moteur tourne sans interface et ne touche jamais à l'application DeckCraft sauf avec `live: true`.
- Tout s'exécute en local, sans accès réseau. Chaque tâche utilise un moteur privé dans un dossier temporaire supprimé à la fin.

## Développement

```bash
npm run build       # TypeScript + bundle en un seul fichier (dist/bundle.cjs)
npm test            # tests unitaires (logique des chemins Windows, macOS et Linux)
npm run test:e2e    # 28 vérifications de bout en bout (30 avec `E2E_LIVE=1`) via un vrai MCP stdio (image synthétique)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # zip du plugin Codex / DeepSeek Harness
```

Test Linux dans Docker (décompressez d'abord `deckcraft-<version>-linux-x86_64.tar.gz`) :

```bash
docker run --rm -v "$PWD:/work:ro" -v "/chemin/vers/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licence

Apache-2.0. DeckCraft est © ses auteurs (Storytold), MIT ou Apache-2.0.
Ce projet n'est ni affilié ni approuvé par DeckCraft ou Storytold. PowerPoint est une marque de Microsoft.
