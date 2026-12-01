"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import {
  MdApps,
  MdArrowBack,
  MdArrowForward,
  MdChevronRight,
  MdCode,
  MdDelete,
  MdDescription,
  MdDesktopWindows,
  MdDownload,
  MdFlight,
  MdGridView,
  MdHome,
  MdImage,
  MdMenu,
  MdMusicNote,
  MdRssFeed,
  MdSearch,
  MdStorage,
  MdViewList,
} from "react-icons/md";
import { DESKTOP_ID, HOME_ID, ROOT_ID, TRASH_ID, TRIP_ID, displayName } from "../content";
import {
  copyNodes,
  createFolder,
  createTextFile,
  cutNodes,
  deleteForever,
  emptyTrash,
  launch,
  moveNodes,
  openNode,
  pasteInto,
  renameNode,
  restoreNode,
  trashNodes,
} from "../fsops";
import { localeOf, useLang, useT, type TKey } from "../i18n";
import { useMobile } from "../mobile";
import { FileIcon } from "../icons";
import styles from "../os.module.css";
import { DND_TYPE, hasDrag, readDrag, writeDrag } from "../shell/dnd";
import { formatBytes } from "../shell/Dialogs";
import { isCode } from "../filetypes";
import { ancestors, canWriteInto, childrenOf, folderSize, isInside, nodeBytes, useFs } from "../store/fs";
import { useUi, type MenuItem } from "../store/ui";
import type { FsNode } from "../types";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

type Place = { id: string; label: TKey; icon: ReactNode };

const PLACES: Place[] = [
  { id: HOME_ID, label: "home", icon: <MdHome /> },
  { id: DESKTOP_ID, label: "desktop", icon: <MdDesktopWindows /> },
  { id: "documents", label: "documents", icon: <MdDescription /> },
  { id: "downloads", label: "downloads", icon: <MdDownload /> },
  { id: "music", label: "musicDir", icon: <MdMusicNote /> },
  { id: "pictures", label: "pictures", icon: <MdImage /> },
];
const CONTENT_PLACES: Place[] = [
  { id: "apps", label: "appsDir", icon: <MdApps /> },
  { id: "projects", label: "projectsDir", icon: <MdCode /> },
  { id: "blog", label: "blogDir", icon: <MdRssFeed /> },
  { id: TRIP_ID, label: "tripDir", icon: <MdFlight /> },
];

export default function Files() {
  const mobile = useMobile();
  const t = useT();
  const lang = useLang();
  const locale = localeOf(lang);
  const { win, active } = useWin();
  const nodes = useFs((s) => s.nodes);
  const trip = useFs((s) => s.trip);
  const clipboard = useUi((s) => s.clipboard);
  const initial = (win.props.folderId as string) || HOME_ID;
  const [history, setHistory] = useState<string[]>([initial]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [dropOn, setDropOn] = useState<string | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const lastNonce = useRef(win.props.nonce);

  const folderId = nodes[history[index]] ? history[index] : HOME_ID;
  const folder = nodes[folderId];
  const inTrash = folderId === TRASH_ID;
  const inTrip = isInside(nodes, folderId, TRIP_ID);

  const go = (id: string) => {
    if (id === folderId) return;
    setHistory((h) => [...h.slice(0, index + 1), id]);
    setIndex((i) => i + 1);
    setSelected(null);
    setQuery("");
    setSearching(false);
  };

  // Re-used window (e.g. opening another folder from the desktop)
  useEffect(() => {
    if (win.props.nonce !== lastNonce.current && win.props.folderId) {
      lastNonce.current = win.props.nonce;
      go(win.props.folderId as string);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.props.nonce]);

  useEffect(() => {
    if (inTrip) void useFs.getState().loadTrip();
  }, [inTrip]);

  const title = folder ? (folderId === HOME_ID ? t("home") : displayName(folder, lang)) : t("app.files");
  useWindowTitle(title);

  const items = useMemo(() => {
    const list = childrenOf(nodes, folderId, lang);
    const q = query.trim().toLowerCase();
    return q ? list.filter((n) => displayName(n, lang).toLowerCase().includes(q)) : list;
  }, [nodes, folderId, lang, query]);

  const crumbs = useMemo(() => {
    if (inTrash) return [{ id: TRASH_ID, label: t("trash"), icon: <MdDelete /> }];
    const chain = ancestors(nodes, folderId);
    const homeAt = chain.findIndex((n) => n.id === HOME_ID);
    const visible = homeAt >= 0 ? chain.slice(homeAt) : chain;
    return visible.map((n) => ({
      id: n.id,
      label: n.id === HOME_ID ? t("home") : n.id === ROOT_ID ? t("computer") : displayName(n, lang),
      icon: n.id === HOME_ID ? <MdHome /> : n.id === ROOT_ID ? <MdStorage /> : null,
    }));
  }, [nodes, folderId, inTrash, lang, t]);

  const ui = useUi.getState();
  const open = (node: FsNode) => {
    if (node.kind === "folder") go(node.id);
    else openNode(node.id);
  };

  const itemMenu = (node: FsNode): MenuItem[] =>
    inTrash
      ? [
          { label: t("restore"), onClick: () => restoreNode(node.id) },
          { label: t("deleteForever"), danger: true, onClick: () => deleteForever([node.id]) },
          { separator: true },
          { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: node.id }) },
        ]
      : [
          { label: t("open"), shortcut: "Enter", onClick: () => open(node) },
          ...(node.kind === "text"
            ? [
                isCode(node.name)
                  ? { label: t("openWithText"), onClick: () => launch("editor", { nodeId: node.id }) }
                  : { label: t("openWithCode"), onClick: () => launch("code", { nodeId: node.id }) },
              ]
            : []),
          ...(node.kind === "folder"
            ? [
                { label: t("newWindow"), onClick: () => launch("files", { folderId: node.id }, { newWindow: true }) },
                { label: t("openInTerminal"), onClick: () => launch("terminal", { cwd: node.id }) },
              ]
            : []),
          { separator: true },
          { label: t("cut"), shortcut: "Ctrl+X", onClick: () => cutNodes([node.id]) },
          { label: t("copy"), shortcut: "Ctrl+C", onClick: () => copyNodes([node.id]) },
          ...(node.kind === "folder"
            ? [{ label: t("paste"), disabled: !clipboard, onClick: () => pasteInto(node.id) }]
            : []),
          { separator: true },
          { label: t("renameE"), shortcut: "F2", onClick: () => renameNode(node.id) },
          { label: t("moveToTrash"), shortcut: "Delete", onClick: () => trashNodes([node.id]) },
          { separator: true },
          { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: node.id }) },
        ];

  const backgroundMenu = (e: MouseEvent) => {
    e.preventDefault();
    setSelected(null);
    if (inTrash)
      return ui.openMenu(e.clientX, e.clientY, [
        { label: t("emptyTrash"), disabled: items.length === 0, onClick: emptyTrash },
      ]);
    ui.openMenu(e.clientX, e.clientY, [
      { label: t("newFolderE"), shortcut: "Shift+Ctrl+N", onClick: () => createFolder(folderId, setSelected) },
      { label: t("newTextFileE"), onClick: () => createTextFile(folderId, setSelected) },
      { separator: true },
      { label: t("paste"), shortcut: "Ctrl+V", disabled: !clipboard, onClick: () => pasteInto(folderId) },
      { separator: true },
      { label: t("openInTerminal"), onClick: () => launch("terminal", { cwd: folderId }) },
      { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: folderId }) },
    ]);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    const mod = e.ctrlKey || e.metaKey;
    const node = selected && nodes[selected]?.parentId === folderId ? nodes[selected] : null;
    if (mod && e.shiftKey && e.key.toLowerCase() === "n") {
      e.preventDefault();
      return createFolder(folderId, setSelected);
    }
    if (mod && e.key.toLowerCase() === "f") {
      e.preventDefault();
      return setSearching(true);
    }
    if (mod && e.key.toLowerCase() === "v") return pasteInto(folderId);
    if ((e.altKey && e.key === "ArrowLeft") || (e.key === "Backspace" && !mod)) {
      e.preventDefault();
      if (index > 0) setIndex(index - 1);
      return;
    }
    if (e.altKey && e.key === "ArrowRight" && index < history.length - 1) return setIndex(index + 1);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const i = items.findIndex((n) => n.id === selected);
      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      const nextItem = items[Math.max(0, Math.min(items.length - 1, i + step))];
      if (nextItem) setSelected(nextItem.id);
      return;
    }
    if (!node) return;
    if (e.key === "Enter") open(node);
    else if (e.key === "Delete" || (e.key === "Backspace" && mod)) {
      if (inTrash) deleteForever([node.id]);
      else trashNodes([node.id]);
    }
    else if (e.key === "F2") renameNode(node.id);
    else if (mod && e.key.toLowerCase() === "c") copyNodes([node.id]);
    else if (mod && e.key.toLowerCase() === "x") cutNodes([node.id]);
  };

  const dropInto = (targetId: string) => (e: React.DragEvent) => {
    setDropOn(null);
    const data = readDrag(e);
    if (!data) return;
    e.stopPropagation();
    const ids = data.ids.filter((id) => id !== targetId);
    if (ids.length) moveNodes(ids, targetId);
  };

  const dragOver = (targetId: string) => (e: React.DragEvent) => {
    if (!hasDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    setDropOn(targetId);
  };

  const selectedNode = selected && nodes[selected]?.parentId === folderId ? nodes[selected] : null;
  const status = selectedNode
    ? `${t("selected", { name: displayName(selectedNode, lang) })}${
        selectedNode.kind === "folder"
          ? ` (${t("items", { n: folderSize(nodes, selectedNode.id) })})`
          : nodeBytes(selectedNode) !== null
            ? ` (${formatBytes(nodeBytes(selectedNode), locale)})`
            : ""
      }`
    : null;

  const isCut = (id: string) => clipboard?.mode === "cut" && clipboard.ids.includes(id);
  const writable = canWriteInto(folder);
  const fmtDate = (ms: number) =>
    new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(ms);

  return (
    <div className="flex h-full" onKeyDown={onKeyDown}>
      <WindowHeader>
        <HeaderButton title={t("back")} disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <MdArrowBack />
        </HeaderButton>
        <HeaderButton title={t("forward")} disabled={index >= history.length - 1} onClick={() => setIndex(index + 1)}>
          <MdArrowForward />
        </HeaderButton>
        {searching ? (
          <label className="mx-1 flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[8px] bg-[var(--input)] px-3" data-nodrag>
            <MdSearch className="shrink-0 opacity-60" />
            <input
              autoFocus
              value={query}
              placeholder={t("searchFolder")}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  setSearching(false);
                }
              }}
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
            />
          </label>
        ) : (
          <nav className="mx-1 flex h-[34px] min-w-0 flex-1 items-center overflow-hidden rounded-[8px] bg-[var(--input)] px-1 text-[14px]">
            {crumbs.map((c, i) => (
              <span key={c.id} className="flex min-w-0 shrink items-center">
                {i > 0 && <MdChevronRight className="shrink-0 opacity-40" />}
                <button
                  type="button"
                  onClick={() => go(c.id)}
                  onDragOver={dragOver(c.id)}
                  onDragLeave={() => setDropOn(null)}
                  onDrop={dropInto(c.id)}
                  className={`flex min-w-0 items-center gap-1.5 truncate rounded-[6px] px-2 py-1 hover:bg-[var(--btn)] ${
                    i === crumbs.length - 1 ? "font-bold" : "opacity-80"
                  } ${dropOn === c.id ? "bg-[var(--select-soft)]" : ""}`}
                >
                  {c.icon && <span className="shrink-0 text-[16px]">{c.icon}</span>}
                  <span className="truncate">{c.label}</span>
                </button>
              </span>
            ))}
          </nav>
        )}
        <HeaderButton title={t("searchFolder")} active={searching} onClick={() => setSearching(!searching)}>
          <MdSearch />
        </HeaderButton>
        <HeaderButton
          title={view === "grid" ? t("listView") : t("gridView")}
          onClick={() => setView(view === "grid" ? "list" : "grid")}
        >
          {view === "grid" ? <MdViewList /> : <MdGridView />}
        </HeaderButton>
        <HeaderButton
          title="menu"
          onClick={() => {
            const el = document.activeElement as HTMLElement | null;
            const rect = el?.getBoundingClientRect();
            ui.openMenu((rect?.left ?? 0) - 160, (rect?.bottom ?? 0) + 4, [
              { label: t("newFolderE"), disabled: !writable, onClick: () => createFolder(folderId, setSelected) },
              { label: t("newTextFileE"), disabled: !writable, onClick: () => createTextFile(folderId, setSelected) },
              { separator: true },
              { label: t("gridView"), checked: view === "grid", onClick: () => setView("grid") },
              { label: t("listView"), checked: view === "list", onClick: () => setView("list") },
              { separator: true },
              { label: t("properties"), onClick: () => ui.openDialog({ type: "properties", id: folderId }) },
            ]);
          }}
        >
          <MdMenu />
        </HeaderButton>
      </WindowHeader>

      {/* Sidebar */}
      <aside className="os-scroll w-[200px] shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--sidebar)] p-1.5 text-[14px]">
        {[PLACES, CONTENT_PLACES].map((group, gi) => (
          <div key={gi} className={gi ? "mt-1.5 border-t border-[var(--line)] pt-1.5" : ""}>
            {group.map((p) => (
              <SidebarItem
                key={p.id}
                icon={p.icon}
                label={t(p.label)}
                active={folderId === p.id}
                drop={dropOn === `side:${p.id}`}
                onClick={() => go(p.id)}
                onDragOver={(e) => {
                  if (!hasDrag(e)) return;
                  e.preventDefault();
                  setDropOn(`side:${p.id}`);
                }}
                onDragLeave={() => setDropOn(null)}
                onDrop={dropInto(p.id)}
              />
            ))}
          </div>
        ))}
        <div className="mt-1.5 border-t border-[var(--line)] pt-1.5">
          <SidebarItem
            icon={<MdDelete />}
            label={t("trash")}
            active={inTrash}
            drop={dropOn === "side:trash"}
            onClick={() => go(TRASH_ID)}
            onDragOver={(e) => {
              if (!hasDrag(e)) return;
              e.preventDefault();
              setDropOn("side:trash");
            }}
            onDragLeave={() => setDropOn(null)}
            onDrop={(e) => {
              setDropOn(null);
              const data = readDrag(e);
              if (data) trashNodes(data.ids);
            }}
          />
          <SidebarItem icon={<MdStorage />} label={t("otherLocations")} active={folderId === ROOT_ID} onClick={() => go(ROOT_ID)} />
        </div>
      </aside>

      {/* Main view */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-[var(--view)]">
        {inTrash && items.length > 0 && (
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2 text-[13px]">
            <span className="text-[var(--fg-dim)]">{t("items", { n: items.length })}</span>
            <span className="flex gap-2">
              <button
                className="rounded-[8px] bg-[var(--btn)] px-3 py-1.5 hover:bg-[var(--btn-hover)] disabled:opacity-40"
                disabled={!selected}
                onClick={() => selected && restoreNode(selected)}
              >
                {t("restore")}
              </button>
              <button className="rounded-[8px] bg-[#c01c28] px-3 py-1.5 font-bold text-white hover:bg-[#d62e3a]" onClick={emptyTrash}>
                {t("emptyTrash")}
              </button>
            </span>
          </div>
        )}
        <div
          ref={mainRef}
          tabIndex={0}
          className="os-scroll relative min-h-0 flex-1 overflow-y-auto outline-none"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.bg) setSelected(null);
          }}
          onContextMenu={backgroundMenu}
          onDragOver={(e) => {
            if (!hasDrag(e)) return;
            e.preventDefault();
            setDropOn(null);
          }}
          onDrop={(e) => {
            const raw = e.dataTransfer.getData(DND_TYPE);
            if (!raw) return;
            const data = readDrag(e);
            if (data) moveNodes(data.ids, folderId);
          }}
        >
          {items.length === 0 ? (
            <EmptyState
              icon={inTrash ? <MdDelete /> : query ? <MdSearch /> : null}
              text={
                query
                  ? t("noResults")
                  : inTrash
                    ? t("trashIsEmpty")
                    : inTrip && trip === "loading"
                      ? t("loadingPhotos")
                      : inTrip && trip === "error"
                        ? t("loadFailed")
                        : t("emptyFolder")
              }
              spinner={inTrip && trip === "loading" && !query}
              action={
                inTrip && trip === "error" ? (
                  <button
                    className="mt-3 rounded-[8px] bg-[var(--btn)] px-4 py-1.5 text-[14px] hover:bg-[var(--btn-hover)]"
                    onClick={() => {
                      useFs.setState({ trip: "idle" });
                      void useFs.getState().loadTrip();
                    }}
                  >
                    {t("retry")}
                  </button>
                ) : null
              }
            />
          ) : view === "grid" ? (
            <div data-bg="1" className="grid content-start gap-1 p-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))" }}>
              {items.map((node) => {
                const isSel = selected === node.id;
                const folderTarget = node.kind === "folder";
                return (
                  <div
                    key={node.id}
                    draggable
                    onDragStart={(e) => {
                      setSelected(node.id);
                      writeDrag(e, { ids: [node.id], source: "files" });
                    }}
                    onPointerDown={() => setSelected(node.id)}
                    onClick={() => mobile && !inTrash && open(node)}
                    onDoubleClick={() => (!mobile && !inTrash ? open(node) : undefined)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelected(node.id);
                      ui.openMenu(e.clientX, e.clientY, itemMenu(node));
                    }}
                    onDragOver={folderTarget ? dragOver(node.id) : undefined}
                    onDragLeave={folderTarget ? () => setDropOn(null) : undefined}
                    onDrop={folderTarget ? dropInto(node.id) : undefined}
                    className="flex flex-col items-center rounded-[10px] p-1.5"
                    style={{ opacity: isCut(node.id) ? 0.5 : 1 }}
                  >
                    <span
                      className={`flex h-[72px] w-[72px] items-center justify-center rounded-[10px] ${
                        dropOn === node.id ? "bg-[var(--select-soft)]" : isSel ? "bg-[var(--hover)]" : ""
                      }`}
                    >
                      <FileIcon node={node} size={64} />
                    </span>
                    <span
                      className={`mt-1 max-w-full break-words rounded-[6px] px-1.5 py-[1px] text-center text-[13px] leading-[1.3] ${
                        isSel ? (active ? "bg-[var(--select)] text-white" : "bg-[var(--active)]") : "line-clamp-2"
                      }`}
                    >
                      {displayName(node, lang)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <table className="w-full border-collapse text-[14px]">
              <thead className="sticky top-0 bg-[var(--view)] text-left text-[13px] text-[var(--fg-dim)]">
                <tr>
                  <th className="px-4 py-2 font-medium">{t("name")}</th>
                  <th className="w-[110px] px-2 py-2 font-medium">{t("size")}</th>
                  <th className="w-[200px] px-2 py-2 font-medium">{t("modified")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((node) => {
                  const isSel = selected === node.id;
                  const folderTarget = node.kind === "folder";
                  return (
                    <tr
                      key={node.id}
                      draggable
                      onDragStart={(e) => {
                        setSelected(node.id);
                        writeDrag(e, { ids: [node.id], source: "files" });
                      }}
                      onPointerDown={() => setSelected(node.id)}
                      onClick={() => mobile && !inTrash && open(node)}
                    onDoubleClick={() => (!mobile && !inTrash ? open(node) : undefined)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelected(node.id);
                        ui.openMenu(e.clientX, e.clientY, itemMenu(node));
                      }}
                      onDragOver={folderTarget ? dragOver(node.id) : undefined}
                      onDragLeave={folderTarget ? () => setDropOn(null) : undefined}
                      onDrop={folderTarget ? dropInto(node.id) : undefined}
                      className={`${
                        isSel
                          ? active
                            ? "bg-[var(--select)] text-white"
                            : "bg-[var(--active)]"
                          : dropOn === node.id
                            ? "bg-[var(--select-soft)]"
                            : "odd:bg-[var(--hover)]"
                      }`}
                      style={{ opacity: isCut(node.id) ? 0.5 : 1 }}
                    >
                      <td className="flex items-center gap-2.5 px-4 py-1">
                        <FileIcon node={node} size={26} />
                        <span className="truncate">{displayName(node, lang)}</span>
                      </td>
                      <td className="px-2 py-1 opacity-80">
                        {node.kind === "folder"
                          ? t("items", { n: folderSize(nodes, node.id) })
                          : formatBytes(nodeBytes(node), locale)}
                      </td>
                      <td className="px-2 py-1 opacity-80">{fmtDate(node.modifiedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        {(status || items.length > 0) && (
          <div
            className={`pointer-events-none absolute bottom-2 right-2 max-w-[70%] truncate rounded-[8px] border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-[13px] shadow ${styles.fadeIn}`}
          >
            {status ?? t("items", { n: items.length })}
          </div>
        )}
      </div>
    </div>
  );
}

function SidebarItem({
  icon,
  label,
  active,
  drop,
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  drop?: boolean;
  onClick: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-[7px] text-left transition-colors ${
        drop ? "bg-[var(--select-soft)]" : active ? "bg-[var(--active)] font-bold" : "hover:bg-[var(--hover)]"
      }`}
    >
      <span className="text-[17px] opacity-80">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

function EmptyState({
  icon,
  text,
  spinner,
  action,
}: {
  icon: ReactNode;
  text: string;
  spinner?: boolean;
  action?: ReactNode;
}) {
  return (
    <div data-bg="1" className="flex h-full min-h-[240px] flex-col items-center justify-center text-[var(--fg-faint)]">
      {spinner ? (
        <span className={`mb-4 h-10 w-10 rounded-full border-4 border-[var(--line)] border-t-[#E95420] ${styles.spin}`} />
      ) : (
        <span className="mb-3 text-[72px] opacity-60">{icon ?? <MdDescription />}</span>
      )}
      <p className="text-[18px] font-bold">{text}</p>
      {action}
    </div>
  );
}
