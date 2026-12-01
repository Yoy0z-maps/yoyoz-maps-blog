"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  MdAdd,
  MdArrowBack,
  MdArrowForward,
  MdClose,
  MdHome,
  MdInfoOutline,
  MdLock,
  MdOpenInNew,
  MdRefresh,
  MdSearch,
  MdSentimentDissatisfied,
} from "react-icons/md";
import { FRAME_BLOCKED_HOSTS } from "../constants";
import { useT, type TKey } from "../i18n";
import { AppIcon, Logo } from "../icons";
import styles from "../os.module.css";
import { useWm } from "../store/wm";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

const HOME = "about:home";

type Tab = {
  id: number;
  /** What the address bar shows (follows in-frame navigation for same-origin pages). */
  url: string;
  /** What the iframe was told to load. */
  src: string;
  title: string;
  back: string[];
  fwd: string[];
  loading: boolean;
  key: number;
};

type Bookmark = { label: TKey | string; url: string; color: string; letter: string };

const BOOKMARKS: Bookmark[] = [
  { label: "blogHome", url: "/", color: "#E95420", letter: "Y" },
  { label: "tripMap", url: "/trip", color: "#d95658", letter: "✈" },
  { label: "projectsPage", url: "/projects", color: "#6256d9", letter: "P" },
  { label: "appsPage", url: "/apps/rovoca", color: "#227762", letter: "A" },
  { label: "Velog", url: "https://velog.io/@yoy0z-maps", color: "#20c997", letter: "v" },
  { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/Ubuntu", color: "#555", letter: "W" },
  { label: "Google", url: "https://www.google.com/webhp?igu=1", color: "#4285f4", letter: "G" },
  { label: "OP Finder", url: "https://integrated-information-portal.vercel.app/", color: "#111", letter: "O" },
  { label: "GitHub", url: "https://github.com/Yoy0z-maps", color: "#24292f", letter: "" },
];

let tabSeq = 1;
const makeTab = (url: string): Tab => ({
  id: tabSeq++,
  url,
  src: url,
  title: "",
  back: [],
  fwd: [],
  loading: url !== HOME,
  key: 0,
});

function ownHost() {
  return typeof window === "undefined" ? "" : window.location.host;
}

export function normalizeUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  if (input.startsWith("about:")) return input;
  if (input.startsWith("/")) return input;
  let url = input;
  if (!/^https?:\/\//i.test(url)) {
    const looksLikeHost = /^(localhost(:\d+)?|[\w-]+(\.[\w-]+)+)(:\d+)?(\/\S*)?$/i.test(url) && !/\s/.test(url);
    if (!looksLikeHost) return `https://www.google.com/search?igu=1&q=${encodeURIComponent(input)}`;
    url = `https://${url}`;
  }
  try {
    const parsed = new URL(url);
    if (parsed.host === ownHost()) return parsed.pathname + parsed.search + parsed.hash;
    // YouTube watch pages refuse framing; the embed player doesn't.
    if (/(^|\.)youtube\.com$/.test(parsed.hostname) && parsed.pathname === "/watch" && parsed.searchParams.get("v"))
      return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`;
    if (parsed.hostname === "youtu.be") return `https://www.youtube.com/embed${parsed.pathname}`;
    if (/(^|\.)google\.[a-z.]+$/.test(parsed.hostname) && !parsed.searchParams.has("igu")) {
      parsed.searchParams.set("igu", "1");
      return parsed.toString();
    }
    return parsed.toString();
  } catch {
    return `https://www.google.com/search?igu=1&q=${encodeURIComponent(input)}`;
  }
}

const isInternal = (url: string) => url.startsWith("/");
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
};
const isBlocked = (url: string) => {
  if (isInternal(url) || url.startsWith("about:")) return false;
  const host = hostOf(url).replace(/^www\./, "");
  return FRAME_BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
};
const display = (url: string) =>
  url === HOME ? "" : isInternal(url) ? `${ownHost()}${url}` : url.replace(/^https:\/\//, "");
const realUrl = (url: string) => (isInternal(url) ? `${window.location.origin}${url}` : url);

export default function Browser() {
  const t = useT();
  const { win } = useWin();
  const initial = (win.props.openUrl as string) || HOME;
  const [tabs, setTabs] = useState<Tab[]>(() => [makeTab(normalizeUrl(initial) ?? HOME)]);
  const [activeId, setActiveId] = useState(() => tabs[0].id);
  const [address, setAddress] = useState("");
  const [editing, setEditing] = useState(false);
  const [hint, setHint] = useState(true);
  const lastNonce = useRef(win.props.nonce);
  const frames = useRef(new Map<number, HTMLIFrameElement>());

  const tab = tabs.find((x) => x.id === activeId) ?? tabs[0];
  const label = (b: Bookmark) => (["blogHome", "tripMap", "projectsPage", "appsPage"].includes(b.label) ? t(b.label as TKey) : b.label);

  useWindowTitle(`${tab.url === HOME ? t("newTab") : tab.title || display(tab.url)} — ${t("app.browser")}`);

  useEffect(() => {
    if (!editing) setAddress(display(tab.url));
  }, [tab.url, editing]);

  const patchTab = (id: number, patch: Partial<Tab> | ((tab: Tab) => Partial<Tab>)) =>
    setTabs((list) => list.map((x) => (x.id === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x)));

  const navigate = (raw: string, id = tab.id) => {
    const url = normalizeUrl(raw);
    if (!url) return;
    patchTab(id, (x) => ({
      url,
      src: url,
      title: "",
      back: x.url === url ? x.back : [...x.back, x.url],
      fwd: [],
      loading: url !== HOME && !isBlocked(url),
      key: x.key + 1,
    }));
    setEditing(false);
  };

  const openTab = (raw: string) => {
    const url = normalizeUrl(raw) ?? HOME;
    const blank = tab.url === HOME && tab.back.length === 0;
    if (blank) return navigate(url, tab.id);
    const next = makeTab(url);
    setTabs((list) => [...list, next]);
    setActiveId(next.id);
  };

  // Links opened from elsewhere in the OS arrive as new props.
  useEffect(() => {
    if (win.props.nonce !== lastNonce.current) {
      lastNonce.current = win.props.nonce;
      if (win.props.openUrl) openTab(win.props.openUrl as string);
      else openTab(HOME);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.props.nonce]);

  const closeTab = (id: number) => {
    if (tabs.length === 1) return useWm.getState().close(win.id);
    const index = tabs.findIndex((x) => x.id === id);
    const rest = tabs.filter((x) => x.id !== id);
    setTabs(rest);
    if (id === activeId) setActiveId(rest[Math.max(0, index - 1)].id);
  };

  const goBack = () =>
    patchTab(tab.id, (x) => {
      const prev = x.back[x.back.length - 1];
      if (prev === undefined) return {};
      return { url: prev, src: prev, key: x.key + 1, back: x.back.slice(0, -1), fwd: [x.url, ...x.fwd], loading: prev !== HOME && !isBlocked(prev), title: "" };
    });
  const goForward = () =>
    patchTab(tab.id, (x) => {
      const nextUrl = x.fwd[0];
      if (nextUrl === undefined) return {};
      return { url: nextUrl, src: nextUrl, key: x.key + 1, fwd: x.fwd.slice(1), back: [...x.back, x.url], loading: nextUrl !== HOME && !isBlocked(nextUrl), title: "" };
    });
  const reload = () => patchTab(tab.id, (x) => ({ src: x.url, key: x.key + 1, loading: x.url !== HOME && !isBlocked(x.url) }));

  const onFrameLoad = (id: number) => {
    const frame = frames.current.get(id);
    let title = "";
    let path: string | null = null;
    try {
      const w = frame?.contentWindow;
      if (w && w.location.host === window.location.host) {
        path = w.location.pathname + w.location.search + w.location.hash;
        title = w.document.title;
      }
    } catch {
      /* cross-origin */
    }
    patchTab(id, (x) => {
      const patch: Partial<Tab> = { loading: false, title: title || hostOf(x.url) || x.title };
      if (path && isInternal(x.url) && path !== x.url) {
        patch.back = [...x.back, x.url];
        patch.fwd = [];
        patch.url = path;
      }
      return patch;
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(address);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const secure = tab.url.startsWith("https://") || isInternal(tab.url);

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <WindowHeader>
        <HeaderButton title={t("back")} disabled={!tab.back.length} onClick={goBack}>
          <MdArrowBack />
        </HeaderButton>
        <HeaderButton title={t("forward")} disabled={!tab.fwd.length} onClick={goForward}>
          <MdArrowForward />
        </HeaderButton>
        <HeaderButton title={t("reload")} onClick={reload}>
          {tab.loading ? <MdClose /> : <MdRefresh />}
        </HeaderButton>
        <form onSubmit={submit} className="mx-1 flex min-w-0 flex-1" data-nodrag>
          <label className="flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[8px] bg-[var(--input)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-[#E95420]">
            {tab.url === HOME ? (
              <MdSearch className="shrink-0 opacity-60" />
            ) : secure ? (
              <MdLock className="shrink-0 text-[13px] opacity-60" />
            ) : (
              <MdInfoOutline className="shrink-0 opacity-60" />
            )}
            <input
              value={address}
              placeholder={t("searchOrUrl")}
              spellCheck={false}
              onFocus={(e) => {
                setEditing(true);
                e.currentTarget.select();
              }}
              onBlur={() => setEditing(false)}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && (e.currentTarget.blur(), setAddress(display(tab.url)))}
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
            />
          </label>
        </form>
        <HeaderButton title={t("homePage")} onClick={() => navigate(HOME)}>
          <MdHome />
        </HeaderButton>
        <HeaderButton title={t("newTab")} onClick={() => openTab(HOME)}>
          <MdAdd />
        </HeaderButton>
        <HeaderButton
          title={t("openExternal")}
          disabled={tab.url === HOME}
          onClick={() => window.open(realUrl(tab.url), "_blank", "noopener,noreferrer")}
        >
          <MdOpenInNew />
        </HeaderButton>
      </WindowHeader>

      {tabs.length > 1 && (
        <div className="flex h-[38px] shrink-0 items-center gap-1 border-b border-[var(--line)] bg-[var(--header)] px-1.5">
          {tabs.map((x) => (
            <div
              key={x.id}
              onClick={() => setActiveId(x.id)}
              onAuxClick={(e) => e.button === 1 && closeTab(x.id)}
              className={`group flex h-[30px] min-w-0 flex-1 cursor-default items-center gap-2 rounded-[8px] px-3 text-[13px] ${
                x.id === tab.id ? "bg-[var(--active)] font-bold" : "hover:bg-[var(--hover)]"
              }`}
              style={{ maxWidth: 240 }}
            >
              {x.loading ? (
                <span className={`h-3 w-3 shrink-0 rounded-full border-2 border-[var(--fg-faint)] border-t-[#E95420] ${styles.spin}`} />
              ) : (
                <span className="h-3 w-3 shrink-0 rounded-full bg-[#E95420]/70" />
              )}
              <span className="min-w-0 flex-1 truncate">{x.url === HOME ? t("newTab") : x.title || display(x.url)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(x.id);
                }}
                className="rounded-full p-0.5 opacity-60 hover:bg-[var(--btn)] hover:opacity-100"
                aria-label="close tab"
              >
                <MdClose />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex h-[32px] shrink-0 items-center gap-1 overflow-hidden border-b border-[var(--line)] bg-[var(--win)] px-2 text-[12px]">
        {BOOKMARKS.map((b) => (
          <button
            key={b.url}
            onClick={() => navigate(b.url)}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-[var(--hover)]"
          >
            <span
              className="flex h-4 w-4 items-center justify-center rounded-[4px] text-[9px] font-bold text-white"
              style={{ background: b.color }}
            >
              {b.letter || "⌂"}
            </span>
            {label(b)}
          </button>
        ))}
      </div>

      {hint && !isInternal(tab.url) && tab.url !== HOME && !isBlocked(tab.url) && (
        <div className="flex shrink-0 items-center gap-2 border-b border-[var(--line)] bg-[rgba(53,132,228,0.14)] px-4 py-1.5 text-[12px]">
          <MdInfoOutline className="text-[#3584E4]" />
          <span className="flex-1">{t("frameHint")}</span>
          <button className="font-bold text-[#3584E4] hover:underline" onClick={() => window.open(realUrl(tab.url), "_blank", "noopener,noreferrer")}>
            {t("openExternal")}
          </button>
          <button onClick={() => setHint(false)} aria-label="dismiss" className="rounded-full p-0.5 hover:bg-[var(--btn)]">
            <MdClose />
          </button>
        </div>
      )}

      <div className="relative min-h-0 flex-1 bg-white">
        {tab.loading && (
          <div className="absolute inset-x-0 top-0 z-10 h-[3px] overflow-hidden bg-[#E95420]/20">
            <div className="h-full w-1/3 animate-[pulse_1s_ease-in-out_infinite] bg-[#E95420]" />
          </div>
        )}
        {tabs.map((x) => (
          <div key={x.id} className="absolute inset-0" style={{ display: x.id === tab.id ? "block" : "none" }}>
            {x.url === HOME ? (
              <StartPage onGo={(u) => navigate(u, x.id)} bookmarks={BOOKMARKS} label={label} />
            ) : isBlocked(x.url) ? (
              <BlockedPage url={x.url} />
            ) : (
              <iframe
                key={x.key}
                ref={(el) => {
                  if (el) frames.current.set(x.id, el);
                  else frames.current.delete(x.id);
                }}
                src={x.src}
                title={x.title || x.url}
                onLoad={() => onFrameLoad(x.id)}
                className="h-full w-full border-0 bg-white"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"
                allow="autoplay; fullscreen; clipboard-write; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function StartPage({
  onGo,
  bookmarks,
  label,
}: {
  onGo: (url: string) => void;
  bookmarks: Bookmark[];
  label: (b: Bookmark) => string;
}) {
  const t = useT();
  const [q, setQ] = useState("");
  return (
    <div className="os-scroll flex h-full flex-col items-center overflow-y-auto bg-[var(--view)] px-6 pt-[10vh] text-[var(--fg)]">
      <div className="flex items-center gap-3">
        <Logo size={52} />
        <AppIcon app="browser" size={52} />
      </div>
      <form
        className="mt-8 flex h-12 w-full max-w-[560px] items-center gap-3 rounded-full bg-[var(--input)] px-5 shadow-sm focus-within:outline focus-within:outline-2 focus-within:outline-[#E95420]"
        onSubmit={(e) => {
          e.preventDefault();
          onGo(q);
        }}
      >
        <MdSearch className="text-[20px] opacity-60" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("searchOrUrl")}
          className="flex-1 bg-transparent text-[15px] outline-none"
        />
      </form>
      <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {bookmarks.map((b) => (
          <button
            key={b.url}
            onClick={() => onGo(b.url)}
            className="flex w-[96px] flex-col items-center gap-2 rounded-[14px] p-3 hover:bg-[var(--hover)]"
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-[14px] text-[20px] font-bold text-white shadow"
              style={{ background: b.color }}
            >
              {b.letter || "⌂"}
            </span>
            <span className="w-full truncate text-center text-[12px]">{label(b)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function BlockedPage({ url }: { url: string }) {
  const t = useT();
  const host = hostOf(url);
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[var(--view)] px-8 text-center text-[var(--fg)]">
      <MdSentimentDissatisfied className="text-[72px] text-[var(--fg-faint)]" />
      <h2 className="mt-4 text-[20px] font-bold">{t("refused", { host })}</h2>
      <p className="mt-2 max-w-[460px] text-[14px] text-[var(--fg-dim)]">{t("refusedBody")}</p>
      <code className="mt-3 rounded-[6px] bg-[var(--input)] px-2 py-1 text-[12px] text-[var(--fg-dim)]">
        X-Frame-Options: DENY
      </code>
      <ExternalButton url={url}>{t("openExternal")}</ExternalButton>
    </div>
  );
}

function ExternalButton({ url, children }: { url: string; children: ReactNode }) {
  return (
    <button
      onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
      className="mt-6 flex items-center gap-2 rounded-full bg-[#E95420] px-5 py-2 text-[14px] font-bold text-white hover:bg-[#f0662f]"
    >
      <MdOpenInNew /> {children}
    </button>
  );
}
