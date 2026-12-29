"use client";

import { useState } from "react";
import styles from "./invite.module.css";

export function CopyCode({
  code,
  label,
  done,
}: {
  code: string;
  label: string;
  done: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Some in-app browsers block the clipboard. The code stays selectable.
    }
  };
  return (
    <button type="button" className={styles.button} onClick={copy}>
      {copied ? done : label}
    </button>
  );
}
