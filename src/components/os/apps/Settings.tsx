"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  MdBluetooth,
  MdCheck,
  MdInfoOutline,
  MdLanguage,
  MdLock,
  MdPalette,
  MdVolumeUp,
  MdWifi,
} from "react-icons/md";
import { HOST, OS_NAME, OS_VERSION, STORAGE_KEY, WALLPAPERS } from "../constants";
import { LANGS, useT, type TKey } from "../i18n";
import { Logo } from "../icons";
import styles from "../os.module.css";
import { useFs } from "../store/fs";
import { useSettings } from "../store/settings";
import { useUi } from "../store/ui";
import { WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

type Panel = "wifi" | "bluetooth" | "appearance" | "sound" | "region" | "about";

const PANELS: { id: Panel; label: TKey; icon: ReactNode; color: string }[] = [
  { id: "wifi", label: "wifi", icon: <MdWifi />, color: "#3584E4" },
  { id: "bluetooth", label: "bluetooth", icon: <MdBluetooth />, color: "#3584E4" },
  { id: "appearance", label: "appearance", icon: <MdPalette />, color: "#E95420" },
  { id: "sound", label: "sound", icon: <MdVolumeUp />, color: "#26a269" },
  { id: "region", label: "regionLang", icon: <MdLanguage />, color: "#9141ac" },
  { id: "about", label: "about", icon: <MdInfoOutline />, color: "#5e5c64" },
];

export default function Settings() {
  const t = useT();
  const { win } = useWin();
  const [panel, setPanel] = useState<Panel>((win.props.panel as Panel) || "appearance");
  const lastNonce = useRef(win.props.nonce);
  useWindowTitle(t("app.settings"));

  useEffect(() => {
    if (win.props.nonce !== lastNonce.current) {
      lastNonce.current = win.props.nonce;
      if (win.props.panel) setPanel(win.props.panel as Panel);
    }
  }, [win.props.nonce, win.props.panel]);

  const current = PANELS.find((p) => p.id === panel)!;

  return (
    <div className="flex h-full">
      <WindowHeader>
        <span className="w-[236px] shrink-0 text-center text-[14px] font-bold">{t("app.settings")}</span>
        <span className="min-w-0 flex-1 truncate text-center text-[14px] font-bold">{t(current.label)}</span>
      </WindowHeader>
      <aside className="os-scroll w-[240px] shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--sidebar)] p-1.5">
        {PANELS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPanel(p.id)}
            className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[14px] ${
              panel === p.id ? "bg-[var(--active)] font-bold" : "hover:bg-[var(--hover)]"
            }`}
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[16px] text-white"
              style={{ background: p.color }}
            >
              {p.icon}
            </span>
            {t(p.label)}
          </button>
        ))}
      </aside>
      <main className={`os-scroll min-w-0 flex-1 overflow-y-auto bg-[var(--view)] ${styles.fadeIn}`} key={panel}>
        <div className="mx-auto max-w-[620px] px-8 py-8">
          {panel === "wifi" && <WifiPanel />}
          {panel === "bluetooth" && <BluetoothPanel />}
          {panel === "appearance" && <AppearancePanel />}
          {panel === "sound" && <SoundPanel />}
          {panel === "region" && <RegionPanel />}
          {panel === "about" && <AboutPanel />}
        </div>
      </main>
    </div>
  );
}

function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      {title && <h3 className="mb-2 text-[14px] font-bold">{title}</h3>}
      <div className="divide-y divide-[var(--line)] overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--card)]">
        {children}
      </div>
    </section>
  );
}

function Row({ label, value, children }: { label: string; value?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-[52px] items-center gap-4 px-4 py-2.5 text-[14px]">
      <span className="flex-1">{label}</span>
      {value !== undefined && <span className="os-selectable text-right text-[var(--fg-dim)]">{value}</span>}
      {children}
    </div>
  );
}

function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`relative h-[26px] w-[48px] rounded-full transition-colors ${on ? "bg-[#E95420]" : "bg-[var(--btn-hover)]"}`}
    >
      <span
        className={`absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[25px]" : "left-[3px]"}`}
      />
    </button>
  );
}

function WifiPanel() {
  const t = useT();
  const wifi = useSettings((s) => s.wifi);
  const set = useSettings((s) => s.set);
  const networks = ["yoy0z-net", "Cafe_Latte_5G", "KT_GiGA_2G_A1B2", "iptime", "U+Net3F21"];
  return (
    <>
      <Group>
        <Row label={t("wifi")}>
          <Switch on={wifi} onChange={(v) => set({ wifi: v })} />
        </Row>
      </Group>
      {wifi ? (
        <Group title="Visible Networks">
          {networks.map((n, i) => (
            <Row key={n} label={n}>
              {i === 0 && <span className="text-[13px] text-[var(--fg-dim)]">{t("connectedTo", { ssid: "" }).trim()}</span>}
              {i > 0 && <MdLock className="opacity-50" />}
              <MdWifi className="opacity-70" style={{ opacity: 1 - i * 0.15 }} />
            </Row>
          ))}
        </Group>
      ) : (
        <p className="mt-10 text-center text-[var(--fg-faint)]">{t("wifiOff")}</p>
      )}
    </>
  );
}

function BluetoothPanel() {
  const t = useT();
  const on = useSettings((s) => s.bluetooth);
  const set = useSettings((s) => s.set);
  return (
    <>
      <Group>
        <Row label={t("bluetooth")}>
          <Switch on={on} onChange={(v) => set({ bluetooth: v })} />
        </Row>
      </Group>
      <div className="mt-12 flex flex-col items-center gap-4 text-[var(--fg-faint)]">
        {on && <span className={`h-8 w-8 rounded-full border-4 border-[var(--line)] border-t-[#E95420] ${styles.spin}`} />}
        <p>{on ? t("btNone") : t("btOff")}</p>
      </div>
    </>
  );
}

function AppearancePanel() {
  const t = useT();
  const theme = useSettings((s) => s.theme);
  const wallpaper = useSettings((s) => s.wallpaper);
  const set = useSettings((s) => s.set);
  return (
    <>
      <section className="mb-7">
        <h3 className="mb-3 text-[14px] font-bold">{t("style")}</h3>
        <div className="flex gap-6">
          {(["light", "dark"] as const).map((mode) => (
            <button key={mode} onClick={() => set({ theme: mode })} className="flex flex-col items-center gap-2">
              <span
                className={`os-theme-preview relative flex h-[110px] w-[180px] overflow-hidden rounded-[12px] border-[3px] ${
                  theme === mode ? "border-[#E95420]" : "border-transparent"
                }`}
                style={{ background: WALLPAPERS[0].css }}
              >
                <span
                  className="absolute bottom-3 left-5 right-5 top-5 rounded-[6px] shadow-lg"
                  style={{ background: mode === "dark" ? "#2c2c2c" : "#fafafa" }}
                >
                  <span className="block h-4 rounded-t-[6px]" style={{ background: mode === "dark" ? "#383838" : "#ebebeb" }} />
                </span>
              </span>
              <span className="text-[14px]">{t(mode)}</span>
            </button>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-[14px] font-bold">{t("background")}</h3>
        <div className="grid grid-cols-3 gap-4">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              onClick={() => set({ wallpaper: w.id })}
              className={`relative h-[96px] overflow-hidden rounded-[10px] border-[3px] ${
                wallpaper === w.id ? "border-[#E95420]" : "border-transparent hover:border-[var(--line)]"
              }`}
              style={{ background: w.css }}
              title={w.name}
            >
              {wallpaper === w.id && (
                <span className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#E95420] text-white">
                  <MdCheck />
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function SoundPanel() {
  const t = useT();
  const volume = useSettings((s) => s.volume);
  const muted = useSettings((s) => s.muted);
  const set = useSettings((s) => s.set);
  const level = muted ? 0 : volume;
  return (
    <Group title={t("outputVolume")}>
      <Row label={t("volume")}>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(level * 100)}
          onChange={(e) => set({ volume: Number(e.target.value) / 100, muted: false })}
          className={`${styles.range} w-[260px]`}
          style={{ ["--fill" as string]: `${Math.round(level * 100)}%` }}
        />
        <span className="w-10 text-right tabular-nums text-[var(--fg-dim)]">{Math.round(level * 100)}%</span>
      </Row>
    </Group>
  );
}

function RegionPanel() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const set = useSettings((s) => s.set);
  return (
    <>
      <p className="mb-4 text-[14px] text-[var(--fg-dim)]">{t("langDesc")}</p>
      <Group title={t("language")}>
        {LANGS.map((l) => (
          <button
            key={l.id}
            onClick={() => set({ lang: l.id })}
            className="flex min-h-[52px] w-full items-center gap-4 px-4 text-left text-[14px] hover:bg-[var(--hover)]"
          >
            <span className="flex-1">{l.label}</span>
            <span className="text-[var(--fg-faint)]">{l.locale}</span>
            <span className="w-5 text-[#E95420]">{lang === l.id && <MdCheck className="text-[18px]" />}</span>
          </button>
        ))}
      </Group>
    </>
  );
}

function AboutPanel() {
  const t = useT();
  const resetUserData = useFs((s) => s.resetUserData);
  const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { deviceMemory?: number }) : null;
  const [used, setUsed] = useState("–");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? "";
      setUsed(`${(new Blob([raw]).size / 1000).toFixed(1)} kB`);
    } catch {
      setUsed(t("unknown"));
    }
  }, [t]);

  return (
    <>
      <div className="mb-8 flex flex-col items-center">
        <Logo size={96} ring />
        <p className="mt-4 text-[24px] font-light">
          {OS_NAME.split(" ")[0]} <span className="font-bold">{OS_NAME.split(" ")[1]}</span>
        </p>
        <p className="text-[13px] text-[var(--fg-dim)]">{OS_VERSION}</p>
      </div>
      <Group>
        <Row label={t("deviceName")} value={HOST} />
      </Group>
      <Group>
        <Row label={t("memory")} value={nav?.deviceMemory ? `${nav.deviceMemory} GiB` : t("unknown")} />
        <Row label={t("processor")} value={nav?.hardwareConcurrency ? t("cores", { n: nav.hardwareConcurrency }) : t("unknown")} />
        <Row label={t("screen")} value={typeof window !== "undefined" ? `${window.screen.width} × ${window.screen.height}` : "–"} />
        <Row label={t("disk")} value={used} />
      </Group>
      <Group>
        <Row label={t("osNameLabel")} value={`${OS_NAME} ${OS_VERSION}`} />
        <Row label={t("osType")} value="64-bit" />
        <Row label={t("windowing")} value="Web · React 18" />
      </Group>
      <Group>
        <Row label={t("resetData")}>
          <button
            onClick={() =>
              useUi.getState().openDialog({
                type: "confirm",
                title: t("resetData"),
                message: t("resetDataDesc"),
                buttons: [
                  { label: t("cancel") },
                  {
                    label: t("delete"),
                    kind: "danger",
                    onClick: () => {
                      resetUserData();
                      setUsed("0.0 kB");
                      useUi.getState().notify({ title: t("resetDone"), icon: "settings" });
                    },
                  },
                ],
              })
            }
            className="rounded-[8px] bg-[#c01c28] px-3 py-1.5 text-[13px] font-bold text-white hover:bg-[#d62e3a]"
          >
            {t("resetData")}
          </button>
        </Row>
        <p className="px-4 pb-3 text-[12px] text-[var(--fg-dim)]">{t("resetDataDesc")}</p>
      </Group>
    </>
  );
}
