<p align="center"><img src="icon.png" width="120" alt="Ícone do DeckCraft Bridge"></p>

<h1 align="center">DeckCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deixe o Claude fazer apresentações com o <b>DeckCraft</b> instalado no seu computador — <b>Windows, macOS e Linux</b>:<br>
  slides com tópicos, imagens, gráficos, tabelas e anotações, temas e transições, PowerPoint pptx, pdf, imagens dos slides e estruturas de tópicos.
</p>

---

## Por quê

[DeckCraft](https://github.com/storytold/deckcraft) é um aplicativo de apresentações de código aberto no estilo do PowerPoint, com uma CLI sem interface (`deckcraft-cli`), 226 comandos, oito temas, importação e exportação de PowerPoint `.pptx` e um modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) transforma esse motor em **ferramentas de arquivo de entrada / arquivo de saída** para o Claude, para você pedir coisas como:

> *"Faça uma apresentação de 6 slides com um gráfico de vendas e uma tabela por região, em PPTX e PDF."*
> *"Transforme esta estrutura de tópicos em slides com o tema Harbor, números de slide e anotações do orador."*
> *"Em todas as apresentações de `D:\Apresentações`, troque 'ACME Ltda.' por 'ACME S.A.' e adicione um rodapé."*
> *"Exporte esta apresentação como páginas de anotações e como um PNG por slide."*
> *"Leia este pptx e resuma o que diz cada slide."*

Irmão de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server) e [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Pacote do DeckCraft a instalar | Onde o servidor o encontra (sem configuração) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portátil | `C:\Program Files\DeckCraft`, `C:\Program Files\ArtCraft\DeckCraft`, `%LOCALAPPDATA%\Programs\DeckCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/deckcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sem interface) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (o app) **mais** `deckcraft-cli-<versão>-macos-universal.zip` | `/Applications/DeckCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Suportado, ainda não testado em um Mac |

Todos os downloads: [versões do DeckCraft](https://github.com/storytold/deckcraft/releases) (também há um tar.gz para FreeBSD; aponte `DECKCRAFT_DIR` para ele). Em qualquer outro lugar: defina `DECKCRAFT_DIR` (pasta, raiz do `.tar.gz` ou `DeckCraft.app`) ou `DECKCRAFT_CLI`.

- **macOS:** o DMG contém só o app. Descompacte o zip separado do `deckcraft-cli` e mova `deckcraft-cli` para `/usr/local/bin` (ou aponte `DECKCRAFT_CLI` para ele). A primeira execução verifica online a notarização da Apple.
- **Linux:** o AppImage e o Flatpak contêm só o app, não o `deckcraft-cli`; use o deb, o rpm ou o tar.gz. Para um app AppImage, defina `DECKCRAFT_APP` para que `open_in_deckcraft` possa abri-lo. Em um servidor sem GPU, a configuração verificada usou `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Como funciona

| Parte | O que é |
| --- | --- |
| **Motor do DeckCraft** (`deckcraft-cli mcp`) | O próprio motor do DeckCraft: layouts, espaços reservados, texto, formas, imagens, gráficos, tabelas, temas, transições, animações e os gravadores PPTX / PDF / PNG / tópicos. Iniciado do zero e **sem interface** a cada tarefa, então nunca mexe no app do DeckCraft nem em uma apresentação aberta. |
| **Servidor MCP** (Node.js) | 9 ferramentas de alto nível. Monta apresentações a partir de uma lista de slides: escolhe o layout, preenche os espaços reservados, aplica os níveis dos tópicos, coloca a imagem, o gráfico ou a tabela na área de conteúdo livre (imagens em proporção), remove espaços vazios, deixa o texto branco em fundos escuros, verifica cada saída antes e devolve **imagens dos slides** para conferir. |
| **App ao vivo** (opcional) | `open_in_deckcraft control=true` abre o app com seu canal de controle apenas local (porta 7990) e `run_deckcraft_commands live=true` o controla. Feche o app ao terminar. |

## Ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `create_presentation` | Uma nova apresentação a partir de slides (título, subtítulo, tópicos com níveis em uma ou duas colunas, imagem, gráfico, tabela, formas, caixas de texto, anotações, fundo, transição, animação dos tópicos) ou de uma estrutura de tópicos; tema, esquemas de cor e fonte, 16:9 ou 4:3, números de slide, rodapé, propriedades |
| `edit_presentation` | Uma apresentação, uma lista ou uma pasta: localizar e substituir (títulos, texto, formas, células de tabela, rodapés), tema, esquemas de cor e fonte, slides adicionados em qualquer posição ou excluídos, anotações, transições, números e rodapé; salvo como nova cópia |
| `convert_presentation` | Uma apresentação, uma lista ou uma pasta → pptx, pdf (slides, páginas de anotações, folhetos de 1 a 9 por página), deckcraft, png / jpeg por slide, tópicos |
| `get_presentation_info` | Slides com layout, cada forma (id, tipo, caixa, texto), tabelas, gráficos, anotações, transições e animações; tema, fontes, tamanho; revisão opcional de ortografia e acessibilidade |
| `render_slides` | Slides mostrados ao Claude e opcionalmente salvos como PNG |
| `list_deckcraft_catalog` | 226 comandos com parâmetros, temas e esquemas de cor / fonte, layouts, formas predefinidas, transições, animações, formatos |
| `run_deckcraft_commands` | Quaisquer comandos do motor mais `add_slide`, `add_shape`, `insert_chart`, `inspect_slide`... em uma sessão (referências `$steps[N].campo`), sem interface ou ao vivo, e depois salvar |
| `open_in_deckcraft` | Abre apresentações no app DeckCraft, opcionalmente com o canal de controle |
| `get_deckcraft_status` | Plataforma, instalação, versão, comandos, temas, app / porta de controle |

| | |
| --- | --- |
| **Abre** | PowerPoint .pptx (também .pptm, .potx), .deckcraft; insere PNG, JPEG, GIF, BMP, WebP e SVG |
| **Salva** | pptx, pdf (slides, páginas de anotações, folhetos), deckcraft, png / jpeg por slide, tópicos em texto |

As coordenadas são **pontos** do slide (um 16:9 mede 960 × 540 pt); imagem, gráfico ou tabela sem caixa ocupa a área de conteúdo livre. Temas: DeckCraft, Harbor, Ember, Meadow, Nocturne, Paper, Coral Reef, Slate.

## Exemplo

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

- **DeckCraft** com `deckcraft-cli` (testado com **0.20.0**); veja [Plataformas](#plataformas)
- Node.js ≥ 20 (incluído no Claude Desktop para instalações `.mcpb`)

## Instalação

### Claude Desktop (recomendado, todas as plataformas)

1. Baixe `deckcraft-mcp-server.mcpb` da [versão mais recente](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. Dê um clique duplo (ou arraste para o Claude Desktop → *Configurações → Extensões*) e clique em **Instalar**.
3. Opcional: se o DeckCraft não estiver em um local padrão, informe a pasta dele ou o caminho do `deckcraft-cli` nas configurações da extensão.

### Sunsam Code

Instale o **DeckCraft Bridge** pelo marketplace do [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou solte o `.mcpb` em *MCP → Instalar extensão*.

### Codex (OpenAI)

**Recomendado — o marketplace (recebe atualizações):** *Plugins → Adicionar → Adicionar marketplace*, origem `jhonsu01/craft-marketplace`, referência `main`, e instale o **DeckCraft Bridge** em **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). As novas versões chegam ao atualizar o marketplace. Ou envie o zip (o Codex o guarda na sua conta e recusa um zip mais novo com o mesmo nome):

1. Baixe `deckcraft-mcp-server-<versão>-codex.zip` da [versão mais recente](https://github.com/jhonsu01/deckcraft-mcp-server/releases/latest).
2. No Codex: *Plugins → Adicionar → Novo plugin*, escolha o zip e clique em **Adicionar plugin**.
3. O Codex inicia o servidor com `node`, então o Node.js ≥ 20 precisa estar no `PATH`. Se o DeckCraft não estiver em um local padrão, defina `DECKCRAFT_DIR` ou `DECKCRAFT_CLI` como variáveis de ambiente do sistema (o Codex não tem formulário de configuração para plugins locais).

### DeepSeek Harness

1. *Plugins → Add plugin*, digite `github:jhonsu01/craft-marketplace#path:/plugins/deckcraft-mcp-server` e clique em **Install** e depois em **Enable now**.
2. O Harness inicia o servidor com seu próprio cliente MCP e `node` (Node.js ≥ 20 no `PATH`); as ferramentas aparecem como `mcp__deckcraft__<ferramenta>` e os arquivos de saída como cartões que abrem no Harness.
3. O Harness ainda não atualiza plugins sozinho: para atualizar, desinstale o plugin e instale-o de novo com o mesmo endereço.

### Claude Code / outros clientes MCP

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

## Configuração

| Variável | Significado |
| --- | --- |
| `DECKCRAFT_DIR` | Pasta do DeckCraft, um de seus executáveis, a raiz de um `.tar.gz` (com `bin/`) ou `DeckCraft.app`. Padrão: detecção automática |
| `DECKCRAFT_CLI` | Caminho do `deckcraft-cli` / `deckcraft-cli.exe` (tem prioridade sobre `DECKCRAFT_DIR`) |
| `DECKCRAFT_APP` | Caminho do app de desktop quando ele está em outro lugar (ex.: um AppImage no Linux) |
| `DECKCRAFT_CONTROL_PORT` | Porta de controle do app de desktop (padrão 7990) |
| `DECKCRAFT_MCP_TIMEOUT` | Máximo de segundos por chamada ao motor (padrão 3600) |

## Segurança

- Os arquivos **nunca são sobrescritos** sem `overwrite: true`: em pastas é usado um nome livre (`_2`) e um `output_path` existente é um erro. As entradas são apenas lidas; um arquivo editado é salvo só como nova cópia (`_edited`).
- Todos os caminhos devem ser absolutos. O motor roda sem interface e nunca mexe no app do DeckCraft, a menos que `live: true`.
- Tudo roda localmente, sem acesso à rede. Cada tarefa usa um motor privado em uma pasta temporária que é apagada no final.

## Desenvolvimento

```bash
npm run build       # TypeScript + bundle de arquivo único (dist/bundle.cjs)
npm test            # testes unitários (lógica de caminhos de Windows, macOS e Linux)
npm run test:e2e    # 28 verificações de ponta a ponta (30 com `E2E_LIVE=1`) via MCP stdio real (imagem sintética)
npm run pack:mcpb   # deckcraft-mcp-server.mcpb
npm run pack:codex  # zip do plugin para Codex / DeepSeek Harness
```

Teste de Linux no Docker (descompacte antes `deckcraft-<versão>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/caminho/para/deckcraft-0.20.0-linux-x86_64:/opt/deckcraft:ro" -e DECKCRAFT_DIR=/opt/deckcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licença

Apache-2.0. O DeckCraft é © de seus autores (Storytold), MIT ou Apache-2.0.
Este projeto não é afiliado nem endossado pelo DeckCraft ou pela Storytold. PowerPoint é uma marca da Microsoft.
