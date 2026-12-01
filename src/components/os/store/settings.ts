import { create } from "zustand";
import { SETTINGS_KEY } from "../constants";
import type { Lang } from "../types";

export interface SettingsState {
  lang: Lang;
  theme: "dark" | "light";
  wallpaper: string;
  nightLight: boolean;
  wifi: boolean;
  bluetooth: boolean;
  powerMode: "saver" | "balanced" | "performance";
  volume: number;
  muted: boolean;
  set: (patch: Partial<Omit<SettingsState, "set">>) => void;
}

export function detectLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  const l = navigator.language.toLowerCase();
  if (l.startsWith("ko")) return "ko";
  if (l.startsWith("zh")) return "zh";
  return "en";
}

export const useSettings = create<SettingsState>((set) => ({
  lang: "en",
  theme: "dark",
  wallpaper: "aubergine",
  nightLight: false,
  wifi: true,
  bluetooth: false,
  powerMode: "balanced",
  volume: 0.7,
  muted: false,
  set: (patch) => set(patch),
}));

const PERSISTED = [
  "lang",
  "theme",
  "wallpaper",
  "nightLight",
  "wifi",
  "bluetooth",
  "powerMode",
  "volume",
  "muted",
] as const;

export function loadSettings() {
  let saved: Record<string, unknown> | null = null;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    saved = raw ? JSON.parse(raw) : null;
  } catch {
    saved = null;
  }
  const patch: Record<string, unknown> = { lang: detectLang() };
  if (saved && typeof saved === "object") {
    for (const key of PERSISTED) {
      const value = saved[key];
      if (value !== undefined && typeof value === typeof useSettings.getState()[key])
        patch[key] = value;
    }
  }
  useSettings.setState(patch as Partial<SettingsState>);
}

export function persistSettings() {
  return useSettings.subscribe((state) => {
    try {
      const data: Record<string, unknown> = {};
      for (const key of PERSISTED) data[key] = state[key];
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable */
    }
  });
}
