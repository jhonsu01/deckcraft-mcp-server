<p align="center"><img src="icon.png" width="120" alt="DeckCraft Bridge 图标"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  让 Claude 使用你电脑上安装的 <b>DeckCraft</b> 制作演示文稿 —— <b>Windows、macOS 和 Linux</b>：<br>
  带项目符号、图片、图表、表格和备注的幻灯片，主题和切换效果，PowerPoint pptx、pdf、幻灯片图片和大纲。
</p>

---

## 为什么

[DeckCraft](https://github.com/storytold/deckcraft) 是一款开源的 PowerPoint 级演示文稿应用，带有无界面 CLI（`deckcraft-cli`）、226 条命令、八个主题、PowerPoint `.pptx` 导入导出以及 MCP 模式。本 [Model Context Protocol](https://modelcontextprotocol.io) 服务器把这个引擎变成 Claude 可用的 **“文件进 / 文件出”工具**，你可以这样提问：

> *“做一份 6 页的演示文稿，含销售图表和按地区的表格，输出 PPTX 和 PDF。”*
> *“把这份大纲做成幻灯片，用 Harbor 主题，加幻灯片编号和演讲者备注。”*
> *“在 `D:\演示文稿` 的所有文件中，把 'ACME 有限公司' 换成 'ACME 股份公司'，并加上页脚。”*
> *“把这份演示文稿导出为备注页，并为每张幻灯片导出一张 PNG。”*
> *“读一下这个 pptx，总结每张幻灯片的内容。”*

同系列项目： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) 和 [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 平台

| 系统 | 需要安装的 DeckCraft 包 | 服务器自动查找的位置（无需配置） | 状态 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI 或便携 zip | `C:\Program Files\DeckCraft`、`C:\Program Files\ArtCraft\DeckCraft`、`%LOCALAPPDATA%\Programs\DeckCraft`、`PATH` | ✅ 已验证（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` 或 `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/deckcraft/bin`、`~/.local/bin`、`PATH` | ✅ 已验证（Debian 12，无界面） |
| **macOS** 11+（Apple 芯片和 Intel） | `.dmg`（应用）**加上** `deckcraft-cli-<版本>-macos-universal.zip` | `/Applications/DeckCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 已支持，尚未在 Mac 上测试 |

全部下载：[DeckCraft 发布页](https://github.com/storytold/deckcraft/releases)（另有 FreeBSD 的 tar.gz，将 `DECKCRAFT_DIR` 指向它即可）。其他位置：设置 `DECKCRAFT_DIR`（文件夹、`.tar.gz` 根目录或 `DeckCraft.app`）或 `DECKCRAFT_CLI`。

- **macOS：** DMG 只包含应用。解压单独的 `deckcraft-cli` zip，把 `deckcraft-cli` 移到 `/usr/local/bin`（或用 `DECKCRAFT_CLI` 指向它）。首次运行会联网检查 Apple 公证。
- **Linux：** AppImage 和 Flatpak 只包含应用，不含 `deckcraft-cli`；请使用 deb、rpm 或 tar.gz。若应用是 AppImage，请设置 `DECKCRAFT_APP`，以便 `open_in_deckcraft` 能启动它。在没有 GPU 的服务器上，已验证的环境安装了 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`。

## 工作原理

| 组成部分 | 说明 |
| --- | --- |
| **DeckCraft 引擎**（`deckcraft-cli mcp`） | DeckCraft 自己的引擎：版式、占位符、文本、形状、图片、图表、表格、主题、切换、动画以及 PPTX / PDF / PNG / 大纲写出器。每个任务都以全新的**无界面**方式启动，绝不会碰到 DeckCraft 应用或已打开的演示文稿。 |
| **MCP 服务器**（Node.js） | 9 个高层工具。根据幻灯片列表构建演示文稿：选择版式、填写占位符、设置项目符号级别、把图片、图表或表格放进空闲内容区（图片保持比例）、删除空占位符、在深色背景上把文字变白，提前检查每个输出，并返回**幻灯片图片**供检查。 |
| **实时应用**（可选） | `open_in_deckcraft control=true` 以仅限本机的控制通道（端口 7990）启动应用，`run_deckcraft_commands live=true` 对其进行操作。用完请关闭应用。 |

## 工具

| 工具 | 功能 |
| --- | --- |
| `create_presentation` | 根据幻灯片（标题、副标题、一栏或两栏的分级项目符号、图片、图表、表格、形状、文本框、备注、背景、切换、项目符号动画）或大纲新建演示文稿；主题、配色和字体方案、16:9 或 4:3、幻灯片编号、页脚、属性 |
| `edit_presentation` | 单个演示文稿、列表或文件夹：查找替换（标题、文本、形状、表格单元格、页脚），主题、配色和字体方案，在任意位置添加或删除幻灯片，备注、切换、编号和页脚；另存为新副本 |
| `convert_presentation` | 单个演示文稿、列表或文件夹 → pptx、pdf（幻灯片、备注页、每页 1-9 张的讲义）、deckcraft、每张幻灯片的 png / jpeg、大纲 |
| `get_presentation_info` | 幻灯片及其版式、每个形状（id、类型、位置、文本）、表格、图表、备注、切换和动画；主题、字体、尺寸；可选拼写和无障碍检查 |
| `render_slides` | 把幻灯片展示给 Claude，并可选保存为 PNG |
| `list_deckcraft_catalog` | 226 条命令及参数、主题与配色 / 字体方案、版式、预设形状、切换、动画、格式 |
| `run_deckcraft_commands` | 在一个会话中运行任意引擎命令以及 `add_slide`、`add_shape`、`insert_chart`、`inspect_slide`...（支持 `$steps[N].字段` 引用），无界面或实时模式，然后保存 |
| `open_in_deckcraft` | 在 DeckCraft 应用中打开演示文稿（可选启用控制通道） |
| `get_deckcraft_status` | 平台、安装、版本、命令、主题、应用 / 控制端口 |

| | |
| --- | --- |
| **打开** | PowerPoint .pptx（以及 .pptm、.potx）、.deckcraft；插入 PNG、JPEG、GIF、BMP、WebP 和 SVG |
| **保存** | pptx、pdf（幻灯片、备注页、讲义）、deckcraft、每张幻灯片的 png / jpeg、文本大纲 |

坐标单位是幻灯片上的**磅**（16:9 幻灯片为 960 × 540 pt）；没有指定位置的图片、图表或表格会填满空闲内容区。主题：DeckCraft、Harbor、Ember、Meadow、Nocturne、Paper、Coral Reef、Slate。

## 示例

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

## 要求

- 带 `deckcraft-cli` 的 **DeckCraft**（已用 **0.20.0** 测试）；见[平台](#平台)
- Node.js ≥ 20（通过 `.mcpb` 安装时由 Claude Desktop 自带）

## 安装

### Claude Desktop（推荐，所有平台）

1. 从[最新发布](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)下载 `deckcraft-mcp-server.mcpb`。
2. 双击它（或拖入 Claude Desktop → *设置 → 扩展*），然后点击 **安装**。
3. 可选：如果 DeckCraft 不在标准位置，在扩展设置中填写其文件夹或 `deckcraft-cli` 的路径。

### Sunsam Code

从 [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 插件市场安装 **DeckCraft Bridge**，或把 `.mcpb` 拖到 *MCP → 安装扩展*。

### Codex（OpenAI）

**推荐 —— 插件市场（可获得更新）：** *插件 → 添加 → 添加插件市场*，来源 `jhonsu01/craft-marketplace`，引用 `main`，然后从 **Craft Bridges** 安装 **DeckCraft Bridge**（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。刷新插件市场即可获得新版本。或者上传 zip（Codex 会把它保存在你的账户中，并拒绝同名的新版 zip）：

1. 从[最新发布](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)下载 `deckcraft-mcp-server-<版本>-codex.zip`。
2. 在 Codex 中：*插件 → 添加 → 新插件*，选择该 zip，然后点击 **添加插件**。
3. Codex 用 `node` 启动服务器，因此 `PATH` 中必须有 Node.js ≥ 20。如果 DeckCraft 不在标准位置，请把 `DECKCRAFT_DIR` 或 `DECKCRAFT_CLI` 设为系统环境变量（Codex 没有本地插件的设置表单）。

### DeepSeek Harness

1. *Plugins → Add plugin*，输入 `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server`，点击 **Install**，再点击 **Enable now**。
2. Harness 用自带的 MCP 客户端和 `node`（`PATH` 中需有 Node.js ≥ 20）启动服务器；工具显示为 `mcp__deckcraft__<工具>`，输出文件显示为可在 Harness 中打开的卡片。
3. Harness 目前不会自动更新插件：要更新，请卸载插件后用同一地址重新安装。

### Claude Code / 其他 MCP 客户端

```bash
git clone https://github.com/jhonsu01/deckcraft-mcp-server.git
cd deckcraft-mcp-server
npm install
npm run build
```

Windows：

```bash
claude mcp add deckcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux：

```bash
claude mcp add deckcraft -- node "$PWD/dist/bundle.cjs"
```

## 配置

| 变量 | 含义 |
| --- | --- |
| `DECKCRAFT_DIR` | DeckCraft 文件夹、其中某个可执行文件、`.tar.gz` 根目录（含 `bin/`）或 `DeckCraft.app`。默认：自动检测 |
| `DECKCRAFT_CLI` | `deckcraft-cli` / `deckcraft-cli.exe` 的路径（优先于 `DECKCRAFT_DIR`） |
| `DECKCRAFT_APP` | 桌面应用在其他位置时的路径（例如 Linux 的 AppImage） |
| `DECKCRAFT_CONTROL_PORT` | 桌面应用的控制端口（默认 7990） |
| `DECKCRAFT_MCP_TIMEOUT` | 每次调用引擎的最长秒数（默认 3600） |

## 安全

- 除非设置 `overwrite: true`，否则**绝不覆盖**文件：在文件夹中会使用空闲的名称（`_2`），已存在的 `output_path` 会报错。输入文件只读；编辑后的文件只会另存为新副本（`_edited`）。
- 所有路径必须是绝对路径。引擎以无界面方式运行，除非 `live: true`，绝不会影响 DeckCraft 应用。
- 一切都在本地运行，不访问网络。每个任务使用独立引擎，运行在结束后会被删除的临时文件夹中。

## 开发

```bash
npm run build       # TypeScript + 单文件 bundle（dist/bundle.cjs）
npm test            # 单元测试（Windows、macOS 和 Linux 路径逻辑）
npm run test:e2e    # 28 项端到端检查（`E2E_LIVE=1` 时 30 项），通过真实 MCP stdio 运行（合成图片）
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 插件 zip
```

在 Docker 中测试 Linux（先解压 `deckcraft-<版本>-linux-x86_64.tar.gz`）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 许可证

Apache-2.0。DeckCraft 版权归其作者（Storytold）所有，采用 MIT 或 Apache-2.0。
本项目与 DeckCraft 或 Storytold 无关，也未获其认可。PowerPoint 是 Microsoft 的商标。
