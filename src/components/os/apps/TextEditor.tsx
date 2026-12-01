"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MdInfoOutline } from "react-icons/md";
import { displayName, textContent } from "../content";
import { fileTypeOf } from "../filetypes";
import { useLang, useT, tr } from "../i18n";
import styles from "../os.module.css";
import { unixPath, useFs } from "../store/fs";
import { useUi } from "../store/ui";
import { closeGuards, useWm } from "../store/wm";
import { WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";
import Markdown from "./Markdown";

type View = "edit" | "split" | "preview";

/** Insert text at the caret, keeping the browser's native undo history. */
export function insertText(el: HTMLTextAreaElement, text: string) {
  el.focus();
  if (!document.execCommand("insertText", false, text)) el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
}

export default function TextEditor() {
  const t = useT();
  const lang = useLang();
  const { win } = useWin();
  const nodeId = win.props.nodeId as string;
  const node = useFs((s) => s.nodes[nodeId]);
  const nodes = useFs((s) => s.nodes);
  const original = node ? textContent(node, lang) : "";
  const [text, setText] = useState(original);
  const [saved, setSaved] = useState(original);
  const [cursor, setCursor] = useState({ l: 1, c: 1 });
  const [flash, setFlash] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const dirty = text !== saved;
  const type = node ? fileTypeOf(node.name) : null;
  const markdown = !!type?.markdown;
  const [view, setView] = useState<View>(() => (markdown && original.trim() ? "preview" : "edit"));
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // Follow the stored content (built-in files also follow the UI language) unless there are unsaved edits.
  useEffect(() => {
    if (dirtyRef.current) return;
    setText(original);
    setSaved(original);
  }, [original]);

  const name = node ? displayName(node, lang) : t("fileGone");
  useWindowTitle(`${dirty ? "*" : ""}${name}`);

  const save = () => {
    if (!node) return;
    useFs.getState().patch(node.id, { content: text, contentI18n: undefined, modifiedAt: Date.now() });
    setSaved(text);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1200);
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  const stateRef = useRef({ dirty, name });
  stateRef.current = { dirty, name };

  useEffect(() => {
    closeGuards.set(win.id, () => {
      if (!stateRef.current.dirty) return true;
      useUi.getState().openDialog({
        type: "confirm",
        title: tr("saveChangesQ", { name: stateRef.current.name }),
        message: tr("saveChangesBody"),
        buttons: [
          { label: tr("dontSave"), kind: "danger", onClick: () => useWm.getState().close(win.id, true) },
          { label: tr("cancel") },
          {
            label: tr("save"),
            kind: "suggested",
            onClick: () => {
              saveRef.current();
              useWm.getState().close(win.id, true);
            },
          },
        ],
      });
      return false;
    });
    return () => {
      closeGuards.delete(win.id);
    };
  }, [win.id]);

  const lines = useMemo(() => Math.max(1, text.split("\n").length), [text]);

  const updateCursor = () => {
    const el = areaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const parts = before.split("\n");
    setCursor({ l: parts.length, c: parts[parts.length - 1].length + 1 });
  };

  if (!node)
    return (
      <div className="flex h-full items-center justify-center bg-[var(--view)] text-[var(--fg-faint)]">
        {t("fileGone")}
      </div>
    );

  const editor = (
    <div className="relative flex min-h-0 min-w-0 flex-1">
      {/* Markdown soft-wraps, so line numbers would drift; plain text keeps the gutter. */}
      {!markdown && (
        <div
          ref={gutterRef}
          aria-hidden
          className={`w-[52px] shrink-0 overflow-hidden border-r border-[var(--line)] py-3 pr-3 text-right text-[14px] leading-[22px] text-[var(--fg-faint)] ${styles.mono}`}
        >
          {Array.from({ length: lines }, (_, i) => (
            <div key={i} className={i + 1 === cursor.l ? "text-[var(--fg)]" : ""}>
              {i + 1}
            </div>
          ))}
        </div>
      )}
      <textarea
        ref={areaRef}
        value={text}
        spellCheck={false}
        wrap={markdown ? "soft" : "off"}
        autoFocus={view !== "preview"}
        onChange={(e) => {
          setText(e.target.value);
          updateCursor();
        }}
        onKeyUp={updateCursor}
        onClick={updateCursor}
        onScroll={(e) => {
          if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
        }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            save();
          }
          if (e.key === "Tab") {
            e.preventDefault();
            insertText(e.currentTarget, "    ");
          }
        }}
        className={`os-scroll os-selectable min-w-0 flex-1 resize-none bg-transparent px-4 py-3 text-[14px] leading-[22px] text-[var(--fg)] outline-none caret-[#E95420] ${styles.mono}`}
      />
    </div>
  );

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <WindowHeader>
        {markdown && (
          <div className="ml-1.5 flex shrink-0 rounded-[9px] bg-[var(--btn)] p-[3px]" data-nodrag>
            {(["edit", "split", "preview"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`h-[28px] rounded-[7px] px-3 text-[13px] font-bold transition-colors ${
                  view === v ? "bg-[var(--view)] shadow-sm" : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
                }`}
              >
                {t(v === "edit" ? "mdEdit" : v === "split" ? "mdSplit" : "mdPreview")}
              </button>
            ))}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center leading-tight">
          <span className="max-w-full truncate text-[14px] font-bold">
            {dirty && "•"} {name}
          </span>
          <span className="max-w-full truncate text-[12px] text-[var(--fg-dim)]">
            {node.parentId ? unixPath(nodes, node.parentId, lang).replace(/^\/home\/[^/]+/, "~") : ""}
          </span>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!dirty}
          className={`h-[34px] rounded-[8px] px-3.5 text-[14px] font-bold transition-colors disabled:opacity-40 ${
            dirty ? "bg-[#E95420] text-white hover:bg-[#f0662f]" : "bg-[var(--btn)] hover:bg-[var(--btn-hover)]"
          }`}
        >
          {flash ? t("saved") : t("save")}
        </button>
      </WindowHeader>
      {node.system && view !== "preview" && (
        <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--select-soft)] px-4 py-1.5 text-[13px]">
          <MdInfoOutline className="shrink-0 text-[#E95420]" />
          <span className="font-bold">{t("builtin")}</span>
          <span className="truncate text-[var(--fg-dim)]">· {t("builtinBar")}</span>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        {view !== "preview" && editor}
        {view !== "edit" && (
          <div className={`os-scroll min-h-0 min-w-0 flex-1 overflow-auto ${view === "split" ? "border-l border-[var(--line)]" : ""}`}>
            {text.trim() ? (
              <Markdown source={text} />
            ) : (
              <p className="p-8 text-center text-[var(--fg-faint)]">{t("mdEmpty")}</p>
            )}
          </div>
        )}
      </div>
      <div className="flex h-7 shrink-0 items-center justify-end gap-5 border-t border-[var(--line)] px-4 text-[12px] text-[var(--fg-dim)]">
        <span>{type ? type.label : t("plainText")}</span>
        {view !== "preview" && <span>{t("lnCol", cursor)}</span>}
        <span>UTF-8</span>
      </div>
    </div>
  );
}
