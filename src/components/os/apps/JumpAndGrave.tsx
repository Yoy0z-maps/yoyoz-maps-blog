"use client";

import { useEffect, useRef, useState } from "react";
import { MdHelpOutline, MdOpenInNew, MdRefresh } from "react-icons/md";
import { useT } from "../i18n";
import { AppIcon } from "../icons";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWm } from "../store/wm";

const GAME_URL = "https://jumpandgrave.xyz/";

export default function JumpAndGrave() {
  const t = useT();
  const { win, active } = useWin();
  const frame = useRef<HTMLIFrameElement>(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    // A timeout offers recovery; it cannot detect cross-origin iframe rejection.
    const timeout = window.setTimeout(() => setLoading(false), 15000);
    return () => window.clearTimeout(timeout);
  }, [revision]);

  const reload = () => {
    setLoading(true);
    setHelp(false);
    setRevision((value) => value + 1);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#101426]">
      <WindowHeader>
        <span className="ml-2"><AppIcon app="jumpandgrave" size={26} /></span>
        <span className="min-w-0 flex-1 truncate px-2 text-[14px] font-bold">{t("app.jumpandgrave")}</span>
        <HeaderButton title={t("reload")} onClick={reload}><MdRefresh /></HeaderButton>
        <HeaderButton title={t("gameHelp")} active={help} onClick={() => setHelp(!help)}><MdHelpOutline /></HeaderButton>
      </WindowHeader>
      <iframe
        key={revision}
        ref={frame}
        src={GAME_URL}
        title={t("app.jumpandgrave")}
        className="block h-full w-full border-0"
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock allow-forms allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLoading(false)}
      />
      {!active && (
        <button
          className="absolute inset-0 cursor-default"
          aria-label={t("app.jumpandgrave")}
          onClick={() => {
            useWm.getState().focus(win.id);
            frame.current?.focus();
          }}
        />
      )}
      {loading && <div role="status" className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center"><span className="rounded-full bg-black/80 px-4 py-2 text-sm text-white">{t("gameLoading")}</span></div>}
      {help && (
        <div className="absolute right-3 top-3 w-[min(320px,calc(100%-24px))] rounded-xl border border-[var(--line)] bg-[var(--win)] p-4 text-sm text-[var(--fg)] shadow-xl">
          <p>{t("gameHelpBody")}</p>
          <a href={GAME_URL} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-2 font-bold text-[#E95420]"><MdOpenInNew />{t("openExternal")}</a>
        </div>
      )}
    </div>
  );
}
