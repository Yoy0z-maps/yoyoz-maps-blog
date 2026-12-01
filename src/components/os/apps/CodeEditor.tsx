"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { MdDeleteSweep, MdPlayArrow, MdStop } from "react-icons/md";
import { HOME_ID, displayName, textContent } from "../content";
import { HL_OF, RUN_LANGS, fileTypeOf, type RunLang } from "../filetypes";
import { validateName } from "../fsops";
import { useLang, useT, tr, type TKey } from "../i18n";
import styles from "../os.module.css";
import { newId, uniqueName, unixPath, useFs } from "../store/fs";
import { useUi } from "../store/ui";
import { closeGuards, useWm } from "../store/wm";
import { WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";
import { highlightHtml, useHighlighter } from "./code/highlight";
import { CodeRunner, TIME_LIMIT_S, type RunEvent } from "./code/runner";
import { insertText } from "./TextEditor";

const DOCUMENTS_ID = "documents";
const MAX_OUTPUT = 200_000;

const TEMPLATES: Record<RunLang, string> = {
  python: `def greet(name: str) -> str:
    return f"Hello, {name}!"


print(greet("World"))
print([n * n for n in range(1, 11)])
`,
  javascript: `const greet = (name) => \`Hello, \${name}!\`;

console.log(greet("World"));
console.log([...Array(10)].map((_, i) => (i + 1) ** 2));
`,
  typescript: `interface User {
  name: string;
  langs: string[];
}

const me: User = { name: "World", langs: ["TypeScript", "Python"] };

console.log(\`Hello, \${me.name}!\`);
console.log(me);
`,
};

type Seg = { kind: "out" | "err" | "sys" | "ok" | "bad"; text: string };

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

function lineRange(value: string, start: number, end: number) {
  const from = value.lastIndexOf("\n", start - 1) + 1;
  const nl = value.indexOf("\n", end > start && value[end - 1] === "\n" ? end - 1 : end);
  return { from, to: nl < 0 ? value.length : nl };
}

export default function CodeEditor() {
  const t = useT();
  const lang = useLang();
  const { win } = useWin();
  const nodeId = win.props.nodeId as string | undefined;
  const node = useFs((s) => (nodeId ? s.nodes[nodeId] : undefined));
  const nodes = useFs((s) => s.nodes);
  const fileGone = !!nodeId && !node;

  const [scratchLang, setScratchLang] = useState<RunLang>("python");
  const type = node ? fileTypeOf(node.name) : null;
  const runLang: RunLang | undefined = node ? type?.run : scratchLang;
  const hlLang = node ? type?.hl ?? "plaintext" : HL_OF[scratchLang];
  const meta = RUN_LANGS.find((l) => l.id === runLang);
  const fileName = node ? node.name : `main.${meta?.ext ?? "txt"}`;
  const indentUnit = hlLang === "python" || hlLang === "plaintext" ? "    " : "  ";

  const original = node ? textContent(node, lang) : TEMPLATES[scratchLang];
  const [text, setText] = useState(original);
  const [saved, setSaved] = useState(original);
  const dirty = text !== saved;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  useEffect(() => {
    if (dirtyRef.current) return;
    setText(original);
    setSaved(original);
  }, [original]);

  const [stdin, setStdin] = useState("");
  const [tab, setTab] = useState<"output" | "stdin">("output");
  const [output, setOutput] = useState<Seg[]>([]);
  const [running, setRunning] = useState(false);
  const [panelH, setPanelH] = useState(220);
  const [cursor, setCursor] = useState({ l: 1, c: 1 });
  const [flash, setFlash] = useState(false);

  const areaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const outRef = useRef<HTMLPreElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<CodeRunner | null>(null);
  const pending = useRef<Seg[]>([]);
  const frame = useRef(0);

  const hl = useHighlighter();
  const html = useMemo(() => highlightHtml(hl, hlLang, text), [hl, hlLang, text]);
  const lines = useMemo(() => Math.max(1, text.split("\n").length), [text]);

  const name = fileGone ? t("fileGone") : node ? displayName(node, lang) : `${t("untitled")}.${meta?.ext}`;
  useWindowTitle(`${dirty ? "*" : ""}${name}`);

  useEffect(() => () => runnerRef.current?.dispose(), []);

  /* ------------------------------ output ------------------------------ */

  const flush = () => {
    frame.current = 0;
    const batch = pending.current;
    pending.current = [];
    setOutput((prev) => {
      const next = [...prev];
      for (const seg of batch) {
        const last = next[next.length - 1];
        if (last && last.kind === seg.kind) next[next.length - 1] = { ...last, text: last.text + seg.text };
        else next.push(seg);
      }
      let total = next.reduce((n, s) => n + s.text.length, 0);
      while (total > MAX_OUTPUT && next.length > 1) total -= next.shift()!.text.length;
      return next;
    });
  };

  const append = (kind: Seg["kind"], text: string) => {
    pending.current.push({ kind, text });
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  };

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [output]);

  const sys = (key: TKey, vars?: Record<string, string | number>, kind: Seg["kind"] = "sys") =>
    append(kind, `${tr(key, vars)}\n`);

  const onEvent = (e: RunEvent) => {
    switch (e.type) {
      case "status":
        return sys(e.key === "loadPy" ? "rt.loadPy" : "rt.loadTs");
      case "out":
      case "err":
        return append(e.type, e.text);
      case "done":
        setRunning(false);
        return append(e.code === 0 ? "ok" : "bad", `\n${tr("rt.exit", { code: e.code, ms: e.ms })}\n`);
      case "killed":
        setRunning(false);
        return append("bad", `\n${e.reason === "timeout" ? tr("rt.timeout", { s: TIME_LIMIT_S }) : tr("rt.stopped")}\n`);
      case "fail":
        setRunning(false);
        return sys("rt.loadFail", undefined, "bad");
    }
  };

  const run = () => {
    if (fileGone) return;
    if (!runLang || !meta) {
      useUi.getState().notify({ title: tr("notRunnable", { lang: type?.label ?? fileName }), icon: "code" });
      return;
    }
    const js = fileName.replace(/\.[^.]+$/, ".js");
    const cmd =
      runLang === "python" ? `python3 ${fileName}` : runLang === "typescript" ? `tsc ${fileName} && node ${js}` : `node ${fileName}`;
    pending.current = [];
    setOutput([{ kind: "sys", text: `$ ${cmd}\n` }]);
    setTab("output");
    setRunning(true);
    (runnerRef.current ??= new CodeRunner()).run(runLang, text, stdin, fileName, onEvent);
  };

  const stop = () => runnerRef.current?.stop();

  /* ------------------------------ saving ------------------------------ */

  const save = () => {
    if (fileGone) return;
    if (node) {
      useFs.getState().patch(node.id, { content: text, contentI18n: undefined, modifiedAt: Date.now() });
      setSaved(text);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 1200);
      return;
    }
    // Untitled buffer: save into ~/Documents (or ~ if Documents was deleted this session).
    const fs = useFs.getState();
    const folder = fs.nodes[DOCUMENTS_ID] ? DOCUMENTS_ID : HOME_ID;
    useUi.getState().openDialog({
      type: "name",
      title: t("save"),
      label: t("fileName"),
      initial: uniqueName(fs.nodes, folder, fileName),
      confirm: t("save"),
      validate: validateName(folder),
      onSubmit: (raw) => {
        const now = Date.now();
        const id = newId();
        const content = text;
        useFs.getState().put({
          id,
          name: raw.trim(),
          kind: "text",
          parentId: folder,
          system: false,
          content,
          createdAt: now,
          modifiedAt: now,
        });
        setSaved(content);
        useWm.getState().update(win.id, { props: { ...win.props, nodeId: id } });
        useUi.getState().notify({ title: tr("savedToDocs", { name: raw.trim() }), icon: "code" });
      },
    });
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  const stateRef = useRef({ dirty, name, scratch: !node });
  stateRef.current = { dirty, name, scratch: !node };

  useEffect(() => {
    closeGuards.set(win.id, () => {
      // Untitled scratch buffers are disposable; only real files ask to be saved.
      if (!stateRef.current.dirty || stateRef.current.scratch) return true;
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

  /* ------------------------------ editing ------------------------------ */

  const updateCursor = () => {
    const el = areaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart).split("\n");
    setCursor({ l: before.length, c: before[before.length - 1].length + 1 });
  };

  const syncScroll = () => {
    const el = areaRef.current;
    if (!el) return;
    if (preRef.current) {
      preRef.current.scrollTop = el.scrollTop;
      preRef.current.scrollLeft = el.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = el.scrollTop;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === "Enter") {
      e.preventDefault();
      return running ? undefined : run();
    }
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      return save();
    }
    const { selectionStart: s, selectionEnd: end, value } = el;
    if (e.key === "Tab") {
      e.preventDefault();
      const multiline = value.slice(s, end).includes("\n");
      if (!multiline && !e.shiftKey) return insertText(el, indentUnit);
      const { from, to } = lineRange(value, s, end);
      const block = value.slice(from, to).split("\n");
      const next = block
        .map((l) => (e.shiftKey ? l.replace(new RegExp(`^( {1,${indentUnit.length}}|\\t)`), "") : indentUnit + l))
        .join("\n");
      el.setSelectionRange(from, to);
      insertText(el, next);
      el.setSelectionRange(from, from + next.length);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.altKey && !mod) {
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const line = value.slice(lineStart, s);
      const indent = line.match(/^[ \t]*/)?.[0] ?? "";
      const trimmed = line.trimEnd();
      const opens = /[{[(]$/.test(trimmed) || (hlLang === "python" && trimmed.endsWith(":"));
      const first = `\n${indent}${opens ? indentUnit : ""}`;
      const closes = opens && /^[}\])]/.test(value.slice(end));
      insertText(el, closes ? `${first}\n${indent}` : first);
      if (closes) el.setSelectionRange(s + first.length, s + first.length);
      updateCursor();
    }
  };

  /* ------------------------------ layout ------------------------------ */

  const startResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const body = bodyRef.current;
    if (!body) return;
    const startY = e.clientY;
    const startH = panelH;
    const max = body.clientHeight - 90;
    const move = (ev: PointerEvent) => setPanelH(Math.max(70, Math.min(max, startH - (ev.clientY - startY))));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  if (fileGone)
    return (
      <div className="flex h-full items-center justify-center bg-[var(--view)] text-[var(--fg-faint)]">
        {t("fileGone")}
      </div>
    );

  const key = isMac() ? "⌘" : "Ctrl";
  const runnable = !!runLang;

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <WindowHeader>
        {node ? (
          <span className="ml-2 shrink-0 rounded-[7px] bg-[var(--btn)] px-2.5 py-1 text-[12px] font-bold text-[var(--fg-dim)]">
            {type?.label ?? t("plainText")}
          </span>
        ) : (
          <select
            value={scratchLang}
            onChange={(e) => {
              const next = e.target.value as RunLang;
              // Swap the template only if the buffer still holds the old one.
              if (!dirty || !text.trim()) {
                setText(TEMPLATES[next]);
                setSaved(TEMPLATES[next]);
              }
              setScratchLang(next);
            }}
            className="ml-1.5 h-[30px] shrink-0 rounded-[8px] border-none bg-[var(--btn)] px-2 text-[13px] font-bold text-[var(--fg)] outline-none hover:bg-[var(--btn-hover)]"
          >
            {RUN_LANGS.map((l) => (
              <option key={l.id} value={l.id} className="bg-[var(--popover)]">
                {l.label}
              </option>
            ))}
          </select>
        )}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center leading-tight">
          <span className="max-w-full truncate text-[14px] font-bold">
            {dirty && "•"} {name}
          </span>
          <span className="max-w-full truncate text-[12px] text-[var(--fg-dim)]">
            {node?.parentId ? unixPath(nodes, node.parentId, lang).replace(/^\/home\/[^/]+/, "~") : t("app.code")}
          </span>
        </div>
        {running ? (
          <button
            type="button"
            onClick={stop}
            className="flex h-[34px] items-center gap-1 rounded-[8px] bg-[#c01c28] px-3 text-[14px] font-bold text-white hover:bg-[#d62e3a]"
          >
            <MdStop className="text-[18px]" />
            {t("stop")}
          </button>
        ) : (
          <button
            type="button"
            onClick={run}
            disabled={!runnable}
            title={runnable ? t("runHint", { key }) : t("notRunnable", { lang: type?.label ?? fileName })}
            className="flex h-[34px] items-center gap-1 rounded-[8px] bg-[#26a269] px-3 text-[14px] font-bold text-white transition-colors hover:bg-[#2ec27e] disabled:bg-[var(--btn)] disabled:text-[var(--fg-faint)]"
          >
            <MdPlayArrow className="text-[19px]" />
            {t("run")}
          </button>
        )}
        <button
          type="button"
          onClick={save}
          disabled={!!node && !dirty}
          className={`h-[34px] rounded-[8px] px-3.5 text-[14px] font-bold transition-colors disabled:opacity-40 ${
            node && dirty ? "bg-[#E95420] text-white hover:bg-[#f0662f]" : "bg-[var(--btn)] hover:bg-[var(--btn-hover)]"
          }`}
        >
          {flash ? t("saved") : t("save")}
        </button>
      </WindowHeader>

      <div ref={bodyRef} className="flex min-h-0 flex-1 flex-col">
        {/* editor */}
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
            <div className="h-[60px]" />
          </div>
          <div className="relative min-w-0 flex-1">
            {/* No <code> child: Tailwind's preflight gives <code> its own mono font, which drifts from the textarea. */}
            <pre
              ref={preRef}
              aria-hidden
              className={`pointer-events-none absolute inset-0 overflow-hidden text-[var(--fg)] ${styles.codeArea} ${styles.hl} ${styles.mono}`}
              style={{ paddingBottom: 72 }}
              dangerouslySetInnerHTML={{ __html: `${html}\n` }}
            />
            <textarea
              ref={areaRef}
              value={text}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              autoFocus
              onChange={(e) => {
                setText(e.target.value);
                updateCursor();
              }}
              onKeyDown={onKeyDown}
              onKeyUp={updateCursor}
              onClick={updateCursor}
              onScroll={syncScroll}
              onSelect={syncScroll}
              className={`os-scroll os-selectable absolute inset-0 h-full w-full ${styles.codeArea} ${styles.codeInput} ${styles.mono}`}
            />
          </div>
        </div>

        {/* output / input panel */}
        <div
          onPointerDown={startResize}
          className="h-[5px] shrink-0 cursor-row-resize border-t border-[var(--line)] bg-[var(--header)] hover:bg-[var(--select-soft)]"
        />
        <div className="flex shrink-0 flex-col bg-[var(--win)]" style={{ height: panelH }}>
          <div className="flex h-9 shrink-0 items-center gap-1 border-b border-[var(--line)] px-2 text-[13px]">
            {(["output", "stdin"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`relative h-[28px] rounded-[7px] px-3 font-bold transition-colors ${
                  tab === id ? "bg-[var(--active)]" : "text-[var(--fg-dim)] hover:bg-[var(--hover)]"
                }`}
              >
                {t(id)}
                {id === "stdin" && stdin.trim() && (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#E95420]" />
                )}
              </button>
            ))}
            {running && (
              <span className="ml-2 flex items-center gap-1.5 text-[12px] text-[var(--fg-dim)]">
                <span className={`inline-block h-3 w-3 rounded-full border-2 border-[var(--fg-faint)] border-t-[#26a269] ${styles.spin}`} />
              </span>
            )}
            <div className="flex-1" />
            {tab === "output" && (
              <button
                type="button"
                title={t("clearOutput")}
                aria-label={t("clearOutput")}
                onClick={() => setOutput([])}
                className="flex h-[28px] w-[28px] items-center justify-center rounded-[7px] text-[17px] text-[var(--fg-dim)] hover:bg-[var(--hover)]"
              >
                <MdDeleteSweep />
              </button>
            )}
          </div>
          {tab === "output" ? (
            <pre
              ref={outRef}
              className={`os-scroll os-selectable min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words px-4 py-2.5 text-[13.5px] leading-[20px] ${styles.mono}`}
            >
              {output.length === 0 ? (
                <span className="text-[var(--fg-faint)]">{t("outputEmpty")}</span>
              ) : (
                output.map((seg, i) => (
                  <span
                    key={i}
                    className={
                      seg.kind === "err" || seg.kind === "bad"
                        ? "text-[#f66151]"
                        : seg.kind === "sys"
                          ? "text-[var(--fg-dim)]"
                          : seg.kind === "ok"
                            ? "text-[#33d17a]"
                            : "text-[var(--fg)]"
                    }
                  >
                    {seg.text}
                  </span>
                ))
              )}
            </pre>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col">
              <p className="shrink-0 px-4 pt-2 text-[12px] text-[var(--fg-dim)]">{t("stdinHint")}</p>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                spellCheck={false}
                wrap="off"
                placeholder={"5\n3 1 4 1 5"}
                className={`os-scroll os-selectable min-h-0 flex-1 resize-none bg-transparent px-4 py-2 text-[13.5px] leading-[20px] text-[var(--fg)] outline-none placeholder:text-[var(--fg-faint)] ${styles.mono}`}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex h-7 shrink-0 items-center gap-5 border-t border-[var(--line)] px-4 text-[12px] text-[var(--fg-dim)]">
        <span className="truncate">{runnable ? t("runHint", { key }) : type?.label ?? t("plainText")}</span>
        <div className="flex-1" />
        <span>{t("lnCol", cursor)}</span>
        <span>{indentUnit.length === 4 ? "Spaces: 4" : "Spaces: 2"}</span>
        <span>{meta?.label ?? type?.label ?? t("plainText")}</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
