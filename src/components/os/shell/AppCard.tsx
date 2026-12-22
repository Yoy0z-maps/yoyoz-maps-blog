"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MdClose } from "react-icons/md";
import { AppIcon } from "../icons";
import { useT } from "../i18n";
import { useUi } from "../store/ui";
import { useWm } from "../store/wm";
import type { WinState } from "../types";
import { GLYPH, stage, swipeHandlers } from "./mobileStage";

/** A mobile app window with what it needs to be a card in the app switcher. `mobileStage` moves it. */
export default function AppCard({
  win,
  active,
  title,
  children,
}: {
  win: WinState;
  active: boolean;
  title: string;
  children: ReactNode;
}) {
  const t = useT();
  const switching = useUi((s) => Boolean(s.overview));
  const face = useRef<HTMLElement>(null);
  const name = t(`app.${win.app}`);
  // In time for apps that take the focus when they come to the front.
  useLayoutEffect(() => {
    if (face.current) face.current.inert = switching;
  }, [switching]);

  // The window and its icon have to stay the first two children.
  return (
    <div className="os-mobile-card" data-win={win.id} hidden={!active || win.minimized}>
      <section
        ref={face}
        role="dialog"
        aria-label={title}
        data-mobile-app={win.app}
        className="os-mobile-window"
        onPointerDownCapture={() => useWm.getState().focus(win.id)}
      >
        {children}
      </section>
      <span className="os-mobile-glyph" aria-hidden>
        <AppIcon app={win.app} size={GLYPH} />
      </span>
      <div className="os-mobile-label" aria-hidden>
        <AppIcon app={win.app} size={28} />
        <strong>{name}</strong>
      </div>
      {switching && (
        <>
          <button
            {...swipeHandlers}
            className="os-mobile-cover"
            aria-label={name}
            onClick={(e) => stage?.clickCard(e, win.id)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) stage?.showCard(win.id);
            }}
          />
          <button
            className="os-mobile-close"
            aria-label={`${name} ${t("close")}`}
            onClick={() => stage?.closeCard(win.id)}
          >
            <MdClose />
          </button>
        </>
      )}
    </div>
  );
}
