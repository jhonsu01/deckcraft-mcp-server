<p align="center"><img src="icon.png" width="120" alt="DeckCraft Bridge のアイコン"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  お使いのコンピューターにインストールされた <b>DeckCraft</b> で、Claude にプレゼンテーションを作らせましょう — <b>Windows、macOS、Linux</b>：<br>
  箇条書き、画像、グラフ、表、ノート付きのスライド、テーマと画面切り替え、PowerPoint pptx、pdf、スライド画像、アウトライン。
</p>

---

## なぜ

[DeckCraft](https://github.com/storytold/deckcraft) はオープンソースの PowerPoint クラスのプレゼンテーションアプリで、画面なしの CLI（`deckcraft-cli`）、226 のコマンド、8 つのテーマ、PowerPoint `.pptx` の読み込みと書き出し、MCP モードを備えています。この [Model Context Protocol](https://modelcontextprotocol.io) サーバーはそのエンジンを Claude 用の **「ファイルを入れてファイルを出す」ツール**に変えるので、次のように頼めます：

> *「売上グラフと地域別の表を入れた 6 枚のプレゼンを PPTX と PDF で作って。」*
> *「このアウトラインを Harbor テーマ、スライド番号、発表者ノート付きのスライドにして。」*
> *「`D:\プレゼン` のすべてのファイルで『ACME 合同会社』を『ACME 株式会社』に置き換えてフッターを付けて。」*
> *「このプレゼンをノートページとスライドごとの PNG で書き出して。」*
> *「この pptx を読んで、各スライドの内容を要約して。」*

姉妹プロジェクト： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server)、[audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 対応プラットフォーム

| OS | インストールする DeckCraft パッケージ | サーバーが探す場所（設定不要） | 状態 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI またはポータブル zip | `C:\Program Files\DeckCraft`、`C:\Program Files\ArtCraft\DeckCraft`、`%LOCALAPPDATA%\Programs\DeckCraft`、`PATH` | ✅ 検証済み（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` または `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/deckcraft/bin`、`~/.local/bin`、`PATH` | ✅ 検証済み（Debian 12、画面なし） |
| **macOS** 11+（Apple シリコンと Intel） | `.dmg`（アプリ）**に加えて** `deckcraft-cli-<バージョン>-macos-universal.zip` | `/Applications/DeckCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 対応済み、Mac では未検証 |

ダウンロード：[DeckCraft のリリース](https://github.com/storytold/deckcraft/releases)（FreeBSD 用の tar.gz もあります。`DECKCRAFT_DIR` で指定してください）。それ以外の場所なら `DECKCRAFT_DIR`（フォルダー、`.tar.gz` のルート、`DeckCraft.app`）または `DECKCRAFT_CLI` を設定します。

- **macOS：** DMG にはアプリしか入っていません。別配布の `deckcraft-cli` の zip を展開し、`deckcraft-cli` を `/usr/local/bin` に移動してください（または `DECKCRAFT_CLI` で指定）。初回起動時に Apple の公証がオンラインで確認されます。
- **Linux：** AppImage と Flatpak にはアプリしか入っておらず、`deckcraft-cli` は含まれません。deb、rpm、tar.gz を使ってください。アプリが AppImage の場合は、`open_in_deckcraft` が起動できるよう `DECKCRAFT_APP` を設定します。GPU のないサーバーでの検証環境では `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig` を使いました。

## 仕組み

| 構成要素 | 内容 |
| --- | --- |
| **DeckCraft エンジン**（`deckcraft-cli mcp`） | DeckCraft 自身のエンジン：レイアウト、プレースホルダー、テキスト、図形、画像、グラフ、表、テーマ、画面切り替え、アニメーション、PPTX / PDF / PNG / アウトラインの書き出し。ジョブごとに新しく**画面なし**で起動するため、DeckCraft アプリや開いているプレゼンには一切触れません。 |
| **MCP サーバー**（Node.js） | 9 の高レベルツール。スライドのリストからプレゼンを組み立てます：レイアウトを選び、プレースホルダーを埋め、箇条書きのレベルを設定し、画像・グラフ・表を空いているコンテンツ領域に置き（画像は縦横比を維持）、空のプレースホルダーを削除し、暗い背景では文字を白にし、出力を事前に確認し、確認用に**スライドの画像**を返します。 |
| **ライブアプリ**（任意） | `open_in_deckcraft control=true` はローカル専用の制御チャネル（ポート 7990）付きでアプリを起動し、`run_deckcraft_commands live=true` で操作します。終わったらアプリを閉じてください。 |

## ツール

| ツール | 機能 |
| --- | --- |
| `create_presentation` | スライド（タイトル、サブタイトル、1 列または 2 列のレベル付き箇条書き、画像、グラフ、表、図形、テキストボックス、ノート、背景、画面切り替え、箇条書きのアニメーション）またはアウトラインから新しいプレゼンを作成。テーマ、配色とフォントのパターン、16:9 または 4:3、スライド番号、フッター、プロパティ |
| `edit_presentation` | 1 つのプレゼン、リスト、またはフォルダー：検索と置換（タイトル、テキスト、図形、表のセル、フッター）、テーマ、配色とフォントのパターン、任意の位置へのスライド追加や削除、ノート、画面切り替え、番号とフッター。新しいコピーとして保存 |
| `convert_presentation` | 1 つのプレゼン、リスト、またはフォルダー → pptx、pdf（スライド、ノートページ、1 ページ 1〜9 枚の配布資料）、deckcraft、スライドごとの png / jpeg、アウトライン |
| `get_presentation_info` | スライドとレイアウト、すべての図形（id、種類、位置、テキスト）、表、グラフ、ノート、画面切り替え、アニメーション。テーマ、フォント、サイズ。任意でスペルとアクセシビリティのチェック |
| `render_slides` | スライドを Claude に表示し、PNG として保存も可能 |
| `list_deckcraft_catalog` | パラメーター付きの 226 コマンド、テーマと配色 / フォントのパターン、レイアウト、図形のプリセット、画面切り替え、アニメーション、形式 |
| `run_deckcraft_commands` | 任意のエンジンコマンドと `add_slide`、`add_shape`、`insert_chart`、`inspect_slide`... を 1 つのセッションで実行（`$steps[N].フィールド` 参照）、画面なしまたはライブで実行して保存 |
| `open_in_deckcraft` | DeckCraft アプリでプレゼンを開く（制御チャネル付きも可） |
| `get_deckcraft_status` | プラットフォーム、インストール、バージョン、コマンド、テーマ、アプリ / 制御ポート |

| | |
| --- | --- |
| **開く** | PowerPoint .pptx（.pptm、.potx も）、.deckcraft。PNG、JPEG、GIF、BMP、WebP、SVG を挿入 |
| **保存** | pptx、pdf（スライド、ノートページ、配布資料）、deckcraft、スライドごとの png / jpeg、テキストのアウトライン |

座標はスライド上の**ポイント**です（16:9 のスライドは 960 × 540 pt）。位置を指定しない画像・グラフ・表は空いているコンテンツ領域いっぱいに置かれます。テーマ：DeckCraft、Harbor、Ember、Meadow、Nocturne、Paper、Coral Reef、Slate。

## 例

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

## 必要なもの

- `deckcraft-cli` 付きの **DeckCraft**（**0.20.0** で検証）。[対応プラットフォーム](#対応プラットフォーム)を参照
- Node.js ≥ 20（`.mcpb` でインストールする場合は Claude Desktop に同梱）

## インストール

### Claude Desktop（推奨、全プラットフォーム）

1. [最新リリース](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)から `deckcraft-mcp-server.mcpb` をダウンロードします。
2. ダブルクリック（または Claude Desktop → *設定 → 拡張機能* にドラッグ）して **インストール** をクリックします。
3. 任意：DeckCraft が標準の場所にない場合は、拡張機能の設定でそのフォルダーか `deckcraft-cli` のパスを入力します。

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) のマーケットプレイスから **DeckCraft Bridge** をインストールするか、`.mcpb` を *MCP → 拡張機能をインストール* にドロップします。

### Codex（OpenAI）

**推奨 — マーケットプレイス（更新を受け取れます）：** *プラグイン → 追加 → マーケットプレイスを追加* で、ソースに `jhonsu01/craft-marketplace`、参照に `main` を指定し、**Craft Bridges** から **DeckCraft Bridge** をインストールします（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。新しいバージョンはマーケットプレイスの更新で届きます。または zip をアップロードします（Codex はアカウントに保存し、同じ名前の新しい zip を拒否します）：

1. [最新リリース](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)から `deckcraft-mcp-server-<バージョン>-codex.zip` をダウンロードします。
2. Codex で *プラグイン → 追加 → 新しいプラグイン* を開き、zip を選んで **プラグインを追加** をクリックします。
3. Codex はサーバーを `node` で起動するため、`PATH` に Node.js ≥ 20 が必要です。DeckCraft が標準の場所にない場合は、`DECKCRAFT_DIR` または `DECKCRAFT_CLI` をシステムの環境変数として設定してください（Codex にはローカルプラグイン用の設定画面がありません）。

### DeepSeek Harness

1. *Plugins → Add plugin* で `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` を入力し、**Install**、続けて **Enable now** をクリックします。
2. Harness は独自の MCP クライアントと `node`（`PATH` に Node.js ≥ 20 が必要）でサーバーを起動します。ツールは `mcp__deckcraft__<ツール>` として表示され、出力ファイルは Harness で開けるカードになります。
3. Harness はまだプラグインを自動更新しません。更新するには、プラグインをアンインストールして同じアドレスで再インストールしてください。

### Claude Code / その他の MCP クライアント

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

## 設定

| 変数 | 意味 |
| --- | --- |
| `DECKCRAFT_DIR` | DeckCraft のフォルダー、その実行ファイルのいずれか、`.tar.gz` のルート（`bin/` を含む）または `DeckCraft.app`。既定：自動検出 |
| `DECKCRAFT_CLI` | `deckcraft-cli` / `deckcraft-cli.exe` のパス（`DECKCRAFT_DIR` より優先） |
| `DECKCRAFT_APP` | デスクトップアプリが別の場所にある場合のパス（例：Linux の AppImage） |
| `DECKCRAFT_CONTROL_PORT` | デスクトップアプリの制御ポート（既定 7990） |
| `DECKCRAFT_MCP_TIMEOUT` | エンジン呼び出し 1 回あたりの最大秒数（既定 3600） |

## 安全性

- `overwrite: true` でない限りファイルは**上書きされません**：フォルダーでは空いている名前（`_2`）を使い、既存の `output_path` はエラーになります。入力は読み取るだけで、編集したファイルは新しいコピー（`_edited`）としてのみ保存されます。
- パスはすべて絶対パスで指定します。エンジンは画面なしで動き、`live: true` でない限り DeckCraft アプリには触れません。
- すべてローカルで実行され、ネットワークにはアクセスしません。ジョブごとに専用のエンジンを一時フォルダーで動かし、最後に削除します。

## 開発

```bash
npm run build       # TypeScript + 単一ファイルのバンドル（dist/bundle.cjs）
npm test            # ユニットテスト（Windows、macOS、Linux のパス処理）
npm run test:e2e    # 実際の MCP stdio による 28 のエンドツーエンドチェック（`E2E_LIVE=1` で 30、合成画像）
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 用プラグイン zip
```

Docker での Linux テスト（先に `deckcraft-<バージョン>-linux-x86_64.tar.gz` を展開）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## ライセンス

Apache-2.0。DeckCraft の著作権はその作者（Storytold）に帰属し、MIT または Apache-2.0 で提供されています。
本プロジェクトは DeckCraft および Storytold とは無関係であり、承認も受けていません。PowerPoint は Microsoft の商標です。
