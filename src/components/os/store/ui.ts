import type { ReactNode } from "react";
import { create } from "zustand";
import type { AppId } from "../types";

export type Phase = "grub" | "boot" | "login" | "desktop" | "shutdown" | "reboot";

export interface MenuItem {
  label?: string;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  separator?: boolean;
  danger?: boolean;
  checked?: boolean;
  onClick?: () => void;
}

export type DialogButton = {
  label: string;
  kind?: "danger" | "suggested";
  onClick?: () => void;
};

export type Dialog =
  | { type: "auth"; message: string }
  | {
      type: "name";
      title: string;
      label: string;
      initial: string;
      confirm: string;
      validate: (name: string) => string | null;
      onSubmit: (name: string) => void;
    }
  | { type: "confirm"; title: string; message: string; buttons: DialogButton[] }
  | { type: "session"; mode: "poweroff" | "restart" | "logout" }
  | { type: "properties"; id: string };

export interface Notice {
  id: number;
  title: string;
  body?: string;
  icon?: AppId | "system";
  action?: { label: string; onClick: () => void };
  time: number;
}

interface UiState {
  phase: Phase;
  locked: boolean;
  dialog: Dialog | null;
  menu: { x: number; y: number; items: MenuItem[] } | null;
  banners: Notice[];
  history: Notice[];
  clipboard: { ids: string[]; mode: "copy" | "cut" } | null;
  overview: null | "windows" | "apps";
  busy: number;
  launching: AppId[];
  loginAt: number;
  setPhase: (phase: Phase) => void;
  setLocked: (locked: boolean) => void;
  openDialog: (dialog: Dialog) => void;
  closeDialog: () => void;
  openMenu: (x: number, y: number, items: MenuItem[]) => void;
  closeMenu: () => void;
  notify: (notice: Omit<Notice, "id" | "time">) => void;
  dismiss: (id: number) => void;
  clearHistory: () => void;
  setClipboard: (clipboard: UiState["clipboard"]) => void;
  setOverview: (overview: UiState["overview"]) => void;
  startLaunch: (app: AppId) => void;
  endLaunch: (app: AppId) => void;
}

let noticeId = 1;

export const useUi = create<UiState>((set, get) => ({
  phase: "grub",
  locked: false,
  dialog: null,
  menu: null,
  banners: [],
  history: [],
  clipboard: null,
  overview: null,
  busy: 0,
  launching: [],
  loginAt: 0,
  setPhase: (phase) =>
    set(phase === "desktop" ? { phase, loginAt: Date.now() } : { phase }),
  setLocked: (locked) => set({ locked }),
  openDialog: (dialog) => set({ dialog, menu: null }),
  closeDialog: () => set({ dialog: null }),
  openMenu: (x, y, items) => set({ menu: { x, y, items } }),
  closeMenu: () => set({ menu: null }),
  notify: (notice) => {
    const full = { ...notice, id: noticeId++, time: Date.now() };
    set((s) => ({
      banners: [...s.banners.slice(-2), full],
      history: [full, ...s.history].slice(0, 20),
    }));
    window.setTimeout(() => get().dismiss(full.id), 4500);
  },
  dismiss: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),
  clearHistory: () => set({ history: [] }),
  setClipboard: (clipboard) => set({ clipboard }),
  setOverview: (overview) => set({ overview, menu: null }),
  startLaunch: (app) =>
    set((s) => ({ busy: s.busy + 1, launching: [...s.launching, app] })),
  endLaunch: (app) =>
    set((s) => {
      const launching = [...s.launching];
      const index = launching.indexOf(app);
      if (index >= 0) launching.splice(index, 1);
      return { busy: Math.max(0, s.busy - 1), launching };
    }),
}));
