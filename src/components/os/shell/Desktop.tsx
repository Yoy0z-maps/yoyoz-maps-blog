"use client";

import { useMemo, useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent } from "react";
import { FaGithub } from "react-icons/fa";
import { DOCK_W, TOPBAR_H } from "../constants";
import { DESKTOP_ID, HOME_ID, TRASH_ID, displayName } from "../content";
import { isCode } from "../filetypes";
import {
  copyNodes,
  createFolder,
  createTextFile,
  cutNodes,
  emptyTrash,
  launch,
  moveNodes,
  openNode,
  pasteInto,
  renameNode,
  trashNodes,
} from "../fsops";
import { useLang, useT } from "../i18n";
import { AppIcon, FileIcon, StoreAppIcon } from "../icons";
import { useFs, type Cell } from "../store/fs";
import { useUi, type MenuItem } from "../store/ui";
import { STORE_APPS, storeHref, useDevice } from "../storeApps";
import { useViewport } from "../Window";
import { DND_TYPE, hasDrag } from "./dnd";

const GITHUB_NAME = "Yoy0z-maps";
const GITHUB_URL = `https://github.com/${GITHUB_NAME}`;

const CELL_W = 112;
const CELL_H = 112;
const PAD = 10;

type DeskDrag = { ids: string[]; source: "desktop"; key: string };

const storeKey = (slug: string) => `special:app:${slug}`;
const storeAppOf = (key: string) => STORE_APPS.find((app) => storeKey(app.slug) === key);

export default function Desktop() {
  const t = useT();
  const lang = useLang();
  const nodes = useFs((s) => s.nodes);
  const positions = useFs((s) => s.desktopPos);
  const clipboard = useUi((s) => s.clipboard);
  const vp = useViewport();
  const device = useDevice();
  const [selected, setSelected] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const rows = Math.max(1, Math.floor((vp.h - TOPBAR_H - PAD * 2) / CELL_H));
  const availW = vp.w - DOCK_W - PAD * 2;
  const cols = Math.max(1, Math.floor(availW / CELL_W));
  // Spread columns so the first hugs the left edge and the last hugs the right edge.
  const colStep = cols > 1 ? (availW - CELL_W) / (cols - 1) : CELL_W;
  const trashFull = Object.values(nodes).some((n) => n.parentId === TRASH_ID);

  const items = useMemo(() => {
    // Insertion order keeps README / About Me first; new files go to the end.
    const files = Object.values(nodes)
      .filter((n) => n.parentId === DESKTOP_ID)
      .sort((a, b) => a.createdAt - b.createdAt);
    return [
      { key: "special:home", node: null as null | (typeof files)[number] },
      { key: "special:trash", node: null },
      { key: "special:guestbook", node: null },
      { key: "special:github", node: null },
      ...STORE_APPS.map((app) => ({ key: storeKey(app.slug), node: null })),
      ...files.map((node) => ({ key: node.id, node })),
    ];
  }, [nodes]);

  const layout = useMemo(() => {
    const taken = new Set<string>();
    const result = new Map<string, Cell>();
    const clamp = (c: Cell): Cell => ({ col: Math.min(c.col, cols - 1), row: Math.min(c.row, rows - 1) });
    for (const item of items) {
      const saved = positions[item.key];
      if (!saved) continue;
      const cell = clamp(saved);
      const k = `${cell.col}:${cell.row}`;
      if (taken.has(k)) continue;
      taken.add(k);
      result.set(item.key, cell);
    }
    const cellOf = (i: number): Cell => ({ col: Math.floor(i / rows), row: i % rows });
    const mirrored = (i: number): Cell => ({ col: cols - 1 - Math.floor(i / rows), row: i % rows });
    const free = (c: Cell) => !taken.has(`${c.col}:${c.row}`);
    const claim = (key: string, c: Cell) => {
      taken.add(`${c.col}:${c.row}`);
      result.set(key, c);
    };
    // Project repos start in the top-right corner and fill columns leftwards…
    let r = 0;
    for (const item of items) {
      if (result.has(item.key) || item.node?.glyph !== "repo") continue;
      while (r < cols * rows && !free(mirrored(r))) r++;
      if (r < cols * rows) claim(item.key, mirrored(r++));
    }
    // …everything else starts top-left and fills columns rightwards.
    let l = 0;
    for (const item of items) {
      if (result.has(item.key)) continue;
      while (!free(cellOf(l))) l++;
      claim(item.key, cellOf(l++));
    }
    return result;
  }, [items, positions, rows, cols]);

  const cellAt = (clientX: number, clientY: number): Cell => ({
    col: Math.max(0, Math.min(cols - 1, Math.round((clientX - DOCK_W - PAD - CELL_W / 2) / colStep))),
    row: Math.max(0, Math.min(rows - 1, Math.floor((clientY - TOPBAR_H - PAD) / CELL_H))),
  });

  const placeAt = (key: string, cell: Cell) => {
    const occupied = Array.from(layout.entries()).find(
      ([k, c]) => k !== key && c.col === cell.col && c.row === cell.row,
    );
    if (occupied) {
      // swap with the icon already there, like DING does when dropping onto a slot
      const own = layout.get(key);
      if (own) useFs.getState().setDesktopPos(occupied[0], own);
    }
    useFs.getState().setDesktopPos(key, cell);
  };

  /** Shortcuts that leave the OS: GitHub, and my apps (store or intro page, by device). */
  const linkOf = (key: string) => {
    if (key === "special:github") return GITHUB_URL;
    const app = storeAppOf(key);
    return app ? storeHref(app, device) : null;
  };

  const openItem = (key: string) => {
    const href = linkOf(key);
    if (href) return window.open(href, "_blank", "noopener,noreferrer");
    if (key === "special:home") return launch("files", { folderId: HOME_ID });
    if (key === "special:trash") return launch("files", { folderId: TRASH_ID });
    if (key === "special:guestbook") return launch("guestbook");
    openNode(key);
  };

  const ui = useUi.getState();
  const menuFor = (key: string): MenuItem[] => {
    if (key === "special:home")
      return [
        { label: t("open"), onClick: () => openItem(key) },
        { label: t("openInTerminal"), onClick: () => launch("terminal", { cwd: HOME_ID }) },
        { separator: true },
        { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: HOME_ID }) },
      ];
    if (key === "special:trash")
      return [
        { label: t("open"), onClick: () => openItem(key) },
        { label: t("emptyTrash"), disabled: !trashFull, onClick: emptyTrash },
      ];
    if (linkOf(key)) return [{ label: t("openExternal"), onClick: () => openItem(key) }];
    if (key === "special:guestbook") return [{ label: t("open"), onClick: () => openItem(key) }];
    const node = nodes[key];
    return [
      { label: t("open"), onClick: () => openItem(key) },
      ...(node?.kind === "text"
        ? [
            isCode(node.name)
              ? { label: t("openWithText"), onClick: () => launch("editor", { nodeId: key }) }
              : { label: t("openWithCode"), onClick: () => launch("code", { nodeId: key }) },
          ]
        : []),
      ...(node?.kind === "folder"
        ? [{ label: t("openInTerminal"), onClick: () => launch("terminal", { cwd: key }) }]
        : []),
      { separator: true },
      { label: t("cut"), shortcut: "Ctrl+X", onClick: () => cutNodes([key]) },
      { label: t("copy"), shortcut: "Ctrl+C", onClick: () => copyNodes([key]) },
      { label: t("renameE"), shortcut: "F2", onClick: () => renameNode(key) },
      { separator: true },
      { label: t("moveToTrash"), shortcut: "Delete", onClick: () => trashNodes([key]) },
      { separator: true },
      { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: key }) },
    ];
  };

  const backgroundMenu = (e: MouseEvent) => {
    e.preventDefault();
    setSelected(null);
    ui.openMenu(e.clientX, e.clientY, [
      { label: t("newFolderE"), shortcut: "Shift+Ctrl+N", onClick: () => createFolder(DESKTOP_ID) },
      { label: t("newTextFileE"), onClick: () => createTextFile(DESKTOP_ID) },
      { separator: true },
      { label: t("paste"), shortcut: "Ctrl+V", disabled: !clipboard, onClick: () => pasteInto(DESKTOP_ID) },
      { separator: true },
      { label: t("showDesktopInFiles"), onClick: () => launch("files", { folderId: DESKTOP_ID }) },
      { label: t("openInTerminal"), onClick: () => launch("terminal", { cwd: DESKTOP_ID }) },
      { separator: true },
      { label: t("changeBackground"), onClick: () => launch("settings", { panel: "appearance" }) },
      { label: t("displaySettings"), onClick: () => launch("settings", { panel: "about" }) },
    ]);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.shiftKey && e.key.toLowerCase() === "n") {
      e.preventDefault();
      return createFolder(DESKTOP_ID);
    }
    if (mod && e.key.toLowerCase() === "v") return pasteInto(DESKTOP_ID);
    if (!selected) return;
    const isNode = !selected.startsWith("special:");
    if (e.key === "Enter") openItem(selected);
    else if ((e.key === "Delete" || (e.key === "Backspace" && mod)) && isNode) trashNodes([selected]);
    else if (e.key === "F2" && isNode) renameNode(selected);
    else if (mod && e.key.toLowerCase() === "c" && isNode) copyNodes([selected]);
    else if (mod && e.key.toLowerCase() === "x" && isNode) cutNodes([selected]);
  };

  const dropTargetId = (key: string) =>
    key === "special:home" ? HOME_ID : key === "special:trash" ? TRASH_ID : nodes[key]?.kind === "folder" ? key : null;

  const onBackgroundDrop = (e: DragEvent) => {
    e.preventDefault();
    setDropTarget(null);
    const raw = e.dataTransfer.getData(DND_TYPE);
    if (!raw) return;
    const data = JSON.parse(raw) as DeskDrag | { ids: string[]; source: "files" };
    const cell = cellAt(e.clientX, e.clientY);
    if (data.source === "desktop" && "key" in data) return placeAt(data.key, cell);
    const moved = moveNodes(data.ids, DESKTOP_ID);
    moved.forEach((id, i) => placeAt(id, { col: cell.col, row: Math.min(rows - 1, cell.row + i) }));
  };

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="absolute outline-none"
      style={{ left: DOCK_W, top: TOPBAR_H, right: 0, bottom: 0, zIndex: 1 }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) setSelected(null);
        ref.current?.focus();
      }}
      onContextMenu={backgroundMenu}
      onKeyDown={onKeyDown}
      onDragOver={(e) => {
        if (!hasDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={onBackgroundDrop}
    >
      {items.map((item) => {
        const cell = layout.get(item.key)!;
        const node = item.node;
        const storeApp = storeAppOf(item.key);
        const href = linkOf(item.key);
        const isSelected = selected === item.key;
        const target = dropTargetId(item.key);
        const label = item.key === "special:github" ? GITHUB_NAME : storeApp ? storeApp.name : item.key === "special:guestbook" ? t("app.guestbook") :
          item.key === "special:home"
            ? t("home")
            : item.key === "special:trash"
              ? t("trash")
              : node
                ? displayName(node, lang)
                : "";
        const cut = clipboard?.mode === "cut" && clipboard.ids.includes(item.key);
        return (
          <div
            key={item.key}
            draggable
            onDragStart={(e) => {
              setSelected(item.key);
              const payload: DeskDrag = {
                ids: node ? [node.id] : [],
                source: "desktop",
                key: item.key,
              };
              e.dataTransfer.setData(DND_TYPE, JSON.stringify(payload));
              e.dataTransfer.effectAllowed = "move";
            }}
            onPointerDown={() => setSelected(item.key)}
            onDoubleClick={() => !href && openItem(item.key)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelected(item.key);
              ui.openMenu(e.clientX, e.clientY, menuFor(item.key));
            }}
            onDragOver={(e) => {
              if (!target || !hasDrag(e)) return;
              e.preventDefault();
              e.stopPropagation();
              setDropTarget(item.key);
            }}
            onDragLeave={() => setDropTarget((d) => (d === item.key ? null : d))}
            onDrop={(e) => {
              if (!target) return;
              e.preventDefault();
              e.stopPropagation();
              setDropTarget(null);
              const raw = e.dataTransfer.getData(DND_TYPE);
              if (!raw) return;
              const data = JSON.parse(raw) as { ids: string[] };
              const ids = data.ids.filter((id) => id !== item.key);
              if (ids.length) moveNodes(ids, target);
            }}
            className="absolute flex flex-col items-center"
            style={{
              left: PAD + cell.col * colStep,
              top: PAD + cell.row * CELL_H,
              width: CELL_W - 4,
              opacity: cut ? 0.5 : 1,
              zIndex: isSelected ? 2 : 1,
            }}
          >
            <span
              className={`rounded-[10px] p-1.5 transition-colors ${
                dropTarget === item.key ? "bg-white/30" : isSelected ? "bg-white/15" : ""
              }`}
            >
              {item.key === "special:github" ? (
                <span className="flex h-[58px] w-[58px] items-center justify-center rounded-[24%] bg-[#24292f] text-white shadow-md">
                  <FaGithub size={42} aria-hidden />
                </span>
              ) : storeApp ? <StoreAppIcon app={storeApp} size={58} /> : item.key === "special:guestbook" ? <AppIcon app="guestbook" size={58} /> : node ? (
                <FileIcon node={node} size={58} />
              ) : (
                <FileIcon node={{ id: item.key as "special:home" }} size={58} trashFull={trashFull} />
              )}
            </span>
            <span
              className={`mt-0.5 max-w-full break-words rounded-[6px] px-1.5 py-[1px] text-center text-[13px] leading-[1.25] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] ${
                isSelected ? "bg-[#E95420] [text-shadow:none]" : "line-clamp-2"
              }`}
            >
              {label}
            </span>
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} — ${t("openExternal")}`}
                draggable={false}
                onKeyDown={(e) => e.stopPropagation()}
                className="absolute inset-0 rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
