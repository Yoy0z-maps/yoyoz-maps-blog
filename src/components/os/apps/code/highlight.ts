import { useEffect, useState } from "react";
import type { createLowlight } from "lowlight";

export type Highlighter = ReturnType<typeof createLowlight>;

type HastNode = {
  type: string;
  value?: string;
  properties?: { className?: string[] };
  children?: HastNode[];
};

let loading: Promise<Highlighter> | null = null;
let loaded: Highlighter | null = null;

/** highlight.js grammars are loaded on first use, not with the OS bundle. */
export function loadHighlighter() {
  return (loading ??= import("lowlight").then(({ createLowlight, common }) => {
    loaded = createLowlight(common);
    return loaded;
  }));
}

export function useHighlighter() {
  const [hl, setHl] = useState<Highlighter | null>(loaded);
  useEffect(() => {
    if (!hl) void loadHighlighter().then(setHl);
  }, [hl]);
  return hl;
}

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function toHtml(node: HastNode): string {
  if (node.type === "text") return escapeHtml(node.value ?? "");
  const inner = (node.children ?? []).map(toHtml).join("");
  const cls = node.type === "element" ? node.properties?.className : undefined;
  return cls?.length ? `<span class="${cls.join(" ")}">${inner}</span>` : inner;
}

const ALIASES: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  sh: "bash",
  zsh: "bash",
  console: "bash",
  html: "xml",
  svg: "xml",
  yml: "yaml",
  kt: "kotlin",
  rb: "ruby",
  md: "markdown",
  "c++": "cpp",
  rs: "rust",
};

/** Escaped HTML with highlight.js token spans (plain escaped text if the grammar is unknown). */
export function highlightHtml(hl: Highlighter | null, lang: string, code: string) {
  const name = ALIASES[lang.toLowerCase()] ?? lang.toLowerCase();
  if (!hl || !name || name === "plaintext" || !hl.registered(name)) return escapeHtml(code);
  try {
    return toHtml(hl.highlight(name, code) as HastNode);
  } catch {
    return escapeHtml(code);
  }
}
