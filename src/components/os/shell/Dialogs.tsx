/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AVATAR, FULL_NAME, TRACKS, USER } from "../constants";
import { displayName } from "../content";
import { useLang, useT, localeOf, type TKey } from "../i18n";
import { FileIcon } from "../icons";
import styles from "../os.module.css";
import { logOut, powerOff, restart } from "../session";
import { folderSize, nodeBytes, unixPath, useFs } from "../store/fs";
import { useUi, type Dialog } from "../store/ui";

export function formatBytes(bytes: number | null, locale: string) {
  if (bytes === null) return "—";
  const nf = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);
  if (bytes < 1000) return `${bytes} bytes`;
  if (bytes < 1_000_000) return `${nf(bytes / 1000)} kB`;
  return `${nf(bytes / 1_000_000)} MB`;
}

export default function Dialogs() {
  const dialog = useUi((s) => s.dialog);
  if (!dialog) return null;
  return (
    <div className={`absolute inset-0 z-[99998] flex items-center justify-center bg-black/40 ${styles.fadeIn}`}>
      <DialogBody dialog={dialog} />
    </div>
  );
}

function DialogBody({ dialog }: { dialog: Dialog }) {
  switch (dialog.type) {
    case "auth":
      return <AuthDialog message={dialog.message} />;
    case "name":
      return <NameDialog dialog={dialog} />;
    case "confirm":
      return <ShellModal title={dialog.title} message={dialog.message} buttons={dialog.buttons} />;
    case "session":
      return <SessionDialog mode={dialog.mode} />;
    case "properties":
      return <PropertiesDialog id={dialog.id} />;
  }
}

/* GNOME Shell modal dialog */
function ShellModal({
  title,
  message,
  buttons,
  children,
}: {
  title: string;
  message?: string;
  buttons: { label: string; kind?: "danger" | "suggested"; onClick?: () => void; disabled?: boolean }[];
  children?: ReactNode;
}) {
  const close = useUi((s) => s.closeDialog);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div className={`w-[440px] overflow-hidden rounded-[22px] bg-[#333] text-white shadow-[0_12px_48px_rgba(0,0,0,0.6)] ${styles.popIn}`}>
      <div className="px-8 pb-6 pt-7 text-center">
        <h2 className="text-[18px] font-bold">{title}</h2>
        {message && <p className="mt-3 text-[14px] leading-relaxed text-white/80">{message}</p>}
        {children}
      </div>
      <div className="flex border-t border-white/10">
        {buttons.map((b, i) => (
          <button
            key={b.label}
            type="button"
            disabled={b.disabled}
            onClick={() => {
              close();
              b.onClick?.();
            }}
            className={`h-[52px] flex-1 text-[14px] font-bold transition-colors disabled:opacity-40 ${
              i > 0 ? "border-l border-white/10" : ""
            } ${
              b.kind === "danger"
                ? "text-[#ff7b63] hover:bg-white/5"
                : b.kind === "suggested"
                  ? "text-[#ff9a6b] hover:bg-white/5"
                  : "hover:bg-white/5"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function AuthDialog({ message }: { message: string }) {
  const t = useT();
  const close = useUi((s) => s.closeDialog);
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "failed">("idle");
  const [tries, setTries] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), [state]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (state === "checking") return;
    setState("checking");
    window.setTimeout(() => {
      const count = tries + 1;
      setTries(count);
      setPassword("");
      if (count >= 3) {
        close();
        useUi.getState().notify({ title: t("authGaveUp"), body: t("authGaveUpBody"), icon: "system" });
        return;
      }
      setState("failed");
      setShakeKey((k) => k + 1);
    }, 1100);
  };

  return (
    <form
      key={shakeKey}
      onSubmit={submit}
      className={`w-[460px] overflow-hidden rounded-[22px] bg-[#333] text-white shadow-[0_12px_48px_rgba(0,0,0,0.6)] ${
        shakeKey ? styles.shake : styles.popIn
      }`}
    >
      <div className="px-8 pb-6 pt-7 text-center">
        <h2 className="text-[18px] font-bold">{t("authTitle")}</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-white/85">{message}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-white/55">{t("authSub")}</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#5e5e5e] to-[#2b2b2b] text-[18px] font-bold">
            R
          </span>
          <span className="text-left">
            <span className="block font-bold">{t("authAdmin")}</span>
            <span className="block text-[13px] text-white/50">root</span>
          </span>
        </div>
        <input
          ref={inputRef}
          type="password"
          value={password}
          disabled={state === "checking"}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("password")}
          className="mt-5 h-10 w-full rounded-[10px] border border-white/10 bg-white/10 px-3 text-[14px] text-white outline-none placeholder:text-white/40 focus:border-[#E95420] disabled:opacity-50"
        />
        <p className="mt-2 min-h-[20px] text-[13px] text-[#ff7b63]">
          {state === "failed" && t("authFailed")}
          {state === "checking" && (
            <span className={`inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white ${styles.spin}`} />
          )}
        </p>
      </div>
      <div className="flex border-t border-white/10">
        <button type="button" onClick={close} className="h-[52px] flex-1 text-[14px] font-bold hover:bg-white/5">
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={state === "checking"}
          className="h-[52px] flex-1 border-l border-white/10 text-[14px] font-bold text-[#ff9a6b] hover:bg-white/5 disabled:opacity-40"
        >
          {t("authenticate")}
        </button>
      </div>
    </form>
  );
}

function NameDialog({ dialog }: { dialog: Extract<Dialog, { type: "name" }> }) {
  const t = useT();
  const close = useUi((s) => s.closeDialog);
  const [value, setValue] = useState(dialog.initial);
  const inputRef = useRef<HTMLInputElement>(null);
  const error = dialog.validate(value);
  const changed = value.trim() !== dialog.initial || dialog.confirm !== t("rename");

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    const dot = dialog.initial.lastIndexOf(".");
    input.setSelectionRange(0, dot > 0 ? dot : dialog.initial.length);
  }, [dialog.initial]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (error || !changed) return;
    close();
    dialog.onSubmit(value);
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => e.key === "Escape" && close()}
      className={`w-[400px] rounded-[14px] border border-[var(--border)] bg-[var(--win)] text-[var(--fg)] shadow-[var(--shadow)] ${styles.popIn}`}
    >
      <div className="flex h-[46px] items-center justify-between border-b border-[var(--line)] bg-[var(--header)] px-2 rounded-t-[14px]">
        <button type="button" onClick={close} className="rounded-[8px] px-3 py-1.5 text-[14px] hover:bg-[var(--btn)]">
          {t("cancel")}
        </button>
        <span className="text-[14px] font-bold">{dialog.title}</span>
        <button
          type="submit"
          disabled={!!error || !changed}
          className="rounded-[8px] bg-[#E95420] px-3 py-1.5 text-[14px] font-bold text-white hover:bg-[#f0662f] disabled:opacity-40"
        >
          {dialog.confirm}
        </button>
      </div>
      <div className="p-5">
        <label className="mb-2 block text-[13px] font-bold text-[var(--fg-dim)]">{dialog.label}</label>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
          className="h-10 w-full rounded-[8px] border-2 border-transparent bg-[var(--input)] px-3 text-[14px] outline-none focus:border-[#E95420]"
        />
        <p className="mt-2 min-h-[18px] text-[13px] text-[#e5533c]">{changed ? error : ""}</p>
      </div>
    </form>
  );
}

function SessionDialog({ mode }: { mode: "poweroff" | "restart" | "logout" }) {
  const t = useT();
  const [left, setLeft] = useState(60);
  const action = mode === "poweroff" ? powerOff : mode === "restart" ? restart : logOut;

  useEffect(() => {
    const id = window.setInterval(() => setLeft((n) => n - 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (left <= 0) {
      useUi.getState().closeDialog();
      action();
    }
  }, [left, action]);

  const title = mode === "poweroff" ? t("powerOff") : mode === "restart" ? t("restart") : t("logOut");
  const msgKey: TKey = mode === "poweroff" ? "powerOffMsg" : mode === "restart" ? "restartMsg" : "logoutMsg";

  const buttons =
    mode === "poweroff"
      ? [
          { label: t("cancel") },
          { label: t("restart"), onClick: restart },
          { label: t("powerOff"), kind: "danger" as const, onClick: powerOff },
        ]
      : [{ label: t("cancel") }, { label: title, kind: "danger" as const, onClick: action }];

  return (
    <ShellModal title={title} message={t(msgKey, { n: Math.max(left, 0), user: FULL_NAME })} buttons={buttons}>
      {mode === "logout" && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <img src={AVATAR} alt="" className="h-10 w-10 rounded-full object-cover" />
          <span className="font-bold">{FULL_NAME}</span>
        </div>
      )}
      {mode === "poweroff" && <p className="mt-2 text-[13px] text-white/55">{t("backToBlog")}</p>}
    </ShellModal>
  );
}

function PropertiesDialog({ id }: { id: string }) {
  const t = useT();
  const lang = useLang();
  const locale = localeOf(lang);
  const nodes = useFs((s) => s.nodes);
  const close = useUi((s) => s.closeDialog);
  const node = nodes[id];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  if (!node) return null;
  const fmt = (ms: number) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(ms);
  const parentPath = node.parentId ? unixPath(nodes, node.parentId, lang) : "/";
  const artist = node.trackId ? TRACKS.find((tr) => tr.id === node.trackId)?.artist : undefined;
  const rows: [string, string][] = [
    [t("type"), t(`kind.${node.kind}`)],
    node.kind === "folder"
      ? [t("contents"), t("items", { n: folderSize(nodes, id) })]
      : [t("size"), formatBytes(nodeBytes(node), locale)],
    [t("location"), parentPath],
    ...(node.href ? ([[t("linkTarget"), node.href]] as [string, string][]) : []),
    ...(artist ? ([[t("artist"), `© ${artist}`]] as [string, string][]) : []),
    [t("created"), fmt(node.createdAt)],
    [t("modified"), fmt(node.modifiedAt)],
    [t("permissions"), node.system ? t("permRO") : t("permRW", { user: USER })],
  ];

  return (
    <div
      className={`w-[420px] overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--win)] text-[var(--fg)] shadow-[var(--shadow)] ${styles.popIn}`}
    >
      <div className="relative flex h-[46px] items-center justify-center border-b border-[var(--line)] bg-[var(--header)]">
        <span className="text-[14px] font-bold">{t("properties")}</span>
        <button
          onClick={close}
          aria-label="close"
          className="absolute right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--btn)] hover:bg-[var(--btn-hover)]"
        >
          ×
        </button>
      </div>
      <div className="flex flex-col items-center px-6 pb-2 pt-6">
        <FileIcon node={node} size={72} />
        <p className="os-selectable mt-3 max-w-full break-words text-center text-[16px] font-bold">
          {displayName(node, lang)}
        </p>
      </div>
      <div className="m-5 mt-3 divide-y divide-[var(--line)] rounded-[12px] bg-[var(--card)] text-[14px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-4 px-4 py-2.5">
            <span className="w-[110px] shrink-0 text-[var(--fg-dim)]">{k}</span>
            <span className="os-selectable min-w-0 flex-1 break-all">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
