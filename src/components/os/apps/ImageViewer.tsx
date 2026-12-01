/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { MdChevronLeft, MdChevronRight, MdFitScreen, MdRotateRight, MdZoomIn } from "react-icons/md";
import { displayName } from "../content";
import { useLang, useT } from "../i18n";
import styles from "../os.module.css";
import { childrenOf, useFs } from "../store/fs";
import { useWm } from "../store/wm";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";

export default function ImageViewer() {
  const t = useT();
  const lang = useLang();
  const { win, active } = useWin();
  const nodes = useFs((s) => s.nodes);
  const nodeId = win.props.nodeId as string;
  const node = nodes[nodeId];
  const [rotation, setRotation] = useState(0);
  const [actual, setActual] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const siblings = useMemo(
    () => (node?.parentId ? childrenOf(nodes, node.parentId, lang).filter((n) => n.kind === "image") : []),
    [nodes, node?.parentId, lang],
  );
  const index = siblings.findIndex((n) => n.id === nodeId);
  const name = node ? displayName(node, lang) : t("app.images");
  useWindowTitle(name);

  useEffect(() => {
    setLoaded(false);
    setRotation(0);
    setActual(false);
  }, [nodeId]);

  const go = (dir: 1 | -1) => {
    if (siblings.length < 2) return;
    const next = siblings[(index + dir + siblings.length) % siblings.length];
    useWm.getState().update(win.id, { props: { ...win.props, nodeId: next.id } });
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex h-full flex-col bg-[#1d1d1d]">
      <WindowHeader>
        <HeaderButton title={t("previous")} disabled={siblings.length < 2} onClick={() => go(-1)}>
          <MdChevronLeft />
        </HeaderButton>
        <HeaderButton title={t("next")} disabled={siblings.length < 2} onClick={() => go(1)}>
          <MdChevronRight />
        </HeaderButton>
        <div className="flex min-w-0 flex-1 flex-col items-center leading-tight">
          <span className="max-w-full truncate text-[14px] font-bold">{name}</span>
          {siblings.length > 1 && (
            <span className="text-[12px] text-[var(--fg-dim)]">
              {index + 1} / {siblings.length}
            </span>
          )}
        </div>
        <HeaderButton title={t("rotate")} onClick={() => setRotation((r) => r + 90)}>
          <MdRotateRight />
        </HeaderButton>
        <HeaderButton title={actual ? t("bestFit") : "100%"} onClick={() => setActual(!actual)}>
          {actual ? <MdFitScreen /> : <MdZoomIn />}
        </HeaderButton>
      </WindowHeader>
      <div className={`os-scroll relative flex min-h-0 flex-1 items-center justify-center ${actual ? "overflow-auto" : "overflow-hidden"}`}>
        {!loaded && node?.src && (
          <span className={`absolute h-9 w-9 rounded-full border-4 border-white/20 border-t-[#E95420] ${styles.spin}`} />
        )}
        {node?.src ? (
          <img
            key={node.id}
            src={node.src}
            alt={name}
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={`transition-transform duration-200 ${actual ? "max-w-none" : "max-h-full max-w-full object-contain"} ${
              loaded ? styles.fadeIn : "opacity-0"
            }`}
            style={{ transform: `rotate(${rotation}deg)` }}
          />
        ) : (
          <p className="text-white/50">{t("fileGone")}</p>
        )}
      </div>
    </div>
  );
}
