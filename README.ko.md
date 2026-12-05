<p align="center"><img src="icon.png" width="120" alt="DeckCraft Bridge 아이콘"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

<p align="center">
  컴퓨터에 설치된 <b>DeckCraft</b>로 Claude가 프레젠테이션을 만들게 하세요 — <b>Windows, macOS, Linux</b>:<br>
  글머리 기호, 그림, 차트, 표, 노트가 있는 슬라이드, 테마와 전환 효과, PowerPoint pptx, pdf, 슬라이드 이미지와 개요.
</p>

---

## 왜 필요한가

[DeckCraft](https://github.com/storytold/deckcraft)는 오픈 소스 PowerPoint급 프레젠테이션 앱으로, 화면 없는 CLI(`deckcraft-cli`), 226개 명령, 8개 테마, PowerPoint `.pptx` 가져오기와 내보내기, MCP 모드를 갖추고 있습니다. 이 [Model Context Protocol](https://modelcontextprotocol.io) 서버는 그 엔진을 Claude용 **파일 입력 / 파일 출력 도구**로 바꿔 주므로, 이렇게 요청할 수 있습니다:

> *"매출 차트와 지역별 표가 있는 6장짜리 프레젠테이션을 PPTX와 PDF로 만들어 줘."*
> *"이 개요를 Harbor 테마, 슬라이드 번호, 발표자 노트가 있는 슬라이드로 만들어 줘."*
> *"`D:\프레젠테이션`의 모든 파일에서 'ACME 유한회사'를 'ACME 주식회사'로 바꾸고 바닥글을 넣어 줘."*
> *"이 프레젠테이션을 노트 페이지와 슬라이드별 PNG로 내보내 줘."*
> *"이 pptx를 읽고 각 슬라이드 내용을 요약해 줘."*

형제 프로젝트: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 플랫폼

| OS | 설치할 DeckCraft 패키지 | 서버가 찾는 위치(설정 불필요) | 상태 |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI 또는 포터블 zip | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ 검증됨 (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` 또는 `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ 검증됨 (Debian 12, 화면 없음) |
| **macOS** 11+ (Apple 실리콘 및 Intel) | `.dmg`(앱) **와 함께** `deckcraft-cli-<버전>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 지원됨, Mac에서는 아직 미검증 |

모든 다운로드: [DeckCraft 릴리스](https://github.com/storytold/deckcraft/releases) (FreeBSD용 tar.gz도 있습니다. `DECKCRAFT_DIR`로 지정하세요). 다른 위치라면 `DECKCRAFT_DIR`(폴더, `.tar.gz` 루트 또는 `DeckCraft.app`)이나 `DECKCRAFT_CLI`를 설정하세요.

- **macOS:** DMG에는 앱만 들어 있습니다. 별도의 `deckcraft-cli` zip을 풀고 `deckcraft-cli`를 `/usr/local/bin`으로 옮기세요(또는 `DECKCRAFT_CLI`로 지정). 처음 실행할 때 Apple 공증을 온라인으로 확인합니다.
- **Linux:** AppImage와 Flatpak에는 앱만 있고 `deckcraft-cli`는 없습니다. deb, rpm 또는 tar.gz를 사용하세요. 앱이 AppImage라면 `open_in_deckcraft`가 실행할 수 있도록 `DECKCRAFT_APP`을 설정하세요. GPU가 없는 서버에서 검증한 환경은 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`를 사용했습니다.

## 작동 방식

| 구성 요소 | 설명 |
| --- | --- |
| **DeckCraft 엔진** (`deckcraft-cli mcp`) | DeckCraft 자체 엔진: 레이아웃, 개체 틀, 텍스트, 도형, 그림, 차트, 표, 테마, 전환, 애니메이션과 PPTX / PDF / PNG / 개요 출력기. 작업마다 새로 **화면 없이** 시작되므로 DeckCraft 앱이나 열려 있는 프레젠테이션을 절대 건드리지 않습니다. |
| **MCP 서버** (Node.js) | 9개의 고수준 도구. 슬라이드 목록으로 프레젠테이션을 만듭니다: 레이아웃을 고르고, 개체 틀을 채우고, 글머리 기호 수준을 정하고, 그림·차트·표를 빈 콘텐츠 영역에 넣고(그림은 비율 유지), 빈 개체 틀을 지우고, 어두운 배경에서는 글자를 흰색으로 바꾸고, 모든 출력을 미리 확인하며, 확인용 **슬라이드 이미지**를 돌려줍니다. |
| **라이브 앱** (선택) | `open_in_deckcraft control=true`는 로컬 전용 제어 채널(포트 7990)로 앱을 시작하고, `run_deckcraft_commands live=true`가 앱을 조작합니다. 작업이 끝나면 앱을 닫으세요. |

## 도구

| 도구 | 기능 |
| --- | --- |
| `create_presentation` | 슬라이드(제목, 부제목, 한 열 또는 두 열의 수준별 글머리 기호, 그림, 차트, 표, 도형, 텍스트 상자, 노트, 배경, 전환, 글머리 기호 애니메이션) 또는 개요로 새 프레젠테이션 만들기; 테마, 색과 글꼴 구성, 16:9 또는 4:3, 슬라이드 번호, 바닥글, 속성 |
| `edit_presentation` | 프레젠테이션 하나, 목록 또는 폴더: 찾기 및 바꾸기(제목, 텍스트, 도형, 표 셀, 바닥글), 테마, 색과 글꼴 구성, 원하는 위치에 슬라이드 추가 또는 삭제, 노트, 전환, 번호와 바닥글; 새 사본으로 저장 |
| `convert_presentation` | 프레젠테이션 하나, 목록 또는 폴더 → pptx, pdf(슬라이드, 노트 페이지, 페이지당 1-9장 유인물), deckcraft, 슬라이드별 png / jpeg, 개요 |
| `get_presentation_info` | 레이아웃별 슬라이드, 모든 도형(id, 종류, 위치, 텍스트), 표, 차트, 노트, 전환과 애니메이션; 테마, 글꼴, 크기; 선택적으로 맞춤법과 접근성 검사 |
| `render_slides` | 슬라이드를 Claude에게 보여 주고 PNG로 저장 선택 가능 |
| `list_deckcraft_catalog` | 매개변수가 있는 226개 명령, 테마와 색 / 글꼴 구성, 레이아웃, 도형 프리셋, 전환, 애니메이션, 형식 |
| `run_deckcraft_commands` | 모든 엔진 명령과 `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`...를 한 세션에서 실행(`$steps[N].필드` 참조), 화면 없이 또는 라이브로 실행 후 저장 |
| `open_in_deckcraft` | DeckCraft 앱에서 프레젠테이션 열기(제어 채널 선택 가능) |
| `get_deckcraft_status` | 플랫폼, 설치, 버전, 명령, 테마, 앱 / 제어 포트 |

| | |
| --- | --- |
| **열기** | PowerPoint .pptx(.pptm, .potx 포함), .deckcraft; PNG, JPEG, GIF, BMP, WebP, SVG 삽입 |
| **저장** | pptx, pdf(슬라이드, 노트 페이지, 유인물), deckcraft, 슬라이드별 png / jpeg, 텍스트 개요 |

좌표는 슬라이드의 **포인트** 단위입니다(16:9 슬라이드는 960 × 540 pt). 위치를 지정하지 않은 그림, 차트, 표는 빈 콘텐츠 영역을 채웁니다. 테마: DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## 예시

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

## 요구 사항

- `deckcraft-cli`가 포함된 **DeckCraft**(**0.20.0**으로 검증), [플랫폼](#플랫폼) 참고
- Node.js ≥ 20 (`.mcpb`로 설치할 때는 Claude Desktop에 포함)

## 설치

### Claude Desktop (권장, 모든 플랫폼)

1. [최신 릴리스](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)에서 `deckcraft-mcp-server.mcpb`를 내려받습니다.
2. 두 번 클릭하거나 Claude Desktop → *설정 → 확장 프로그램*으로 끌어다 놓고 **설치**를 누릅니다.
3. 선택: DeckCraft가 표준 위치에 없다면 확장 프로그램 설정에서 해당 폴더나 `deckcraft-cli` 경로를 입력합니다.

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 마켓플레이스에서 **DeckCraft Bridge**를 설치하거나 `.mcpb`를 *MCP → 확장 프로그램 설치*에 끌어다 놓으세요.

### Codex (OpenAI)

**권장 — 마켓플레이스(업데이트 받음):** *플러그인 → 추가 → 마켓플레이스 추가*에서 소스 `jhonsu01/craft-marketplace`, 참조 `main`을 지정한 뒤 **Craft Bridges**에서 **DeckCraft Bridge**를 설치합니다([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). 마켓플레이스를 새로 고치면 새 버전이 설치됩니다. 또는 zip을 업로드합니다(Codex는 계정에 저장하고 같은 이름의 새 zip은 거부합니다):

1. [최신 릴리스](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest)에서 `deckcraft-mcp-server-<버전>-codex.zip`을 내려받습니다.
2. Codex에서 *플러그인 → 추가 → 새 플러그인*을 열고 zip을 선택한 뒤 **플러그인 추가**를 누릅니다.
3. Codex는 `node`로 서버를 시작하므로 `PATH`에 Node.js ≥ 20이 있어야 합니다. DeckCraft가 표준 위치에 없다면 `DECKCRAFT_DIR` 또는 `DECKCRAFT_CLI`를 시스템 환경 변수로 설정하세요(Codex에는 로컬 플러그인용 설정 화면이 없습니다).

### DeepSeek Harness

1. *Plugins → Add plugin*에서 `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server`를 입력하고 **Install**, 이어서 **Enable now**를 누릅니다.
2. Harness는 자체 MCP 클라이언트와 `node`(`PATH`에 Node.js ≥ 20 필요)로 서버를 시작합니다. 도구는 `mcp__deckcraft__<도구>`로 표시되고, 출력 파일은 Harness에서 열리는 카드로 표시됩니다.
3. Harness는 아직 플러그인을 자동으로 업데이트하지 않습니다. 업데이트하려면 플러그인을 제거한 뒤 같은 주소로 다시 설치하세요.

### Claude Code / 기타 MCP 클라이언트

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

## 설정

| 변수 | 의미 |
| --- | --- |
| `DECKCRAFT_DIR` | DeckCraft 폴더, 그 안의 실행 파일, `.tar.gz` 루트(`bin/` 포함) 또는 `DeckCraft.app`. 기본값: 자동 감지 |
| `DECKCRAFT_CLI` | `deckcraft-cli` / `deckcraft-cli.exe` 경로(`DECKCRAFT_DIR`보다 우선) |
| `DECKCRAFT_APP` | 데스크톱 앱이 다른 곳에 있을 때의 경로(예: Linux AppImage) |
| `DECKCRAFT_CONTROL_PORT` | 데스크톱 앱의 제어 포트(기본값 7990) |
| `DECKCRAFT_MCP_TIMEOUT` | 엔진 호출당 최대 초(기본값 3600) |

## 안전

- `overwrite: true`가 아니면 파일을 **절대 덮어쓰지 않습니다**: 폴더에서는 빈 이름(`_2`)을 쓰고, 이미 있는 `output_path`는 오류입니다. 입력 파일은 읽기만 하며, 편집한 파일은 새 사본(`_edited`)으로만 저장됩니다.
- 모든 경로는 절대 경로여야 합니다. 엔진은 화면 없이 실행되며, `live: true`가 아니면 DeckCraft 앱을 건드리지 않습니다.
- 모든 작업은 네트워크 접근 없이 로컬에서 실행됩니다. 작업마다 임시 폴더에서 전용 엔진을 사용하고, 끝나면 폴더를 삭제합니다.

## 개발

```bash
npm run build       # TypeScript + 단일 파일 번들(dist/bundle.cjs)
npm test            # 단위 테스트(Windows, macOS, Linux 경로 처리)
npm run test:e2e    # 실제 MCP stdio로 28개 엔드투엔드 검사(`E2E_LIVE=1`이면 30개, 합성 이미지)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 플러그인 zip
```

Docker에서 Linux 테스트(먼저 `deckcraft-<버전>-linux-x86_64.tar.gz`를 풀어 두세요):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 라이선스

Apache-2.0. DeckCraft의 저작권은 저작자(Storytold)에게 있으며 MIT 또는 Apache-2.0으로 제공됩니다.
이 프로젝트는 DeckCraft 또는 Storytold와 관련이 없으며 이들의 보증을 받지 않았습니다. PowerPoint은(는) Microsoft의 상표입니다.
