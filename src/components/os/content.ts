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
import { l3 } from "./i18n";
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
    writable: false,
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
  ko: `${OS_NAME}에 오신 것을 환영합니다!

이곳은 John Han(Yoy0z-maps)의 블로그를
우분투 스타일의 데스크탑처럼 둘러볼 수 있는 작은 운영체제입니다.
진짜 OS는 아니지만, 최대한 진짜처럼 만들었어요.

  ♪  바탕화면의 mp3 파일을 더블클릭하면 음악 플레이어가 열립니다.
  ▸  홈 → 앱 / 프로젝트 / 블로그 에서 제가 만든 것들을 볼 수 있어요.
  ▸  사진 → 여행 에는 나라별 여행 사진이 있습니다.
  ▸  웹 브라우저로 이 블로그와 다른 웹사이트를 서핑할 수 있어요.
  ▸  새 폴더와 텍스트 파일을 만들고, 옮기고, 휴지통에 버려 보세요.
     (직접 만든 파일은 이 브라우저에만 저장됩니다.)
  ▸  기본 콘텐츠는 관리자만 바꿀 수 있어요. 시도는 자유입니다 :)
  ▸  터미널에서 help 또는 neofetch 를 입력해 보세요.
  ▸  프로그램 표시(왼쪽 아래 ⋮⋮⋮)에서 체스와 지뢰 찾기를 즐겨 보세요.
  ▸  오른쪽 위의 '한' 메뉴나 설정에서 언어를 바꿀 수 있습니다.

다 둘러보셨다면 오른쪽 위 전원 메뉴 → 전원 끄기 로
블로그에 돌아갈 수 있어요.
`,
  en: `Welcome to ${OS_NAME}!

This is a tiny operating system for browsing
John Han's (Yoy0z-maps) blog like an Ubuntu-style desktop.
It's not a real OS, but it tries hard to feel like one.

  ♪  Double-click an mp3 file on the desktop to open the music player.
  ▸  Home → Apps / Projects / Blog shows the things I've built and written.
  ▸  Pictures → Trip holds my travel photos, sorted by country.
  ▸  Use the Web Browser to surf this blog and other websites.
  ▸  Create, move and trash your own folders and text files.
     (Your files are stored only in this browser.)
  ▸  Built-in content can only be changed by the admin.
     Feel free to try :)
  ▸  Type help or neofetch in the Terminal.
  ▸  Play Chess or Mines from Show Applications (bottom-left ⋮⋮⋮).
  ▸  Switch the language from the "en" menu (top right)
     or in Settings.

When you're done, use the power menu at the top right
→ Power Off to go back to the blog.
`,
  zh: `欢迎使用 ${OS_NAME}！

这是一个小小的操作系统，
让你像使用 Ubuntu 桌面一样浏览 John Han（Yoy0z-maps）的博客。
它不是真正的操作系统，但会尽量让你感觉像是真的。

  ♪  双击桌面上的 mp3 文件即可打开音乐播放器。
  ▸  主目录 → 应用 / 项目 / 博客 中可以看到我做过的作品和文章。
  ▸  图片 → 旅行 中有按国家整理的旅行照片。
  ▸  使用网页浏览器浏览本博客和其他网站。
  ▸  可以自由创建、移动和删除你自己的文件夹和文本文件。
     （你创建的文件只会保存在此浏览器中。）
  ▸  博客的内置内容只有管理员才能修改。欢迎尝试 :)
  ▸  在终端中输入 help 或 neofetch 试试看。
  ▸  在“显示应用程序”（左下角 ⋮⋮⋮）中玩国际象棋和扫雷。
  ▸  可以在右上角的“中”菜单或设置中切换语言。

浏览完毕后，点击右上角电源菜单 → 关机，即可返回博客。
`,
};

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
    folder(HOME_ID, "sys:home-dir", USER, { glyph: "home", writable: true }),
    folder(TRASH_ID, null, "Trash", {
      i18n: l3("휴지통", "Trash", "回收站"),
      writable: true,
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
    add(folder(id, HOME_ID, name, { i18n, glyph, writable: true }));

  // Desktop
  add(
    sys("readme", DESKTOP_ID, "text", "README.txt", { contentI18n: README }),
    sys("about-me", DESKTOP_ID, "pdf", "About Me.pdf", {
      i18n: l3("자기소개.pdf", "About Me.pdf", "个人简介.pdf"),
      doc: { type: "about" },
    }),
    ...TRACKS.map((track) =>
      sys(`track:${track.id}`, DESKTOP_ID, "audio", track.file, {
        src: track.src,
        trackId: track.id,
      }),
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
