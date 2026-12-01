"use client";

import { useState, type DragEvent, type MouseEvent, type ReactNode } from "react";
import { DOCK_W, TOPBAR_H } from "../constants";
import { TRASH_ID } from "../content";
import { activateApp, emptyTrash, launch, quitApp, trashNodes } from "../fsops";
import { useT } from "../i18n";
import { AppIcon, ShowAppsIcon, TrashSvg } from "../icons";
import styles from "../os.module.css";
import { useFs } from "../store/fs";
import { useUi } from "../store/ui";
import { useWm } from "../store/wm";
import type { AppId } from "../types";
import { readDrag } from "./dnd";

const PINNED: AppId[] = ["browser", "files", "music", "terminal", "editor", "code", "settings"];

export default function Dock() {
  const t = useT();
  const wins = useWm((s) => s.wins);
  const focusedId = useWm((s) => s.focusedId);
  const launching = useUi((s) => s.launching);
  const overview = useUi((s) => s.overview);
  const trashFull = useFs((s) => Object.values(s.nodes).some((n) => n.parentId === TRASH_ID));
  const [hover, setHover] = useState<string | null>(null);
  const [dropTrash, setDropTrash] = useState(false);

  const running = (app: AppId) => wins.filter((w) => w.app === app && w.anim !== "close");
  const focusedApp = wins.find((w) => w.id === focusedId && !w.minimized)?.app;
  const extra = Array.from(new Set(wins.map((w) => w.app))).filter((a) => !PINNED.includes(a));
  const items = [...PINNED, ...extra];

  const appMenu = (app: AppId) => (e: MouseEvent) => {
    e.preventDefault();
    const count = running(app).length;
    useUi.getState().openMenu(e.clientX, e.clientY, [
      { label: t(`app.${app}`), disabled: true },
      { separator: true },
      { label: t("newWindow"), onClick: () => launch(app, {}, { newWindow: true }) },
      ...(count > 0 ? [{ separator: true }, { label: t("quit"), onClick: () => quitApp(app) }] : []),
    ]);
  };

  return (
    <nav
      className="absolute left-0 z-[99000] flex flex-col items-center gap-1 border-r border-white/5 bg-[rgba(22,22,22,0.82)] py-1.5 backdrop-blur-xl"
      style={{ top: TOPBAR_H, bottom: 0, width: DOCK_W }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((app) => {
        const count = running(app).length;
        return (
          <DockItem
            key={app}
            label={t(`app.${app}`)}
            hover={hover === app}
            setHover={(v) => setHover(v ? app : null)}
            active={focusedApp === app}
            count={count}
            pulsing={launching.includes(app)}
            onClick={() => activateApp(app)}
            onAuxClick={(e) => {
              if (e.button === 1) launch(app, {}, { newWindow: true });
            }}
            onContextMenu={appMenu(app)}
          >
            <AppIcon app={app} size={46} />
          </DockItem>
        );
      })}
      <div className="flex-1" />
      <div className="mb-1 h-px w-9 bg-white/15" />
      <DockItem
        label={t("trash")}
        hover={hover === "trash"}
        setHover={(v) => setHover(v ? "trash" : null)}
        active={dropTrash}
        count={0}
        onClick={() => launch("files", { folderId: TRASH_ID })}
        onContextMenu={(e) => {
          e.preventDefault();
          useUi.getState().openMenu(e.clientX, e.clientY, [
            { label: t("openTrash"), onClick: () => launch("files", { folderId: TRASH_ID }) },
            { label: t("emptyTrash"), disabled: !trashFull, onClick: emptyTrash },
          ]);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDropTrash(true);
        }}
        onDragLeave={() => setDropTrash(false)}
        onDrop={(e) => {
          setDropTrash(false);
          const data = readDrag(e);
          if (data) trashNodes(data.ids);
        }}
      >
        <TrashSvg size={46} full={trashFull} />
      </DockItem>
      <DockItem
        label={t("showApps")}
        hover={hover === "apps"}
        setHover={(v) => setHover(v ? "apps" : null)}
        active={overview === "apps"}
        count={0}
        onClick={() => useUi.getState().setOverview(overview === "apps" ? null : "apps")}
      >
        <span className="flex h-[46px] w-[46px] items-center justify-center">
          <ShowAppsIcon size={30} />
        </span>
      </DockItem>
    </nav>
  );
}

function DockItem({
  children,
  label,
  hover,
  setHover,
  active,
  count,
  pulsing,
  onClick,
  onAuxClick,
  onContextMenu,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  children: ReactNode;
  label: string;
  hover: boolean;
  setHover: (v: boolean) => void;
  active: boolean;
  count: number;
  pulsing?: boolean;
  onClick: () => void;
  onAuxClick?: (e: MouseEvent) => void;
  onContextMenu?: (e: MouseEvent) => void;
  onDragOver?: (e: DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: DragEvent) => void;
}) {
  return (
    <div className="relative flex w-full justify-center">
      {count > 0 && (
        <span className="absolute left-[3px] top-1/2 flex -translate-y-1/2 flex-col gap-[3px]">
          {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
            <span key={i} className="h-[5px] w-[5px] rounded-full bg-[#E95420]" />
          ))}
        </span>
      )}
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        onAuxClick={onAuxClick}
        onContextMenu={onContextMenu}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`flex h-[56px] w-[56px] items-center justify-center rounded-[12px] transition-colors ${
          active ? "bg-white/15" : "hover:bg-white/10"
        }`}
      >
        <span className={pulsing ? styles.pulse : ""}>{children}</span>
      </button>
      {hover && (
        <span
          className={`pointer-events-none absolute left-[64px] top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded-[10px] bg-[rgba(30,30,30,0.95)] px-3 py-1.5 text-[13px] font-medium text-white shadow-lg ${styles.fadeIn}`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
