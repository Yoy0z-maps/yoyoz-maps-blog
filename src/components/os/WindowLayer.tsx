"use client";

import { useEffect, type ComponentType } from "react";
import Guestbook from "./apps/Guestbook";
import Browser from "./apps/Browser";
import Chess from "./apps/Chess";
import CodeEditor from "./apps/CodeEditor";
import JumpAndGrave from "./apps/JumpAndGrave";
import Mines from "./apps/Mines";
import DocViewer from "./apps/DocViewer";
import Files from "./apps/Files";
import ImageViewer from "./apps/ImageViewer";
import MusicPlayer from "./apps/MusicPlayer";
import Settings from "./apps/Settings";
import Terminal from "./apps/Terminal";
import TextEditor from "./apps/TextEditor";
import { useT } from "./i18n";
import { useWm } from "./store/wm";
import type { AppId } from "./types";
import Window, { useWin } from "./Window";

const APPS: Record<AppId, { Comp: ComponentType; customHeader?: boolean }> = {
  guestbook: { Comp: Guestbook },
  files: { Comp: Files, customHeader: true },
  terminal: { Comp: Terminal },
  music: { Comp: MusicPlayer },
  editor: { Comp: TextEditor, customHeader: true },
  code: { Comp: CodeEditor, customHeader: true },
  docs: { Comp: DocViewer, customHeader: true },
  images: { Comp: ImageViewer, customHeader: true },
  browser: { Comp: Browser, customHeader: true },
  settings: { Comp: Settings, customHeader: true },
  chess: { Comp: Chess, customHeader: true },
  mines: { Comp: Mines, customHeader: true },
  jumpandgrave: { Comp: JumpAndGrave, customHeader: true },
};

/** Lets an app set its window title. */
export function useWindowTitle(title: string) {
  const { win } = useWin();
  useEffect(() => {
    if (win.title !== title) useWm.getState().update(win.id, { title });
  }, [title, win.id, win.title]);
}

export default function WindowLayer() {
  const wins = useWm((s) => s.wins);
  const focusedId = useWm((s) => s.focusedId);
  const dragging = useWm((s) => s.dragging);
  const preview = useWm((s) => s.snapPreview);
  const t = useT();

  return (
    <>
      {preview && (
        <div
          className="pointer-events-none absolute rounded-[12px] border border-white/30 bg-white/15 backdrop-blur-sm transition-all duration-150"
          style={{
            left: preview.x + 6,
            top: preview.y + 6,
            width: preview.w - 12,
            height: preview.h - 12,
            zIndex: 5,
          }}
        />
      )}
      {wins.map((win) => {
        const app = APPS[win.app];
        return (
          <Window
            key={win.id}
            win={win}
            active={focusedId === win.id}
            title={win.title || t(`app.${win.app}`)}
            customHeader={app.customHeader}
          >
            <app.Comp />
          </Window>
        );
      })}
      {dragging && <div className="absolute inset-0" style={{ zIndex: 99990 }} />}
    </>
  );
}
