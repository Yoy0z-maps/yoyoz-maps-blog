"use client";
import { useEffect, useRef, useState } from "react";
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
  MdPowerSettingsNew,
} from "react-icons/md";
import { useRouter } from "next/navigation";
import { useSwipe } from "./useSwipe";
import { AppIcon, StoreAppIcon } from "../icons";
import { useLang, useT } from "../i18n";
import { launch } from "../fsops";
import { APP_META, useWm } from "../store/wm";
import { useUi } from "../store/ui";
import { useSettings } from "../store/settings";
import { STORE_APPS, storeHref, useDevice } from "../storeApps";
import type { AppId, WinState } from "../types";
import styles from "./MobileShell.module.css";

/** A built-in app, or `store:<slug>` for one of my published apps. */
type HomeItem = AppId | `store:${string}`;
const storeAppOf = (item: HomeItem) =>
  STORE_APPS.find((app) => `store:${app.slug}` === item);

// My apps come right after the guestbook so they fit the first home screen even on short phones.
const APPS: HomeItem[] = [
  "guestbook",
  ...STORE_APPS.map((app) => `store:${app.slug}` as const),
  "files",
  "music",
  "browser",
  "docs",
  "images",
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
  const router = useRouter();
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
  const device = useDevice();
  const [panel, setPanel] = useState(false);
  const [power, setPower] = useState(false);
  const [exitProgress, setExitProgress] = useState(0);
  const exitDrag = useRef<{ left: number; width: number } | null>(null);
  const [page, setPage] = useState(0);
  const [pageHeight, setPageHeight] = useState(400);
  const pager = useRef<HTMLDivElement>(null);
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
  const controlSwipe = useSwipe("down", () => {
    setPanel(true);
    useUi.getState().setOverview(null);
  });
  const indicatorSwipe = useSwipe(
    "up",
    () => {
      setPanel(false);
      useUi.getState().setOverview("windows");
    },
    40,
  );
  useEffect(() => {
    if (active || !pager.current) return;
    setPage(0);
    pager.current.scrollLeft = 0;
    const observer = new ResizeObserver(([entry]) =>
      setPageHeight(entry.contentRect.height),
    );
    observer.observe(pager.current);
    return () => observer.disconnect();
  }, [active?.id]);
  const showWidgets = !query && pageHeight >= 360;
  const firstSize = Math.max(
    4,
    Math.min(6, Math.floor((pageHeight - (showWidgets ? 148 : 0)) / 100) * 4),
  );
  const otherSize = Math.max(4, Math.min(12, Math.floor(pageHeight / 100) * 4));
  const matches = APPS.filter((item) => {
    const q = query.toLowerCase();
    const store = storeAppOf(item);
    if (store) return store.name.toLowerCase().includes(q) || store.slug.includes(q);
    return t(`app.${item as AppId}`).toLowerCase().includes(q) || item.includes(q);
  });
  const pages = [matches.slice(0, firstSize)];
  for (let i = firstSize; i < matches.length; i += otherSize)
    pages.push(matches.slice(i, i + otherSize));
  const goPage = (index: number) => {
    const current = pager.current;
    if (!current) return;
    current.scrollTo({
      left: index * current.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    setPage(index);
  };
  useEffect(() => {
    setPage(0);
    if (pager.current) pager.current.scrollLeft = 0;
  }, [query, firstSize, otherSize]);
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
  const homeIcon = (item: HomeItem) => {
    const store = storeAppOf(item);
    if (!store) return icon(item as AppId);
    // A real link, so the tap itself hands off to the App Store / Play Store app.
    return (
      <a
        key={item}
        className={styles.app}
        href={storeHref(store, device)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <StoreAppIcon app={store} size={58} />
        <span>{store.name}</span>
      </a>
    );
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
          {...controlSwipe.handlers}
          className={styles.controlHandle}
          onClick={() => {
            setPanel(!panel);
            useUi.getState().setOverview(null);
          }}
        >
          <MdSignalCellularAlt />
          <MdWifi />
          <MdBatteryFull />
        </button>
      </div>
      {!active && (
        <main className={styles.home}>
          <label className={styles.search}>
            <MdSearch />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={label("앱 검색", "Search apps", "搜索应用")}
            />
          </label>
          <div
            ref={pager}
            className={styles.pager}
            onScroll={(event) =>
              setPage(
                Math.round(
                  event.currentTarget.scrollLeft /
                    event.currentTarget.clientWidth,
                ),
              )
            }
          >
            {pages.map((apps, index) => (
              <section
                key={index}
                className={styles.page}
                aria-label={label(
                  `홈 화면 ${index + 1}`,
                  `Home screen ${index + 1}`,
                  `主屏幕 ${index + 1}`,
                )}
                aria-hidden={index !== page}
                ref={element => { if (element) element.inert = index !== page; }}
              >
                {index === 0 && showWidgets && (
                  <>
                    {" "}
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
                        <strong>
                          {label("반가워요!", "Hello there!", "你好！")}
                        </strong>
                        <small>
                          {label(
                            "방명록에 인사를 남겨주세요",
                            "Leave a hello in the guestbook",
                            "在留言簿打个招呼",
                          )}
                        </small>
                      </button>
                    </div>
                  </>
                )}
                <div className={styles.grid}>
                  {apps.map(homeIcon)}
                </div>
                {!matches.length && (
                  <p className={styles.empty}>
                    {label(
                      "검색 결과가 없습니다",
                      "No apps found",
                      "未找到应用",
                    )}
                  </p>
                )}
              </section>
            ))}
          </div>
          <div
            className={styles.pageDots}
            aria-label={label("홈 화면 페이지", "Home pages", "主屏幕页面")}
          >
            {pages.map((_, index) => (
              <button
                key={index}
                aria-label={label(
                  `${index + 1}페이지`,
                  `Page ${index + 1}`,
                  `第${index + 1}页`,
                )}
                aria-current={page === index ? "page" : undefined}
                onClick={() => goPage(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <div className={styles.dock}>
            {PINNED.map((app) => icon(app, true))}
          </div>
        </main>
      )}
      <nav className={`${styles.bottom} ${active ? styles.inApp : ""}`}>
        <button
          {...indicatorSwipe.handlers}
          className={styles.homeButton}
          aria-label={label(
            "홈 · 위로 밀어 앱 전환",
            "Home · swipe up for running apps",
            "主屏幕 · 上滑切换应用",
          )}
          onClick={home}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setPanel(false);
              useUi.getState().setOverview("windows");
            }
          }}
        >
          <span
            style={{
              transform: `translateY(-${Math.min(indicatorSwipe.distance, 24)}px)`,
            }}
          />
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
          <p className={styles.gestureHint}>
            {label(
              "앱을 위로 밀어 종료",
              "Swipe an app up to close",
              "上滑应用以关闭",
            )}
          </p>
          <div className={styles.cards}>
            {wins
              .filter((w) => w.anim !== "close")
              .map((w) => (
                <RunningCard key={w.id} win={w} />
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
          <button
            className={styles.powerButton}
            onClick={() => {
              setPower(true);
              setExitProgress(0);
            }}
          >
            <MdPowerSettingsNew />
            {label("OS 종료", "Exit OS", "退出 OS")}
          </button>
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
      {power && (
        <section
          className={styles.powerSheet}
          role="dialog"
          aria-modal="true"
          aria-label={label("OS 종료", "Exit OS", "退出 OS")}
        >
          <MdPowerSettingsNew size={48} />
          <h2>{label("밀어서 OS 종료", "Slide to exit OS", "滑动退出 OS")}</h2>
          <p>
            {label(
              "블로그 홈으로 이동합니다",
              "Return to the blog home",
              "返回博客首页",
            )}
          </p>
          <label className={styles.exitSlider}>
            <span aria-hidden>
              {label("밀어서 종료", "slide to exit", "滑动退出")}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={exitProgress}
              aria-label={label(
                "밀어서 OS 종료",
                "Slide to exit OS",
                "滑动退出 OS",
              )}
              onChange={(event) => {
                const value = Number(event.target.value);
                setExitProgress(value);
                if (!exitDrag.current && value >= 95) router.push("/");
              }}
              onPointerDown={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                if (event.clientX > rect.left + 70) {
                  event.preventDefault();
                  return;
                }
                event.preventDefault();
                exitDrag.current = {
                  left: rect.left + 32,
                  width: rect.width - 64,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const drag = exitDrag.current;
                if (drag)
                  setExitProgress(
                    Math.max(
                      0,
                      Math.min(
                        100,
                        ((event.clientX - drag.left) / drag.width) * 100,
                      ),
                    ),
                  );
              }}
              onPointerUp={(event) => {
                const drag = exitDrag.current;
                exitDrag.current = null;
                if (drag && (event.clientX - drag.left) / drag.width >= 0.95)
                  router.push("/");
                else setExitProgress(0);
              }}
              onPointerCancel={() => {
                exitDrag.current = null;
                setExitProgress(0);
              }}
            />
          </label>
          <button onClick={() => setPower(false)}>{t("cancel")}</button>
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

function RunningCard({ win }: { win: WinState }) {
  const t = useT();
  const swipe = useSwipe("up", () => useWm.getState().close(win.id), 90);
  return (
    <article
      {...swipe.handlers}
      style={{
        transform: `translateY(-${swipe.distance}px)`,
        opacity: Math.max(0.25, 1 - swipe.distance / 400),
      }}
    >
      <button
        className={styles.cardOpen}
        onClick={() => useWm.getState().focus(win.id)}
      >
        <AppIcon app={win.app} size={80} />
        <strong>{t(`app.${win.app}`)}</strong>
        <small>{win.title}</small>
      </button>
      <button
        className={styles.cardClose}
        aria-label={`${t(`app.${win.app}`)} ${t("close")}`}
        onClick={() => useWm.getState().close(win.id)}
      >
        <MdClose />
      </button>
    </article>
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
