import type { BlogPost } from "@/types/post";

export type Lang = "ko" | "en" | "zh";
export type L3 = { ko: string; en: string; zh: string };

export type NodeKind = "folder" | "text" | "pdf" | "audio" | "image" | "link";

export type FolderGlyph =
  | "home"
  | "desktop"
  | "documents"
  | "downloads"
  | "music"
  | "pictures"
  | "apps"
  | "projects"
  | "blog"
  | "trip"
  | "country"
  | "screenshots"
  | "repo"
  | "root";

export type DocSpec =
  | { type: "about" }
  | { type: "app"; slug: string }
  | { type: "project"; id: string }
  | { type: "post"; post: BlogPost };

export interface FsNode {
  id: string;
  name: string;
  /** Localized display names for system nodes. */
  i18n?: L3;
  kind: NodeKind;
  parentId: string | null;
  /**
   * Built-in content. It can be edited, moved and deleted like anything else,
   * but changes are never persisted: a reload restores the original.
   */
  system: boolean;
  createdAt: number;
  modifiedAt: number;
  content?: string;
  contentI18n?: L3;
  doc?: DocSpec;
  src?: string;
  href?: string;
  trackId?: string;
  glyph?: FolderGlyph;
  emblem?: string;
  /** Remote (signed) images cannot be copied. */
  remote?: boolean;
  size?: number;
  trash?: { from: string; at: number };
}

export type AppId =
  | "files"
  | "terminal"
  | "music"
  | "editor"
  | "code"
  | "docs"
  | "images"
  | "browser"
  | "settings"
  | "chess"
  | "jumpandgrave"
  | "mines"
  | "guestbook";

export type Rect = { x: number; y: number; w: number; h: number };

export interface WinState extends Rect {
  id: string;
  app: AppId;
  title: string;
  z: number;
  minimized: boolean;
  maximized: boolean;
  tile: "left" | "right" | null;
  restore: Rect | null;
  props: Record<string, unknown>;
  anim: "open" | "close" | "min" | null;
}
