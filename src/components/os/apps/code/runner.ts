import type { RunLang } from "../../filetypes";

/**
 * Runs user code off the main thread. One worker per Code Editor window; it
 * keeps Pyodide / the TypeScript compiler loaded between runs and is torn down
 * (and lazily rebuilt) when a run is stopped or times out.
 */

export type RunEvent =
  | { type: "status"; key: "loadPy" | "loadTs" }
  | { type: "start" }
  | { type: "out"; text: string }
  | { type: "err"; text: string }
  | { type: "done"; code: number; ms: number }
  | { type: "killed"; reason: "stopped" | "timeout" }
  | { type: "fail"; reason: "load" };

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const TYPESCRIPT = "https://cdnjs.cloudflare.com/ajax/libs/typescript/5.4.5/typescript.min.js";

/* The worker is plain JavaScript; it is shipped as a string and started from a Blob URL. */
// Wrapped in an IIFE: imported scripts (typescript.js declares `var ts`) and user code
// share the worker's global scope, so nothing of ours may live there.
const WORKER_SOURCE = String.raw`(() => {
"use strict";
const PYODIDE = ${JSON.stringify(PYODIDE)};
const TYPESCRIPT = ${JSON.stringify(TYPESCRIPT)};
const MAX_LINES = 5000;
const native = {
  setTimeout: self.setTimeout.bind(self),
  clearTimeout: self.clearTimeout.bind(self),
  setInterval: self.setInterval.bind(self),
  clearInterval: self.clearInterval.bind(self),
};
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

let pyodide = null;
let ts = null;
let run = null; // per-run state

function post(msg) { self.postMessage(msg); }

function emit(type, text) {
  if (!run || run.finished) return;
  const lines = (text.match(/\n/g) || []).length || 1;
  run.lines += lines;
  if (run.lines > MAX_LINES) {
    if (!run.truncated) {
      run.truncated = true;
      post({ type: "err", text: "\n… output truncated after " + MAX_LINES + " lines\n" });
    }
    return;
  }
  post({ type, text });
}

function finish(code) {
  if (!run || run.finished) return;
  run.finished = true;
  for (const [id, kind] of run.timers) (kind === "i" ? native.clearInterval : native.clearTimeout)(id);
  run.timers.clear();
  post({ type: "done", code, ms: Math.round(performance.now() - run.t0) });
}

/* ------------------------------ formatting ------------------------------ */

function inspect(value, depth, seen) {
  if (value === null) return "null";
  const t = typeof value;
  if (t === "undefined") return "undefined";
  if (t === "string") return depth === 0 ? value : JSON.stringify(value).replace(/^"|"$/g, "'");
  if (t === "number" || t === "boolean") return Object.is(value, -0) ? "-0" : String(value);
  if (t === "bigint") return value + "n";
  if (t === "symbol") return value.toString();
  if (t === "function") return value.prototype && /^class\s/.test(Function.prototype.toString.call(value))
    ? "[class " + (value.name || "(anonymous)") + "]"
    : "[Function: " + (value.name || "(anonymous)") + "]";
  if (value instanceof Error) return formatError(value);
  if (seen.includes(value)) return "[Circular *1]";
  if (depth > 3) return Array.isArray(value) ? "[Array]" : "[Object]";
  const next = seen.concat([value]);
  const inner = (v) => inspect(v, depth + 1, next);
  if (Array.isArray(value)) {
    const items = value.slice(0, 100).map(inner);
    if (value.length > 100) items.push("... " + (value.length - 100) + " more items");
    return wrap("[", items, "]");
  }
  if (value instanceof Map)
    return "Map(" + value.size + ") " + wrap("{", Array.from(value).map(([k, v]) => inner(k) + " => " + inner(v)), "}");
  if (value instanceof Set) return "Set(" + value.size + ") " + wrap("{", Array.from(value).map(inner), "}");
  if (value instanceof Date) return isNaN(value) ? "Invalid Date" : value.toISOString();
  if (value instanceof RegExp) return String(value);
  if (value instanceof Promise) return "Promise { <pending> }";
  if (ArrayBuffer.isView(value)) return value.constructor.name + "(" + value.length + ") " + wrap("[", Array.from(value).slice(0, 100).map(inner), "]");
  const ctor = value.constructor && value.constructor !== Object ? value.constructor.name + " " : "";
  const keys = Object.keys(value);
  const body = keys.map((k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k).replace(/^"|"$/g, "'")) + ": " + inner(value[k]));
  return ctor + wrap("{", body, "}");
}

function wrap(open, items, close) {
  if (items.length === 0) return open + close;
  const flat = open + " " + items.join(", ") + " " + close;
  if (flat.length <= 72 && !flat.includes("\n")) return flat;
  return open + "\n" + items.map((i) => "  " + i.split("\n").join("\n  ")).join(",\n") + "\n" + close;
}

function format(args) {
  if (typeof args[0] === "string" && /%[sdifoOjc%]/.test(args[0])) {
    let i = 1;
    const head = args[0].replace(/%([sdifoOjc%])/g, (m, f) => {
      if (f === "%") return "%";
      if (i >= args.length) return m;
      const v = args[i++];
      if (f === "s") return typeof v === "string" ? v : inspect(v, 1, []);
      if (f === "d" || f === "i") return String(f === "i" ? parseInt(v) : Number(v));
      if (f === "f") return String(parseFloat(v));
      if (f === "c") return "";
      return inspect(v, 1, []);
    });
    return [head].concat(args.slice(i).map((a) => inspect(a, 0, []))).join(" ");
  }
  return args.map((a) => inspect(a, 0, [])).join(" ");
}

function formatError(e) {
  if (!(e instanceof Error)) return "Uncaught " + inspect(e, 1, []);
  const file = run ? run.file : "";
  const offset = run ? run.lineOffset : 0;
  const frames = String(e.stack || "")
    .split("\n")
    .filter((l) => file && l.includes(file))
    .map((l) => "    " + l.trim().replace(new RegExp(file.replace(/[.*+?^${"$"}{}()|[\]\\]/g, "\\$&") + ":(\\d+)", "g"), (m, n) => file + ":" + Math.max(1, Number(n) - offset)));
  return (e.name || "Error") + ": " + e.message + (frames.length ? "\n" + frames.join("\n") : "");
}

/* ------------------------------ JS sandbox ------------------------------ */

class Exit { constructor(code) { this.code = code; } }

function track(kind, fn, ms, args) {
  const timers = run.timers;
  const id = (kind === "i" ? native.setInterval : native.setTimeout)(() => {
    if (kind === "t") timers.delete(id);
    try {
      if (typeof fn === "function") fn.apply(null, args);
    } catch (e) {
      return crash(e);
    }
    settle();
  }, ms);
  timers.set(id, kind);
  return id;
}

function untrack(id) {
  if (!run || !run.timers.has(id)) return;
  (run.timers.get(id) === "i" ? native.clearInterval : native.clearTimeout)(id);
  run.timers.delete(id);
  settle();
}

/** A run ends once the main body has returned and no timers are pending (like Node). */
function settle() {
  if (run && run.mainDone && run.timers.size === 0) native.setTimeout(() => {
    if (run && run.mainDone && run.timers.size === 0) finish(0);
  }, 0);
}

function crash(e) {
  if (e instanceof Exit) return finish(e.code);
  emit("err", "Uncaught " + formatError(e) + "\n");
  finish(1);
}

function installGlobals(stdin) {
  const lines = stdin.length ? stdin.replace(/\n$/, "").split("\n") : [];
  let cursor = 0;
  const nextLine = () => (cursor < lines.length ? lines[cursor++] : null);
  const out = (...a) => emit("out", format(a) + "\n");
  const err = (...a) => emit("err", format(a) + "\n");
  const counts = {};
  const timers = {};
  let indent = "";
  const ind = (fn) => (...a) => fn(...(indent && a.length ? [indent + format(a).split("\n").join("\n" + indent)] : a));
  self.console = {
    log: ind(out), info: ind(out), debug: ind(out), dir: (v) => out(v), table: (v) => out(v),
    warn: ind(err), error: ind(err), trace: (...a) => err("Trace:", ...a),
    assert: (c, ...a) => { if (!c) err("Assertion failed" + (a.length ? ": " + format(a) : "")); },
    count: (l = "default") => { counts[l] = (counts[l] || 0) + 1; out(l + ": " + counts[l]); },
    countReset: (l = "default") => { counts[l] = 0; },
    time: (l = "default") => { timers[l] = performance.now(); },
    timeLog: (l = "default") => { if (l in timers) out(l + ": " + (performance.now() - timers[l]).toFixed(3) + "ms"); },
    timeEnd: (l = "default") => { if (l in timers) { out(l + ": " + (performance.now() - timers[l]).toFixed(3) + "ms"); delete timers[l]; } },
    group: (...a) => { if (a.length) out(...a); indent += "  "; },
    groupEnd: () => { indent = indent.slice(2); },
    clear: () => {},
  };
  self.prompt = (q) => { if (q) emit("out", String(q)); const l = nextLine(); if (q) emit("out", (l ?? "") + "\n"); return l; };
  self.readline = nextLine;
  self.setTimeout = (fn, ms, ...a) => track("t", fn, ms, a);
  self.setInterval = (fn, ms, ...a) => track("i", fn, ms, a);
  self.clearTimeout = untrack;
  self.clearInterval = untrack;
  self.setImmediate = (fn, ...a) => track("t", fn, 0, a);
  self.clearImmediate = untrack;
  const fs = {
    readFileSync(path, enc) {
      if (path === 0 || path === "/dev/stdin" || path === "dev/stdin") return stdin;
      const e = new Error("ENOENT: no such file or directory, open '" + path + "'");
      e.code = "ENOENT";
      throw e;
    },
  };
  const readline = {
    createInterface() {
      const handlers = { line: [], close: [] };
      let closed = false;
      const rl = {
        on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); return rl; },
        once(ev, fn) { return rl.on(ev, fn); },
        close() { if (closed) return; closed = true; handlers.close.forEach((f) => f()); },
        question(q, cb) { emit("out", String(q)); const l = nextLine(); emit("out", (l ?? "") + "\n"); self.setTimeout(() => cb(l ?? ""), 0); },
        setPrompt() {}, prompt() {}, pause() { return rl; }, resume() { return rl; },
        async *[Symbol.asyncIterator]() { let l; while ((l = nextLine()) !== null) yield l; },
      };
      self.setTimeout(() => {
        let l;
        while (!closed && (l = nextLine()) !== null) handlers.line.forEach((f) => f(l));
        rl.close();
      }, 0);
      return rl;
    },
  };
  const util = { inspect: (v) => inspect(v, 1, []), format: (...a) => format(a) };
  const modules = { fs, "node:fs": fs, readline, "node:readline": readline, util, "node:util": util };
  self.require = (name) => {
    if (name in modules) return modules[name];
    const e = new Error("Cannot find module '" + name + "' (only fs, readline and util are available here)");
    e.code = "MODULE_NOT_FOUND";
    throw e;
  };
  self.module = { exports: {} };
  self.exports = self.module.exports;
  self.process = {
    argv: ["node", run.file], env: {}, platform: "linux", version: "v22.0.0",
    exit: (code = 0) => { throw new Exit(code); },
    stdout: { write: (s) => { emit("out", String(s)); return true; } },
    stderr: { write: (s) => { emit("err", String(s)); return true; } },
    nextTick: (fn, ...a) => queueMicrotask(() => fn(...a)),
    hrtime: Object.assign(() => [0, 0], { bigint: () => BigInt(Math.round(performance.now() * 1e6)) }),
    memoryUsage: () => ({ heapUsed: 0, rss: 0 }),
    cwd: () => "/home/yoy0z",
    on() {},
  };
}

// Function-constructor code is wrapped in a header; find how many lines it adds.
let lineOffset = 2;
new AsyncFunction("throw new Error('probe')\n//# sourceURL=__probe__.js")().catch((e) => {
  const m = String(e.stack).match(/__probe__\.js:(\d+)/);
  if (m) lineOffset = Number(m[1]) - 1;
});

async function runJs(code) {
  installGlobals(run.stdin);
  let fn;
  try {
    fn = new AsyncFunction(code + "\n//# sourceURL=" + run.file);
  } catch (e) {
    emit("err", run.file + ": " + formatError(e) + "\n");
    return finish(1);
  }
  run.lineOffset = lineOffset;
  post({ type: "start" });
  try {
    await fn.call(self.module.exports);
  } catch (e) {
    return crash(e);
  }
  run.mainDone = true;
  settle();
}

/* ------------------------------ TypeScript ------------------------------ */

async function runTs(code) {
  if (!ts) {
    post({ type: "status", key: "loadTs" });
    try {
      importScripts(TYPESCRIPT);
      ts = self.ts;
    } catch (e) {
      return post({ type: "fail", reason: "load" });
    }
  }
  const result = ts.transpileModule(code, {
    fileName: run.file,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  });
  const errors = (result.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    for (const d of errors) {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
      const pos = d.file && d.start != null ? d.file.getLineAndCharacterOfPosition(d.start) : null;
      emit("err", run.file + (pos ? "(" + (pos.line + 1) + "," + (pos.character + 1) + ")" : "") + ": error TS" + d.code + ": " + msg + "\n");
    }
    return finish(2);
  }
  run.file = run.file.replace(/\.(m|c)?tsx?$/, ".js");
  return runJs(result.outputText);
}

/* -------------------------------- Python -------------------------------- */

function cleanTraceback(text) {
  const out = [];
  let skipping = false;
  for (const line of String(text).split("\n")) {
    // drop Pyodide's own frames, keep the user's
    if (/^  File "\/lib\//.test(line)) {
      skipping = true;
      continue;
    }
    if (skipping && /^    /.test(line)) continue;
    skipping = false;
    out.push(line);
  }
  return out.join("\n").replace(/\n+$/, "") + "\n";
}

async function runPython(code) {
  if (!pyodide) {
    post({ type: "status", key: "loadPy" });
    try {
      importScripts(PYODIDE + "pyodide.js");
      pyodide = await self.loadPyodide({ indexURL: PYODIDE });
    } catch (e) {
      return post({ type: "fail", reason: "load" });
    }
  }
  const lines = run.stdin.length ? run.stdin.replace(/\n$/, "").split("\n") : [];
  let cursor = 0;
  pyodide.setStdin({ stdin: () => (cursor < lines.length ? lines[cursor++] + "\n" : undefined), autoEOF: true });
  pyodide.setStdout({ batched: (s) => emit("out", s + "\n") });
  pyodide.setStderr({ batched: (s) => emit("err", s + "\n") });
  try {
    await pyodide.loadPackagesFromImports(code, {
      messageCallback: (m) => emit("out", "[pyodide] " + m + "\n"),
      errorCallback: (m) => emit("err", m + "\n"),
    });
  } catch (_) {}
  post({ type: "start" });
  const globals = pyodide.globals.get("dict")();
  try {
    await pyodide.runPythonAsync(code, { globals, filename: run.file });
    finish(0);
  } catch (e) {
    const text = String(e && e.message ? e.message : e);
    const exit = text.match(/SystemExit: (\d+)/);
    if (/SystemExit/.test(text)) return finish(exit ? Number(exit[1]) : 0);
    emit("err", cleanTraceback(text));
    finish(1);
  } finally {
    globals.destroy();
  }
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type !== "run") return;
  run = {
    file: msg.file, stdin: msg.stdin || "", t0: performance.now(), lines: 0,
    truncated: false, finished: false, mainDone: false, timers: new Map(), lineOffset: 2,
  };
  if (msg.lang === "python") await runPython(msg.code);
  else if (msg.lang === "typescript") await runTs(msg.code);
  else await runJs(msg.code);
};

self.addEventListener("unhandledrejection", (e) => {
  e.preventDefault();
  if (run && !run.finished) crash(e.reason);
});
self.addEventListener("error", (e) => {
  e.preventDefault();
  if (run && !run.finished) crash(e.error || new Error(e.message));
});
})();
`;

let workerUrl: string | null = null;
const getWorkerUrl = () =>
  (workerUrl ??= URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" })));

export const TIME_LIMIT_S = 30;

export class CodeRunner {
  private worker: Worker | null = null;
  private timer = 0;
  private listener: ((e: RunEvent) => void) | null = null;
  running = false;

  run(lang: RunLang, code: string, stdin: string, file: string, onEvent: (e: RunEvent) => void) {
    if (this.running) this.kill();
    this.listener = onEvent;
    this.running = true;
    const worker = (this.worker ??= this.spawn());
    worker.postMessage({ type: "run", lang, code, stdin, file });
  }

  /** Stops the current run; the worker (and any loaded runtime) is discarded. */
  stop(reason: "stopped" | "timeout" = "stopped") {
    if (!this.running) return;
    const listener = this.listener;
    this.kill();
    listener?.({ type: "killed", reason });
  }

  dispose() {
    this.kill();
    this.listener = null;
  }

  private kill() {
    window.clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.running = false;
  }

  private spawn() {
    const worker = new Worker(getWorkerUrl());
    worker.onmessage = (event: MessageEvent<RunEvent>) => {
      const msg = event.data;
      if (msg.type === "start") {
        window.clearTimeout(this.timer);
        this.timer = window.setTimeout(() => this.stop("timeout"), TIME_LIMIT_S * 1000);
      }
      if (msg.type === "done" || msg.type === "fail") {
        window.clearTimeout(this.timer);
        this.running = false;
        if (msg.type === "fail") {
          // A half-loaded runtime is useless; start fresh next time.
          this.worker?.terminate();
          this.worker = null;
        }
      }
      this.listener?.(msg);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      const listener = this.listener;
      this.kill();
      listener?.({ type: "err", text: `${event.message}\n` });
      listener?.({ type: "done", code: 1, ms: 0 });
    };
    return worker;
  }
}
