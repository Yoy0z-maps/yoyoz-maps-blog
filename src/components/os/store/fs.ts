import { create } from "zustand";
import type { BlogPost } from "@/types/post";
import { STORAGE_KEY } from "../constants";
import {
  HOME_ID,
  ROOT_ID,
  TRASH_ID,
  allNames,
  buildSystemTree,
  buildTripNodes,
  displayName,
} from "../content";
import type { FsNode, Lang } from "../types";
import type { TripPhoto } from "@/lib/trip/photos";

export type Cell = { col: number; row: number };

interface FsState {
  nodes: Record<string, FsNode>;
  desktopPos: Record<string, Cell>;
  ready: boolean;
  trip: "idle" | "loading" | "done" | "error";
  init: (posts: BlogPost[]) => void;
  put: (node: FsNode) => void;
  patch: (id: string, patch: Partial<FsNode>) => void;
  remove: (ids: string[]) => void;
  setDesktopPos: (id: string, cell: Cell | null) => void;
  loadTrip: () => Promise<void>;
  resetUserData: () => void;
}

let systemCache: Record<string, FsNode> = {};

export const useFs = create<FsState>((set, get) => ({
  nodes: {},
  desktopPos: {},
  ready: false,
  trip: "idle",

  init: (posts) => {
    if (get().ready) return;
    const system: Record<string, FsNode> = {};
    for (const node of buildSystemTree(posts)) system[node.id] = node;
    systemCache = system;
    const nodes = { ...system };
    let desktopPos: Record<string, Cell> = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && Array.isArray(saved.nodes)) {
        for (const node of saved.nodes as FsNode[]) {
          if (!node || typeof node.id !== "string" || node.system) continue;
          if (typeof node.name !== "string" || typeof node.kind !== "string") continue;
          nodes[node.id] = node;
        }
        // Re-home orphans (e.g. a parent that no longer exists).
        for (const node of Object.values(nodes))
          if (!node.system && node.parentId && !nodes[node.parentId])
            nodes[node.id] = { ...node, parentId: HOME_ID };
      }
      if (saved && saved.desktopPos && typeof saved.desktopPos === "object")
        desktopPos = saved.desktopPos;
    } catch {
      /* ignore corrupt storage */
    }
    set({ nodes, desktopPos, ready: true });
  },

  put: (node) => set((s) => ({ nodes: { ...s.nodes, [node.id]: node } })),

  patch: (id, patch) =>
    set((s) =>
      s.nodes[id] ? { nodes: { ...s.nodes, [id]: { ...s.nodes[id], ...patch } } } : s,
    ),

  remove: (ids) =>
    set((s) => {
      const nodes = { ...s.nodes };
      const desktopPos = { ...s.desktopPos };
      const drop = (id: string) => {
        for (const child of Object.values(nodes))
          if (child.parentId === id) drop(child.id);
        delete nodes[id];
        delete desktopPos[id];
      };
      ids.forEach(drop);
      return { nodes, desktopPos };
    }),

  setDesktopPos: (id, cell) =>
    set((s) => {
      const desktopPos = { ...s.desktopPos };
      if (cell) desktopPos[id] = cell;
      else delete desktopPos[id];
      return { desktopPos };
    }),

  loadTrip: async () => {
    if (get().trip === "loading" || get().trip === "done") return;
    set({ trip: "loading" });
    try {
      const response = await fetch("/api/trip/photos", { cache: "no-store" });
      const result = (await response.json()) as { photos?: TripPhoto[] };
      if (!response.ok || !Array.isArray(result.photos)) throw new Error();
      const nodes = { ...get().nodes };
      for (const node of buildTripNodes(result.photos)) {
        systemCache[node.id] = node;
        // The country folder may have been deleted this session.
        if (node.parentId && nodes[node.parentId]) nodes[node.id] = node;
      }
      set({ nodes, trip: "done" });
    } catch {
      set({ trip: "error" });
    }
  },

  /** Drops the user's own files and restores every built-in file. */
  resetUserData: () => set({ nodes: { ...systemCache }, desktopPos: {} }),
}));

/** Only the user's own nodes are saved; built-in content always reloads pristine. */
export function persistFs() {
  return useFs.subscribe((state, prev) => {
    if (!state.ready) return;
    if (state.nodes === prev.nodes && state.desktopPos === prev.desktopPos) return;
    try {
      const nodes = Object.values(state.nodes).filter((n) => !n.system);
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nodes, desktopPos: state.desktopPos }),
      );
    } catch {
      /* storage unavailable or full */
    }
  });
}

/* ----------------------------- selectors ----------------------------- */

export function childrenOf(
  nodes: Record<string, FsNode>,
  parentId: string,
  lang: Lang,
): FsNode[] {
  return Object.values(nodes)
    .filter((n) => n.parentId === parentId)
    .sort((a, b) => {
      const fa = a.kind === "folder" ? 0 : 1;
      const fb = b.kind === "folder" ? 0 : 1;
      if (fa !== fb) return fa - fb;
      return displayName(a, lang).localeCompare(displayName(b, lang), undefined, {
        numeric: true,
        sensitivity: "base",
      });
    });
}

export function ancestors(nodes: Record<string, FsNode>, id: string): FsNode[] {
  const chain: FsNode[] = [];
  let cur: FsNode | undefined = nodes[id];
  while (cur) {
    chain.unshift(cur);
    cur = cur.parentId ? nodes[cur.parentId] : undefined;
  }
  return chain;
}

export function isInside(nodes: Record<string, FsNode>, id: string, folderId: string) {
  let cur: FsNode | undefined = nodes[id];
  while (cur) {
    if (cur.id === folderId) return true;
    cur = cur.parentId ? nodes[cur.parentId] : undefined;
  }
  return false;
}

export function unixPath(nodes: Record<string, FsNode>, id: string, lang: Lang) {
  if (id === TRASH_ID) return "trash:///";
  const chain = ancestors(nodes, id).filter((n) => n.id !== ROOT_ID);
  return "/" + chain.map((n) => displayName(n, lang)).join("/");
}

export function nameTaken(
  nodes: Record<string, FsNode>,
  parentId: string,
  name: string,
  exceptId?: string,
) {
  const lower = name.toLowerCase();
  return Object.values(nodes).some(
    (n) =>
      n.parentId === parentId &&
      n.id !== exceptId &&
      allNames(n).some((x) => x.toLowerCase() === lower),
  );
}

export function uniqueName(
  nodes: Record<string, FsNode>,
  parentId: string,
  name: string,
  exceptId?: string,
) {
  if (!nameTaken(nodes, parentId, name, exceptId)) return name;
  const dot = name.lastIndexOf(".");
  const hasExt = dot > 0;
  const base = hasExt ? name.slice(0, dot) : name;
  const ext = hasExt ? name.slice(dot) : "";
  for (let n = 2; ; n++) {
    const candidate = `${base} (${n})${ext}`;
    if (!nameTaken(nodes, parentId, candidate, exceptId)) return candidate;
  }
}

/** Folder that can receive new children (every folder can). */
export const canWriteInto = (node: FsNode | undefined) => !!node && node.kind === "folder";

export function folderSize(nodes: Record<string, FsNode>, id: string) {
  return Object.values(nodes).filter((n) => n.parentId === id).length;
}

export function nodeBytes(node: FsNode): number | null {
  if (node.kind === "text")
    return new TextEncoder().encode(node.content ?? node.contentI18n?.en ?? "").length;
  if (typeof node.size === "number" && node.size > 0) return node.size;
  if (node.kind === "pdf") {
    let hash = 0;
    for (const ch of node.name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return 180_000 + (hash % 900_000);
  }
  if (node.kind === "link") return 64 + (node.href?.length ?? 0);
  return null;
}

export const newId = () =>
  `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
