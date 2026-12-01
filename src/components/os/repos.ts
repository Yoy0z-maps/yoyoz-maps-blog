import { l3 } from "./i18n";
import { EXPO_PCM_STREAM_TREE, GRAPHNODE_APP_TREE, REACT_LIQUID_GLASS_TREE } from "./repoTrees";
import type { FsNode, L3 } from "./types";

/**
 * Desktop project folders that mirror three GitHub repositories. Only the
 * README is written out in full (rewritten for visitors); other files are
 * short previews, plus a few small public files copied as-is.
 */

type RepoSpec = {
  id: string;
  url: string;
  /** Private repositories get no GitHub link and no source excerpts. */
  private?: boolean;
  tree: string;
  readme: L3;
  /** Real (or lightly trimmed) contents for selected files. */
  files?: Record<string, string>;
  /** One-line descriptions shown in preview stubs. */
  notes?: Record<string, string>;
};

const GH = "https://github.com/Yoy0z-maps";

const mit = (year: number) => `MIT License

Copyright (c) ${year} John Han

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;

/* ================================ GraphNode ================================ */

const GN_ARCH = `\`\`\`
┌──────────────── Renderer (src/) ─────────────────┐
│ React 19 · Zustand · React Query · Tiptap        │
│ managers/ -> repo · outbox · sync worker         │
└───────────────────────┬──────────────────────────┘
                        │ window.graphnodeAPI (contextBridge)
┌───────────────────────v──────────────────────────┐
│ Preload (electron/preload/bridges)               │
└───────────────────────┬──────────────────────────┘
                        │ IPC
┌───────────────────────v──────────────────────────┐
│ Main (electron/main)                             │
│ SQLite · keytar · OpenAI · MCP · Sentry          │
└───────────────────────┬──────────────────────────┘
                        │ ~/.graphnode/graphnode.db
                  ┌─────v─────┐
                  │ apps/cli  │
                  └───────────┘
\`\`\``;

const GN_TREE = (c: {
  cli: string;
  main: string;
  preload: string;
  paths: string;
  storage: string;
  components: string;
  managers: string;
  routes: string;
  store: string;
  e2e: string;
  docs: string;
}) => `\`\`\`
graphnode-app/
├── apps/cli/          # ${c.cli}
├── electron/
│   ├── main/          # ${c.main}
│   └── preload/       # ${c.preload}
├── packages/
│   ├── paths/         # ${c.paths}
│   └── storage/       # ${c.storage}
├── src/
│   ├── components/    # ${c.components}
│   ├── managers/      # ${c.managers}
│   ├── routes/        # ${c.routes}
│   ├── store/         # ${c.store}
│   └── utils/
├── e2e/               # ${c.e2e}
└── docs/              # ${c.docs}
\`\`\``;

const GRAPHNODE_README = l3(
  `# 🧩 GraphNode

> AI와 나눈 대화와 노트를 **지식 그래프**로 연결해 주는 크로스 플랫폼 데스크탑 앱
> TACO 4기 프로젝트 · Electron + React + TypeScript

| | |
|---|---|
| **종류** | 데스크탑 앱 (macOS · Windows) + CLI |
| **담당** | 프론트엔드 · 데스크탑 클라이언트 |
| **스택** | Electron · React 19 · Vite · Zustand · React Query · SQLite |
| **언어** | 한국어 · English · 中文 · 日本語 |
| **저장소** | 🔒 비공개 (구조만 공개) |

## 어떤 앱인가요?

ChatGPT·Claude 같은 AI와 나눈 대화, 직접 쓴 마크다운 노트를 한곳에 모으고
그 사이의 관계를 **2D / 3D 그래프**로 보여 주어 생각을 이어 주는 앱입니다.

- 💬 **채팅** — 여러 AI 모델과 대화하고 스레드로 관리
- 📝 **노트** — Tiptap 기반 마크다운 에디터 (노트 링크, 표, 체크리스트, 코드 블록)
- 🕸️ **그래프 시각화** — 대화와 노트를 임베딩해 주제별로 묶고 2D·3D로 탐색
- 🔬 **Microscope** — 그래프의 노드를 골라 AI 에이전트가 깊이 분석
- 🔎 **RAG 검색** — 의미 기반으로 노트와 대화를 검색
- 🔌 **MCP 연동** — Notion, Google Calendar, 파일 시스템을 에이전트 도구로 연결
- 📦 **오프라인 우선** — 로컬 SQLite에 먼저 저장하고 Outbox로 서버와 동기화
- ⌨️ **CLI** — 데스크탑 앱과 같은 DB를 읽고 쓰는 \`graphnode\` 명령줄 도구

## 아키텍처

${GN_ARCH}

- **보안 경계** — Renderer는 Node API에 직접 접근하지 않고 \`contextBridge\`로 노출한 API만 씁니다. OpenAI 호출, 키 저장(keytar), 파일·SQLite 접근은 모두 Main 프로세스에서 실행됩니다.
- **Outbox 패턴** — 노트·폴더·스레드 변경은 SQLite에 저장되는 동시에 outbox에 쌓이고, sync 워커가 재시도(backoff)와 병합(coalescing)을 거쳐 서버에 반영합니다.
- **모노레포** — \`apps/cli\`, \`packages/storage\`, \`packages/paths\`를 npm workspaces로 묶어 앱과 CLI가 스토리지 코드를 공유합니다.

## 기술 스택

| 구분 | 기술 |
|---|---|
| Renderer | React 19, TypeScript, Vite, React Router, Tailwind CSS |
| Desktop | Electron, electron-builder, 공증(notarize) |
| 데이터 | SQLite (\`node:sqlite\`), Outbox 동기화, (레거시) Dexie · IndexedDB |
| 상태 관리 | Zustand, React Query |
| 에디터 · 시각화 | Tiptap, highlight.js, d3-force, three.js |
| 품질 | Jest, Playwright (E2E), Sentry |
| 다국어 | i18next (ko / en / zh / ja) |

## 폴더 구조

${GN_TREE({
  cli: "graphnode CLI",
  main: "메인 프로세스 · IPC · SQLite · MCP",
  preload: "Renderer ↔ Main 브릿지",
  paths: "CLI · 홈 경로 유틸",
  storage: "SQLite 스키마 · 마이그레이션",
  components: "UI (notes, visualize, settings …)",
  managers: "repo · outbox · sync · storage 어댑터",
  routes: "Home · Chat · Note · Visualize …",
  store: "Zustand 스토어",
  e2e: "Playwright 테스트",
  docs: "아키텍처 · 동기화 · 테스트 문서",
})}

## 처음 읽어 볼 파일

1. \`src/App.tsx\` — 부팅 시 동기화 · 설정 · 알림 초기화
2. \`src/managers/noteRepo.ts\` — 노트 CRUD와 outbox 적재
3. \`src/managers/syncWorker.ts\` — 서버 동기화 루프
4. \`electron/main/main.ts\` — Electron 진입점
5. \`docs/architecture.md\` — 전체 구조 문서

---

> 💡 이 폴더는 실제 저장소의 디렉토리 구조를 옮겨 온 **미리보기**입니다. 저장소가 비공개라 소스 코드는 들어 있지 않아요.
`,
  `# 🧩 GraphNode

> A cross-platform desktop app that links your AI conversations and notes into a **knowledge graph**
> TACO 4th cohort project · Electron + React + TypeScript

| | |
|---|---|
| **Type** | Desktop app (macOS · Windows) + CLI |
| **My part** | Front-end · desktop client |
| **Stack** | Electron · React 19 · Vite · Zustand · React Query · SQLite |
| **Languages** | 한국어 · English · 中文 · 日本語 |
| **Repository** | 🔒 Private (structure only) |

## What is it?

GraphNode gathers the conversations you've had with AIs like ChatGPT and Claude,
together with your own Markdown notes, and shows how they relate as a **2D / 3D graph**.

- 💬 **Chat** — talk to several AI models and keep conversations as threads
- 📝 **Notes** — a Tiptap-based Markdown editor (note links, tables, checklists, code blocks)
- 🕸️ **Graph view** — embeds conversations and notes, clusters them by topic and lets you explore in 2D or 3D
- 🔬 **Microscope** — pick a node and let an AI agent analyse it in depth
- 🔎 **RAG search** — semantic search across notes and chats
- 🔌 **MCP integrations** — Notion, Google Calendar and the file system as agent tools
- 📦 **Offline first** — writes go to local SQLite first and sync to the server through an outbox
- ⌨️ **CLI** — a \`graphnode\` command-line tool that reads and writes the same database

## Architecture

${GN_ARCH}

- **Security boundary** — the renderer never touches Node APIs; it only sees what \`contextBridge\` exposes. OpenAI calls, key storage (keytar), file and SQLite access all run in the main process.
- **Outbox pattern** — note, folder and thread changes are written to SQLite and queued in an outbox; a sync worker pushes them to the server with backoff and coalescing.
- **Monorepo** — \`apps/cli\`, \`packages/storage\` and \`packages/paths\` are npm workspaces, so the app and the CLI share the storage code.

## Tech stack

| Area | Tech |
|---|---|
| Renderer | React 19, TypeScript, Vite, React Router, Tailwind CSS |
| Desktop | Electron, electron-builder, notarization |
| Data | SQLite (\`node:sqlite\`), outbox sync, (legacy) Dexie · IndexedDB |
| State | Zustand, React Query |
| Editor · graphs | Tiptap, highlight.js, d3-force, three.js |
| Quality | Jest, Playwright (E2E), Sentry |
| i18n | i18next (ko / en / zh / ja) |

## Project layout

${GN_TREE({
  cli: "graphnode CLI",
  main: "main process · IPC · SQLite · MCP",
  preload: "renderer ↔ main bridges",
  paths: "CLI / home path utils",
  storage: "SQLite schema · migrations",
  components: "UI (notes, visualize, settings …)",
  managers: "repos · outbox · sync · adapters",
  routes: "Home · Chat · Note · Visualize …",
  store: "Zustand stores",
  e2e: "Playwright tests",
  docs: "architecture · sync · testing docs",
})}

## Good files to start with

1. \`src/App.tsx\` — boot-time sync, settings and notifications
2. \`src/managers/noteRepo.ts\` — note CRUD and outbox writes
3. \`src/managers/syncWorker.ts\` — the server sync loop
4. \`electron/main/main.ts\` — Electron entry point
5. \`docs/architecture.md\` — the architecture write-up

---

> 💡 This folder mirrors the real repository's directory layout as a **preview**. The repository is private, so no source code is included.
`,
  `# 🧩 GraphNode

> 把与 AI 的对话和笔记连接成**知识图谱**的跨平台桌面应用
> TACO 第 4 期项目 · Electron + React + TypeScript

| | |
|---|---|
| **类型** | 桌面应用（macOS · Windows）+ CLI |
| **负责** | 前端 · 桌面客户端 |
| **技术栈** | Electron · React 19 · Vite · Zustand · React Query · SQLite |
| **语言** | 한국어 · English · 中文 · 日本語 |
| **仓库** | 🔒 私有（仅公开结构） |

## 这是什么应用？

GraphNode 把你与 ChatGPT、Claude 等 AI 的对话以及自己写的 Markdown 笔记汇集在一起，
并用 **2D / 3D 图谱**展示它们之间的关系，帮助你把想法串联起来。

- 💬 **聊天** — 与多个 AI 模型对话，并以线程管理
- 📝 **笔记** — 基于 Tiptap 的 Markdown 编辑器（笔记链接、表格、清单、代码块）
- 🕸️ **图谱可视化** — 对对话和笔记做向量嵌入，按主题聚类，并以 2D·3D 浏览
- 🔬 **Microscope** — 选中图谱中的节点，由 AI 代理深入分析
- 🔎 **RAG 搜索** — 基于语义搜索笔记和对话
- 🔌 **MCP 集成** — 将 Notion、Google 日历、文件系统作为代理工具
- 📦 **离线优先** — 先写入本地 SQLite，再通过 Outbox 与服务器同步
- ⌨️ **CLI** — 与桌面应用共用同一数据库的 \`graphnode\` 命令行工具

## 架构

${GN_ARCH}

- **安全边界** — 渲染进程不直接访问 Node API，只使用 \`contextBridge\` 暴露的接口。OpenAI 调用、密钥存储（keytar）、文件与 SQLite 访问都在主进程中执行。
- **Outbox 模式** — 笔记、文件夹、线程的修改写入 SQLite 的同时进入 outbox，由同步 worker 通过重试（backoff）与合并（coalescing）推送到服务器。
- **Monorepo** — \`apps/cli\`、\`packages/storage\`、\`packages/paths\` 通过 npm workspaces 组织，应用与 CLI 共享存储代码。

## 技术栈

| 分类 | 技术 |
|---|---|
| 渲染进程 | React 19, TypeScript, Vite, React Router, Tailwind CSS |
| 桌面 | Electron, electron-builder, 公证（notarize） |
| 数据 | SQLite（\`node:sqlite\`）、Outbox 同步、（旧版）Dexie · IndexedDB |
| 状态管理 | Zustand, React Query |
| 编辑器 · 可视化 | Tiptap, highlight.js, d3-force, three.js |
| 质量 | Jest, Playwright（E2E）, Sentry |
| 国际化 | i18next（ko / en / zh / ja） |

## 目录结构

${GN_TREE({
  cli: "graphnode CLI",
  main: "主进程 · IPC · SQLite · MCP",
  preload: "渲染进程 ↔ 主进程桥接",
  paths: "CLI · 主目录路径工具",
  storage: "SQLite 模式 · 迁移",
  components: "UI（notes、visualize、settings …）",
  managers: "repo · outbox · 同步 · 存储适配器",
  routes: "Home · Chat · Note · Visualize …",
  store: "Zustand 状态",
  e2e: "Playwright 测试",
  docs: "架构 · 同步 · 测试文档",
})}

## 推荐先看的文件

1. \`src/App.tsx\` — 启动时的同步、设置与通知初始化
2. \`src/managers/noteRepo.ts\` — 笔记 CRUD 与 outbox 写入
3. \`src/managers/syncWorker.ts\` — 服务器同步循环
4. \`electron/main/main.ts\` — Electron 入口
5. \`docs/architecture.md\` — 整体架构文档

---

> 💡 此文件夹按真实仓库的目录结构制作，仅供**预览**。仓库为私有，因此不包含源代码。
`,
);

const GRAPHNODE_NOTES: Record<string, string> = {
  "src/App.tsx": "Boot-time setup: settings, startup pull sync, SSE notifications, onboarding.",
  "src/main.tsx": "Starts the outbox sync loop, initialises i18n and renders <App />.",
  "src/queryClient.ts": "Shared React Query client, also used outside components.",
  "src/apiClient.ts": "HTTP client for the GraphNode server API.",
  "src/managers/noteRepo.ts": "Create / update / move / delete notes and enqueue outbox entries.",
  "src/managers/folderRepo.ts": "Folder CRUD backed by SQLite + outbox.",
  "src/managers/threadRepo.ts": "Local chat thread CRUD.",
  "src/managers/trashRepo.ts": "Trash: soft-delete, restore and purge.",
  "src/managers/outboxRepo.ts": "Outbox queue persisted in SQLite.",
  "src/managers/syncWorker.ts": "Pushes outbox entries to the server with backoff and coalescing.",
  "src/managers/pullWorker.ts": "Pulls the latest server state into SQLite.",
  "src/managers/startSyncLoop.ts": "Schedules the push/pull sync loop.",
  "src/managers/notificationClient.ts": "SSE client for long-running job notifications.",
  "src/managers/embeddingModelManager.ts": "Downloads and manages the local embedding model.",
  "src/routes/Visualize.tsx": "Graph generation and 2D / 3D visualisation screen.",
  "src/routes/MicroscopePage.tsx": "Microscope workspaces: browse and request node analysis.",
  "src/routes/Note.tsx": "Markdown note screen.",
  "src/routes/Chat.tsx": "Chat screen layout.",
  "src/components/notes/MarkdownEditor.tsx": "Tiptap-based Markdown editor.",
  "src/components/visualize/Graph2D.tsx": "2D force-directed graph renderer.",
  "src/components/visualize/Graph3D.tsx": "3D graph renderer (three.js).",
  "src/components/settings/MCPPanel.tsx": "Manage built-in and custom MCP servers.",
  "src/components/settings/DataPrivacyPanel.tsx": "Import / export, CLI install, data deletion.",
  "electron/main/main.ts": "Electron entry: splash window, renderer URL, IPC registration.",
  "electron/main/sqlite/outbox.ts": "Outbox table access from the main process.",
  "electron/main/sqlite/startupSync.ts": "Startup pull sync into SQLite.",
  "electron/main/mcp/MCPManager.ts": "Starts, stops and routes calls to MCP servers.",
  "electron/preload/preload.ts": "Exposes window.graphnodeAPI through contextBridge.",
  "packages/storage/src/sqlite-schema.sql": "SQLite schema shared by the app and the CLI.",
  "packages/storage/src/sqlite-migrations.ts": "Compatibility migrations run when the DB opens.",
  "apps/cli/src/index.js": "graphnode CLI entry point.",
};

const GRAPHNODE_PACKAGE = `{
  "name": "graphnode_front",
  "version": "1.0.2",
  "description": "TACO 4기 GraphNode의 프론트앤드 코드입니다.",
  "private": true,
  "type": "module",
  "main": "dist-electron/main.js",
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "jest",
    "e2e": "playwright test",
    "graphnode": "node apps/cli/src/index.js",
    "dist": "npm run graphnode:bundle && vite build && electron-builder"
  }
}
`;

/* ============================ react-liquid-glass ============================ */

const LG_USAGE = (title: string, body: string) => `\`\`\`tsx
import { LiquidGlass } from "@yoy0z-maps/react-liquid-glass";
import "@yoy0z-maps/react-liquid-glass/index.css";

export default function Card() {
  return (
    <LiquidGlass width={260} height={220} borderRadius={32}>
      <h1>${title}</h1>
      <p>${body}</p>
    </LiquidGlass>
  );
}
\`\`\``;

const LG_DIAGRAM = `\`\`\`
┌──────────── wrapper ────────────┐
│ ~~~~~~ top edge (SVG filter) ~~ │
│ ~ ┌─────────────────────────┐ ~ │
│ ~ │  inner panel            │ ~ │
│ ~ │  backdrop-filter: blur  │ ~ │  <- children
│ ~ └─────────────────────────┘ ~ │
│ ~~~~ bottom edge (SVG filter) ~ │
└─────────────────────────────────┘
\`\`\``;

const LG_PROPS = (h: [string, string, string, string], d: string[]) => `| ${h.join(" | ")} |
|---|---|---|---|
| \`width\` | \`number\` | \`420\` | ${d[0]} |
| \`height\` | \`number\` | \`420\` | ${d[1]} |
| \`borderRadius\` | \`number \\| string\` | \`40\` | ${d[2]} |
| \`className\` · \`style\` | — | — | ${d[3]} |
| \`innerClassName\` · \`innerStyle\` | — | — | ${d[4]} |
| \`children\` | \`ReactNode\` | — | ${d[5]} |`;

const LG_TREE = (a: string, b: string, c: string) => `\`\`\`
react-liquid-glass/
├── src/
│   ├── index.tsx    # ${a}
│   └── index.css    # ${b}
├── dist/            # ${c}
├── package.json
└── tsconfig.json
\`\`\``;

const LIQUID_README = l3(
  `# 💧 react-liquid-glass

> CSS와 SVG 필터만으로 **Liquid Glass** 느낌의 유리 카드를 만드는 가벼운 React 컴포넌트

| | |
|---|---|
| **패키지** | [\`@yoy0z-maps/react-liquid-glass\`](https://www.npmjs.com/package/@yoy0z-maps/react-liquid-glass) |
| **버전** | 1.0.1 · MIT |
| **의존성** | 없음 (peer: React 18+) |
| **빌드** | tsup — ESM + CJS + 타입 선언 |

👉 **[라이브 플레이그라운드에서 직접 끌어 보기](/npm/liquid-glass)**

## 어떻게 동작하나요?

WebGL이나 canvas 없이 브라우저 기본 기능만 씁니다.

1. **가장자리 굴절** — \`feTurbulence\` + \`feDisplacementMap\` 필터를 거친 얇은 띠 4개가 테두리 뒤 배경을 일그러뜨려 유리의 두께감을 만듭니다.
2. **변위 맵** — 빨강(가로)·파랑(세로) 그라데이션 SVG를 변위 맵으로 써서 가장자리로 갈수록 굴절이 강해집니다.
3. **반투명 패널** — 가운데는 \`backdrop-filter: blur()\`로 뒤쪽을 흐리게 비춥니다.
4. **한 번만 주입** — 필터 정의(\`<svg><defs>\`)는 문서당 한 번만 삽입되어 여러 개를 띄워도 가볍습니다.

${LG_DIAGRAM}

## 설치

\`\`\`bash
npm install @yoy0z-maps/react-liquid-glass
\`\`\`

## 사용법

${LG_USAGE("Liquid Glass", "유리 패널 안에 렌더링되는 콘텐츠")}

> 드래그 기능은 일부러 넣지 않았어요. 원하는 제스처 라이브러리로 감싸 움직여 보면 굴절 효과가 가장 잘 보입니다.

## Props

${LG_PROPS(["Prop", "타입", "기본값", "설명"], [
  "카드 너비 (최대 `90vw`)",
  "카드 높이 (최대 `90vw`)",
  "바깥 모서리 반경",
  "바깥 래퍼에 적용",
  "안쪽 콘텐츠 영역에 적용",
  "유리 안에 넣을 내용",
])}

## 브라우저 지원

| 브라우저 | 지원 | 비고 |
|---|---|---|
| Chrome / Edge | ✅ 완전 지원 | 가장 좋은 결과 |
| Safari | ⚠️ 부분 | blur는 OK, SVG 필터 표현이 약간 다름 |
| Firefox | ⚠️ 부분 | \`backdrop-filter\` 설정 필요 |

## 폴더 구조

${LG_TREE("LiquidGlass 컴포넌트 + SVG 필터 주입", "래퍼 · 가장자리 · 내부 패널 스타일", "tsup 빌드 결과 (esm · cjs · d.ts · css)")}
`,
  `# 💧 react-liquid-glass

> A lightweight React component that recreates a **liquid glass** card with nothing but CSS and SVG filters

| | |
|---|---|
| **Package** | [\`@yoy0z-maps/react-liquid-glass\`](https://www.npmjs.com/package/@yoy0z-maps/react-liquid-glass) |
| **Version** | 1.0.1 · MIT |
| **Dependencies** | None (peer: React 18+) |
| **Build** | tsup — ESM + CJS + type declarations |

👉 **[Drag it around in the live playground](/npm/liquid-glass)**

## How it works

No WebGL, no canvas — just what the browser already has.

1. **Refracted edges** — four thin strips run through \`feTurbulence\` + \`feDisplacementMap\` and distort the background behind the border, which gives the glass its thickness.
2. **Displacement map** — red (horizontal) and blue (vertical) gradient SVGs act as the displacement map, so refraction grows toward the edges.
3. **Frosted panel** — the centre uses \`backdrop-filter: blur()\`.
4. **Injected once** — the filter definitions (\`<svg><defs>\`) are added once per document, so many cards stay cheap.

${LG_DIAGRAM}

## Install

\`\`\`bash
npm install @yoy0z-maps/react-liquid-glass
\`\`\`

## Usage

${LG_USAGE("Liquid Glass", "Content rendered inside the glass panel")}

> Dragging is intentionally left out. Wrap the card with any gesture library and move it around to really see the refraction.

## Props

${LG_PROPS(["Prop", "Type", "Default", "Description"], [
  "Card width (clamped to `90vw`)",
  "Card height (clamped to `90vw`)",
  "Outer corner radius",
  "Applied to the outer wrapper",
  "Applied to the inner content area",
  "Anything to render inside the glass",
])}

## Browser support

| Browser | Support | Notes |
|---|---|---|
| Chrome / Edge | ✅ Full | Best rendering |
| Safari | ⚠️ Partial | Blur is fine, SVG filters differ slightly |
| Firefox | ⚠️ Partial | Needs \`backdrop-filter\` enabled |

## Project layout

${LG_TREE("LiquidGlass component + SVG filter injection", "wrapper · edge · inner panel styles", "tsup output (esm · cjs · d.ts · css)")}
`,
  `# 💧 react-liquid-glass

> 只用 CSS 和 SVG 滤镜实现 **Liquid Glass（液态玻璃）** 卡片的轻量 React 组件

| | |
|---|---|
| **包名** | [\`@yoy0z-maps/react-liquid-glass\`](https://www.npmjs.com/package/@yoy0z-maps/react-liquid-glass) |
| **版本** | 1.0.1 · MIT |
| **依赖** | 无（peer：React 18+） |
| **构建** | tsup — ESM + CJS + 类型声明 |

👉 **[在在线演示中拖动试试](/npm/liquid-glass)**

## 原理

不用 WebGL，也不用 canvas，只依赖浏览器自带的能力。

1. **边缘折射** — 4 条经过 \`feTurbulence\` + \`feDisplacementMap\` 滤镜的细条扭曲边框后面的背景，营造玻璃的厚度感。
2. **位移贴图** — 用红色（水平）和蓝色（垂直）渐变 SVG 作为位移贴图，越靠近边缘折射越强。
3. **半透明面板** — 中间部分用 \`backdrop-filter: blur()\` 模糊背景。
4. **只注入一次** — 滤镜定义（\`<svg><defs>\`）每个文档只插入一次，同时显示多个也很轻量。

${LG_DIAGRAM}

## 安装

\`\`\`bash
npm install @yoy0z-maps/react-liquid-glass
\`\`\`

## 用法

${LG_USAGE("Liquid Glass", "渲染在玻璃面板中的内容")}

> 故意没有内置拖动功能。用任意手势库包裹后拖动，最能体会折射效果。

## Props

${LG_PROPS(["Prop", "类型", "默认值", "说明"], [
  "卡片宽度（最大 `90vw`）",
  "卡片高度（最大 `90vw`）",
  "外层圆角半径",
  "作用于外层容器",
  "作用于内部内容区域",
  "放在玻璃中的内容",
])}

## 浏览器支持

| 浏览器 | 支持 | 备注 |
|---|---|---|
| Chrome / Edge | ✅ 完全支持 | 效果最佳 |
| Safari | ⚠️ 部分 | 模糊正常，SVG 滤镜略有差异 |
| Firefox | ⚠️ 部分 | 需要启用 \`backdrop-filter\` |

## 目录结构

${LG_TREE("LiquidGlass 组件 + SVG 滤镜注入", "容器 · 边缘 · 内部面板样式", "tsup 构建产物（esm · cjs · d.ts · css）")}
`,
);

const LIQUID_FILES: Record<string, string> = {
  LICENSE: mit(2025),
  "package.json": `{
  "name": "@yoy0z-maps/react-liquid-glass",
  "version": "1.0.1",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    },
    "./index.css": "./dist/index.css"
  },
  "files": ["dist"],
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "devDependencies": {
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "typescript": "^5.0.0",
    "tsup": "^7.2.0"
  },
  "scripts": {
    "build": "tsup src/index.tsx --format esm,cjs --dts --clean"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/Yoy0z-maps/react-liquid-glass"
  },
  "keywords": ["react", "glassmorphism", "liquid-glass", "ui", "svg"],
  "author": "Yoy0z-maps",
  "license": "MIT"
}
`,
  "src/index.tsx": `import React, { useEffect, useRef } from "react";
import "./index.css";

export interface LiquidGlassProps {
  width?: number;
  height?: number;
  borderRadius?: number | string;
  className?: string;
  style?: React.CSSProperties;
  innerClassName?: string;
  innerStyle?: React.CSSProperties;
  children?: React.ReactNode;
}

export const LiquidGlass: React.FC<LiquidGlassProps> = ({
  width = 420,
  height = 420,
  borderRadius = 40,
  className,
  style,
  innerClassName,
  innerStyle,
  children,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const radius = typeof borderRadius === "number" ? \`\${borderRadius}px\` : borderRadius;

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Inject the SVG edge map + filter chain (feTurbulence → feDisplacementMap)
    // once per document.
    if (!document.getElementById("liquid-glass-defs")) {
      /* … see GitHub for the full filter markup … */
    }
  }, []);

  /* … four filtered edge strips + a blurred inner panel … */
};
`,
};

/* ============================== expo-pcm-stream ============================== */

const PCM_FLOW = `\`\`\`
mic ─> real-time callback ─> ring buffer ─> analysis thread ──────> onPitch
       (copy only)                         ├ high-pass (continuous)
                                           ├ sliding window
                                           ├ MPM: FFT autocorrelation -> NSDF
                                           │      -> key maximum -> parabolic fit
                                           └ fundamental refinement:
                                             partials 1–8 · inharmonicity fit
\`\`\``;

const PCM_USAGE = `\`\`\`tsx
import ExpoPcmStream from "expo-pcm-stream";

const sub = ExpoPcmStream.addListener("onPitch", ({ frequency, clarity }) => {
  if (frequency && clarity >= 0.8) console.log(\`\${frequency.toFixed(2)} Hz\`);
});

await ExpoPcmStream.start({ minFrequency: 65, maxFrequency: 1500 });
// …
sub.remove();
await ExpoPcmStream.stop();
\`\`\``;

const PCM_TREE = (s: string, i: string, a: string, e: string) => `\`\`\`
expo-pcm-stream/
├── src/                     # ${s}
├── ios/                     # ${i}
├── android/                 # ${a}
├── example/                 # ${e}
└── expo-module.config.json
\`\`\``;

const PCM_README_KO = `# 🎸 expo-pcm-stream

> Expo · React Native를 위한 **실시간 마이크 피치 감지** 네이티브 모듈

| | |
|---|---|
| **패키지** | \`expo-pcm-stream\` 0.2.1 · MIT |
| **iOS** | Swift · AVAudioEngine · Accelerate(vDSP) |
| **Android** | Kotlin · AudioRecord |
| **API** | Expo Modules API |
| **이벤트** | 분석할 때마다 \`{ frequency, clarity, rms }\` 하나 |

## 왜 만들었나요?

오디오 샘플을 JavaScript로 넘겨 피치를 계산하면 브릿지를 오가는 데이터가 많고 지연도 커집니다.
이 모듈은 **캡처와 분석을 모두 네이티브에서** 처리하고, JS에는 약 21ms마다 작은 결과 객체 하나만 보냅니다.
튜너처럼 정확하고 빠른 반응이 필요한 앱을 위해 만들었어요.

## 주요 특징

- 🎯 **McLeod Pitch Method (MPM)** — FFT로 가속한 자기상관 (iOS: vDSP, Android: 미리 계산한 twiddle의 real FFT). Swift와 Kotlin 구현이 기계 정밀도 수준으로 같은 값을 냅니다.
- 🎻 **진짜 기본음 읽기** — 쇠줄은 배음이 조금씩 높게 울려서(비조화성) 파형 주기만 재면 기타는 ~3센트, 베이스는 10–15센트 높게 읽힙니다. 배음 1–8을 측정해 비조화성 계수를 추정하고 기본음을 보정합니다.
- 🔈 **낮은 줄도 정확하게** — 35Hz 하이패스 필터를 스트림 전체에 연속 적용해, 창마다 필터를 다시 시작할 때 생기는 오차를 없앴습니다.
- 🚫 **험(hum) 무시** — 50/60Hz 전원 노이즈처럼 범위 아래의 주기성은 음으로 보고하지 않습니다.
- ⚡ **저지연** — iOS는 실시간 I/O 스레드의 \`AVAudioSinkNode\`(~5ms 버퍼), Android는 AGC·노이즈 억제가 꺼진 \`VOICE_RECOGNITION\` 소스를 씁니다.
- 🔁 **실행 중 범위 변경** — 기타 ↔ 크로매틱 모드를 바꿔도 스트림을 다시 시작할 필요가 없습니다.
- 🛟 **견고한 iOS 세션 처리** — 전화·Siri·알람 인터럽트와 오디오 경로 변경 뒤 자동으로 재개하고, 멈추면 원래 오디오 세션을 복원합니다.

## 동작 방식

${PCM_FLOW}

## 사용법

${PCM_USAGE}

## API 요약

| 함수 | 설명 |
|---|---|
| \`start(options?)\` | 마이크와 피치 감지 시작, 샘플레이트 반환 |
| \`stop()\` | 스트림을 멈추고 마이크 해제 |
| \`setFrequencyRange(min, max)\` | 재시작 없이 감지 범위 변경 |
| \`getPermissionStatus()\` · \`requestPermission()\` | 마이크 권한 (iOS) |

| 옵션 | 기본값 | 설명 |
|---|---|---|
| \`windowSize\` | \`2048\` | 분석 창 크기 (가장 낮은 음 주기의 ~4.5배 권장) |
| \`hopSize\` | \`1024\` | 분석 간격 — 홉마다 이벤트 1개 |
| \`minFrequency\` · \`maxFrequency\` | \`65\` · \`1500\` | 감지 범위 (Hz) |
| \`silenceThreshold\` | \`0.002\` | 이보다 조용하면 감지를 건너뜀 |

## 측정된 정확도

- 순음 30Hz–2kHz: **0.06센트 이내**
- 기타·베이스 쇠줄 모델 (30dB SNR): 평균 오차 **0.03센트 이내** (MPM 단독은 2–14센트 높게 읽음)
- 한 번 분석하는 데 Apple Silicon 기준 약 **30 / 60 / 130µs** (2048 / 4096 / 8192 샘플)

## 폴더 구조

${PCM_TREE("TypeScript API · 타입 · 웹 스텁", "Swift: 캡처 · PitchDetector · FundamentalRefiner", "Kotlin: 같은 알고리즘의 Android 구현", "최소 예제 앱")}
`;

const PCM_README = l3(
  PCM_README_KO,
  `# 🎸 expo-pcm-stream

> A native module for **real-time microphone pitch detection** in Expo and React Native

| | |
|---|---|
| **Package** | \`expo-pcm-stream\` 0.2.1 · MIT |
| **iOS** | Swift · AVAudioEngine · Accelerate (vDSP) |
| **Android** | Kotlin · AudioRecord |
| **API** | Expo Modules API |
| **Events** | One \`{ frequency, clarity, rms }\` per analysis hop |

## Why?

Shipping raw audio to JavaScript to compute pitch floods the bridge and adds latency.
This module does **both capture and analysis natively** and sends JS one tiny result about every 21 ms.
It was built for apps like tuners that need accurate, fast readings.

## Highlights

- 🎯 **McLeod Pitch Method (MPM)** — FFT-accelerated autocorrelation (iOS: vDSP, Android: a precomputed-twiddle real FFT). The Swift and Kotlin versions agree to machine precision.
- 🎻 **Reads the true fundamental** — steel strings' partials run sharp (inharmonicity), so the waveform period reads guitars ~3 cents and basses 10–15 cents sharp. Partials 1–8 are measured, the inharmonicity is fitted and the fundamental is corrected.
- 🔈 **Accurate on low strings** — a 35 Hz high-pass runs continuously over the stream instead of restarting per window.
- 🚫 **No phantom notes from hum** — periodicity below the range (50/60 Hz mains hum) is rejected.
- ⚡ **Low latency** — iOS reads through an \`AVAudioSinkNode\` on the real-time I/O thread (~5 ms buffers); Android uses the \`VOICE_RECOGNITION\` source with AGC and noise suppression off.
- 🔁 **Change the range while running** — switch guitar ↔ chromatic without restarting.
- 🛟 **Robust iOS sessions** — resumes after calls, Siri, alarms and route changes, and restores the previous audio session on stop.

## How it works

${PCM_FLOW}

## Usage

${PCM_USAGE}

## API at a glance

| Function | Description |
|---|---|
| \`start(options?)\` | Start the mic and pitch detection; resolves with the sample rate |
| \`stop()\` | Stop the stream and release the mic |
| \`setFrequencyRange(min, max)\` | Change the range without restarting |
| \`getPermissionStatus()\` · \`requestPermission()\` | Microphone permission (iOS) |

| Option | Default | Description |
|---|---|---|
| \`windowSize\` | \`2048\` | Analysis window (≈4.5 periods of the lowest note) |
| \`hopSize\` | \`1024\` | Samples between analyses — one event per hop |
| \`minFrequency\` · \`maxFrequency\` | \`65\` · \`1500\` | Detection range (Hz) |
| \`silenceThreshold\` | \`0.002\` | Quieter hops skip detection |

## Measured accuracy

- Pure tones 30 Hz–2 kHz: **within 0.06 cents**
- Steel-string guitar and bass models (30 dB SNR): mean error **within 0.03 cents** (MPM alone reads 2–14 cents sharp)
- One hop takes about **30 / 60 / 130 µs** on Apple Silicon (2048 / 4096 / 8192-sample windows)

## Project layout

${PCM_TREE("TypeScript API · types · web stub", "Swift: capture · PitchDetector · FundamentalRefiner", "Kotlin: the same algorithms on Android", "minimal example app")}
`,
  `# 🎸 expo-pcm-stream

> 面向 Expo · React Native 的**实时麦克风音高检测**原生模块

| | |
|---|---|
| **包名** | \`expo-pcm-stream\` 0.2.1 · MIT |
| **iOS** | Swift · AVAudioEngine · Accelerate（vDSP） |
| **Android** | Kotlin · AudioRecord |
| **API** | Expo Modules API |
| **事件** | 每次分析一个 \`{ frequency, clarity, rms }\` |

## 为什么要做？

把音频采样传到 JavaScript 再计算音高，桥接的数据量大、延迟也高。
本模块**在原生层完成采集和分析**，JS 只会每约 21ms 收到一个很小的结果对象。
它是为调音器这类需要精准、快速响应的应用而做的。

## 主要特点

- 🎯 **McLeod Pitch Method（MPM）** — 用 FFT 加速的自相关（iOS：vDSP，Android：预计算旋转因子的实数 FFT）。Swift 与 Kotlin 实现的结果在机器精度内一致。
- 🎻 **读取真正的基音** — 钢弦的泛音会逐渐偏高（非谐性），只测波形周期时吉他约偏高 3 音分、贝斯偏高 10–15 音分。通过测量第 1–8 泛音并拟合非谐系数来修正基音。
- 🔈 **低音弦同样精准** — 35Hz 高通滤波连续作用于整个音频流，而不是每个窗口重新开始。
- 🚫 **忽略嗡嗡声** — 低于检测范围的周期性（如 50/60Hz 电源噪声）不会被当成音高。
- ⚡ **低延迟** — iOS 在实时 I/O 线程上通过 \`AVAudioSinkNode\` 读取（约 5ms 缓冲）；Android 使用关闭了 AGC 和降噪的 \`VOICE_RECOGNITION\` 音源。
- 🔁 **运行中修改范围** — 吉他 ↔ 半音模式切换无需重启音频流。
- 🛟 **稳健的 iOS 会话处理** — 来电、Siri、闹钟中断或音频路由变化后自动恢复，停止时还原之前的音频会话。

## 工作原理

${PCM_FLOW}

## 用法

${PCM_USAGE}

## API 一览

| 函数 | 说明 |
|---|---|
| \`start(options?)\` | 启动麦克风和音高检测，返回采样率 |
| \`stop()\` | 停止音频流并释放麦克风 |
| \`setFrequencyRange(min, max)\` | 无需重启即可修改检测范围 |
| \`getPermissionStatus()\` · \`requestPermission()\` | 麦克风权限（iOS） |

| 选项 | 默认值 | 说明 |
|---|---|---|
| \`windowSize\` | \`2048\` | 分析窗口（建议为最低音周期的约 4.5 倍） |
| \`hopSize\` | \`1024\` | 分析间隔 — 每次产生一个事件 |
| \`minFrequency\` · \`maxFrequency\` | \`65\` · \`1500\` | 检测范围（Hz） |
| \`silenceThreshold\` | \`0.002\` | 低于此音量时跳过检测 |

## 实测精度

- 纯音 30Hz–2kHz：**0.06 音分以内**
- 吉他·贝斯钢弦模型（30dB 信噪比）：平均误差 **0.03 音分以内**（仅用 MPM 会偏高 2–14 音分）
- 单次分析在 Apple Silicon 上约 **30 / 60 / 130µs**（2048 / 4096 / 8192 采样）

## 目录结构

${PCM_TREE("TypeScript API · 类型 · Web 桩", "Swift：采集 · PitchDetector · FundamentalRefiner", "Kotlin：同一算法的 Android 实现", "最小示例应用")}
`,
);

const PCM_FILES: Record<string, string> = {
  LICENSE: mit(2026),
  "README.ko.md": PCM_README_KO,
  "src/index.ts": `export { default } from './ExpoPcmStreamModule';
export * from './ExpoPcmStream.types';
`,
  "src/ExpoPcmStream.types.ts": `export type PitchEvent = {
  /** Detected fundamental in Hz, or null while silent, still filling the window, or not periodic enough. */
  frequency: number | null;
  /** 0..1 confidence of the detection (0 when \`frequency\` is null). */
  clarity: number;
  /** RMS level (0..1) of the latest hop, after the high-pass filter. */
  rms: number;
};

export type PitchStreamError = {
  code: string;
  message: string;
};

export type PitchStreamOptions = {
  /** Analysis window in samples. Default 2048. */
  windowSize?: number;
  /** Samples between analyses; one \`onPitch\` event is sent per hop. Default 1024. */
  hopSize?: number;
  /** Default 65 Hz. */
  minFrequency?: number;
  /** Default 1500 Hz. */
  maxFrequency?: number;
  /** Hops quieter than this RMS skip detection (\`frequency\` is null). Default 0.002. */
  silenceThreshold?: number;
};

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export type ExpoPcmStreamModuleEvents = {
  onPitch: (event: PitchEvent) => void;
  /** The stream stopped unexpectedly, e.g. it couldn't be restarted after an interruption. */
  onPitchStreamError: (error: PitchStreamError) => void;
};
`,
  "src/ExpoPcmStreamModule.ts": `import { NativeModule, requireNativeModule } from 'expo';

import { ExpoPcmStreamModuleEvents, PermissionStatus, PitchStreamOptions } from './ExpoPcmStream.types';

declare class ExpoPcmStreamModule extends NativeModule<ExpoPcmStreamModuleEvents> {
  /**
   * Starts the microphone and native pitch detection. Rejects with code \`ERR_MIC_PERMISSION\` when
   * the permission is denied (iOS asks for it first if undetermined). Resolves with null if a
   * stop() arrived while the iOS permission prompt was showing.
   */
  start(options?: PitchStreamOptions): Promise<{ sampleRate: number } | null>;
  stop(): Promise<void>;
  /** Changes the detection range of a running stream without restarting it. */
  setFrequencyRange(minFrequency: number, maxFrequency: number): void;
  /** iOS only - Android apps use PermissionsAndroid. */
  getPermissionStatus(): Promise<PermissionStatus>;
  /** iOS only - Android apps use PermissionsAndroid. */
  requestPermission(): Promise<PermissionStatus>;
}

export default requireNativeModule<ExpoPcmStreamModule>('ExpoPcmStream');
`,
  "expo-module.config.json": `{
  "platforms": ["apple", "android", "web"],
  "apple": {
    "modules": ["ExpoPcmStreamModule"]
  },
  "android": {
    "modules": ["expo.modules.pcmstream.ExpoPcmStreamModule"]
  }
}
`,
  "package.json": `{
  "name": "expo-pcm-stream",
  "version": "0.2.1",
  "description": "Real-time microphone pitch detection for Expo and React Native: native capture and McLeod Pitch Method analysis, with compact per-hop results in JavaScript.",
  "main": "build/index.js",
  "types": "build/index.d.ts",
  "react-native": "src/index.ts",
  "scripts": {
    "build": "expo-module build",
    "clean": "expo-module clean",
    "lint": "expo-module lint",
    "test": "expo-module test",
    "prepare": "expo-module prepare"
  },
  "keywords": ["react-native", "expo", "pitch-detection", "tuner", "microphone", "mcleod-pitch-method"],
  "repository": "https://github.com/Yoy0z-maps/expo-pcm-stream",
  "author": "John Han (Yoy0z-maps)",
  "license": "MIT",
  "peerDependencies": {
    "expo": "*",
    "react": "*",
    "react-native": "*"
  }
}
`,
};

const PCM_NOTES: Record<string, string> = {
  "ios/ExpoPcmStreamModule.swift": "Expo module: audio session, AVAudioSinkNode capture, ring buffer, events.",
  "ios/PitchDetector.swift": "McLeod Pitch Method with vDSP FFT autocorrelation and NSDF peak picking.",
  "ios/FundamentalRefiner.swift": "Measures partials 1–8, fits inharmonicity and refines the fundamental.",
  "ios/MicrophonePitchCapture.swift": "High-pass filter, sliding window and the analysis thread.",
  "android/src/main/java/expo/modules/pcmstream/ExpoPcmStreamModule.kt": "Expo module for Android: AudioRecord lifecycle and events.",
  "android/src/main/java/expo/modules/pcmstream/PitchDetector.kt": "MPM with a precomputed-twiddle real FFT (matches the Swift version).",
  "android/src/main/java/expo/modules/pcmstream/FundamentalRefiner.kt": "Inharmonicity-aware fundamental refinement (Kotlin port).",
  "android/src/main/java/expo/modules/pcmstream/PitchCapture.kt": "VOICE_RECOGNITION capture on an urgent-audio thread.",
  "src/ExpoPcmStreamModule.web.ts": "Web stub — pitch detection is native-only.",
  "example/App.tsx": "Minimal app that starts the stream and shows the readings.",
};

/* ================================== build ================================== */

const REPOS: RepoSpec[] = [
  {
    id: "graphnode-app",
    url: `${GH}/graphnode-app`,
    private: true,
    tree: GRAPHNODE_APP_TREE,
    readme: GRAPHNODE_README,
    files: { "package.json": GRAPHNODE_PACKAGE },
    notes: GRAPHNODE_NOTES,
  },
  {
    id: "react-liquid-glass",
    url: `${GH}/react-liquid-glass`,
    tree: REACT_LIQUID_GLASS_TREE,
    readme: LIQUID_README,
    files: LIQUID_FILES,
  },
  {
    id: "expo-pcm-stream",
    url: `${GH}/expo-pcm-stream`,
    tree: EXPO_PCM_STREAM_TREE,
    readme: PCM_README,
    files: PCM_FILES,
    notes: PCM_NOTES,
  },
];

function stub(repo: RepoSpec, path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  const note = repo.notes?.[path];
  const where = repo.private
    ? "Preview only: this repository is private, so the source isn't published."
    : `Preview only: the full file lives on GitHub.\n${repo.url}/blob/main/${path}`;
  const lines = [path, ...(note ? [note] : []), "", ...where.split("\n")];

  if (ext === "md") return `# ${name.slice(0, dot)}\n\n> ${lines.slice(1).filter(Boolean).join("\n> ")}\n`;
  if (ext === "json") return `{\n  "//": ${JSON.stringify(lines.filter(Boolean).join(" — "))}\n}\n`;

  const comment = (open: string, close = "") =>
    lines.map((l) => (l ? `${open} ${l}${close}` : open.trim())).join("\n") + "\n";
  switch (ext) {
    case "css":
      return `/*\n${lines.map((l) => ` * ${l}`.trimEnd()).join("\n")}\n */\n`;
    case "plist":
    case "xml":
    case "svg":
    case "html":
      return `<!--\n${lines.map((l) => `  ${l}`.trimEnd()).join("\n")}\n-->\n`;
    case "sql":
      return comment("--");
    case "py":
    case "sh":
    case "rb":
    case "yml":
    case "yaml":
    case "example":
    case "":
      return comment("#");
    case "mmd":
      return comment("%%");
    default:
      return comment("//");
  }
}

/** Folder + file nodes for every repository, placed under `parentId`. */
export function buildRepoNodes(parentId: string, time: number): FsNode[] {
  const nodes: FsNode[] = [];
  const base = { system: true, createdAt: time, modifiedAt: time } as const;

  for (const repo of REPOS) {
    const root = `repo:${repo.id}`;
    nodes.push({ ...base, id: root, name: repo.id, kind: "folder", parentId, glyph: "repo" });
    const dirs = new Set<string>();
    const ensureDir = (dir: string): string => {
      if (!dir) return root;
      const id = `${root}/${dir}`;
      if (!dirs.has(dir)) {
        dirs.add(dir);
        const slash = dir.lastIndexOf("/");
        const parent = ensureDir(slash < 0 ? "" : dir.slice(0, slash));
        nodes.push({ ...base, id, name: dir.slice(slash + 1), kind: "folder", parentId: parent });
      }
      return id;
    };

    for (const raw of repo.tree.split("\n")) {
      const path = raw.trim();
      if (!path) continue;
      const slash = path.lastIndexOf("/");
      const parent = ensureDir(slash < 0 ? "" : path.slice(0, slash));
      const name = path.slice(slash + 1);
      nodes.push({
        ...base,
        id: `${root}/${path}`,
        name,
        kind: "text",
        parentId: parent,
        ...(path === "README.md"
          ? { contentI18n: repo.readme }
          : { content: repo.files?.[path] ?? stub(repo, path) }),
      });
    }

    if (!repo.private)
      nodes.push({ ...base, id: `${root}:github`, name: "GitHub", kind: "link", parentId: root, href: repo.url });
  }
  return nodes;
}
