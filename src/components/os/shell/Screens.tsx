/* eslint-disable @next/next/no-img-element */
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  MdAccessibilityNew,
  MdArrowBack,
  MdArrowForward,
  MdPowerSettingsNew,
  MdVolumeUp,
  MdWifi,
} from "react-icons/md";
import { AVATAR, FULL_NAME, HOST, LOGIN_SOUND, OS_NAME, OS_VERSION, USER, WALLPAPERS } from "../constants";
import { localeOf, useLang, useT } from "../i18n";
import { Logo } from "../icons";
import styles from "../os.module.css";
import { useSettings } from "../store/settings";
import { useUi } from "../store/ui";
import { useNow } from "./TopBar";

const MONO = "font-[family-name:var(--font-ubuntu-mono)]";

/* ------------------------------- GRUB ------------------------------- */

const GRUB_ENTRIES = [
  `*${OS_NAME}`,
  ` Advanced options for ${OS_NAME}`,
  " Memory test (memtest86+x64.efi)",
  " UEFI Firmware Settings",
];

export function Grub() {
  const setPhase = useUi((s) => s.setPhase);
  const [sel, setSel] = useState(0);
  const [left, setLeft] = useState(3);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) return;
    if (left <= 0) {
      setPhase("boot");
      return;
    }
    const id = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left, held, setPhase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setHeld(true);
        setSel((s) => (s + (e.key === "ArrowDown" ? 1 : GRUB_ENTRIES.length - 1)) % GRUB_ENTRIES.length);
      } else if (e.key === "Enter") setPhase("boot");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPhase]);

  return (
    <div className={`absolute inset-0 flex flex-col items-center bg-black pt-[8vh] text-[17px] text-[#aaa] ${MONO}`}>
      <p className="mb-6">GNU GRUB  version 2.12</p>
      <div className="w-[min(820px,92vw)] border border-[#aaa] p-1">
        {GRUB_ENTRIES.map((entry, i) => (
          <button
            key={entry}
            type="button"
            onClick={() => {
              setHeld(true);
              setSel(i);
            }}
            onDoubleClick={() => setPhase("boot")}
            className={`block w-full whitespace-pre px-1 text-left leading-[1.5] ${
              sel === i ? "bg-[#aaa] text-black" : ""
            }`}
          >
            {entry}
          </button>
        ))}
        <div className="h-[30vh]" />
      </div>
      <div className="mt-4 w-[min(820px,92vw)] whitespace-pre-wrap pl-6 leading-[1.5]">
        {"Use the ↑ and ↓ keys to select which entry is highlighted.\nPress enter to boot the selected OS, `e' to edit the commands\nbefore booting or `c' for a command-line."}
        {!held && `\n   The highlighted entry will be executed automatically in ${left}s.`}
      </div>
      <button
        type="button"
        onClick={() => setPhase("boot")}
        className="mt-8 rounded border border-[#555] px-3 py-1 text-[14px] text-[#777] hover:text-white"
      >
        Enter ⏎
      </button>
    </div>
  );
}

/* ------------------------------ Plymouth ------------------------------ */

const BOOT_LOG = [
  "Started Journal Service.",
  "Finished Load Kernel Modules.",
  "Mounted FUSE Control File System.",
  "Started Network Name Resolution.",
  "Reached target Local File Systems.",
  "Started Blog Content Indexer (velog-rss).",
  "Started Trip Photo Sync (supabase).",
  "Reached target Network is Online.",
  "Started Music Library Service.",
  "Started GNOME Display Manager.",
  "Reached target Graphical Interface.",
];

function Plymouth({ verbose, text }: { verbose: boolean; text?: string }) {
  if (verbose)
    return (
      <div className={`absolute inset-0 overflow-hidden bg-black p-4 text-[15px] leading-[1.45] text-[#ccc] ${MONO}`}>
        {BOOT_LOG.map((line, i) => (
          <p key={line} className={styles.fadeIn} style={{ animationDelay: `${i * 0.12}s`, animationFillMode: "both" }}>
            [<span className="text-[#4ad35b]">  OK  </span>] {line}
          </p>
        ))}
      </div>
    );
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center bg-black ${styles.fadeIn}`}>
      <Logo size={112} ring />
      <div className={`mt-14 ${styles.dots}`}>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="absolute bottom-[9vh] text-[26px] font-light tracking-wide text-white">
        {OS_NAME.split(" ")[0]}
        <span className="font-bold"> {OS_NAME.split(" ")[1]}</span>
      </p>
      {text && <p className="absolute bottom-[5vh] text-[13px] text-white/50">{text}</p>}
    </div>
  );
}

export function Boot() {
  const setPhase = useUi((s) => s.setPhase);
  const [verbose, setVerbose] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setPhase("login"), 2600);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVerbose((v) => !v);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [setPhase]);
  return <Plymouth verbose={verbose} text="Esc" />;
}

export function Shutdown({ reboot }: { reboot?: boolean }) {
  const router = useRouter();
  const setPhase = useUi((s) => s.setPhase);
  const [black, setBlack] = useState(false);
  useEffect(() => {
    const fade = window.setTimeout(() => setBlack(true), reboot ? 1500 : 1800);
    const done = window.setTimeout(() => {
      if (reboot) setPhase("grub");
      else router.push("/");
    }, reboot ? 2000 : 2400);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [reboot, router, setPhase]);
  return (
    <>
      <Plymouth verbose={false} />
      <div
        className="absolute inset-0 bg-black transition-opacity duration-500"
        style={{ opacity: black ? 1 : 0 }}
      />
    </>
  );
}

/* --------------------------------- GDM --------------------------------- */

function GdmBar() {
  const lang = useLang();
  const now = useNow(5000);
  const label = new Intl.DateTimeFormat(localeOf(lang), {
    month: "short",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  return (
    <div className="absolute inset-x-0 top-0 flex h-8 items-center justify-between bg-black/90 px-4 text-[14px] font-medium text-white">
      <span />
      <span className="absolute left-1/2 -translate-x-1/2">{label}</span>
      <span className="flex items-center gap-3 text-[16px]">
        <MdAccessibilityNew />
        <MdWifi />
        <MdVolumeUp />
        <MdPowerSettingsNew />
      </span>
    </div>
  );
}

/** The login password changes daily: today's local date as YYYYMMDD. */
export function todayPassword(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function PasswordEntry({ onDone, onBack, label }: { onDone: () => void; onBack?: () => void; label: string }) {
  const t = useT();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!busy) ref.current?.focus();
  }, [busy]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = value.trim() === todayPassword();
    window.setTimeout(() => {
      if (ok) return onDone();
      setBusy(false);
      setValue("");
      setFailed((n) => n + 1);
    }, ok ? 700 : 1100);
  };
  return (
    <form
      key={failed}
      onSubmit={submit}
      className={`flex flex-col items-center ${failed ? styles.shake : styles.fadeIn}`}
    >
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="back"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[18px] hover:bg-white/20"
          >
            <MdArrowBack />
          </button>
        )}
        <input
          ref={ref}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          disabled={busy}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onBack?.()}
          placeholder={t("password")}
          className="h-10 w-[280px] rounded-full border border-white/10 bg-white/10 px-5 text-[14px] text-white outline-none placeholder:text-white/50 focus:border-[#E95420]"
        />
        <button
          type="submit"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[20px] text-white hover:bg-[#E95420]"
        >
          {busy ? (
            <span className={`h-4 w-4 rounded-full border-2 border-white/30 border-t-white ${styles.spin}`} />
          ) : (
            <MdArrowForward />
          )}
        </button>
      </div>
      <p className="mt-3 min-h-[20px] text-[13px] text-[#ff8a75]">{failed > 0 && t("authFailed")}</p>
      {failed > 0 && <p className="text-[13px] text-white/50">{t("loginHint")}</p>}
    </form>
  );
}

function playLoginSound() {
  try {
    const { volume, muted } = useSettings.getState();
    if (muted) return;
    const audio = new Audio(LOGIN_SOUND);
    audio.volume = Math.min(0.5, volume);
    void audio.play().catch(() => undefined);
  } catch {
    /* no audio */
  }
}

export function Login() {
  const t = useT();
  const setPhase = useUi((s) => s.setPhase);
  const [picked, setPicked] = useState(false);

  const login = () => {
    playLoginSound();
    setPhase("desktop");
  };

  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center text-white ${styles.fadeIn}`}
      style={{ background: "radial-gradient(120% 90% at 50% 0%, #3b1534 0%, #1f0d1c 55%, #120811 100%)" }}
    >
      <GdmBar />
      <div className="flex flex-col items-center">
        {!picked ? (
          <>
            <button
              type="button"
              onClick={() => setPicked(true)}
              className="flex w-[300px] items-center gap-4 rounded-[16px] px-5 py-4 text-left transition-colors hover:bg-white/10 focus:bg-white/10"
              autoFocus
            >
              <img src={AVATAR} alt="" className="h-14 w-14 rounded-full object-cover" />
              <span>
                <span className="block text-[16px] font-bold">{FULL_NAME}</span>
                <span className="block text-[13px] text-white/50">{USER}</span>
              </span>
            </button>
            <button type="button" className="mt-6 text-[13px] text-white/50 hover:text-white/80 hover:underline">
              {t("notListed")}
            </button>
          </>
        ) : (
          <>
            <img src={AVATAR} alt="" className={`h-[120px] w-[120px] rounded-full object-cover ${styles.popIn}`} />
            <p className="mb-6 mt-4 text-[20px] font-bold">{FULL_NAME}</p>
            <PasswordEntry onDone={login} onBack={() => setPicked(false)} label={t("signIn")} />
          </>
        )}
      </div>
      <div className="absolute bottom-10 flex items-center gap-3 text-white/90">
        <Logo size={34} />
        <span className="text-[20px] font-light">
          {OS_NAME.split(" ")[0]}
          <span className="font-bold"> {OS_NAME.split(" ")[1]}</span>
        </span>
      </div>
    </div>
  );
}

export function LockScreen() {
  const t = useT();
  const lang = useLang();
  const locale = localeOf(lang);
  const now = useNow(1000);
  const wallpaper = useSettings((s) => s.wallpaper);
  const [prompt, setPrompt] = useState(false);
  const bg = useMemo(() => WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0], [wallpaper]);

  useEffect(() => {
    if (prompt) return;
    const onKey = () => setPrompt(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prompt]);

  return (
    <div className={`absolute inset-0 z-[100001] overflow-hidden text-white ${styles.fadeIn}`} onClick={() => setPrompt(true)}>
      <div className="absolute inset-[-40px] scale-105 blur-2xl" style={{ background: bg.css }} />
      <div className="absolute inset-0 bg-black/35" />
      <GdmBar />
      {!prompt ? (
        <div className="absolute inset-x-0 top-[22vh] flex flex-col items-center">
          <p className="text-[96px] font-light leading-none tabular-nums">
            {new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: false }).format(now)}
          </p>
          <p className="mt-3 text-[22px] font-medium">
            {new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(now)}
          </p>
          <p className="absolute top-[52vh] text-[14px] text-white/60">{t("lockHint")}</p>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
          <img src={AVATAR} alt="" className={`h-[120px] w-[120px] rounded-full object-cover ${styles.popIn}`} />
          <p className="mb-6 mt-4 text-[20px] font-bold">{FULL_NAME}</p>
          <PasswordEntry
            label={t("unlock")}
            onBack={() => setPrompt(false)}
            onDone={() => useUi.getState().setLocked(false)}
          />
        </div>
      )}
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[12px] text-white/40">
        {HOST} · {OS_NAME} {OS_VERSION}
      </p>
    </div>
  );
}
