"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MdLock } from "react-icons/md";
import { displayName, textContent } from "../content";
import { denied } from "../fsops";
import { useLang, useT, tr } from "../i18n";
import styles from "../os.module.css";
import { unixPath, useFs } from "../store/fs";
import { useUi } from "../store/ui";
import { closeGuards, useWm } from "../store/wm";
import { WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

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
  const readOnly = !!node?.system;
  const dirty = !readOnly && text !== saved;

  // System files follow the UI language.
  useEffect(() => {
    if (readOnly) {
      setText(original);
      setSaved(original);
    }
  }, [readOnly, original]);

  const name = node ? displayName(node, lang) : t("fileGone");
  useWindowTitle(`${dirty ? "*" : ""}${name}`);

  const save = () => {
    if (!node) return;
    if (readOnly) return denied("write", node);
    useFs.getState().patch(node.id, { content: text, modifiedAt: Date.now() });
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

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <WindowHeader>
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
          disabled={!dirty && !readOnly}
          className={`h-[34px] rounded-[8px] px-3.5 text-[14px] font-bold transition-colors disabled:opacity-40 ${
            dirty ? "bg-[#E95420] text-white hover:bg-[#f0662f]" : "bg-[var(--btn)] hover:bg-[var(--btn-hover)]"
          }`}
        >
          {flash ? t("saved") : t("save")}
        </button>
      </WindowHeader>
      {readOnly && (
        <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[rgba(233,84,32,0.12)] px-4 py-2 text-[13px]">
          <MdLock className="text-[#E95420]" />
          <span className="font-bold">{t("readOnly")}</span>
          <span className="text-[var(--fg-dim)]">· {t("readOnlyBar")}</span>
        </div>
      )}
      <div className="relative flex min-h-0 flex-1">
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
        <textarea
          ref={areaRef}
          value={text}
          readOnly={readOnly}
          spellCheck={false}
          wrap="off"
          autoFocus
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
            if (e.key === "Tab" && !readOnly) {
              e.preventDefault();
              const el = e.currentTarget;
              const { selectionStart: s, selectionEnd: end } = el;
              const next = `${text.slice(0, s)}    ${text.slice(end)}`;
              setText(next);
              requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
            }
          }}
          className={`os-scroll os-selectable min-w-0 flex-1 resize-none bg-transparent px-4 py-3 text-[14px] leading-[22px] text-[var(--fg)] outline-none caret-[#E95420] ${styles.mono}`}
        />
      </div>
      <div className="flex h-7 shrink-0 items-center justify-end gap-5 border-t border-[var(--line)] px-4 text-[12px] text-[var(--fg-dim)]">
        <span>{t("plainText")}</span>
        <span>{t("lnCol", cursor)}</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
