"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MdCheck, MdClose } from "react-icons/md";
import { TOPBAR_H } from "../constants";
import { AppIcon } from "../icons";
import styles from "../os.module.css";
import { useUi } from "../store/ui";

export function ContextMenu() {
  const menu = useUi((s) => s.menu);
  const close = useUi((s) => s.closeMenu);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (!menu || !ref.current) return setPos(null);
    const { width, height } = ref.current.getBoundingClientRect();
    setPos({
      x: Math.min(menu.x, window.innerWidth - width - 6),
      y: Math.min(menu.y, window.innerHeight - height - 6),
    });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", close);
    };
  }, [menu, close]);

  if (!menu) return null;
  return (
    <>
      <div
        className="absolute inset-0 z-[99996]"
        onPointerDown={close}
        onContextMenu={(e) => {
          e.preventDefault();
          close();
        }}
      />
      <div
        ref={ref}
        role="menu"
        className={`absolute z-[99997] min-w-[220px] rounded-[12px] border border-[var(--line)] bg-[var(--popover)] p-1.5 text-[14px] text-[var(--fg)] shadow-[0_6px_24px_rgba(0,0,0,0.45)] ${styles.popIn}`}
        style={{ left: pos?.x ?? menu.x, top: pos?.y ?? menu.y, visibility: pos ? "visible" : "hidden" }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {menu.items.map((item, i) =>
          item.separator ? (
            <div key={i} className="mx-2 my-1 h-px bg-[var(--line)]" />
          ) : (
            <button
              key={i}
              role="menuitem"
              type="button"
              disabled={item.disabled}
              onClick={() => {
                close();
                item.onClick?.();
              }}
              className={`flex w-full items-center gap-2 rounded-[8px] px-3 py-[7px] text-left disabled:opacity-40 ${
                item.danger ? "text-[#ff7b63]" : ""
              } ${item.disabled ? "" : "hover:bg-[var(--hover)]"}`}
            >
              {item.checked !== undefined && (
                <span className="w-4 text-[#E95420]">{item.checked && <MdCheck />}</span>
              )}
              {item.icon && <span className="text-[17px] opacity-80">{item.icon}</span>}
              <span className="flex-1 whitespace-nowrap">{item.label}</span>
              {item.shortcut && <span className="pl-6 text-[12px] opacity-50">{item.shortcut}</span>}
            </button>
          ),
        )}
      </div>
    </>
  );
}

export function Notifications() {
  const banners = useUi((s) => s.banners);
  const dismiss = useUi((s) => s.dismiss);
  return (
    <div
      className="pointer-events-none absolute left-1/2 z-[99992] flex w-[400px] max-w-[calc(100vw-24px)] -translate-x-1/2 flex-col gap-2"
      style={{ top: TOPBAR_H + 8 }}
    >
      {banners.map((n) => (
        <div
          key={n.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-[16px] border border-white/10 bg-[rgba(40,40,40,0.97)] p-3 text-white shadow-[0_8px_30px_rgba(0,0,0,0.55)] ${styles.bannerIn}`}
          onClick={() => dismiss(n.id)}
        >
          {n.icon && n.icon !== "system" ? (
            <AppIcon app={n.icon} size={34} />
          ) : (
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#E95420] text-lg">
              ✦
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold leading-snug">{n.title}</p>
            {n.body && <p className="mt-0.5 text-[13px] leading-snug text-white/75">{n.body}</p>}
            {n.action && (
              <button
                className="mt-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-bold hover:bg-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  n.action?.onClick();
                  dismiss(n.id);
                }}
              >
                {n.action.label}
              </button>
            )}
          </div>
          <button
            className="rounded-full p-1 text-white/60 hover:bg-white/10"
            aria-label="dismiss"
            onClick={(e) => {
              e.stopPropagation();
              dismiss(n.id);
            }}
          >
            <MdClose />
          </button>
        </div>
      ))}
    </div>
  );
}
