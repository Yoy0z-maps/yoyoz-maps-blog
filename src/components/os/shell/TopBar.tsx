"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  MdBattery20,
  MdBattery50,
  MdBattery80,
  MdBatteryChargingFull,
  MdBatteryFull,
  MdBluetooth,
  MdBluetoothDisabled,
  MdCheck,
  MdChevronLeft,
  MdChevronRight,
  MdDarkMode,
  MdKeyboardArrowRight,
  MdLock,
  MdNightlight,
  MdPause,
  MdPlayArrow,
  MdPowerSettingsNew,
  MdSettings,
  MdSkipNext,
  MdSkipPrevious,
  MdSpeed,
  MdVolumeDown,
  MdVolumeOff,
  MdVolumeUp,
  MdWifi,
  MdWifiOff,
} from "react-icons/md";
import { TOPBAR_H, TRACKS } from "../constants";
import { launch } from "../fsops";
import { LANGS, localeOf, useLang, useT } from "../i18n";
import { AppIcon } from "../icons";
import styles from "../os.module.css";
import { next, prev, toggle, useMusic } from "../store/music";
import { useSettings } from "../store/settings";
import { useUi } from "../store/ui";

type Pop = null | "calendar" | "quick" | "lang";

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), interval);
    return () => window.clearInterval(id);
  }, [interval]);
  return now;
}

function useBattery() {
  const [battery, setBattery] = useState<{ level: number; charging: boolean } | null>(null);
  useEffect(() => {
    type BatteryLike = EventTarget & { level: number; charging: boolean };
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> };
    if (!nav.getBattery) return;
    let target: BatteryLike | null = null;
    const update = () => target && setBattery({ level: target.level, charging: target.charging });
    nav
      .getBattery()
      .then((b) => {
        target = b;
        update();
        b.addEventListener("levelchange", update);
        b.addEventListener("chargingchange", update);
      })
      .catch(() => undefined);
    return () => {
      target?.removeEventListener("levelchange", update);
      target?.removeEventListener("chargingchange", update);
    };
  }, []);
  return battery;
}

function BatteryIcon({ battery }: { battery: { level: number; charging: boolean } | null }) {
  if (!battery) return <MdBatteryFull />;
  if (battery.charging) return <MdBatteryChargingFull />;
  if (battery.level > 0.85) return <MdBatteryFull />;
  if (battery.level > 0.6) return <MdBattery80 />;
  if (battery.level > 0.3) return <MdBattery50 />;
  return <MdBattery20 />;
}

export default function TopBar() {
  const [pop, setPop] = useState<Pop>(null);
  const t = useT();
  const lang = useLang();
  const now = useNow(5000);
  const overview = useUi((s) => s.overview);
  const settings = useSettings();
  const playing = useMusic((s) => s.playing);
  const battery = useBattery();
  const hot = useRef(0);

  const locale = localeOf(lang);
  const clock = useMemo(() => {
    const date = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", weekday: "short" }).format(now);
    const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: lang === "en" }).format(now);
    return `${date}  ${time}`;
  }, [now, locale, lang]);

  const volumeIcon =
    settings.muted || settings.volume === 0 ? (
      <MdVolumeOff />
    ) : settings.volume < 0.5 ? (
      <MdVolumeDown />
    ) : (
      <MdVolumeUp />
    );

  const toggleOverview = () => {
    setPop(null);
    useUi.getState().setOverview(overview ? null : "windows");
  };

  return (
    <>
      <div
        className="absolute left-0 top-0 z-[99995] h-[3px] w-[3px]"
        onPointerEnter={() => {
          if (Date.now() - hot.current < 800) return;
          hot.current = Date.now();
          toggleOverview();
        }}
      />
      <div
        className="absolute inset-x-0 top-0 z-[99994] flex items-center justify-between bg-black px-1.5 text-[14px] font-medium text-white"
        style={{ height: TOPBAR_H }}
      >
        <BarButton active={!!overview} onClick={toggleOverview}>
          {t("activities")}
        </BarButton>

        <div className="absolute left-1/2 -translate-x-1/2">
          <BarButton active={pop === "calendar"} onClick={() => setPop(pop === "calendar" ? null : "calendar")}>
            <span className="whitespace-pre tabular-nums">{clock}</span>
            {playing && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-white" />}
          </BarButton>
        </div>

        <div className="flex items-center gap-0.5">
          <BarButton active={pop === "lang"} onClick={() => setPop(pop === "lang" ? null : "lang")}>
            <span className="min-w-[18px] text-center">{LANGS.find((l) => l.id === lang)?.short}</span>
          </BarButton>
          <BarButton active={pop === "quick"} onClick={() => setPop(pop === "quick" ? null : "quick")}>
            <span className="flex items-center gap-2.5 text-[16px]">
              {settings.wifi ? <MdWifi /> : <MdWifiOff />}
              {volumeIcon}
              <span className="flex items-center gap-0.5">
                <BatteryIcon battery={battery} />
                {battery && <span className="text-[13px]">{Math.round(battery.level * 100)}%</span>}
              </span>
              <MdPowerSettingsNew />
            </span>
          </BarButton>
        </div>
      </div>

      {pop && (
        <div className="absolute inset-0 z-[99993]" onPointerDown={() => setPop(null)} />
      )}
      {pop === "calendar" && <CalendarPopover now={now} />}
      {pop === "lang" && <LangPopover close={() => setPop(null)} />}
      {pop === "quick" && <QuickSettings battery={battery} close={() => setPop(null)} />}
    </>
  );
}

function BarButton({
  children,
  onClick,
  active,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[26px] items-center rounded-full px-3 transition-colors ${
        active ? "bg-white/20" : "hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function Popover({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  return (
    <div
      className={`absolute z-[99995] rounded-[20px] border border-white/10 bg-[#2b2b2b] p-3 text-white shadow-[0_8px_30px_rgba(0,0,0,0.6)] ${styles.popIn} ${className}`}
      style={{ top: TOPBAR_H + 6 }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}

function CalendarPopover({ now }: { now: Date }) {
  const t = useT();
  const lang = useLang();
  const locale = localeOf(lang);
  const history = useUi((s) => s.history);
  const music = useMusic();
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));

  const days = useMemo(() => {
    const first = new Date(month);
    const offset = first.getDay();
    return Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i - offset + 1));
  }, [month]);

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(2026, 10, 1 + i)),
      ),
    [locale],
  );
  const track = music.index !== null ? TRACKS[music.index] : null;

  return (
    <Popover className="left-1/2 flex w-[640px] -translate-x-1/2 gap-3">
      <div className="flex min-h-[320px] flex-1 flex-col">
        {track && (
          <div className="mb-2 flex items-center gap-3 rounded-[14px] bg-white/[0.07] p-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] text-lg font-bold"
              style={{ background: `linear-gradient(135deg, ${track.colors[0]}, ${track.colors[1]})` }}
            >
              {track.title[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{track.title}</p>
              <p className="truncate text-[13px] text-white/60">{track.artist ?? t("unknownArtist")}</p>
            </div>
            <div className="flex text-[22px]">
              <button className="rounded-full p-1 hover:bg-white/10" onClick={prev} aria-label={t("previous")}>
                <MdSkipPrevious />
              </button>
              <button className="rounded-full p-1 hover:bg-white/10" onClick={toggle} aria-label={t("play")}>
                {music.playing ? <MdPause /> : <MdPlayArrow />}
              </button>
              <button className="rounded-full p-1 hover:bg-white/10" onClick={() => next()} aria-label={t("next")}>
                <MdSkipNext />
              </button>
            </div>
          </div>
        )}
        {history.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-white/40">
            <span className="text-[44px]">🔔</span>
            <span>{t("noNotifications")}</span>
          </div>
        ) : (
          <div className="os-scroll flex-1 space-y-2 overflow-y-auto">
            {history.map((n) => (
              <div key={n.id} className="flex items-start gap-2.5 rounded-[14px] bg-white/[0.07] p-3">
                {n.icon && n.icon !== "system" ? <AppIcon app={n.icon} size={28} /> : <span className="text-xl">ℹ️</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{n.title}</p>
                  {n.body && <p className="line-clamp-2 text-[13px] text-white/70">{n.body}</p>}
                </div>
                <span className="shrink-0 text-[12px] text-white/50">
                  {new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(n.time)}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-2 flex justify-end">
          <button
            className="rounded-full bg-white/10 px-4 py-1.5 text-[13px] hover:bg-white/15 disabled:opacity-40"
            disabled={history.length === 0}
            onClick={() => useUi.getState().clearHistory()}
          >
            {t("clear")}
          </button>
        </div>
      </div>
      <div className="w-[280px] shrink-0 border-l border-white/10 pl-3">
        <p className="text-[13px] font-bold text-white/70">
          {new Intl.DateTimeFormat(locale, { weekday: "long" }).format(now)}
        </p>
        <p className="mb-3 text-[22px] font-bold">
          {new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(now)}
        </p>
        <div className="rounded-[14px] bg-white/[0.07] p-2">
          <div className="mb-1 flex items-center justify-between px-1">
            <button
              className="rounded-full p-1 hover:bg-white/10"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            >
              <MdChevronLeft />
            </button>
            <span className="text-[13px] font-bold">
              {new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(month)}
            </span>
            <button
              className="rounded-full p-1 hover:bg-white/10"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            >
              <MdChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center text-[12px]">
            {weekdays.map((d, i) => (
              <span key={i} className="py-1 font-bold text-white/50">
                {d}
              </span>
            ))}
            {days.map((d) => {
              const isToday = d.toDateString() === now.toDateString();
              const other = d.getMonth() !== month.getMonth();
              return (
                <span
                  key={d.toISOString()}
                  className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                    isToday ? "bg-[#E95420] font-bold" : other ? "text-white/30" : d.getDay() === 0 ? "text-white/60" : ""
                  }`}
                >
                  {d.getDate()}
                </span>
              );
            })}
          </div>
        </div>
        <button
          className="mt-2 w-full rounded-[10px] px-2 py-2 text-left text-[13px] hover:bg-white/10"
          onClick={() => {
            setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
          }}
        >
          {t("today")}
        </button>
      </div>
    </Popover>
  );
}

function LangPopover({ close }: { close: () => void }) {
  const lang = useLang();
  const t = useT();
  return (
    <Popover className="right-[150px] w-[240px] !p-2">
      <p className="px-3 pb-1 pt-1 text-[12px] font-bold text-white/50">{t("inputSource")}</p>
      {LANGS.map((l) => (
        <button
          key={l.id}
          className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left hover:bg-white/10"
          onClick={() => {
            useSettings.getState().set({ lang: l.id });
            close();
          }}
        >
          <span className="w-4 text-[#E95420]">{lang === l.id && <MdCheck />}</span>
          <span className="flex-1">{l.label}</span>
          <span className="text-white/40">{l.short}</span>
        </button>
      ))}
      <div className="my-1 h-px bg-white/10" />
      <button
        className="w-full rounded-[10px] px-3 py-2 text-left hover:bg-white/10"
        onClick={() => {
          launch("settings", { panel: "region" });
          close();
        }}
      >
        {t("regionLang")}
      </button>
    </Popover>
  );
}

function QuickSettings({
  battery,
  close,
}: {
  battery: { level: number; charging: boolean } | null;
  close: () => void;
}) {
  const t = useT();
  const s = useSettings();
  const [power, setPower] = useState(false);
  const ui = useUi.getState();
  const level = s.muted ? 0 : s.volume;

  const session = (mode: "poweroff" | "restart" | "logout") => {
    close();
    ui.openDialog({ type: "session", mode });
  };

  const modes = ["saver", "balanced", "performance"] as const;

  return (
    <Popover className="right-1.5 w-[372px] !p-4">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-9 items-center gap-1 rounded-full bg-white/10 px-3 text-[13px]">
          <BatteryIcon battery={battery} />
          {battery ? `${Math.round(battery.level * 100)}%` : "100%"}
        </span>
        <span className="flex-1" />
        <RoundButton
          label={t("app.settings")}
          onClick={() => {
            close();
            launch("settings");
          }}
        >
          <MdSettings />
        </RoundButton>
        <RoundButton
          label={t("lock")}
          onClick={() => {
            close();
            ui.setLocked(true);
          }}
        >
          <MdLock />
        </RoundButton>
        <RoundButton label={t("powerOff")} active={power} onClick={() => setPower(!power)}>
          <MdPowerSettingsNew />
        </RoundButton>
      </div>
      {power && (
        <div className={`mb-4 rounded-[14px] bg-white/[0.06] p-1.5 ${styles.popIn}`}>
          <p className="flex items-center gap-2 px-3 py-2 text-[14px] font-bold">
            <MdPowerSettingsNew /> {t("powerOff")}
          </p>
          {[
            { label: t("suspend"), disabled: true },
            { label: t("restartE"), onClick: () => session("restart") },
            { label: t("powerOffE"), onClick: () => session("poweroff") },
            { label: t("logOutE"), onClick: () => session("logout") },
          ].map((item) => (
            <button
              key={item.label}
              disabled={item.disabled}
              onClick={item.onClick}
              className="block w-full rounded-[10px] px-3 py-2 text-left text-[14px] hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      <div className="mb-4 flex items-center gap-3">
        <button
          className="text-[20px]"
          aria-label={t("volume")}
          onClick={() => s.set({ muted: !s.muted })}
        >
          {level === 0 ? <MdVolumeOff /> : level < 0.5 ? <MdVolumeDown /> : <MdVolumeUp />}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(level * 100)}
          aria-label={t("volume")}
          onChange={(e) => s.set({ volume: Number(e.target.value) / 100, muted: false })}
          className={`${styles.range} flex-1`}
          style={{ ["--fill" as string]: `${Math.round(level * 100)}%` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Toggle
          on={s.wifi}
          icon={s.wifi ? <MdWifi /> : <MdWifiOff />}
          title={t("wifi")}
          sub={s.wifi ? "yoy0z-net" : t("off")}
          onClick={() => s.set({ wifi: !s.wifi })}
          arrow
        />
        <Toggle
          on={s.bluetooth}
          icon={s.bluetooth ? <MdBluetooth /> : <MdBluetoothDisabled />}
          title={t("bluetooth")}
          sub={s.bluetooth ? undefined : t("off")}
          onClick={() => s.set({ bluetooth: !s.bluetooth })}
          arrow
        />
        <Toggle
          on={s.powerMode !== "balanced"}
          icon={<MdSpeed />}
          title={t("powerMode")}
          sub={t(`power.${s.powerMode}`)}
          onClick={() => s.set({ powerMode: modes[(modes.indexOf(s.powerMode) + 1) % modes.length] })}
        />
        <Toggle
          on={s.nightLight}
          icon={<MdNightlight />}
          title={t("nightLight")}
          onClick={() => s.set({ nightLight: !s.nightLight })}
        />
        <Toggle
          on={s.theme === "dark"}
          icon={<MdDarkMode />}
          title={t("darkStyle")}
          onClick={() => s.set({ theme: s.theme === "dark" ? "light" : "dark" })}
        />
      </div>
    </Popover>
  );
}

function RoundButton({
  children,
  onClick,
  label,
  active,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full text-[18px] ${
        active ? "bg-white/25" : "bg-white/10 hover:bg-white/15"
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({
  on,
  icon,
  title,
  sub,
  onClick,
  arrow,
}: {
  on: boolean;
  icon: ReactNode;
  title: string;
  sub?: string;
  onClick: () => void;
  arrow?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[52px] items-center gap-2.5 rounded-full pl-4 pr-2 text-left transition-colors ${
        on ? "bg-[#E95420] hover:bg-[#f0662f]" : "bg-white/10 hover:bg-white/15"
      }`}
    >
      <span className="text-[18px]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-bold">{title}</span>
        {sub && <span className="block truncate text-[12px] opacity-80">{sub}</span>}
      </span>
      {arrow && <MdKeyboardArrowRight className="text-[18px] opacity-70" />}
    </button>
  );
}
