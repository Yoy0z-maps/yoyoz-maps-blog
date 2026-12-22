import { apps } from "@/constant/apps";
import { projects } from "@/constant/projects";
import { TRIP_REGIONS } from "@/constant/tripRegions";
import type { BlogPost } from "@/types/post";
import type { TripPhoto } from "@/lib/trip/photos";
import {
  AVATAR,
  HOST,
  OS_CODENAME,
  OS_NAME,
  OS_VERSION,
  TRACKS,
  USER,
} from "./constants";
import { fileTypeOf } from "./filetypes";
import { l3, type TKey, type TVars } from "./i18n";
import { buildRepoNodes } from "./repos";
import type { FsNode, L3, Lang } from "./types";

/** Fixed timestamp for built-in content so it renders identically everywhere. */
const T0 = Date.UTC(2026, 11, 1, 0, 0, 0);

export const ROOT_ID = "root";
export const HOME_ID = "home";
export const DESKTOP_ID = "desktop";
export const TRASH_ID = "trash";
export const TRIP_ID = "trip";

type Extra = Partial<FsNode>;

function sys(
  id: string,
  parentId: string | null,
  kind: FsNode["kind"],
  name: string,
  extra: Extra = {},
): FsNode {
  return {
    id,
    name,
    kind,
    parentId,
    system: true,
    createdAt: T0,
    modifiedAt: T0,
    ...extra,
  };
}

const folder = (
  id: string,
  parentId: string | null,
  name: string,
  extra: Extra = {},
) => sys(id, parentId, "folder", name, extra);

const link = (
  id: string,
  parentId: string,
  name: L3 | string,
  href: string,
): FsNode =>
  sys(id, parentId, "link", typeof name === "string" ? name : name.en, {
    href,
    i18n: typeof name === "string" ? undefined : name,
  });

export const COUNTRY_NAMES: Record<string, L3> = {
  "South Korea": l3("대한민국", "South Korea", "韩国"),
  Japan: l3("일본", "Japan", "日本"),
  China: l3("중국", "China", "中国"),
  "United Kingdom": l3("영국", "United Kingdom", "英国"),
  France: l3("프랑스", "France", "法国"),
  Italy: l3("이탈리아", "Italy", "意大利"),
  Switzerland: l3("스위스", "Switzerland", "瑞士"),
  Austria: l3("오스트리아", "Austria", "奥地利"),
  Hungary: l3("헝가리", "Hungary", "匈牙利"),
};

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const countryFolderId = (country: string) => `trip:${slugify(country)}`;

const README: L3 = {
  ko: `# 👋 ${OS_NAME}에 오신 것을 환영합니다!

**John Han**(Yoy0z-maps)의 블로그를 우분투 스타일 데스크탑처럼 둘러볼 수 있는 작은 운영체제입니다.
진짜 OS는 아니지만, 최대한 진짜처럼 만들었어요.

## 🗂️ 둘러보기

| 어디에 | 무엇이 |
|---|---|
| 바탕화면 | 제 GitHub 프로젝트 3개 — **graphnode-app**, **react-liquid-glass**, **expo-pcm-stream** |
| 홈 → 앱 / 프로젝트 / 블로그 | 제가 만든 앱과 프로젝트, 블로그 글 |
| 사진 → 여행 | 나라별 여행 사진 |
| 문서 | 코드 에디터로 실행해 볼 수 있는 예제 코드 |

> 💡 프로젝트 폴더의 **README.md**를 열면 각 프로젝트 설명을 읽을 수 있어요.

## ✨ 해 볼 만한 것

- ♪ 홈 → **음악** 폴더의 mp3 파일을 더블클릭하면 음악 플레이어가 열립니다.
- 🧑‍💻 **코드 에디터**에서 Python · JavaScript · TypeScript 코드를 바로 실행해 보세요. (\`Ctrl\` + \`Enter\`)
- 📝 \`.md\` 파일은 텍스트 편집기에서 **마크다운 미리보기**로 볼 수 있어요.
- 🌐 **웹 브라우저**로 이 블로그와 다른 웹사이트를 돌아다닐 수 있어요.
- 🖥️ **터미널**에서 \`help\` 또는 \`neofetch\`를 입력해 보세요.
- ♟️ 프로그램(왼쪽 아래 ⋮⋮⋮)에서 **체스**와 **지뢰 찾기**를 즐겨 보세요.
- 🌏 오른쪽 위 \`한\` 메뉴나 설정에서 언어를 바꿀 수 있습니다.

## 🧹 마음껏 바꿔 보세요

- 폴더와 파일을 만들고, 옮기고, 이름을 바꾸고, 휴지통에 버릴 수 있어요.
- **기본으로 들어 있는 파일도 지우거나 고칠 수 있습니다.** 걱정 마세요 — 새로고침하면 모두 원래대로 돌아옵니다.
- 직접 만든 파일은 이 브라우저에만 저장됩니다.

---

다 둘러보셨다면 오른쪽 위 전원 메뉴 → **전원 끄기**로 블로그에 돌아갈 수 있어요.
`,
  en: `# 👋 Welcome to ${OS_NAME}!

A tiny operating system for browsing **John Han's (Yoy0z-maps)** blog like an Ubuntu-style desktop.
It's not a real OS, but it tries hard to feel like one.

## 🗂️ Look around

| Where | What |
|---|---|
| Desktop | Three of my GitHub projects — **graphnode-app**, **react-liquid-glass**, **expo-pcm-stream** |
| Home → Apps / Projects / Blog | The apps, projects and posts I've made |
| Pictures → Trip | Travel photos, sorted by country |
| Documents | Sample code you can run in the Code Editor |

> 💡 Open **README.md** in a project folder to read about that project.

## ✨ Things to try

- ♪ Double-click an mp3 in Home → **Music** to open the music player.
- 🧑‍💻 Run Python · JavaScript · TypeScript right away in the **Code Editor**. (\`Ctrl\` + \`Enter\`)
- 📝 \`.md\` files open with a **Markdown preview** in the Text Editor.
- 🌐 Surf this blog and other websites with the **Web Browser**.
- 🖥️ Type \`help\` or \`neofetch\` in the **Terminal**.
- ♟️ Play **Chess** or **Mines** from Application (bottom-left ⋮⋮⋮).
- 🌏 Switch the language from the \`en\` menu (top right) or in Settings.

## 🧹 Go ahead, change things

- Create, move, rename and trash folders and files.
- **Built-in files can be deleted or edited too.** Don't worry — a reload puts everything back.
- Files you create are stored only in this browser.

---

When you're done, use the power menu at the top right → **Power Off** to go back to the blog.
`,
  zh: `# 👋 欢迎使用 ${OS_NAME}！

这是一个小小的操作系统，让你像使用 Ubuntu 桌面一样浏览 **John Han（Yoy0z-maps）** 的博客。
它不是真正的操作系统，但会尽量让你感觉像是真的。

## 🗂️ 四处看看

| 位置 | 内容 |
|---|---|
| 桌面 | 我的 3 个 GitHub 项目 — **graphnode-app**、**react-liquid-glass**、**expo-pcm-stream** |
| 主目录 → 应用 / 项目 / 博客 | 我做过的应用、项目和博客文章 |
| 图片 → 旅行 | 按国家整理的旅行照片 |
| 文档 | 可以在代码编辑器中运行的示例代码 |

> 💡 打开项目文件夹中的 **README.md** 即可阅读项目介绍。

## ✨ 可以试试

- ♪ 双击 主目录 → **音乐** 中的 mp3 文件即可打开音乐播放器。
- 🧑‍💻 在**代码编辑器**中直接运行 Python · JavaScript · TypeScript。（\`Ctrl\` + \`Enter\`）
- 📝 \`.md\` 文件可以在文本编辑器中以 **Markdown 预览**查看。
- 🌐 使用**网页浏览器**浏览本博客和其他网站。
- 🖥️ 在**终端**中输入 \`help\` 或 \`neofetch\` 试试看。
- ♟️ 在“应用程序”（左下角 ⋮⋮⋮）中玩**国际象棋**和**扫雷**。
- 🌏 可以在右上角的 \`中\` 菜单或设置中切换语言。

## 🧹 尽管随意修改

- 可以创建、移动、重命名文件夹和文件，或把它们移到回收站。
- **内置的文件也可以删除或修改。** 别担心 —— 刷新页面后一切都会恢复原样。
- 你创建的文件只会保存在此浏览器中。

---

浏览完毕后，点击右上角电源菜单 → **关机**，即可返回博客。
`,
};

const SAMPLES: [string, string][] = [
  [
    "hello.py",
    `# Python runs right here in your browser (Pyodide).
# Press Ctrl + Enter (⌘ + Enter) to run.

def fib(n: int) -> list[int]:
    a, b = 0, 1
    out = []
    for _ in range(n):
        out.append(a)
        a, b = b, a + b
    return out


print("Hello from Python!")
print("Fibonacci:", fib(12))
print("Squares:", {n: n * n for n in range(1, 6)})
`,
  ],
  [
    "stdin.js",
    `// Online-judge style input: type these two lines into the "Input" tab, then run.
//   5
//   3 1 4 1 5
const input = require("fs").readFileSync("/dev/stdin").toString().trim().split("\\n");

const n = Number(input[0]) || 0;
const nums = (input[1] ?? "").split(" ").filter(Boolean).map(Number);

if (!n) console.log("The Input tab is empty — add some numbers and run again!");
else {
  console.log(\`n = \${n}\`);
  console.log("sum =", nums.reduce((a, b) => a + b, 0));
  console.log("sorted:", [...nums].sort((a, b) => a - b));
}
`,
  ],
  [
    "shapes.ts",
    `// TypeScript is compiled with tsc, then run.
type Shape =
  | { kind: "circle"; r: number }
  | { kind: "rect"; w: number; h: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.r ** 2;
    case "rect":
      return shape.w * shape.h;
  }
}

const shapes: Shape[] = [
  { kind: "circle", r: 1.5 },
  { kind: "rect", w: 3, h: 4 },
];

for (const s of shapes) console.log(s.kind.padEnd(6), area(s).toFixed(2));

await new Promise((done) => setTimeout(done, 300));
console.log("…and top-level await works too.");
`,
  ],
];

const OS_RELEASE = `PRETTY_NAME="${OS_NAME} ${OS_VERSION}"
NAME="${OS_NAME}"
VERSION_ID="${OS_VERSION.split(" ")[0]}"
VERSION="${OS_VERSION} (${OS_CODENAME})"
VERSION_CODENAME=${slugify(OS_CODENAME)}
ID=yoy0z
HOME_URL="https://yoyoz-maps-blog.vercel.app/"
SUPPORT_URL="https://github.com/Yoy0z-maps"
`;

const sanitizeName = (name: string) =>
  name.replace(/\//g, "∕").replace(/\s+/g, " ").trim().slice(0, 120);

export function buildSystemTree(posts: BlogPost[]): FsNode[] {
  const nodes: FsNode[] = [];
  const add = (...items: FsNode[]) => nodes.push(...items);

  add(
    folder(ROOT_ID, null, "/", { glyph: "root" }),
    folder("sys:home-dir", ROOT_ID, "home"),
    folder(HOME_ID, "sys:home-dir", USER, { glyph: "home" }),
    folder(TRASH_ID, null, "Trash", {
      i18n: l3("휴지통", "Trash", "回收站"),
    }),
    folder("etc", ROOT_ID, "etc"),
    sys("etc:os-release", "etc", "text", "os-release", { content: OS_RELEASE }),
    sys("etc:hostname", "etc", "text", "hostname", { content: `${HOST}\n` }),
  );

  const xdg: [string, string, L3, FsNode["glyph"]][] = [
    [DESKTOP_ID, "Desktop", l3("바탕화면", "Desktop", "桌面"), "desktop"],
    ["documents", "Documents", l3("문서", "Documents", "文档"), "documents"],
    ["downloads", "Downloads", l3("다운로드", "Downloads", "下载"), "downloads"],
    ["music", "Music", l3("음악", "Music", "音乐"), "music"],
    ["pictures", "Pictures", l3("사진", "Pictures", "图片"), "pictures"],
  ];
  for (const [id, name, i18n, glyph] of xdg)
    add(folder(id, HOME_ID, name, { i18n, glyph }));

  // Desktop
  add(
    sys("readme", DESKTOP_ID, "text", "README.md", { contentI18n: README }),
    sys("about-me", DESKTOP_ID, "pdf", "About Me.pdf", {
      i18n: l3("자기소개.pdf", "About Me.pdf", "个人简介.pdf"),
      doc: { type: "about" },
    }),
    ...buildRepoNodes(DESKTOP_ID, T0),
  );

  // Music
  add(
    ...TRACKS.map((track) =>
      sys(`track:${track.id}`, "music", "audio", track.file, {
        src: track.src,
        trackId: track.id,
      }),
    ),
  );

  // Documents
  add(
    ...SAMPLES.map(([name, content]) =>
      sys(`sample:${name}`, "documents", "text", name, { content }),
    ),
  );

  // Pictures
  add(
    sys("pictures:profile", "pictures", "image", "johnhan.jpg", { src: AVATAR }),
    folder(TRIP_ID, "pictures", "Trip", {
      i18n: l3("여행", "Trip", "旅行"),
      glyph: "trip",
    }),
    link("trip:map", TRIP_ID, l3("여행 지도", "Trip Map", "旅行地图"), "/trip"),
  );
  const countries = Array.from(new Set(TRIP_REGIONS.map((r) => r.country)));
  for (const country of countries)
    add(
      folder(countryFolderId(country), TRIP_ID, country, {
        i18n: COUNTRY_NAMES[country],
        glyph: "country",
      }),
    );

  // Apps
  add(
    folder("apps", HOME_ID, "Apps", {
      i18n: l3("앱", "Apps", "应用"),
      glyph: "apps",
    }),
  );
  for (const app of apps) {
    const dir = `app:${app.slug}`;
    add(
      folder(dir, "apps", app.name, { emblem: app.icon }),
      sys(`${dir}:doc`, dir, "pdf", `About ${app.name}.pdf`, {
        i18n: l3(
          `${app.name} 소개.pdf`,
          `About ${app.name}.pdf`,
          `${app.name} 简介.pdf`,
        ),
        doc: { type: "app", slug: app.slug },
      }),
      folder(`${dir}:shots`, dir, "Screenshots", {
        i18n: l3("스크린샷", "Screenshots", "截图"),
        glyph: "screenshots",
      }),
      ...app.screens.map((src, index) => {
        const n = String(index + 1).padStart(2, "0");
        return sys(`${dir}:shot:${index}`, `${dir}:shots`, "image", `Screenshot ${n}.jpg`, {
          i18n: l3(`스크린샷 ${n}.jpg`, `Screenshot ${n}.jpg`, `截图 ${n}.jpg`),
          src,
        });
      }),
      link(`${dir}:web`, dir, l3("웹사이트", "Website", "网站"), `/apps/${app.slug}`),
      link(
        `${dir}:privacy`,
        dir,
        l3("개인정보처리방침", "Privacy Policy", "隐私政策"),
        `/apps/${app.slug}/privacy`,
      ),
      link(`${dir}:support`, dir, l3("고객 지원", "Support", "支持"), `/apps/${app.slug}/support`),
      link(
        `${dir}:feedback`,
        dir,
        l3("피드백 보내기", "Send Feedback", "发送反馈"),
        `/apps/${app.slug}/feedback`,
      ),
    );
    if (app.storeUrl) add(link(`${dir}:appstore`, dir, "App Store", app.storeUrl));
    if (app.playStoreUrl)
      add(link(`${dir}:playstore`, dir, "Google Play", app.playStoreUrl));
    if (app.macUrl)
      add(
        link(
          `${dir}:download`,
          dir,
          l3("Mac용 다운로드", "Download for Mac", "下载 Mac 版"),
          app.macUrl,
        ),
      );
    if (app.repoUrl) add(link(`${dir}:github`, dir, "GitHub", app.repoUrl));
    if (app.slug === "fine-studio")
      add(
        link(
          `${dir}:terms`,
          dir,
          l3("이용약관", "Terms of Use", "使用条款"),
          `/apps/${app.slug}/terms-of-use`,
        ),
      );
  }

  // Projects
  add(
    folder("projects", HOME_ID, "Projects", {
      i18n: l3("프로젝트", "Projects", "项目"),
      glyph: "projects",
    }),
    link("projects:github", "projects", "GitHub", "https://github.com/Yoy0z-maps"),
    link(
      "projects:page",
      "projects",
      l3("프로젝트 페이지", "Projects Page", "项目页面"),
      "/projects",
    ),
    ...projects.map((project) =>
      sys(`project:${project.id}`, "projects", "pdf", `${sanitizeName(project.title)}.pdf`, {
        doc: { type: "project", id: project.id },
      }),
    ),
  );

  // Blog
  add(
    folder("blog", HOME_ID, "Blog", {
      i18n: l3("블로그", "Blog", "博客"),
      glyph: "blog",
    }),
    link("blog:velog", "blog", "Velog", "https://velog.io/@yoy0z-maps"),
    link("blog:page", "blog", l3("블로그 페이지", "Blog Page", "博客页面"), "/blog"),
  );
  const seen = new Set<string>();
  posts.forEach((post, index) => {
    let name = `${sanitizeName(post.title) || "Untitled"}.pdf`;
    for (let n = 2; seen.has(name); n++) name = `${sanitizeName(post.title)} (${n}).pdf`;
    seen.add(name);
    const time = Date.parse(post.isoDate) || T0;
    add(
      sys(`post:${index}`, "blog", "pdf", name, {
        doc: { type: "post", post },
        createdAt: time,
        modifiedAt: time,
      }),
    );
  });

  return nodes;
}

/** Trip/<country>/IMG_YYYYMMDD_NN.jpg */
export function buildTripNodes(photos: TripPhoto[]): FsNode[] {
  const sorted = [...photos].sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
  );
  const counters = new Map<string, number>();
  const nodes: FsNode[] = [];
  for (const photo of sorted) {
    const region = TRIP_REGIONS.find((r) => r.code === photo.region);
    if (!region || !photo.src) continue;
    const parentId = countryFolderId(region.country);
    const day = photo.date.replace(/-/g, "");
    const key = `${parentId}:${day}`;
    const n = (counters.get(key) ?? 0) + 1;
    counters.set(key, n);
    const ext = (photo.path.split(".").pop() || "jpg").toLowerCase();
    const time = Date.parse(photo.createdAt) || Date.parse(photo.date) || T0;
    nodes.push(
      sys(`tripphoto:${photo.path}`, parentId, "image", `IMG_${day}_${String(n).padStart(2, "0")}.${ext}`, {
        src: photo.src,
        size: photo.size,
        remote: true,
        createdAt: time,
        modifiedAt: time,
      }),
    );
  }
  return nodes;
}

export const displayName = (node: FsNode, lang: Lang) =>
  node.i18n?.[lang] ?? node.name;

export const allNames = (node: FsNode) =>
  node.i18n ? [node.name, node.i18n.ko, node.i18n.en, node.i18n.zh] : [node.name];

export const textContent = (node: FsNode, lang: Lang) =>
  node.contentI18n?.[lang] ?? node.content ?? "";

/** "Folder", "Markdown document", "Python source code", … */
export function kindLabel(node: FsNode, t: (key: TKey, vars?: TVars) => string) {
  if (node.kind !== "text") return t(`kind.${node.kind}`);
  const type = fileTypeOf(node.name);
  if (!type) return t("kind.text");
  return type.markdown ? t("kind.markdown") : t("kind.code", { lang: type.label });
}
