<p align="center"><img src="icon.png" width="120" alt="Значок DeckCraft Bridge"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <b>Русский</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Позвольте Claude делать презентации с помощью <b>DeckCraft</b>, установленного на вашем компьютере, — <b>Windows, macOS и Linux</b>:<br>
  слайды со списками, изображениями, диаграммами, таблицами и заметками, темы и переходы, PowerPoint pptx, pdf, изображения слайдов и структуры.
</p>

---

## Зачем

[DeckCraft](https://github.com/storytold/deckcraft) — приложение для презентаций с открытым исходным кодом уровня PowerPoint, с CLI без интерфейса (`deckcraft-cli`), 226 командами, восемью темами, импортом и экспортом PowerPoint `.pptx` и режимом MCP. Этот сервер [Model Context Protocol](https://modelcontextprotocol.io) превращает движок в **инструменты «файл на входе / файл на выходе»** для Claude, чтобы можно было просить, например:

> *«Сделай презентацию из 6 слайдов с диаграммой продаж и таблицей по регионам, в PPTX и PDF.»*
> *«Преврати эту структуру в слайды с темой Harbor, номерами слайдов и заметками докладчика.»*
> *«Во всех презентациях из `D:\Презентации` замени «ООО АКМЕ» на «АО АКМЕ» и добавь нижний колонтитул.»*
> *«Экспортируй эту презентацию как страницы заметок и по PNG на каждый слайд.»*
> *«Прочитай этот pptx и кратко перескажи каждый слайд.»*

Родственные проекты: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) и [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Платформы

| ОС | Какой пакет DeckCraft установить | Где сервер его находит (без настройки) | Статус |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI или переносной zip | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ Проверено (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` или `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ Проверено (Debian 12, без графики) |
| **macOS** 11+ (Apple silicon и Intel) | `.dmg` (приложение) **плюс** `deckcraft-cli-<версия>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Поддерживается, на Mac ещё не проверено |

Все загрузки: [релизы DeckCraft](https://github.com/storytold/deckcraft/releases) (есть и tar.gz для FreeBSD — укажите его в `DECKCRAFT_DIR`). В любом другом месте задайте `DECKCRAFT_DIR` (папка, корень `.tar.gz` или `DeckCraft.app`) или `DECKCRAFT_CLI`.

- **macOS:** в DMG только само приложение. Распакуйте отдельный zip с `deckcraft-cli` и переместите `deckcraft-cli` в `/usr/local/bin` (или укажите его в `DECKCRAFT_CLI`). При первом запуске нотаризация Apple проверяется через интернет.
- **Linux:** AppImage и Flatpak содержат только приложение, без `deckcraft-cli`; используйте deb, rpm или tar.gz. Для приложения в AppImage задайте `DECKCRAFT_APP`, чтобы `open_in_deckcraft` мог его запустить. На сервере без GPU в проверенной конфигурации использовались `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Как это работает

| Часть | Что это |
| --- | --- |
| **Движок DeckCraft** (`deckcraft-cli mcp`) | Собственный движок DeckCraft: макеты, заполнители, текст, фигуры, изображения, диаграммы, таблицы, темы, переходы, анимации и модули записи PPTX / PDF / PNG / структуры. Запускается заново и **без интерфейса** для каждой задачи, поэтому никогда не трогает приложение DeckCraft или открытую презентацию. |
| **Сервер MCP** (Node.js) | 9 высокоуровневых инструментов. Собирает презентации из списка слайдов: выбирает макет, заполняет заполнители, задаёт уровни списков, помещает изображение, диаграмму или таблицу в свободную область (изображения с сохранением пропорций), убирает пустые заполнители, делает текст белым на тёмном фоне, заранее проверяет каждый выходной файл и возвращает **изображения слайдов** для проверки. |
| **Приложение вживую** (необязательно) | `open_in_deckcraft control=true` запускает приложение с каналом управления только для локальных подключений (порт 7990), а `run_deckcraft_commands live=true` управляет им. Закройте приложение, когда закончите. |

## Инструменты

| Инструмент | Что делает |
| --- | --- |
| `create_presentation` | Новая презентация из слайдов (заголовок, подзаголовок, списки с уровнями в одну или две колонки, изображение, диаграмма, таблица, фигуры, надписи, заметки, фон, переход, анимация списка) или из структуры; тема, цветовые и шрифтовые схемы, 16:9 или 4:3, номера слайдов, нижний колонтитул, свойства |
| `edit_presentation` | Презентация, список или папка: поиск и замена (заголовки, текст, фигуры, ячейки таблиц, колонтитулы), тема, цветовые и шрифтовые схемы, слайды добавляются в любое место или удаляются, заметки, переходы, номера и колонтитул; сохраняется как новая копия |
| `convert_presentation` | Презентация, список или папка → pptx, pdf (слайды, страницы заметок, выдачи по 1-9 на страницу), deckcraft, png / jpeg на слайд, структура |
| `get_presentation_info` | Слайды с макетами, каждая фигура (id, тип, рамка, текст), таблицы, диаграммы, заметки, переходы и анимации; тема, шрифты, размер; по желанию проверка орфографии и доступности |
| `render_slides` | Слайды, показанные Claude и при желании сохранённые как PNG |
| `list_deckcraft_catalog` | 226 команд с параметрами, темы и цветовые / шрифтовые схемы, макеты, готовые фигуры, переходы, анимации, форматы |
| `run_deckcraft_commands` | Любые команды движка плюс `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`... в одной сессии (ссылки `$steps[N].поле`), без интерфейса или вживую, затем сохранение |
| `open_in_deckcraft` | Открывает презентации в приложении DeckCraft, при желании с каналом управления |
| `get_deckcraft_status` | Платформа, установка, версия, команды, темы, приложение / порт управления |

| | |
| --- | --- |
| **Открывает** | PowerPoint .pptx (также .pptm, .potx), .deckcraft; вставляет PNG, JPEG, GIF, BMP, WebP и SVG |
| **Сохраняет** | pptx, pdf (слайды, страницы заметок, выдачи), deckcraft, png / jpeg на слайд, текстовая структура |

Координаты — **пункты** на слайде (слайд 16:9 — 960 × 540 pt); изображение, диаграмма или таблица без рамки заполняют свободную область. Темы: DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## Пример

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

## Требования

- **DeckCraft** с `deckcraft-cli` (проверено на **0.20.0**); см. [Платформы](#платформы)
- Node.js ≥ 20 (входит в Claude Desktop при установке `.mcpb`)

## Установка

### Claude Desktop (рекомендуется, все платформы)

1. Скачайте `deckcraft-mcp-server.mcpb` из [последнего релиза](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. Дважды щёлкните по файлу (или перетащите его в Claude Desktop → *Настройки → Расширения*) и нажмите **Установить**.
3. По желанию: если DeckCraft установлен не в стандартное место, укажите его папку или путь к `deckcraft-cli` в настройках расширения.

### Sunsam Code

Установите **DeckCraft Bridge** из маркетплейса [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) или перетащите `.mcpb` в *MCP → Установить расширение*.

### Codex (OpenAI)

**Рекомендуется — маркетплейс (получает обновления):** *Плагины → Добавить → Добавить маркетплейс*, источник `jhonsu01/craft-marketplace`, ссылка `main`, затем установите **DeckCraft Bridge** из **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Новые версии приходят при обновлении маркетплейса. Или загрузите zip (Codex сохранит его в вашей учётной записи и отклонит более новый zip с тем же именем):

1. Скачайте `deckcraft-mcp-server-<версия>-codex.zip` из [последнего релиза](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. В Codex: *Плагины → Добавить → Новый плагин*, выберите zip и нажмите **Добавить плагин**.
3. Codex запускает сервер через `node`, поэтому Node.js ≥ 20 должен быть в `PATH`. Если DeckCraft установлен не в стандартное место, задайте `DECKCRAFT_DIR` или `DECKCRAFT_CLI` как системные переменные окружения (у Codex нет формы настроек для локальных плагинов).

### DeepSeek Harness

1. *Plugins → Add plugin*, введите `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` и нажмите **Install**, затем **Enable now**.
2. Harness запускает сервер через свой MCP-клиент и `node` (Node.js ≥ 20 в `PATH`); инструменты появляются как `mcp__deckcraft__<инструмент>`, а выходные файлы — как карточки, которые открываются в Harness.
3. Harness пока не обновляет плагины сам: чтобы обновить, удалите плагин и установите его снова по тому же адресу.

### Claude Code / другие MCP-клиенты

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

## Настройка

| Переменная | Значение |
| --- | --- |
| `DECKCRAFT_DIR` | Папка DeckCraft, один из его исполняемых файлов, корень `.tar.gz` (с `bin/`) или `DeckCraft.app`. По умолчанию: автоопределение |
| `DECKCRAFT_CLI` | Путь к `deckcraft-cli` / `deckcraft-cli.exe` (важнее, чем `DECKCRAFT_DIR`) |
| `DECKCRAFT_APP` | Путь к настольному приложению, если оно лежит в другом месте (например, AppImage в Linux) |
| `DECKCRAFT_CONTROL_PORT` | Порт управления настольным приложением (по умолчанию 7990) |
| `DECKCRAFT_MCP_TIMEOUT` | Максимум секунд на один вызов движка (по умолчанию 3600) |

## Безопасность

- Файлы **никогда не перезаписываются** без `overwrite: true`: в папках берётся свободное имя (`_2`), а существующий `output_path` — ошибка. Входные файлы только читаются; изменённый файл сохраняется только как новая копия (`_edited`).
- Все пути должны быть абсолютными. Движок работает без окна и никогда не трогает приложение DeckCraft, если не указано `live: true`.
- Всё выполняется локально, без доступа к сети. Каждая задача использует отдельный движок во временной папке, которая удаляется в конце.

## Разработка

```bash
npm run build       # TypeScript + бандл в одном файле (dist/bundle.cjs)
npm test            # модульные тесты (логика путей Windows, macOS и Linux)
npm run test:e2e    # 28 сквозных проверок (30 с `E2E_LIVE=1`) через настоящий MCP stdio (синтетическое изображение)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # zip плагина для Codex / DeepSeek Harness
```

Проверка Linux в Docker (сначала распакуйте `deckcraft-<версия>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/путь/к/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Лицензия

Apache-2.0. DeckCraft © его авторы (Storytold), MIT или Apache-2.0.
Этот проект не связан с DeckCraft или Storytold и не одобрен ими. PowerPoint — товарный знак Microsoft.
