"use client";
import { useEffect, useState } from "react";
import {
  MdBatteryFull,
  MdWifi,
  MdSignalCellularAlt,
  MdSearch,
  MdClose,
  MdLockOutline,
  MdDarkMode,
  MdLightMode,
  MdVolumeUp,
  MdApps,
} from "react-icons/md";
import { AppIcon } from "../icons";
import { useLang, useT } from "../i18n";
import { launch } from "../fsops";
import { APP_META, useWm } from "../store/wm";
import { useUi } from "../store/ui";
import { useSettings } from "../store/settings";
import type { AppId } from "../types";
import styles from "./MobileShell.module.css";

const APPS: AppId[] = [
  "guestbook",
  "files",
  "docs",
  "images",
  "music",
  "browser",
  "editor",
  "code",
  "terminal",
  "chess",
  "mines",
  "jumpandgrave",
  "settings",
];
for (const app of Object.keys(APP_META) as AppId[]) {
  if (!APPS.includes(app)) APPS.push(app);
}
const PINNED: AppId[] = ["browser", "files", "music", "guestbook"];
export default function MobileShell() {
  const t = useT();
  const lang = useLang();
  const label = (ko: string, en: string, zh: string) =>
    lang === "ko" ? ko : lang === "zh" ? zh : en;
  const wins = useWm((s) => s.wins);
  const focused = useWm((s) => s.focusedId);
  const locked = useUi((s) => s.locked);
  const launching = useUi((s) => s.launching);
  const overview = useUi((s) => s.overview);
  const notices = useUi((s) => s.history);
  const theme = useSettings((s) => s.theme);
  const [panel, setPanel] = useState(false);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  const locale = lang === "ko" ? "ko-KR" : lang === "zh" ? "zh-CN" : "en-US";
  const clock =
    now?.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) ?? "";
  const active = wins.find((w) => w.id === focused && !w.minimized);
  const home = () => {
    useWm.setState({ focusedId: null });
    useUi.getState().setOverview(null);
    setPanel(false);
  };
  const open = (app: AppId) => {
    const existing = [...wins]
      .reverse()
      .find((w) => w.app === app && w.anim !== "close");
    useUi.getState().setOverview(null);
    setPanel(false);
    if (existing) useWm.getState().focus(existing.id);
    else if (!launching.includes(app)) launch(app);
  };
  const icon = (app: AppId, dock = false) => (
    <button
      key={app}
      className={styles.app}
      onClick={() => open(app)}
      disabled={launching.includes(app)}
      aria-label={t(`app.${app}`)}
    >
      <AppIcon app={app} size={58} />
      {!dock && <span>{t(`app.${app}`)}</span>}
    </button>
  );
  return (
    <>
      <div className={`${styles.status} ${active ? styles.inApp : ""}`}>
        <span>{clock}</span>
        <span className={styles.island} aria-hidden />
        <button
          aria-label={label("제어 센터", "Control Center", "控制中心")}
          onClick={() => setPanel(!panel)}
        >
          <MdSignalCellularAlt />
          <MdWifi />
          <MdBatteryFull />
        </button>
      </div>
      {!active && (
        <main className={styles.home}>
          <div className={styles.widgets}>
            <div className={styles.calendar}>
              <span>
                {now?.toLocaleDateString(locale, { weekday: "long" })}
              </span>
              <strong>{now?.getDate()}</strong>
              <small>
                {now?.toLocaleDateString(locale, {
                  month: "long",
                  year: "numeric",
                })}
              </small>
            </div>
            <button
              className={styles.welcome}
              onClick={() => open("guestbook")}
            >
              <span>Yoy0z OS</span>
              <strong>{label("반가워요!", "Hello there!", "你好！")}</strong>
              <small>
                {label(
                  "방명록에 인사를 남겨주세요",
                  "Leave a hello in the guestbook",
                  "在留言簿打个招呼",
                )}
              </small>
            </button>
          </div>
          <label className={styles.search}>
            <MdSearch />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={label("앱 검색", "Search apps", "搜索应用")}
            />
          </label>
          <div className={styles.grid}>
            {APPS.filter(
              (app) =>
                t(`app.${app}`).toLowerCase().includes(query.toLowerCase()) ||
                app.includes(query.toLowerCase()),
            ).map((app) => icon(app))}
          </div>
          {query &&
            !APPS.some(
              (app) =>
                t(`app.${app}`).toLowerCase().includes(query.toLowerCase()) ||
                app.includes(query.toLowerCase()),
            ) && (
              <p className={styles.empty}>
                {label("검색 결과가 없습니다", "No apps found", "未找到应用")}
              </p>
            )}
          <div className={styles.dock}>
            {PINNED.map((app) => icon(app, true))}
          </div>
        </main>
      )}
      <nav className={`${styles.bottom} ${active ? styles.inApp : ""}`}>
        <button
          aria-label={label("앱 전환", "App switcher", "切换应用")}
          onClick={() => {
            setPanel(false);
            useUi.getState().setOverview(overview ? null : "windows");
          }}
        >
          <MdApps />
        </button>
        <button
          className={styles.homeButton}
          aria-label={t("home")}
          onClick={home}
        >
          <span />
        </button>
        <button aria-label={t("app.settings")} onClick={() => open("settings")}>
          ⚙
        </button>
      </nav>
      {overview && (
        <section
          className={styles.switcher}
          aria-label={label("실행 중인 앱", "Running apps", "运行中的应用")}
        >
          <header>
            <h2>{label("실행 중인 앱", "Running apps", "运行中的应用")}</h2>
            <button
              aria-label={t("close")}
              onClick={() => useUi.getState().setOverview(null)}
            >
              <MdClose />
            </button>
          </header>
          <div className={styles.cards}>
            {wins
              .filter((w) => w.anim !== "close")
              .map((w) => (
                <article key={w.id}>
                  <button
                    className={styles.cardOpen}
                    onClick={() => useWm.getState().focus(w.id)}
                  >
                    <AppIcon app={w.app} size={66} />
                    <strong>{t(`app.${w.app}`)}</strong>
                    <small>{w.title}</small>
                  </button>
                  <button
                    className={styles.cardClose}
                    aria-label={`${t(`app.${w.app}`)} ${t("close")}`}
                    onClick={() => useWm.getState().close(w.id)}
                  >
                    <MdClose />
                  </button>
                </article>
              ))}
          </div>
          {!wins.length && (
            <p className={styles.empty}>
              {label(
                "열려 있는 앱이 없습니다",
                "No open apps",
                "没有打开的应用",
              )}
            </p>
          )}
        </section>
      )}
      {panel && (
        <section className={styles.control}>
          <header>
            <h2>{label("제어 센터", "Control Center", "控制中心")}</h2>
            <button aria-label={t("close")} onClick={() => setPanel(false)}>
              <MdClose />
            </button>
          </header>
          <div className={styles.controls}>
            <button
              onClick={() =>
                useSettings.setState({
                  theme: theme === "dark" ? "light" : "dark",
                })
              }
            >
              {theme === "dark" ? <MdLightMode /> : <MdDarkMode />}
              {t("appearance")}
            </button>
            <button
              onClick={() => {
                setPanel(false);
                useUi.getState().setLocked(true);
              }}
            >
              <MdLockOutline />
              {label("화면 잠금", "Lock screen", "锁屏")}
            </button>
            <button onClick={() => open("music")}>
              <MdVolumeUp />
              {t("app.music")}
            </button>
            <button onClick={() => open("settings")}>
              ⚙ {t("app.settings")}
            </button>
          </div>
          <h3>{label("알림", "Notifications", "通知")}</h3>
          {notices.length ? (
            notices.map((n) => (
              <article key={n.id} className={styles.notice}>
                <strong>{n.title}</strong>
                <p>{n.body}</p>
              </article>
            ))
          ) : (
            <p>{label("새 알림이 없습니다", "No notifications", "暂无通知")}</p>
          )}
        </section>
      )}
      {locked && (
        <div className={styles.lock}>
          <MdLockOutline size={30} />
          <p>
            {now?.toLocaleDateString(locale, {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </p>
          <strong>{clock}</strong>
          <button onClick={() => useUi.getState().setLocked(false)}>
            {label("탭하여 시작", "Tap to unlock", "轻点解锁")}
          </button>
        </div>
      )}
    </>
  );
}

export function MobileSession() {
  const phase = useUi((s) => s.phase);
  const lang = useLang();
  useEffect(() => {
    if (phase === "shutdown" || phase === "login") return;
    const timer = setTimeout(() => useUi.getState().setPhase("desktop"), 900);
    return () => clearTimeout(timer);
  }, [phase]);
  return (
    <div className={styles.lock}>
      <strong style={{ fontSize: 40, letterSpacing: -1 }}>Yoy0z OS</strong>
      <button onClick={() => useUi.getState().setPhase("desktop")}>
        {lang === "ko"
          ? "탭하여 시작"
          : lang === "zh"
            ? "轻点开始"
            : "Tap to start"}
      </button>
    </div>
  );
}
