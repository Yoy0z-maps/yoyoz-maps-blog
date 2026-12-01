"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { MdClose, MdCropSquare, MdFilterNone, MdMinimize } from "react-icons/md";
import { DOCK_W, TOPBAR_H } from "./constants";
import { useMobile } from "./mobile";
import { useT } from "./i18n";
import styles from "./os.module.css";
import { APP_META, tileRect, useWm } from "./store/wm";
import type { Rect, WinState } from "./types";

type WinCtx = { win: WinState; active: boolean; slot: HTMLElement | null };
const Ctx = createContext<WinCtx | null>(null);

export function useWin() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWin outside window");
  return ctx;
}

/** Renders children into the window's header bar (libadwaita style). */
export function WindowHeader({ children }: { children: ReactNode }) {
  const ctx = useContext(Ctx);
  return ctx?.slot ? createPortal(children, ctx.slot) : null;
}

export function useViewport() {
  const [size, setSize] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

const NO_DRAG = "button, input, textarea, select, a, [data-nodrag]";

type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const HANDLES: { dir: Dir; className: string; cursor: string }[] = [
  { dir: "n", className: "left-2 right-2 -top-1 h-2", cursor: "ns-resize" },
  { dir: "s", className: "left-2 right-2 -bottom-1 h-2", cursor: "ns-resize" },
  { dir: "e", className: "top-2 bottom-2 -right-1 w-2", cursor: "ew-resize" },
  { dir: "w", className: "top-2 bottom-2 -left-1 w-2", cursor: "ew-resize" },
  { dir: "ne", className: "-top-1 -right-1 h-3 w-3", cursor: "nesw-resize" },
  { dir: "nw", className: "-top-1 -left-1 h-3 w-3", cursor: "nwse-resize" },
  { dir: "se", className: "-bottom-1 -right-1 h-3 w-3", cursor: "nwse-resize" },
  { dir: "sw", className: "-bottom-1 -left-1 h-3 w-3", cursor: "nesw-resize" },
];

function snapFor(x: number, y: number): "max" | "left" | "right" | null {
  if (y <= TOPBAR_H + 2) return "max";
  if (x <= DOCK_W + 2) return "left";
  if (x >= window.innerWidth - 3) return "right";
  return null;
}

export default function Window({
  win,
  active,
  title,
  customHeader,
  children,
}: {
  win: WinState;
  active: boolean;
  title: string;
  customHeader?: boolean;
  children: ReactNode;
}) {
  const mobile = useMobile();
  const t = useT();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const wm = useWm;
  const viewport = useViewport();
  useEffect(() => {
    if (mobile || win.maximized || win.tile) return;
    const meta = APP_META[win.app];
    if (win.w >= meta.minW && win.h >= meta.minH) return;
    const w = Math.min(meta.w, viewport.w - DOCK_W - 24);
    const h = Math.min(meta.h, viewport.h - TOPBAR_H - 24);
    if (w === win.w && h === win.h) return;
    wm.getState().update(win.id, { w, h, x: DOCK_W + 12, y: TOPBAR_H + 12 });
  }, [mobile, win.app, win.id, win.w, win.h, win.maximized, win.tile, viewport.w, viewport.h, wm]);

  const rect: Rect = useMemo(
    () =>
      win.maximized
        ? tileRect("max")
        : win.tile
          ? tileRect(win.tile)
          : { x: win.x, y: win.y, w: win.w, h: win.h },
    // viewport size is part of the tiled geometry
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [win.maximized, win.tile, win.x, win.y, win.w, win.h, viewport.w, viewport.h],
  );
  const snapped = win.maximized || !!win.tile;

  const onTitlePointerDown = useCallback(
    (e: ReactPointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest(NO_DRAG)) return;
      const startX = e.clientX;
      const startY = e.clientY;
      const start = { ...rect };
      let moved = false;
      let detached = !snapped;
      let base = start;
      let snap: ReturnType<typeof snapFor> = null;

      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) {
          moved = true;
          wm.getState().setDragging(true);
        }
        if (!detached) {
          // Pull a maximized / tiled window off its edge.
          const restore = win.restore ?? { x: win.x, y: win.y, w: win.w, h: win.h };
          const ratio = (startX - start.x) / start.w;
          base = {
            x: startX - restore.w * ratio,
            y: start.y,
            w: restore.w,
            h: restore.h,
          };
          wm.getState().update(win.id, {
            maximized: false,
            tile: null,
            restore: null,
            w: restore.w,
            h: restore.h,
          });
          detached = true;
        }
        const x = Math.round(base.x + dx);
        const y = Math.round(Math.max(TOPBAR_H, base.y + dy));
        wm.getState().update(win.id, { x, y });
        snap = snapFor(ev.clientX, ev.clientY);
        wm.getState().setDragging(true, snap ? tileRect(snap) : null);
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        if (!moved) return;
        wm.getState().setDragging(false);
        if (snap) {
          const cur = wm.getState().wins.find((w) => w.id === win.id);
          if (!cur) return;
          const restore = { x: cur.x, y: Math.max(TOPBAR_H + 20, cur.y), w: cur.w, h: cur.h };
          wm.getState().update(win.id, {
            maximized: snap === "max",
            tile: snap === "max" ? null : snap,
            restore,
          });
        }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [rect, snapped, win, wm],
  );

  const onResizeDown = (dir: Dir) => (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const meta = APP_META[win.app];
    const startX = e.clientX;
    const startY = e.clientY;
    const start = { ...rect };
    wm.getState().setDragging(true);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let { x, y, w, h } = start;
      if (dir.includes("e")) w = Math.max(meta.minW, start.w + dx);
      if (dir.includes("s")) h = Math.max(meta.minH, start.h + dy);
      if (dir.includes("w")) {
        w = Math.max(meta.minW, start.w - dx);
        x = start.x + start.w - w;
      }
      if (dir.includes("n")) {
        h = Math.max(meta.minH, start.h - dy);
        y = start.y + start.h - h;
        if (y < TOPBAR_H) {
          h -= TOPBAR_H - y;
          y = TOPBAR_H;
        }
      }
      wm.getState().update(win.id, { x, y, w, h });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      wm.getState().setDragging(false);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  if (mobile) return (
    <Ctx.Provider value={{ win, active, slot }}>
      <section role="dialog" aria-label={title} data-mobile-app={win.app} className="os-mobile-window" hidden={!active || win.minimized}>
        <div className="os-mobile-navigation"><button onClick={() => useWm.setState({ focusedId: null })}>‹ {t("home")}</button><strong>{t(`app.${win.app}`)}</strong><button aria-label={t("close")} onClick={() => wm.getState().close(win.id)}>×</button></div>
        {customHeader && <header className="os-mobile-toolbar"><div ref={setSlot} className="flex min-w-0 flex-1 items-center gap-1.5" /></header>}
        <div className="os-mobile-content">{children}</div>
      </section>
    </Ctx.Provider>
  );
  if (win.minimized) return null;

  const animClass =
    win.anim === "open"
      ? styles.winOpen
      : win.anim === "close"
        ? styles.winClose
        : win.anim === "min"
          ? styles.winMin
          : "";

  return (
    <Ctx.Provider value={{ win, active, slot }}>
      <section
        role="dialog"
        aria-label={title}
        className={`absolute flex flex-col overflow-visible ${animClass}`}
        style={{
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          zIndex: win.z,
        }}
        onPointerDownCapture={() => wm.getState().focus(win.id)}
      >
        <div
          className={`flex h-full w-full flex-col overflow-hidden border bg-[var(--win)] ${
            snapped ? "rounded-none" : "rounded-[12px]"
          }`}
          style={{
            borderColor: "var(--border)",
            boxShadow: active ? "var(--shadow)" : "var(--shadow-inactive)",
          }}
        >
          <header
            className="relative flex h-[46px] shrink-0 items-center gap-1.5 border-b px-1.5"
            style={{
              background: active ? "var(--header)" : "var(--header-inactive)",
              borderColor: "var(--line)",
            }}
            onPointerDown={onTitlePointerDown}
            onDoubleClick={(e) => {
              if ((e.target as HTMLElement).closest(NO_DRAG)) return;
              wm.getState().toggleMax(win.id);
            }}
          >
            <div ref={setSlot} className="flex min-w-0 flex-1 items-center gap-1.5" />
            {!customHeader && (
              <span
                className={`pointer-events-none absolute left-1/2 max-w-[55%] -translate-x-1/2 truncate text-[14px] font-bold ${
                  active ? "" : "opacity-60"
                }`}
              >
                {title}
              </span>
            )}
            <div className="flex shrink-0 items-center gap-[13px] pl-2 pr-[7px]" data-nodrag>
              <WinButton label="minimize" onClick={() => wm.getState().minimize(win.id)}>
                <MdMinimize className="-mt-1" />
              </WinButton>
              <WinButton label="maximize" onClick={() => wm.getState().toggleMax(win.id)}>
                {snapped ? <MdFilterNone className="text-[11px]" /> : <MdCropSquare />}
              </WinButton>
              <WinButton label="close" close active={active} onClick={() => wm.getState().close(win.id)}>
                <MdClose />
              </WinButton>
            </div>
          </header>
          <div className="relative min-h-0 flex-1">{children}</div>
        </div>
        {!snapped &&
          HANDLES.map((h) => (
            <div
              key={h.dir}
              className={`absolute z-10 ${h.className}`}
              style={{ cursor: h.cursor }}
              onPointerDown={onResizeDown(h.dir)}
            />
          ))}
      </section>
    </Ctx.Provider>
  );
}

function WinButton({
  children,
  onClick,
  label,
  close,
  active,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  close?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex h-6 w-6 items-center justify-center rounded-full text-[14px] transition-colors ${
        close && active
          ? "bg-[#E95420] text-white hover:bg-[#f0662f]"
          : "bg-[var(--btn)] hover:bg-[var(--btn-hover)]"
      }`}
    >
      {children}
    </button>
  );
}

/** Shared header-bar button. */
export function HeaderButton({
  children,
  onClick,
  title,
  active,
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  title?: string;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-[34px] min-w-[34px] items-center justify-center gap-1.5 rounded-[8px] px-2 text-[18px] transition-colors disabled:opacity-35 ${
        active ? "bg-[var(--active)]" : "hover:bg-[var(--btn)]"
      } ${className}`}
    >
      {children}
    </button>
  );
}
