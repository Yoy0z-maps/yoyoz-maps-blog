"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { apps } from "@/constant/apps";
import { projects } from "@/constant/projects";
import { HOST, OS_NAME, OS_VERSION, TRACKS, USER } from "../constants";
import { HOME_ID, ROOT_ID, allNames, displayName, textContent } from "../content";
import { launch, openNode } from "../fsops";
import { useLang } from "../i18n";
import styles from "../os.module.css";
import { pause, play } from "../store/music";
import { canWriteInto, childrenOf, newId, unixPath, useFs } from "../store/fs";
import { useUi } from "../store/ui";
import { useWm } from "../store/wm";
import type { FsNode, Lang } from "../types";
import { useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

type Line = { id: number; node: ReactNode };

const C = {
  user: "#8AE234",
  path: "#729FCF",
  dir: "#729FCF",
  audio: "#34E2E2",
  image: "#AD7FA8",
  link: "#34E2E2",
  err: "#EF2929",
  accent: "#F57900",
  dim: "#9c8c98",
};

const LOGO = [
  "██╗   ██╗ ██████╗ ",
  "╚██╗ ██╔╝██╔═████╗",
  " ╚████╔╝ ██║██╔██║",
  "  ╚██╔╝  ████╔╝██║",
  "   ██║   ╚██████╔╝",
  "   ╚═╝    ╚═════╝ ",
];

function tokenize(input: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: string | null = null;
  let had = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      had = true;
      continue;
    }
    if (ch === "\\" && i + 1 < input.length) {
      cur += input[++i];
      had = true;
      continue;
    }
    if (/\s/.test(ch)) {
      if (cur || had) out.push(cur);
      cur = "";
      had = false;
      continue;
    }
    if (ch === ">") {
      if (cur || had) out.push(cur);
      cur = "";
      had = false;
      if (input[i + 1] === ">") {
        out.push(">>");
        i++;
      } else out.push(">");
      continue;
    }
    cur += ch;
  }
  if (cur || had) out.push(cur);
  return out;
}

const quoteName = (name: string) => (/[\s'"()]/.test(name) ? `'${name}'` : name);

function colorFor(node: FsNode) {
  if (node.kind === "folder") return { color: C.dir, fontWeight: 700 };
  if (node.kind === "audio") return { color: C.audio };
  if (node.kind === "image") return { color: C.image, fontWeight: 700 };
  if (node.kind === "link") return { color: C.link, fontWeight: 700 };
  return {};
}

export default function Terminal() {
  const lang = useLang();
  const { win, active } = useWin();
  const nodes = useFs((s) => s.nodes);
  const [cwd, setCwd] = useState<string>((win.props.cwd as string) || HOME_ID);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [caret, setCaret] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState<number | null>(null);
  const [sudo, setSudo] = useState<{ tries: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  const short = (id: string) => {
    const p = unixPath(nodes, id, lang);
    const home = unixPath(nodes, HOME_ID, lang);
    return p === home ? "~" : p.startsWith(home + "/") ? "~" + p.slice(home.length) : p;
  };
  const cwdLabel = nodes[cwd] ? short(cwd) : "~";
  useWindowTitle(`${USER}@${HOST}: ${cwdLabel}`);

  useEffect(() => {
    const login = new Date(useUi.getState().loginAt || Date.now());
    print(
      <span>
        Welcome to {OS_NAME} {OS_VERSION} (GNU/Linux 6.12.0-yoy0z x86_64)
        {"\n\n"} * Documentation:  type <b>help</b>
        {"\n"} * Blog:           https://velog.io/@yoy0z-maps
        {"\n\n"}Last login: {login.toString().slice(0, 24)} on tty2
      </span>,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines, input]);

  function print(node: ReactNode) {
    setLines((l) => [...l, { id: seq.current++, node }]);
  }
  const err = (text: string) => print(<span>{text}</span>);

  const prompt = (path: string) => (
    <>
      <span style={{ color: C.user, fontWeight: 700 }}>
        {USER}@{HOST}
      </span>
      :
      <span style={{ color: C.path, fontWeight: 700 }}>{path}</span>${" "}
    </>
  );

  /* ------------------------------ fs helpers ------------------------------ */
  const fsNodes = () => useFs.getState().nodes;

  const findChild = (parentId: string, seg: string, l: Lang) =>
    Object.values(fsNodes()).find(
      (n) => n.parentId === parentId && (displayName(n, l) === seg || allNames(n).includes(seg)),
    );

  const resolve = (path: string, base = cwd): string | null => {
    let cur = path.startsWith("/") ? ROOT_ID : path === "~" || path.startsWith("~/") ? HOME_ID : base;
    const rest = path.startsWith("~") ? path.slice(1) : path;
    for (const seg of rest.split("/").filter(Boolean)) {
      if (seg === ".") continue;
      if (seg === "..") {
        cur = fsNodes()[cur]?.parentId ?? cur;
        continue;
      }
      const child = findChild(cur, seg, lang);
      if (!child) return null;
      cur = child.id;
    }
    return cur;
  };

  const splitParent = (path: string): [string | null, string] => {
    const trimmed = path.replace(/\/+$/, "");
    const idx = trimmed.lastIndexOf("/");
    if (idx < 0) return [cwd, trimmed];
    const parent = trimmed.slice(0, idx) || "/";
    return [resolve(parent), trimmed.slice(idx + 1)];
  };

  const createText = (parentId: string, name: string, content: string) => {
    const now = Date.now();
    const id = newId();
    useFs.getState().put({ id, name, kind: "text", parentId, system: false, content, createdAt: now, modifiedAt: now });
    return id;
  };

  /* ------------------------------ commands ------------------------------ */
  const run = (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    const tokens = tokenize(line);
    const redirect = tokens.findIndex((x) => x === ">" || x === ">>");
    const args = redirect >= 0 ? tokens.slice(0, redirect) : tokens;
    const [cmd, ...rest] = args;
    const flags = rest.filter((a) => a.startsWith("-") && a.length > 1).join("");
    const params = rest.filter((a) => !(a.startsWith("-") && a.length > 1));
    const has = (f: string) => flags.includes(f);

    const out = (text: string) => {
      if (redirect >= 0) {
        const target = tokens[redirect + 1];
        if (!target) return err("bash: syntax error near unexpected token `newline'");
        const existing = resolve(target);
        const fs = useFs.getState();
        if (existing) {
          const node = fs.nodes[existing];
          if (node.kind === "folder") return err(`bash: ${target}: Is a directory`);
          if (node.kind !== "text") return err(`bash: ${target}: Permission denied`);
          fs.patch(existing, {
            content: tokens[redirect] === ">>" ? textContent(node, lang) + text + "\n" : text + "\n",
            contentI18n: undefined,
            modifiedAt: Date.now(),
          });
          return;
        }
        const [parent, name] = splitParent(target);
        if (!parent) return err(`bash: ${target}: No such file or directory`);
        if (!canWriteInto(fs.nodes[parent])) return err(`bash: ${target}: Permission denied`);
        createText(parent, name, text + "\n");
        return;
      }
      print(<span>{text}</span>);
    };

    switch (cmd) {
      case "help":
        return print(
          <span>
            {OS_NAME} bash, version 5.2.21(1)-release{"\n"}
            {"\n"}
            {[
              ["ls [-la] [dir]", "list directory contents"],
              ["cd [dir]", "change directory"],
              ["pwd", "print working directory"],
              ["cat <file>", "print a file"],
              ["mkdir <dir>", "create a directory"],
              ["touch <file>", "create an empty text file"],
              ["echo <text> [> file]", "print or write text"],
              ["mv <src> <dst>", "move / rename"],
              ["rm [-r] <path>", "remove (permanently!)"],
              ["open <path>", "open with the default app"],
              ["code [file]", "open the Code Editor"],
              ["play [n|name] / pause", "control the music player"],
              ["neofetch", "show system info"],
              ["chess / mines", "play a game"],
              ["clear, history, date, whoami, uname, exit", ""],
            ].map(([a, b]) => (
              <span key={a}>
                {"  "}
                <span style={{ color: C.accent }}>{a.padEnd(26)}</span>
                {b}
                {"\n"}
              </span>
            ))}
          </span>,
        );
      case "clear":
        return setLines([]);
      case "pwd":
        return out(unixPath(fsNodes(), cwd, lang));
      case "whoami":
        return out(USER);
      case "hostname":
        return out(HOST);
      case "date":
        return out(new Date().toString());
      case "uname":
        return out(has("a") ? `Linux ${HOST} 6.12.0-yoy0z #26-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux` : "Linux");
      case "uptime": {
        const mins = Math.max(1, Math.round((Date.now() - (useUi.getState().loginAt || Date.now())) / 60000));
        return out(` ${new Date().toTimeString().slice(0, 8)} up ${mins} min,  1 user,  load average: 0.08, 0.03, 0.01`);
      }
      case "echo":
        return out(params.join(" "));
      case "history":
        return out(history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join("\n"));
      case "exit":
      case "logout":
        return useWm.getState().close(win.id);
      case "cd": {
        const target = params[0] ?? "~";
        const id = resolve(target);
        if (!id) return err(`bash: cd: ${target}: No such file or directory`);
        if (fsNodes()[id].kind !== "folder") return err(`bash: cd: ${target}: Not a directory`);
        if (id.startsWith("trip")) void useFs.getState().loadTrip();
        return setCwd(id);
      }
      case "ls":
      case "ll":
      case "dir": {
        const long = has("l") || cmd === "ll";
        const targets = params.length ? params : ["."];
        for (const target of targets) {
          const id = resolve(target);
          if (!id) {
            err(`ls: cannot access '${target}': No such file or directory`);
            continue;
          }
          const node = fsNodes()[id];
          const list = node.kind === "folder" ? childrenOf(fsNodes(), id, lang) : [node];
          if (targets.length > 1) print(<span>{target}:</span>);
          if (long) {
            print(
              <span>
                total {list.length * 4}
                {"\n"}
                {list.map((n) => {
                  const perm = n.kind === "folder" ? "drwxr-xr-x" : "-rw-rw-r--";
                  const owner = `${USER} ${USER}`;
                  const size = n.kind === "folder" ? 4096 : n.kind === "text" ? (n.content ?? textContent(n, lang)).length : 245760;
                  const date = new Date(n.modifiedAt).toDateString().slice(4, 10);
                  return (
                    <span key={n.id}>
                      {perm} 1 {owner} {String(size).padStart(7)} {date} 12:00{" "}
                      <span style={colorFor(n)}>{quoteName(displayName(n, lang))}</span>
                      {n.kind === "link" ? ` -> ${n.href}` : ""}
                      {"\n"}
                    </span>
                  );
                })}
              </span>,
            );
          } else if (list.length) {
            print(
              <span className="flex flex-wrap gap-x-6">
                {(has("a") ? [".", ".."] : []).map((d) => (
                  <span key={d} style={{ color: C.dir, fontWeight: 700 }}>
                    {d}
                  </span>
                ))}
                {list.map((n) => (
                  <span key={n.id} style={colorFor(n)}>
                    {quoteName(displayName(n, lang))}
                  </span>
                ))}
              </span>,
            );
          }
        }
        return;
      }
      case "cat": {
        if (!params.length) return err("cat: missing operand");
        for (const target of params) {
          const id = resolve(target);
          if (!id) {
            err(`cat: ${target}: No such file or directory`);
            continue;
          }
          const node = fsNodes()[id];
          if (node.kind === "folder") err(`cat: ${target}: Is a directory`);
          else if (node.kind === "text") out(textContent(node, lang).replace(/\n$/, ""));
          else if (node.kind === "link") out(`[Desktop Entry]\nType=Link\nName=${displayName(node, lang)}\nURL=${node.href}`);
          else if (node.kind === "pdf") out("%PDF-1.7\n%âãÏÓ\n1 0 obj <</Type/Catalog/Pages 2 0 R>> endobj\n…binary data omitted… (try: open)");
          else out("ID3\u0004\u0000\u0000\u0000\u0000\u0000#TSSE…binary data omitted… (try: open)");
        }
        return;
      }
      case "mkdir": {
        if (!params.length) return err("mkdir: missing operand");
        for (const target of params) {
          const [parent, name] = splitParent(target);
          if (!parent || !name) {
            err(`mkdir: cannot create directory ‘${target}’: No such file or directory`);
            continue;
          }
          const fs = useFs.getState();
          if (findChild(parent, name, lang)) {
            err(`mkdir: cannot create directory ‘${target}’: File exists`);
            continue;
          }
          if (!canWriteInto(fs.nodes[parent])) {
            err(`mkdir: cannot create directory ‘${target}’: Not a directory`);
            continue;
          }
          const now = Date.now();
          fs.put({ id: newId(), name, kind: "folder", parentId: parent, system: false, createdAt: now, modifiedAt: now });
        }
        return;
      }
      case "touch": {
        if (!params.length) return err("touch: missing file operand");
        for (const target of params) {
          const existing = resolve(target);
          const fs = useFs.getState();
          if (existing) {
            fs.patch(existing, { modifiedAt: Date.now() });
            continue;
          }
          const [parent, name] = splitParent(target);
          if (!parent) err(`touch: cannot touch '${target}': No such file or directory`);
          else if (!canWriteInto(fs.nodes[parent])) err(`touch: cannot touch '${target}': Not a directory`);
          else createText(parent, name, "");
        }
        return;
      }
      case "rm":
      case "rmdir": {
        if (!params.length) return err(`${cmd}: missing operand`);
        for (const target of params) {
          const id = resolve(target);
          if (!id) {
            if (!has("f")) err(`${cmd}: cannot remove '${target}': No such file or directory`);
            continue;
          }
          const node = fsNodes()[id];
          if (node.kind === "folder" && cmd === "rm" && !has("r") && !has("R"))
            err(`rm: cannot remove '${target}': Is a directory`);
          else if (id === ROOT_ID)
            err(`${cmd}: it is dangerous to operate recursively on '/'\n${cmd}: use --no-preserve-root to override this failsafe`);
          else if (!node.parentId) err(`${cmd}: cannot remove '${target}': Device or resource busy`);
          else if (cmd === "rmdir" && childrenOf(fsNodes(), id, lang).length) err(`rmdir: failed to remove '${target}': Directory not empty`);
          else useFs.getState().remove([id]);
        }
        return;
      }
      case "mv": {
        if (params.length < 2) return err("mv: missing destination file operand");
        const [src, dst] = params;
        const id = resolve(src);
        if (!id) return err(`mv: cannot stat '${src}': No such file or directory`);
        const node = fsNodes()[id];
        if (!node.parentId) return err(`mv: cannot move '${src}': Device or resource busy`);
        const fs = useFs.getState();
        const dstId = resolve(dst);
        let parent: string | null;
        let name: string;
        if (dstId && fsNodes()[dstId].kind === "folder") {
          parent = dstId;
          name = node.name;
        } else {
          [parent, name] = splitParent(dst);
        }
        if (!parent) return err(`mv: cannot move '${src}' to '${dst}': No such file or directory`);
        if (!canWriteInto(fs.nodes[parent])) return err(`mv: cannot move '${src}' to '${dst}': Not a directory`);
        let p: FsNode | undefined = fs.nodes[parent];
        while (p) {
          if (p.id === id) return err(`mv: cannot move '${src}' to a subdirectory of itself`);
          p = p.parentId ? fs.nodes[p.parentId] : undefined;
        }
        const clash = findChild(parent, name, lang);
        if (clash && clash.id !== id) return err(`mv: cannot overwrite '${dst}': File exists`);
        fs.patch(id, {
          parentId: parent,
          name,
          ...(name !== node.name && { i18n: undefined }),
          modifiedAt: Date.now(),
        });
        fs.setDesktopPos(id, null);
        return;
      }
      case "chess":
      case "gnome-chess":
        return launch("chess");
      case "mines":
      case "gnome-mines":
      case "minesweeper":
        return launch("mines");
      case "code": {
        const target = params[0];
        if (!target) return launch("code");
        let id = resolve(target);
        if (!id) {
          const [parent, name] = splitParent(target);
          if (parent && canWriteInto(fsNodes()[parent])) id = createText(parent, name, "");
        }
        if (!id) return err(`code: ${target}: No such file or directory`);
        if (fsNodes()[id].kind === "folder") return err(`code: ${target}: Is a directory`);
        return launch("code", { nodeId: id }, { newWindow: true });
      }
      case "cp":
        return err("cp: copying is easier in Files (Ctrl+C / Ctrl+V) :)");
      case "open":
      case "xdg-open":
      case "gio":
      case "nano":
      case "vim":
      case "vi":
      case "gedit":
      case "gnome-text-editor": {
        const target = cmd === "gio" ? params[1] : params[0];
        if (!target) return err(`${cmd}: missing file operand`);
        let id = resolve(target);
        if (!id && ["nano", "vim", "vi", "gedit", "gnome-text-editor"].includes(cmd)) {
          const [parent, name] = splitParent(target);
          if (parent && canWriteInto(fsNodes()[parent])) id = createText(parent, name, "");
        }
        if (!id) return err(`${cmd}: ${target}: No such file or directory`);
        if (cmd === "vim" || cmd === "vi") print(<span style={{ color: C.dim }}>(vim isn&apos;t installed — opening Text Editor instead. Nobody will know how to exit anyway.)</span>);
        return openNode(id);
      }
      case "play": {
        const q = params.join(" ").toLowerCase();
        let index = q ? TRACKS.findIndex((t, i) => String(i + 1) === q || t.id.includes(q) || t.title.toLowerCase().includes(q)) : 0;
        if (index < 0) return err(`play: no such track: ${q}`);
        if (index >= TRACKS.length) index = 0;
        play(index);
        return out(`♪ Now playing: ${TRACKS[index].title}${TRACKS[index].artist ? ` — ${TRACKS[index].artist}` : ""}`);
      }
      case "pause":
      case "stop":
        pause();
        return;
      case "neofetch":
      case "fastfetch": {
        const nav = navigator as Navigator & { deviceMemory?: number };
        const mins = Math.max(1, Math.round((Date.now() - (useUi.getState().loginAt || Date.now())) / 60000));
        const info: [string, string][] = [
          ["OS", `${OS_NAME} ${OS_VERSION} x86_64`],
          ["Host", "yoyoz-maps-blog (Next.js 14)"],
          ["Kernel", "6.12.0-yoy0z"],
          ["Uptime", `${mins} min${mins > 1 ? "s" : ""}`],
          ["Packages", `${apps.filter((app) => !app.unlisted).length} apps, ${projects.length} projects`],
          ["Shell", "bash 5.2.21"],
          ["Resolution", `${window.innerWidth}x${window.innerHeight}`],
          ["DE", "Yoy0z Shell"],
          ["Theme", `Aubergine [${document.querySelector("[data-theme]")?.getAttribute("data-theme") ?? "dark"}]`],
          ["Terminal", "yoy0z-terminal"],
          ["CPU", `${nav.hardwareConcurrency ?? "?"} cores`],
          ["Memory", nav.deviceMemory ? `${nav.deviceMemory} GiB` : "enough"],
        ];
        return print(
          <span className="flex gap-6">
            <span style={{ color: "#E95420", fontWeight: 700 }}>{LOGO.join("\n")}</span>
            <span>
              <span style={{ color: "#E95420", fontWeight: 700 }}>{USER}</span>@
              <span style={{ color: "#E95420", fontWeight: 700 }}>{HOST}</span>
              {"\n"}
              {"-".repeat(USER.length + HOST.length + 1)}
              {"\n"}
              {info.map(([k, v]) => (
                <span key={k}>
                  <span style={{ color: "#E95420", fontWeight: 700 }}>{k}</span>: {v}
                  {"\n"}
                </span>
              ))}
              {"\n"}
              {["#2e3436", "#cc0000", "#4e9a06", "#c4a000", "#3465a4", "#75507b", "#06989a", "#d3d7cf"].map((c) => (
                <span key={c} style={{ background: c }}>
                  {"   "}
                </span>
              ))}
            </span>
          </span>,
        );
      }
      case "sudo":
      case "su":
        setSudo({ tries: 0 });
        return;
      case "apt":
      case "apt-get":
      case "snap":
        return err(
          "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?",
        );
      case "shutdown":
      case "poweroff":
        return useUi.getState().openDialog({ type: "session", mode: "poweroff" });
      case "reboot":
        return useUi.getState().openDialog({ type: "session", mode: "restart" });
      case "man":
        return err(params[0] ? `No manual entry for ${params[0]}` : "What manual page do you want?\nFor example, try 'man man'.");
      default:
        return err(`${cmd}: command not found`);
    }
  };

  const submit = () => {
    if (sudo) {
      print(<span>[sudo] password for {USER}: </span>);
      const tries = sudo.tries + 1;
      setInput("");
      setCaret(0);
      if (tries >= 3) {
        setSudo(null);
        err(`sudo: 3 incorrect password attempts\n${USER} is not in the sudoers file.  This incident will be reported.`);
      } else {
        err("Sorry, try again.");
        setSudo({ tries });
      }
      return;
    }
    print(
      <span>
        {prompt(cwdLabel)}
        {input}
      </span>,
    );
    if (input.trim()) setHistory((h) => [...h, input]);
    setHIndex(null);
    run(input);
    setInput("");
    setCaret(0);
  };

  const complete = () => {
    const tokens = input.split(" ");
    const last = tokens[tokens.length - 1];
    const slash = last.lastIndexOf("/");
    const dirPart = slash >= 0 ? last.slice(0, slash + 1) : "";
    const base = slash >= 0 ? last.slice(slash + 1) : last;
    const dirId = dirPart ? resolve(dirPart) : cwd;
    if (!dirId) return;
    const matches = childrenOf(fsNodes(), dirId, lang).filter((n) => displayName(n, lang).startsWith(base));
    if (matches.length === 1) {
      const n = matches[0];
      const name = displayName(n, lang).replace(/ /g, "\\ ");
      tokens[tokens.length - 1] = dirPart + name + (n.kind === "folder" ? "/" : " ");
      const next = tokens.join(" ");
      setInput(next);
      setCaret(next.length);
    } else if (matches.length > 1) {
      print(
        <span>
          {prompt(cwdLabel)}
          {input}
        </span>,
      );
      print(
        <span className="flex flex-wrap gap-x-6">
          {matches.map((n) => (
            <span key={n.id} style={colorFor(n)}>
              {displayName(n, lang)}
            </span>
          ))}
        </span>,
      );
    }
  };

  const before = sudo ? "" : input.slice(0, caret);
  const at = sudo ? " " : input[caret] ?? " ";
  const after = sudo ? "" : input.slice(caret + 1);

  const body = useMemo(() => lines.map((l) => <div key={l.id}>{l.node}</div>), [lines]);

  return (
    <div
      ref={scrollRef}
      className={`os-scroll os-selectable h-full overflow-y-auto whitespace-pre-wrap break-words bg-[#300A24] px-3 py-2 text-[15px] leading-[1.35] text-[#ffffff] ${styles.mono}`}
      onMouseUp={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus();
      }}
    >
      {body}
      <div className="relative">
        {sudo ? <span>[sudo] password for {USER}: </span> : prompt(cwdLabel)}
        <span>{before}</span>
        <span className={active ? `bg-white text-[#300A24] ${styles.cursorBlink}` : "outline outline-1 outline-white"}>{at}</span>
        <span>{after}</span>
        <input
          ref={inputRef}
          value={input}
          aria-label="terminal input"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="absolute left-0 top-0 h-px w-px opacity-0"
          onChange={(e) => {
            setInput(e.target.value);
            setCaret(e.target.selectionStart ?? e.target.value.length);
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? input.length)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            } else if (e.key === "Tab") {
              e.preventDefault();
              if (!sudo) complete();
            } else if (e.key === "ArrowUp" && !sudo) {
              e.preventDefault();
              if (!history.length) return;
              const i = hIndex === null ? history.length - 1 : Math.max(0, hIndex - 1);
              setHIndex(i);
              setInput(history[i]);
              setCaret(history[i].length);
            } else if (e.key === "ArrowDown" && !sudo) {
              e.preventDefault();
              if (hIndex === null) return;
              const i = hIndex + 1;
              if (i >= history.length) {
                setHIndex(null);
                setInput("");
                setCaret(0);
              } else {
                setHIndex(i);
                setInput(history[i]);
                setCaret(history[i].length);
              }
            } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
              e.preventDefault();
              print(
                <span>
                  {sudo ? `[sudo] password for ${USER}: ` : prompt(cwdLabel)}
                  {sudo ? "" : input}^C
                </span>,
              );
              setSudo(null);
              setInput("");
              setCaret(0);
            } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
              e.preventDefault();
              setLines([]);
            }
          }}
        />
      </div>
    </div>
  );
}
