"use client";

import { Marked } from "marked";
import { useMemo, type MouseEvent } from "react";
import { openUrl } from "../fsops";
import styles from "../os.module.css";
import { escapeHtml, highlightHtml, useHighlighter, type Highlighter } from "./code/highlight";

const SAFE_URL = /^(https?:|mailto:|\/|#|\.{0,2}\/)/i;

function createParser(hl: Highlighter | null) {
  return new Marked({ gfm: true }).use({
    renderer: {
      // Raw HTML is shown as text, never injected.
      html({ text }) {
        return escapeHtml(text);
      },
      code({ text, lang }) {
        const name = (lang ?? "").trim().split(/\s+/)[0] ?? "";
        return `<pre class="${styles.hl}"><code>${highlightHtml(hl, name, text)}</code></pre>\n`;
      },
      link({ href, tokens }) {
        if (SAFE_URL.test(href)) return false;
        return this.parser.parseInline(tokens);
      },
      image({ href, text }) {
        if (SAFE_URL.test(href)) return false;
        return escapeHtml(text);
      },
    },
  });
}

/** Renders Markdown inside the OS; links open in the OS web browser. */
export default function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const hl = useHighlighter();
  const parser = useMemo(() => createParser(hl), [hl]);
  const html = useMemo(() => parser.parse(source, { async: false }) as string, [parser, source]);

  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("#")) {
      const target = e.currentTarget.querySelector(`[id="${CSS.escape(href.slice(1))}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (/^(https?:|\/)/i.test(href)) openUrl(href);
  };

  return (
    <article
      className={`os-selectable ${styles.markdown} ${className}`}
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
