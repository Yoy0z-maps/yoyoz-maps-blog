import { TRACKS } from "./constants";
import { DESKTOP_ID, HOME_ID, TRASH_ID, displayName } from "./content";
import { tr, type TKey } from "./i18n";
import { play } from "./store/music";
import { useSettings } from "./store/settings";
import {
  canWriteInto,
  childrenOf,
  isInside,
  nameTaken,
  newId,
  uniqueName,
  useFs,
} from "./store/fs";
import { useUi } from "./store/ui";
import { APP_META, useWm } from "./store/wm";
import type { AppId, FsNode } from "./types";

const fs = () => useFs.getState();
const ui = () => useUi.getState();
const lang = () => useSettings.getState().lang;
const nameOf = (node: FsNode) => displayName(node, lang());

/* ------------------------------ launching ------------------------------ */

export function launch(app: AppId, props: Record<string, unknown> = {}, opts: { newWindow?: boolean } = {}) {
  const meta = APP_META[app];
  const wm = useWm.getState();
  if (meta.single && !opts.newWindow) {
    const existing = wm.wins.find((w) => w.app === app && w.anim !== "close");
    if (existing) {
      wm.update(existing.id, { props: { ...existing.props, ...props, nonce: Date.now() } });
      wm.focus(existing.id);
      return;
    }
  }
  ui().startLaunch(app);
  window.setTimeout(() => {
    ui().endLaunch(app);
    useWm.getState().open(app, { ...props, nonce: Date.now() });
  }, meta.delay);
}

/** Dock click: launch, focus, or minimize. */
export function activateApp(app: AppId) {
  const wm = useWm.getState();
  const wins = wm.wins.filter((w) => w.app === app && w.anim !== "close");
  if (wins.length === 0) return launch(app);
  const top = [...wins].sort((a, b) => b.z - a.z)[0];
  if (wm.focusedId === top.id && !top.minimized) {
    if (wins.length > 1) {
      const sorted = [...wins].sort((a, b) => a.z - b.z);
      return wm.focus(sorted[0].id);
    }
    return wm.minimize(top.id);
  }
  wins.filter((w) => w.minimized).forEach((w) => wm.focus(w.id));
  wm.focus(top.id);
}

export function quitApp(app: AppId) {
  const wm = useWm.getState();
  wm.wins.filter((w) => w.app === app).forEach((w) => wm.close(w.id));
}

/* ------------------------------ permissions ------------------------------ */

type AuthAction = "move" | "rename" | "delete" | "create" | "write";

export function denied(action: AuthAction, node: FsNode) {
  ui().openDialog({
    type: "auth",
    message: tr(`auth.${action}` as TKey, { name: nameOf(node) }),
  });
}

function notifyError(key: TKey) {
  ui().notify({ title: tr(key), icon: "files" });
}

export function validateName(parentId: string, exceptId?: string) {
  return (raw: string) => {
    const name = raw.trim();
    if (!name) return tr("errEmptyName");
    if (name.includes("/")) return tr("errSlash");
    if (name === "." || name === "..") return tr("errDot");
    if (nameTaken(fs().nodes, parentId, name, exceptId)) return tr("errExists");
    return null;
  };
}

/* ------------------------------ creation ------------------------------ */

export function createFolder(parentId: string, onCreated?: (id: string) => void) {
  const parent = fs().nodes[parentId];
  if (!parent) return;
  if (!canWriteInto(parent)) return denied("create", parent);
  ui().openDialog({
    type: "name",
    title: tr("newFolder"),
    label: tr("folderName"),
    initial: uniqueName(fs().nodes, parentId, tr("newFolder")),
    confirm: tr("create"),
    validate: validateName(parentId),
    onSubmit: (name) => {
      const now = Date.now();
      const id = newId();
      fs().put({
        id,
        name: name.trim(),
        kind: "folder",
        parentId,
        system: false,
        writable: true,
        createdAt: now,
        modifiedAt: now,
      });
      onCreated?.(id);
    },
  });
}

export function createTextFile(parentId: string, onCreated?: (id: string) => void) {
  const parent = fs().nodes[parentId];
  if (!parent) return;
  if (!canWriteInto(parent)) return denied("create", parent);
  ui().openDialog({
    type: "name",
    title: tr("newTextFile"),
    label: tr("fileName"),
    initial: uniqueName(fs().nodes, parentId, tr("defaultFileName")),
    confirm: tr("create"),
    validate: validateName(parentId),
    onSubmit: (name) => {
      const now = Date.now();
      const id = newId();
      fs().put({
        id,
        name: name.trim(),
        kind: "text",
        parentId,
        system: false,
        content: "",
        createdAt: now,
        modifiedAt: now,
      });
      onCreated?.(id);
      launch("editor", { nodeId: id });
    },
  });
}

export function renameNode(id: string) {
  const node = fs().nodes[id];
  if (!node || !node.parentId) return;
  if (node.system) return denied("rename", node);
  ui().openDialog({
    type: "name",
    title: tr("rename"),
    label: node.kind === "folder" ? tr("folderName") : tr("fileName"),
    initial: node.name,
    confirm: tr("rename"),
    validate: validateName(node.parentId, node.id),
    onSubmit: (name) => fs().patch(id, { name: name.trim(), modifiedAt: Date.now() }),
  });
}

/* ------------------------------ moving ------------------------------ */

/** Moves nodes into a folder. Returns ids that actually moved. */
export function moveNodes(ids: string[], targetId: string): string[] {
  if (targetId === TRASH_ID) {
    trashNodes(ids);
    return [];
  }
  const target = fs().nodes[targetId];
  if (!target || target.kind !== "folder") return [];
  const moved: string[] = [];
  for (const id of ids) {
    const node = fs().nodes[id];
    if (!node || node.parentId === targetId) continue;
    if (node.system) {
      denied("move", node);
      break;
    }
    if (!canWriteInto(target)) {
      denied("create", target);
      break;
    }
    if (isInside(fs().nodes, targetId, id)) {
      notifyError("errIntoSelf");
      break;
    }
    const name = uniqueName(fs().nodes, targetId, node.name, node.id);
    fs().patch(id, { parentId: targetId, name, trash: undefined });
    fs().setDesktopPos(id, null);
    moved.push(id);
  }
  return moved;
}

export function trashNodes(ids: string[]) {
  const trashed: FsNode[] = [];
  for (const id of ids) {
    const node = fs().nodes[id];
    if (!node || node.parentId === TRASH_ID) continue;
    if (node.system) {
      denied("delete", node);
      return;
    }
    fs().patch(id, {
      parentId: TRASH_ID,
      name: uniqueName(fs().nodes, TRASH_ID, node.name, node.id),
      trash: { from: node.parentId ?? HOME_ID, at: Date.now() },
    });
    fs().setDesktopPos(id, null);
    trashed.push(node);
  }
  if (trashed.length === 0) return;
  ui().notify({
    title: tr("movedToTrash", { name: trashed.length === 1 ? nameOf(trashed[0]) : `${trashed.length}` }),
    icon: "files",
    action: {
      label: tr("undo"),
      onClick: () => trashed.forEach((n) => restoreNode(n.id, true)),
    },
  });
}

export function restoreNode(id: string, silent = false) {
  const node = fs().nodes[id];
  if (!node || node.parentId !== TRASH_ID) return;
  const from = node.trash?.from;
  const parentId = from && canWriteInto(fs().nodes[from]) ? from : HOME_ID;
  fs().patch(id, {
    parentId,
    name: uniqueName(fs().nodes, parentId, node.name, node.id),
    trash: undefined,
  });
  if (!silent) ui().notify({ title: tr("restored", { name: node.name }), icon: "files" });
}

export function deleteForever(ids: string[]) {
  const nodes = ids.map((id) => fs().nodes[id]).filter(Boolean);
  if (nodes.length === 0) return;
  if (nodes.some((n) => n.system)) return denied("delete", nodes.find((n) => n.system)!);
  ui().openDialog({
    type: "confirm",
    title: tr("deleteForeverQ", { name: nodes.length === 1 ? nameOf(nodes[0]) : `${nodes.length}` }),
    message: tr("deleteForeverBody"),
    buttons: [
      { label: tr("cancel") },
      { label: tr("delete"), kind: "danger", onClick: () => fs().remove(ids) },
    ],
  });
}

export function emptyTrash() {
  const items = childrenOf(fs().nodes, TRASH_ID, lang());
  if (items.length === 0) return;
  ui().openDialog({
    type: "confirm",
    title: tr("emptyTrashQ"),
    message: tr("emptyTrashBody"),
    buttons: [
      { label: tr("cancel") },
      {
        label: tr("emptyTrash"),
        kind: "danger",
        onClick: () => {
          fs().remove(items.map((n) => n.id));
          ui().notify({ title: tr("trashEmptied"), icon: "files" });
        },
      },
    ],
  });
}

/* ------------------------------ clipboard ------------------------------ */

export function copyNodes(ids: string[]) {
  ui().setClipboard({ ids, mode: "copy" });
}

export function cutNodes(ids: string[]) {
  const node = ids.map((id) => fs().nodes[id]).find((n) => n?.system);
  if (node) return denied("move", node);
  ui().setClipboard({ ids, mode: "cut" });
}

function cloneInto(id: string, parentId: string): string | null {
  const node = fs().nodes[id];
  if (!node) return null;
  if (node.remote) {
    notifyError("errRemoteCopy");
    return null;
  }
  const now = Date.now();
  const copyId = newId();
  const { trash: _trash, i18n: _i18n, contentI18n, ...rest } = node;
  void _trash;
  void _i18n;
  fs().put({
    ...rest,
    id: copyId,
    name: uniqueName(fs().nodes, parentId, nameOf(node)),
    parentId,
    system: false,
    writable: node.kind === "folder" ? true : undefined,
    content: node.kind === "text" ? contentI18n?.[lang()] ?? node.content ?? "" : node.content,
    createdAt: now,
    modifiedAt: now,
  });
  for (const child of childrenOf(fs().nodes, id, lang())) cloneInto(child.id, copyId);
  return copyId;
}

export function pasteInto(targetId: string) {
  const clip = ui().clipboard;
  const target = fs().nodes[targetId];
  if (!clip || !target) return;
  if (!canWriteInto(target)) return denied("create", target);
  if (clip.mode === "cut") {
    moveNodes(clip.ids, targetId);
    ui().setClipboard(null);
    return;
  }
  for (const id of clip.ids) {
    if (isInside(fs().nodes, targetId, id)) {
      notifyError("errIntoSelf");
      continue;
    }
    cloneInto(id, targetId);
  }
}

/* ------------------------------ opening ------------------------------ */

export function openNode(id: string) {
  const node = fs().nodes[id];
  if (!node) return;
  switch (node.kind) {
    case "folder":
      return launch("files", { folderId: id });
    case "text":
      return launch("editor", { nodeId: id });
    case "pdf":
      return launch("docs", { nodeId: id });
    case "image":
      return launch("images", { nodeId: id });
    case "audio": {
      // Start playback inside the click handler so autoplay policies allow it.
      const index = TRACKS.findIndex((t) => t.id === node.trackId);
      play(index >= 0 ? index : 0);
      launch("music");
      return;
    }
    case "link":
      return openUrl(node.href ?? "/");
  }
}

export function openUrl(url: string) {
  launch("browser", { openUrl: url });
}

export const specialFolders = {
  home: HOME_ID,
  desktop: DESKTOP_ID,
  trash: TRASH_ID,
};
