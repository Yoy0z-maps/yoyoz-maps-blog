import { create } from "zustand";
import { TRACKS } from "../constants";
import { useSettings } from "./settings";

interface MusicState {
  index: number | null;
  playing: boolean;
  loading: boolean;
  time: number;
  duration: number;
  missing: Record<string, boolean>;
  durations: Record<string, number>;
  error: string | null;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
}

export const useMusic = create<MusicState>(() => ({
  index: null,
  playing: false,
  loading: false,
  time: 0,
  duration: 0,
  missing: {},
  durations: {},
  error: null,
  shuffle: false,
  repeat: "all",
}));

let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let gain: GainNode | null = null;
let unsubscribeVolume: (() => void) | null = null;

const set = useMusic.setState;
const get = useMusic.getState;

function volumeLevel() {
  const { volume, muted } = useSettings.getState();
  return muted ? 0 : volume;
}

function applyVolume() {
  const level = volumeLevel();
  if (gain) {
    gain.gain.value = level;
    if (audio) audio.volume = 1;
  } else if (audio) audio.volume = level;
}

function element() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  audio.addEventListener("play", () => set({ playing: true }));
  audio.addEventListener("pause", () => set({ playing: false }));
  audio.addEventListener("waiting", () => set({ loading: true }));
  audio.addEventListener("playing", () => set({ loading: false, error: null }));
  audio.addEventListener("timeupdate", () => set({ time: audio?.currentTime ?? 0 }));
  audio.addEventListener("loadedmetadata", () => {
    const index = get().index;
    const duration = audio?.duration ?? 0;
    if (index === null) return;
    const id = TRACKS[index].id;
    set((s) => ({
      duration,
      durations: { ...s.durations, [id]: duration },
      missing: { ...s.missing, [id]: false },
    }));
  });
  audio.addEventListener("ended", () => {
    if (get().repeat === "one") {
      if (audio) audio.currentTime = 0;
      void audio?.play();
    } else next(true);
  });
  audio.addEventListener("error", () => {
    const index = get().index;
    if (index === null || !audio?.getAttribute("src")) return;
    const track = TRACKS[index];
    set((s) => ({
      playing: false,
      loading: false,
      error: track.src,
      missing: { ...s.missing, [track.id]: true },
    }));
  });
  unsubscribeVolume = useSettings.subscribe(applyVolume);
  applyVolume();
  return audio;
}

function ensureGraph() {
  if (ctx || !audio) return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
    const source = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    gain = ctx.createGain();
    source.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);
    applyVolume();
  } catch {
    analyser = null;
    gain = null;
  }
}

export function play(index?: number) {
  const a = element();
  const state = get();
  if (index !== undefined && (index !== state.index || state.error)) {
    const track = TRACKS[index];
    a.src = track.src;
    set({ index, time: 0, duration: state.durations[track.id] ?? 0, error: null, loading: true });
  } else if (state.index === null) {
    return play(0);
  }
  ensureGraph();
  void ctx?.resume();
  a.play().catch((error: DOMException) => {
    if (error?.name === "AbortError") return;
    if (error?.name === "NotAllowedError") set({ loading: false, playing: false });
  });
}

export function pause() {
  audio?.pause();
}

export function toggle() {
  if (get().playing) pause();
  else play(get().index ?? 0);
}

export function next(auto = false) {
  const { index, shuffle, repeat } = get();
  if (index === null) return play(0);
  if (shuffle) {
    let n = Math.floor(Math.random() * TRACKS.length);
    if (n === index) n = (n + 1) % TRACKS.length;
    return play(n);
  }
  if (auto && repeat === "off" && index === TRACKS.length - 1) {
    set({ playing: false });
    return;
  }
  play((index + 1) % TRACKS.length);
}

export function prev() {
  const { index } = get();
  if (audio && audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  play(index === null ? 0 : (index - 1 + TRACKS.length) % TRACKS.length);
}

export function seek(time: number) {
  if (audio && Number.isFinite(time)) audio.currentTime = time;
  set({ time });
}

export function stop() {
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  set({ playing: false, index: null, time: 0, duration: 0, error: null, loading: false });
}

export function getAnalyser() {
  return analyser;
}

let probed = false;
/** Reads durations for the playlist and flags missing files. */
export function probeTracks() {
  if (probed) return;
  probed = true;
  for (const track of TRACKS) {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.addEventListener("loadedmetadata", () =>
      set((s) => ({
        durations: { ...s.durations, [track.id]: probe.duration },
        missing: { ...s.missing, [track.id]: false },
      })),
    );
    probe.addEventListener("error", () =>
      set((s) => ({ missing: { ...s.missing, [track.id]: true } })),
    );
    probe.src = track.src;
  }
}

export function disposeMusic() {
  stop();
  unsubscribeVolume?.();
  unsubscribeVolume = null;
  void ctx?.close();
  ctx = null;
  analyser = null;
  gain = null;
  audio = null;
  probed = false;
}

export const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};
