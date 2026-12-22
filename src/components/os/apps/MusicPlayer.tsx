"use client";

import { useEffect, useRef } from "react";
import {
  MdErrorOutline,
  MdGraphicEq,
  MdMusicNote,
  MdPause,
  MdPlayArrow,
  MdRepeat,
  MdRepeatOne,
  MdShuffle,
  MdSkipNext,
  MdSkipPrevious,
  MdVolumeOff,
  MdVolumeUp,
} from "react-icons/md";
import { TRACKS, type Track } from "../constants";
import { useT } from "../i18n";
import styles from "../os.module.css";
import { formatTime, getAnalyser, next, play, prev, probeTracks, seek, toggle, useMusic } from "../store/music";
import { useSettings } from "../store/settings";
import { useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

function Cover({ track, playing, size }: { track: Track | null; playing: boolean; size: number }) {
  const colors = track?.colors ?? ["#555", "#222"];
  return (
    <div className="relative" style={{ width: size + size * 0.32, height: size }}>
      <div
        className={`absolute top-[4%] rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition-[left] duration-500 ${playing ? styles.spinSlow : ""}`}
        style={{
          left: playing ? size * 0.32 : size * 0.08,
          width: size * 0.92,
          height: size * 0.92,
          background: `radial-gradient(circle, ${colors[0]} 0 15%, #111 15.5% 17%, #1b1b1b 17.5% 100%)`,
          boxShadow: "inset 0 0 0 2px #000",
        }}
      >
        {[0.3, 0.38, 0.46].map((r) => (
          <span
            key={r}
            className="absolute rounded-full border border-white/[0.06]"
            style={{ inset: `${(0.5 - r) * 100}%` }}
          />
        ))}
      </div>
      <div
        className="relative flex flex-col justify-between overflow-hidden rounded-[10px] p-4 text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
        style={{ width: size, height: size, background: `linear-gradient(140deg, ${colors[0]}, ${colors[1]})` }}
      >
        <span className="text-[13px] font-bold uppercase tracking-[0.25em] opacity-80">yoy0z</span>
        <span className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
        <span className="absolute -bottom-10 left-8 h-32 w-32 rounded-full bg-black/10" />
        <span className="relative text-[34px] font-bold leading-none">{track ? track.title : <MdMusicNote />}</span>
      </div>
    </div>
  );
}

function Visualizer({ playing, colors }: { playing: boolean; colors: [string, string] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    let raf = 0;
    const data = new Uint8Array(64);
    const levels = new Float32Array(40);
    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w) return; // Behind another app on mobile.
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const analyser = getAnalyser();
      const live = playing && analyser;
      if (live) analyser.getByteFrequencyData(data);
      const bars = levels.length;
      const gap = 4;
      const bw = (w - gap * (bars - 1)) / bars;
      const grad = g.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(1, colors[1]);
      g.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const target = live
          ? data[Math.floor(Math.pow(i / bars, 1.4) * 58)] / 255
          : playing
            ? 0.25 + 0.2 * Math.sin(time / 300 + i * 0.5) ** 2
            : 0.04 + 0.03 * Math.sin(time / 900 + i * 0.4);
        levels[i] += (target - levels[i]) * 0.25;
        const bh = Math.max(3, levels[i] * h);
        const x = i * (bw + gap);
        g.beginPath();
        g.roundRect(x, h - bh, bw, bh, Math.min(3, bw / 2));
        g.fill();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing, colors]);
  return <canvas ref={ref} className="h-[88px] w-full" aria-hidden />;
}

export default function MusicPlayer() {
  const t = useT();
  const { active } = useWin();
  const m = useMusic();
  const volume = useSettings((s) => s.volume);
  const muted = useSettings((s) => s.muted);
  const setSettings = useSettings((s) => s.set);
  const track = m.index !== null ? TRACKS[m.index] : null;
  const duration = m.duration || (track ? m.durations[track.id] : 0) || 0;
  useWindowTitle(track ? `${track.title} — ${t("app.music")}` : t("app.music"));

  useEffect(() => probeTracks(), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const level = muted ? 0 : volume;
  const progress = duration ? (m.time / duration) * 100 : 0;

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <div className="flex min-h-0 flex-1">
        <aside className="os-scroll w-[250px] shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--sidebar)]">
          <div className="px-4 pb-2 pt-4">
            <p className="text-[15px] font-bold">{t("playlist")}</p>
            <p className="text-[12px] text-[var(--fg-dim)]">{t("songs", { n: TRACKS.length })}</p>
          </div>
          <ul className="px-1.5 pb-2">
            {TRACKS.map((tr, i) => {
              const current = m.index === i;
              const missing = m.missing[tr.id];
              return (
                <li key={tr.id}>
                  <button
                    type="button"
                    onClick={() => play(i)}
                    className={`group flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-left ${
                      current ? "bg-[var(--select-soft)]" : "hover:bg-[var(--hover)]"
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] text-[13px] font-bold text-white"
                      style={{ background: `linear-gradient(140deg, ${tr.colors[0]}, ${tr.colors[1]})` }}
                    >
                      {current && m.playing ? <MdGraphicEq className={styles.pulse} /> : tr.title[0]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[14px] ${current ? "font-bold text-[#E95420]" : ""}`}>
                        {tr.title}
                      </span>
                      <span className="block truncate text-[12px] text-[var(--fg-dim)]">{tr.artist ?? tr.file}</span>
                    </span>
                    <span className="shrink-0 text-[12px] tabular-nums text-[var(--fg-dim)]">
                      {missing ? <MdErrorOutline className="text-[#e5533c]" /> : m.durations[tr.id] ? formatTime(m.durations[tr.id]) : "–:––"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
        <section className="os-scroll flex min-w-0 flex-1 flex-col items-center gap-5 overflow-y-auto px-8 py-6 [&>*:first-child]:mt-auto [&>*:last-child]:mb-auto">
          <div className="flex items-center gap-8">
            <Cover track={track} playing={m.playing} size={210} />
          </div>
          <div className="w-full text-center">
            <p className="truncate text-[22px] font-bold">{track ? track.title : t("nothingPlaying")}</p>
            <p className="text-[14px] text-[var(--fg-dim)]">
              {track ? track.artist ?? t("unknownArtist") : t("pickTrack")}
            </p>
            {track?.artist && (
              <p className="mt-1 text-[12px] text-[var(--fg-faint)]">{t("copyrightBy", { name: track.artist })}</p>
            )}
            {m.error && (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-[#e5533c]">
                <MdErrorOutline /> {t("missingFile", { file: `public${m.error}` })}
              </p>
            )}
          </div>
          <div className="w-full max-w-[520px]">
            <Visualizer playing={m.playing} colors={track?.colors ?? ["#E95420", "#77216F"]} />
          </div>
        </section>
      </div>
      <footer className="flex h-[76px] shrink-0 items-center gap-4 border-t border-[var(--line)] bg-[var(--header)] px-5">
        <div className="flex items-center gap-1 text-[22px]">
          <IconBtn label={t("previous")} onClick={prev}>
            <MdSkipPrevious />
          </IconBtn>
          <button
            type="button"
            aria-label={m.playing ? t("pause") : t("play")}
            onClick={toggle}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E95420] text-[28px] text-white shadow-md hover:bg-[#f0662f]"
          >
            {m.loading && m.playing ? (
              <span className={`h-5 w-5 rounded-full border-2 border-white/40 border-t-white ${styles.spin}`} />
            ) : m.playing ? (
              <MdPause />
            ) : (
              <MdPlayArrow />
            )}
          </button>
          <IconBtn label={t("next")} onClick={() => next()}>
            <MdSkipNext />
          </IconBtn>
        </div>
        <span className="w-10 text-right text-[12px] tabular-nums text-[var(--fg-dim)]">{formatTime(m.time)}</span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(m.time, duration || 1)}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!duration}
          aria-label="seek"
          className={`${styles.range} min-w-0 flex-1`}
          style={{ ["--fill" as string]: `${progress}%` }}
        />
        <span className="w-10 text-[12px] tabular-nums text-[var(--fg-dim)]">{formatTime(duration)}</span>
        <div className="flex items-center gap-1 text-[20px]">
          <IconBtn label={t("shuffle")} active={m.shuffle} onClick={() => useMusic.setState({ shuffle: !m.shuffle })}>
            <MdShuffle />
          </IconBtn>
          <IconBtn
            label={t("repeat")}
            active={m.repeat !== "off"}
            onClick={() =>
              useMusic.setState({ repeat: m.repeat === "all" ? "one" : m.repeat === "one" ? "off" : "all" })
            }
          >
            {m.repeat === "one" ? <MdRepeatOne /> : <MdRepeat />}
          </IconBtn>
        </div>
        <div className="flex w-[150px] items-center gap-2">
          <IconBtn label="mute" onClick={() => setSettings({ muted: !muted })}>
            {level === 0 ? <MdVolumeOff /> : <MdVolumeUp />}
          </IconBtn>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(level * 100)}
            onChange={(e) => setSettings({ volume: Number(e.target.value) / 100, muted: false })}
            aria-label="volume"
            className={`${styles.range} min-w-0 flex-1`}
            style={{ ["--fill" as string]: `${Math.round(level * 100)}%` }}
          />
        </div>
      </footer>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
  active,
}: {
  children: React.ReactNode;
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
      className={`flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--btn)] ${
        active ? "text-[#E95420]" : ""
      }`}
    >
      {children}
    </button>
  );
}
