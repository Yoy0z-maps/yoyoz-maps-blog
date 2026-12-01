"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MdSearch } from "react-icons/md";
import { DOCK_W, TOPBAR_H } from "../constants";
import { launch } from "../fsops";
import { useT } from "../i18n";
import { AppIcon } from "../icons";
import styles from "../os.module.css";
import { useUi } from "../store/ui";
import { useWm } from "../store/wm";
import type { AppId } from "../types";

const ALL_APPS: AppId[] = ["browser", "files", "music", "terminal", "editor", "code", "docs", "images", "settings", "chess", "mines", "jumpandgrave", "guestbook"];

export default function Overview() {
  const mode = useUi((s) => s.overview);
  const setOverview = useUi((s) => s.setOverview);
  const wins = useWm((s) => s.wins);
  const t = useT();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mode) return;
    setQuery("");
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOverview(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, setOverview]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_APPS;
    return ALL_APPS.filter((a) => t(`app.${a}`).toLowerCase().includes(q) || a.includes(q));
  }, [query, t]);

  if (!mode) return null;
  const open = wins.filter((w) => w.anim !== "close");
  const showApps = mode === "apps" || query.trim() !== "";

  const start = (app: AppId) => {
    setOverview(null);
    launch(app);
  };

  return (
    <div
      className={`absolute z-[98000] flex flex-col items-center bg-[rgba(20,20,20,0.72)] backdrop-blur-2xl ${styles.fadeIn}`}
      style={{ left: DOCK_W, top: TOPBAR_H, right: 0, bottom: 0 }}
      onPointerDown={(e) => e.target === e.currentTarget && setOverview(null)}
    >
      <label className="mt-6 flex h-10 w-[360px] items-center gap-2 rounded-full bg-white/15 px-4 text-white focus-within:bg-white/20">
        <MdSearch className="text-[20px] opacity-70" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) start(results[0]);
          }}
          placeholder={t("typeToSearch")}
          className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-white/60"
        />
      </label>

      {showApps ? (
        results.length === 0 ? (
          <p className="mt-24 text-[18px] text-white/60">{t("noResults")}</p>
        ) : (
          <div
            className="mt-14 grid gap-x-6 gap-y-8"
            style={{ gridTemplateColumns: `repeat(${Math.min(results.length, 6)}, 120px)` }}
          >
            {results.map((app) => (
              <button
                key={app}
                onClick={() => start(app)}
                className="flex flex-col items-center gap-3 rounded-[18px] p-3 text-white hover:bg-white/10"
              >
                <AppIcon app={app} size={84} />
                <span className="text-[14px] font-medium">{t(`app.${app}`)}</span>
              </button>
            ))}
          </div>
        )
      ) : open.length === 0 ? (
        <p className="mt-24 text-[18px] text-white/60">{t("noWindows")}</p>
      ) : (
        <div className="mt-12 flex max-w-[90%] flex-wrap items-start justify-center gap-8">
          {open.map((w) => (
            <button
              key={w.id}
              onClick={() => useWm.getState().focus(w.id)}
              className="group flex flex-col items-center gap-3"
            >
              <span
                className="relative flex items-center justify-center overflow-hidden rounded-[12px] border-[3px] border-transparent bg-[#2b2b2b] shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition-all group-hover:border-[#E95420]"
                style={{ width: 280, height: Math.round((280 * w.h) / w.w) }}
              >
                <span className="absolute inset-x-0 top-0 h-7 bg-[#303030]" />
                <AppIcon app={w.app} size={64} />
              </span>
              <span className="max-w-[260px] truncate rounded-full bg-black/40 px-3 py-1 text-[13px] text-white">
                {w.title || t(`app.${w.app}`)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
