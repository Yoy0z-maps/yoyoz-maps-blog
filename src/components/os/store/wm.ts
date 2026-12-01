import { create } from "zustand";
import { DOCK_W, TOPBAR_H } from "../constants";
import type { AppId, Rect, WinState } from "../types";
import { useUi } from "./ui";

export type AppMeta = {
  w: number;
  h: number;
  minW: number;
  minH: number;
  single?: boolean;
  delay: number;
};

export const APP_META: Record<AppId, AppMeta> = {
  guestbook: { w: 720, h: 680, minW: 360, minH: 400, single: true, delay: 400 },
  files: { w: 880, h: 560, minW: 480, minH: 320, delay: 450 },
  terminal: { w: 740, h: 460, minW: 360, minH: 220, delay: 380 },
  music: { w: 860, h: 560, minW: 640, minH: 440, single: true, delay: 750 },
  editor: { w: 720, h: 520, minW: 360, minH: 240, delay: 420 },
  code: { w: 960, h: 640, minW: 520, minH: 360, delay: 520 },
  docs: { w: 820, h: 640, minW: 420, minH: 320, delay: 600 },
  images: { w: 820, h: 600, minW: 360, minH: 280, delay: 400 },
  browser: { w: 1080, h: 700, minW: 520, minH: 360, single: true, delay: 900 },
  settings: { w: 900, h: 600, minW: 640, minH: 420, single: true, delay: 650 },
  chess: { w: 880, h: 640, minW: 560, minH: 420, single: true, delay: 700 },
  jumpandgrave: { w: 1100, h: 760, minW: 360, minH: 420, single: true, delay: 500 },
  mines: { w: 420, h: 540, minW: 380, minH: 400, single: true, delay: 500 },
};

export function workArea(): Rect {
  const w = typeof window === "undefined" ? 1440 : window.innerWidth;
  const h = typeof window === "undefined" ? 900 : window.innerHeight;
  return { x: DOCK_W, y: TOPBAR_H, w: w - DOCK_W, h: h - TOPBAR_H };
}

export function tileRect(tile: "left" | "right" | "max"): Rect {
  const area = workArea();
  if (tile === "max") return area;
  const half = Math.round(area.w / 2);
  return tile === "left"
    ? { x: area.x, y: area.y, w: half, h: area.h }
    : { x: area.x + half, y: area.y, w: area.w - half, h: area.h };
}

interface WmState {
  wins: WinState[];
  zTop: number;
  focusedId: string | null;
  dragging: boolean;
  snapPreview: Rect | null;
  open: (app: AppId, props?: Record<string, unknown>, title?: string) => string;
  close: (id: string, force?: boolean) => void;
  closeAll: () => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMax: (id: string) => void;
  update: (id: string, patch: Partial<WinState>) => void;
  setDragging: (dragging: boolean, preview?: Rect | null) => void;
}

/** Close guards (e.g. unsaved text). Return false to cancel closing. */
export const closeGuards = new Map<string, () => boolean>();

let winSeq = 1;

function topVisible(wins: WinState[]) {
  return [...wins]
    .filter((w) => !w.minimized && w.anim !== "close")
    .sort((a, b) => b.z - a.z)[0];
}

export const useWm = create<WmState>((set, get) => ({
  wins: [],
  zTop: 10,
  focusedId: null,
  dragging: false,
  snapPreview: null,

  open: (app, props = {}, title = "") => {
    const meta = APP_META[app];
    const area = workArea();
    const w = Math.min(meta.w, area.w - 40);
    const h = Math.min(meta.h, area.h - 40);
    const cascade = (get().wins.filter((x) => x.anim !== "close").length % 6) * 28;
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const x = clamp(Math.round(area.x + (area.w - w) / 2) + cascade - 40, area.x + 8, area.x + area.w - w - 8);
    const y = clamp(Math.round(area.y + (area.h - h) / 2) + cascade - 40, area.y + 8, area.y + area.h - h - 8);
    const id = `w${winSeq++}`;
    const z = get().zTop + 1;
    set((s) => ({
      wins: [
        ...s.wins,
        {
          id,
          app,
          title,
          x,
          y,
          w,
          h,
          z,
          minimized: false,
          maximized: false,
          tile: null,
          restore: null,
          props,
          anim: "open",
        },
      ],
      zTop: z,
      focusedId: id,
    }));
    window.setTimeout(() => get().update(id, { anim: null }), 220);
    return id;
  },

  close: (id, force = false) => {
    if (!force) {
      const guard = closeGuards.get(id);
      if (guard && !guard()) return;
    }
    closeGuards.delete(id);
    set((s) => ({ wins: s.wins.map((w) => (w.id === id ? { ...w, anim: "close" } : w)) }));
    window.setTimeout(() => {
      set((s) => {
        const wins = s.wins.filter((w) => w.id !== id);
        const focusedId = s.focusedId === id ? topVisible(wins)?.id ?? null : s.focusedId;
        return { wins, focusedId };
      });
    }, 160);
  },

  closeAll: () => {
    closeGuards.clear();
    set({ wins: [], focusedId: null });
  },

  focus: (id) => {
    const win = get().wins.find((w) => w.id === id);
    if (!win) return;
    if (get().focusedId === id && win.z === get().zTop && !win.minimized) return;
    const z = get().zTop + 1;
    set((s) => ({
      wins: s.wins.map((w) => (w.id === id ? { ...w, z, minimized: false, anim: w.minimized ? "open" : w.anim } : w)),
      zTop: z,
      focusedId: id,
    }));
    if (win.minimized) window.setTimeout(() => get().update(id, { anim: null }), 220);
    useUi.getState().setOverview(null);
  },

  minimize: (id) => {
    set((s) => ({ wins: s.wins.map((w) => (w.id === id ? { ...w, anim: "min" } : w)) }));
    window.setTimeout(() => {
      set((s) => {
        const wins = s.wins.map((w) =>
          w.id === id ? { ...w, minimized: true, anim: null } : w,
        );
        return {
          wins,
          focusedId: s.focusedId === id ? topVisible(wins)?.id ?? null : s.focusedId,
        };
      });
    }, 180);
  },

  toggleMax: (id) =>
    set((s) => ({
      wins: s.wins.map((w) => {
        if (w.id !== id) return w;
        if (w.maximized || w.tile) {
          const r = w.restore ?? { x: w.x, y: w.y, w: w.w, h: w.h };
          return { ...w, ...r, maximized: false, tile: null, restore: null };
        }
        return {
          ...w,
          maximized: true,
          tile: null,
          restore: { x: w.x, y: w.y, w: w.w, h: w.h },
        };
      }),
    })),

  update: (id, patch) =>
    set((s) => ({ wins: s.wins.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),

  setDragging: (dragging, preview = null) => set({ dragging, snapPreview: preview }),
}));
