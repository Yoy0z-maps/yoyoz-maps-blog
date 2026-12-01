"use client";

import { useEffect, useRef } from "react";
import type { BlogPost } from "@/types/post";
import { OS_NAME, WALLPAPERS } from "./constants";
import { launch } from "./fsops";
import { LANGS, tr } from "./i18n";
import styles from "./os.module.css";
import Desktop from "./shell/Desktop";
import Dialogs from "./shell/Dialogs";
import Dock from "./shell/Dock";
import { ContextMenu, Notifications } from "./shell/Overlays";
import Overview from "./shell/Overview";
import { Boot, Grub, LockScreen, Login, Shutdown } from "./shell/Screens";
import TopBar from "./shell/TopBar";
import { persistFs, useFs } from "./store/fs";
import { disposeMusic, probeTracks } from "./store/music";
import { loadSettings, persistSettings, useSettings } from "./store/settings";
import { useUi } from "./store/ui";
import { useWm } from "./store/wm";
import { MOBILE_QUERY, useMobile } from "./mobile";
import MobileShell, { MobileSession } from "./shell/MobileShell";
import WindowLayer from "./WindowLayer";

function Wallpaper() {
  const id = useSettings((s) => s.wallpaper);
  const wallpaper = WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];
  return (
    <div className="absolute inset-0" style={{ background: wallpaper.css }}>
      {wallpaper.id === "aubergine" && (
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id="wp-a" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#ff8a4c" stopOpacity="0.55" />
              <stop offset="1" stopColor="#77216f" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wp-b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.09" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-100 1000 C 300 640, 700 760, 1050 520 S 1500 220, 1750 260 L 1750 1000 Z" fill="url(#wp-a)" />
          <path d="M-100 820 C 380 560, 760 700, 1120 420 S 1520 120, 1750 140" fill="none" stroke="url(#wp-b)" strokeWidth="90" />
          <path d="M-100 900 C 420 700, 800 820, 1180 560 S 1560 300, 1750 320" fill="none" stroke="#fff" strokeOpacity="0.05" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
}

export default function OsRoot({ posts }: { posts: BlogPost[] }) {
  const mobile = useMobile();
  const phase = useUi((s) => s.phase);
  const locked = useUi((s) => s.locked);
  const busy = useUi((s) => s.busy);
  const theme = useSettings((s) => s.theme);
  const lang = useSettings((s) => s.lang);
  const nightLight = useSettings((s) => s.nightLight);
  const ready = useFs((s) => s.ready);
  const superDown = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mobile) return;
    const viewport = window.visualViewport;
    const resize = () => rootRef.current?.style.setProperty("--mobile-height", `${viewport?.height ?? window.innerHeight}px`);
    resize();
    viewport?.addEventListener("resize", resize);
    window.addEventListener("resize", resize);
    return () => { viewport?.removeEventListener("resize", resize); window.removeEventListener("resize", resize); };
  }, [mobile]);

  useEffect(() => {
    loadSettings();
    useFs.getState().init(posts);
    useUi.setState({ phase: window.matchMedia(MOBILE_QUERY).matches ? "desktop" : "grub", loginAt: Date.now(), locked: false, dialog: null, menu: null, overview: null, banners: [] });
    useWm.getState().closeAll();
    const offFs = persistFs();
    const offSettings = persistSettings();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      offFs();
      offSettings();
      disposeMusic();
      useWm.getState().closeAll();
      document.body.style.overflow = prevOverflow;
    };
  }, [posts]);

  useEffect(() => {
    if (phase !== "desktop") return;
    probeTracks();
    if (window.matchMedia(MOBILE_QUERY).matches) return;
    const id = window.setTimeout(() => {
      useUi.getState().notify({
        title: tr("welcomeTitle", { os: OS_NAME }),
        body: tr("welcomeBody"),
        icon: "system",
      });
    }, 900);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Global shortcuts: Super (overview), Ctrl+Alt+T (terminal), Super+L (lock)
  useEffect(() => {
    if (phase !== "desktop") return;
    const down = (e: KeyboardEvent) => {
      if (e.key === "Meta" || e.key === "OS") {
        superDown.current = true;
        return;
      }
      superDown.current = false;
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        launch("terminal");
      }
      if (e.metaKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        useUi.getState().setLocked(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if ((e.key === "Meta" || e.key === "OS") && superDown.current) {
        superDown.current = false;
        const ui = useUi.getState();
        if (!ui.dialog && !ui.locked) ui.setOverview(ui.overview ? null : "windows");
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  const locale = LANGS.find((l) => l.id === lang)?.locale ?? "en-US";

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-mobile={mobile}
      data-theme={theme}
      data-busy={busy > 0}
      lang={locale}
      onContextMenu={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest("input, textarea, .os-selectable")) e.preventDefault();
      }}
    >
      {!mobile && phase === "grub" && <Grub />}
      {!mobile && phase === "boot" && <Boot />}
      {!mobile && phase === "login" && <Login />}
      {!mobile && (phase === "shutdown" || phase === "reboot") && <Shutdown reboot={phase === "reboot"} />}
      {mobile && phase !== "desktop" && <MobileSession />}
      {phase === "desktop" && ready && (
        <>
          <Wallpaper />
          {!mobile && <Desktop />}
          <WindowLayer />
          {mobile ? <MobileShell /> : <><Overview /><Dock /><TopBar /></>}
          <Notifications />
          <ContextMenu />
          <Dialogs />
          {locked && !mobile && <LockScreen />}
        </>
      )}
      {nightLight && <div className={styles.nightLight} />}
    </div>
  );
}
