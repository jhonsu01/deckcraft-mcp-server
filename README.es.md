<p align="center"><img src="icon.png" width="120" alt="Icono de DeckCraft Bridge"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deja que Claude haga presentaciones con el <b>DeckCraft</b> instalado en tu equipo — <b>Windows, macOS y Linux</b>:<br>
  diapositivas con viñetas, imágenes, gráficos, tablas y notas, temas y transiciones, PowerPoint pptx, pdf, imágenes de diapositivas y esquemas.
</p>

---

## Por qué

[DeckCraft](https://github.com/storytold/deckcraft) es una aplicación de presentaciones de código abierto al estilo de PowerPoint, con una CLI sin interfaz (`deckcraft-cli`), 226 comandos, ocho temas, importación y exportación de PowerPoint `.pptx` y un modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) convierte ese motor en **herramientas de archivo de entrada / archivo de salida** para Claude, para que puedas pedir cosas como:

> *"Haz una presentación de 6 diapositivas con un gráfico de ventas y una tabla por región, en PPTX y PDF."*
> *"Convierte este esquema en diapositivas con el tema Harbor, números de diapositiva y notas del orador."*
> *"En todas las presentaciones de `D:\Presentaciones`, cambia 'ACME Ltda.' por 'ACME S.A.S.' y añade un pie de página."*
> *"Exporta esta presentación como páginas de notas y como un PNG por diapositiva."*
> *"Lee este pptx y resume lo que dice cada diapositiva."*

Hermano de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) y [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Paquete de DeckCraft que instalar | Dónde lo encuentra el servidor (sin configurar nada) | Estado |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI o zip portable | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` o `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sin interfaz) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (la app) **más** `deckcraft-cli-<versión>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Soportado, aún sin probar en un Mac |

Todas las descargas: [versiones de DeckCraft](https://github.com/storytold/deckcraft/releases) (también hay un tar.gz para FreeBSD; apunta `DECKCRAFT_DIR` a él). En cualquier otra ubicación: define `DECKCRAFT_DIR` (carpeta, raíz del `.tar.gz` o `DeckCraft.app`) o `DECKCRAFT_CLI`.

- **macOS:** el DMG solo contiene la app. Descomprime el zip aparte de `deckcraft-cli` y mueve `deckcraft-cli` a `/usr/local/bin` (o apunta `DECKCRAFT_CLI` a él). La primera ejecución comprueba en línea la notarización de Apple.
- **Linux:** la AppImage y el Flatpak solo contienen la app, no `deckcraft-cli`; usa el deb, el rpm o el tar.gz. Para una app AppImage, define `DECKCRAFT_APP` para que `open_in_deckcraft` pueda abrirla. En un servidor sin GPU, la configuración verificada usó `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Cómo funciona

| Parte | Qué es |
| --- | --- |
| **Motor de DeckCraft** (`deckcraft-cli mcp`) | El propio motor de DeckCraft: diseños, marcadores de posición, texto, formas, imágenes, gráficos, tablas, temas, transiciones, animaciones y los escritores PPTX / PDF / PNG / esquema. Se inicia nuevo y **sin interfaz** en cada trabajo, así que nunca toca la app de DeckCraft ni una presentación abierta. |
| **Servidor MCP** (Node.js) | 9 herramientas de alto nivel. Construye presentaciones a partir de una lista de diapositivas: elige el diseño, llena los marcadores, aplica los niveles de viñeta, pone la imagen, el gráfico o la tabla en el área de contenido libre (imágenes en proporción), quita los marcadores vacíos, pone el texto en blanco sobre fondos oscuros, comprueba cada salida antes y devuelve **imágenes de las diapositivas** para revisarlas. |
| **App en vivo** (opcional) | `open_in_deckcraft control=true` abre la app con su canal de control solo local (puerto 7990) y `run_deckcraft_commands live=true` la maneja. Cierra la app cuando termines. |

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| `create_presentation` | Una presentación nueva a partir de diapositivas (título, subtítulo, viñetas con niveles en una o dos columnas, imagen, gráfico, tabla, formas, cuadros de texto, notas, fondo, transición, animación de viñetas) o de un esquema; tema, esquemas de color y fuente, 16:9 o 4:3, números de diapositiva, pie de página, propiedades |
| `edit_presentation` | Una presentación, una lista o una carpeta: buscar y reemplazar (títulos, texto, formas, celdas de tabla, pies), tema, esquemas de color y fuente, diapositivas añadidas en cualquier posición o eliminadas, notas, transiciones, números y pie de página; se guarda como copia nueva |
| `convert_presentation` | Una presentación, una lista o una carpeta → pptx, pdf (diapositivas, páginas de notas, documentos de 1 a 9 por página), deckcraft, png / jpeg por diapositiva, esquema |
| `get_presentation_info` | Diapositivas con su diseño, cada forma (id, tipo, caja, texto), tablas, gráficos, notas, transiciones y animaciones; tema, fuentes, tamaño; revisión opcional de ortografía y accesibilidad |
| `render_slides` | Diapositivas que ve Claude y que opcionalmente se guardan como PNG |
| `list_deckcraft_catalog` | 226 comandos con parámetros, temas y esquemas de color / fuente, diseños, formas predefinidas, transiciones, animaciones, formatos |
| `run_deckcraft_commands` | Cualquier comando del motor más `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`... en una sesión (referencias `$steps[N].campo`), sin interfaz o en vivo, y luego guardar |
| `open_in_deckcraft` | Abre presentaciones en la app de DeckCraft, opcionalmente con el canal de control |
| `get_deckcraft_status` | Plataforma, instalación, versión, comandos, temas, app / puerto de control |

| | |
| --- | --- |
| **Abre** | PowerPoint .pptx (también .pptm, .potx), .deckcraft; inserta PNG, JPEG, GIF, BMP, WebP y SVG |
| **Guarda** | pptx, pdf (diapositivas, páginas de notas, documentos), deckcraft, png / jpeg por diapositiva, esquema de texto |

Las coordenadas son **puntos** de la diapositiva (una 16:9 mide 960 × 540 pt); una imagen, gráfico o tabla sin caja llena el área de contenido libre. Temas: DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## Ejemplo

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

## Requisitos

- **DeckCraft** con `deckcraft-cli` (probado con **0.20.0**); ver [Plataformas](#plataformas)
- Node.js ≥ 20 (incluido en Claude Desktop para instalaciones `.mcpb`)

## Instalación

### Claude Desktop (recomendado, todas las plataformas)

1. Descarga `deckcraft-mcp-server.mcpb` de la [última versión](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. Haz doble clic (o arrástralo a Claude Desktop → *Configuración → Extensiones*) y pulsa **Instalar**.
3. Opcional: si DeckCraft no está en una ubicación estándar, indica su carpeta o la ruta de `deckcraft-cli` en la configuración de la extensión.

### Sunsam Code

Instala **DeckCraft Bridge** desde el marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), o suelta el `.mcpb` en *MCP → Instalar extensión*.

### Codex (OpenAI)

**Recomendado — el marketplace (recibe actualizaciones):** *Complementos → Añadir → Añadir marketplace*, origen `jhonsu01/craft-marketplace`, referencia `main`, y luego instala **DeckCraft Bridge** desde **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Las versiones nuevas llegan al actualizar el marketplace. O sube el zip (Codex lo guarda en tu cuenta y rechaza un zip más nuevo con el mismo nombre):

1. Descarga `deckcraft-mcp-server-<versión>-codex.zip` de la [última versión](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. En Codex: *Complementos → Añadir → Nuevo complemento*, elige el zip y pulsa **Añadir complemento**.
3. Codex arranca el servidor con `node`, así que Node.js ≥ 20 debe estar en el `PATH`. Si DeckCraft no está en una ubicación estándar, define `DECKCRAFT_DIR` o `DECKCRAFT_CLI` como variables de entorno del sistema (Codex no tiene formulario de configuración para complementos locales).

### DeepSeek Harness

1. *Plugins → Add plugin*, escribe `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` y pulsa **Install** y luego **Enable now**.
2. Harness arranca el servidor con su propio cliente MCP y `node` (Node.js ≥ 20 en el `PATH`); las herramientas aparecen como `mcp__deckcraft__<herramienta>` y los archivos de salida como tarjetas que se abren en Harness.
3. Harness aún no actualiza los plugins por sí solo: para actualizar, desinstala el plugin y vuelve a instalarlo con la misma dirección.

### Claude Code / otros clientes MCP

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

## Configuración

| Variable | Significado |
| --- | --- |
| `DECKCRAFT_DIR` | Carpeta de DeckCraft, uno de sus ejecutables, la raíz de un `.tar.gz` (con `bin/`) o `DeckCraft.app`. Por defecto: detección automática |
| `DECKCRAFT_CLI` | Ruta de `deckcraft-cli` / `deckcraft-cli.exe` (tiene prioridad sobre `DECKCRAFT_DIR`) |
| `DECKCRAFT_APP` | Ruta de la app de escritorio cuando está en otro sitio (p. ej. una AppImage de Linux) |
| `DECKCRAFT_CONTROL_PORT` | Puerto de control de la app de escritorio (por defecto 7990) |
| `DECKCRAFT_MCP_TIMEOUT` | Segundos máximos por llamada al motor (por defecto 3600) |

## Seguridad

- Los archivos **nunca se sobrescriben** salvo con `overwrite: true`: en carpetas se usa un nombre libre (`_2`) y un `output_path` existente es un error. Las entradas solo se leen; un archivo editado solo se guarda como copia nueva (`_edited`).
- Todas las rutas deben ser absolutas. El motor se ejecuta sin interfaz y nunca toca la app de DeckCraft salvo con `live: true`.
- Todo se ejecuta en local, sin acceso a la red. Cada tarea usa un motor privado en una carpeta temporal que se borra al final.

## Desarrollo

```bash
npm run build       # TypeScript + bundle de un solo archivo (dist/bundle.cjs)
npm test            # pruebas unitarias (lógica de rutas de Windows, macOS y Linux)
npm run test:e2e    # 28 comprobaciones de extremo a extremo (30 con `E2E_LIVE=1`) por MCP stdio real (imagen sintética)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # zip del plugin para Codex / DeepSeek Harness
```

Prueba de Linux en Docker (descomprime antes `deckcraft-<versión>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/ruta/a/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licencia

Apache-2.0. DeckCraft es © de sus autores (Storytold), MIT o Apache-2.0.
Este proyecto no está afiliado ni respaldado por DeckCraft ni Storytold. PowerPoint es una marca de Microsoft.
