"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MdFitScreen, MdZoomIn, MdZoomOut } from "react-icons/md";
import { displayName } from "../content";
import { useLang, useT } from "../i18n";
import styles from "../os.module.css";
import { useFs } from "../store/fs";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";
import { renderDoc } from "./docs";

const PAGE_W = 640;
const ZOOMS = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2];

export default function DocViewer() {
  const t = useT();
  const lang = useLang();
  const { win } = useWin();
  const node = useFs((s) => s.nodes[win.props.nodeId as string]);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [width, setWidth] = useState(800);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const pages = useMemo(() => renderDoc(node?.doc, lang), [node?.doc, lang]);
  const name = node ? displayName(node, lang) : t("app.docs");
  useWindowTitle(name);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A short "rendering" delay like a real PDF viewer.
  useEffect(() => {
    setLoading(true);
    const id = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(id);
  }, [node?.id]);

  const scale = zoom === "fit" ? Math.max(0.4, Math.min(1.6, (width - 48) / PAGE_W)) : zoom;

  const step = (dir: 1 | -1) => {
    const current = scale;
    const list = dir > 0 ? ZOOMS.filter((z) => z > current + 0.01) : ZOOMS.filter((z) => z < current - 0.01).reverse();
    if (list[0]) setZoom(list[0]);
  };

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const children = Array.from(el.querySelectorAll<HTMLElement>("[data-page]"));
    const top = el.getBoundingClientRect().top + el.clientHeight / 3;
    let current = 1;
    children.forEach((child, i) => {
      if (child.getBoundingClientRect().top <= top) current = i + 1;
    });
    setPage(current);
  };

  const total = pages?.length ?? 0;

  return (
    <div className="flex h-full flex-col">
      <WindowHeader>
        <span className="ml-2 rounded-[8px] bg-[var(--input)] px-3 py-1.5 text-[13px] tabular-nums">
          {total ? `${page} / ${total}` : "–"}
        </span>
        <span className="min-w-0 flex-1 truncate px-2 text-center text-[14px] font-bold">{name}</span>
        <HeaderButton title={t("zoomOut")} onClick={() => step(-1)}>
          <MdZoomOut />
        </HeaderButton>
        <button
          type="button"
          onClick={() => setZoom(zoom === "fit" ? 1 : "fit")}
          className="h-[34px] min-w-[64px] rounded-[8px] px-2 text-[13px] tabular-nums hover:bg-[var(--btn)]"
          title={t("bestFit")}
        >
          {Math.round(scale * 100)}%
        </button>
        <HeaderButton title={t("zoomIn")} onClick={() => step(1)}>
          <MdZoomIn />
        </HeaderButton>
        <HeaderButton title={t("bestFit")} active={zoom === "fit"} onClick={() => setZoom("fit")}>
          <MdFitScreen />
        </HeaderButton>
      </WindowHeader>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="os-scroll relative min-h-0 flex-1 overflow-auto bg-[var(--page-bg)]"
      >
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <span className={`h-9 w-9 rounded-full border-4 border-white/20 border-t-[#E95420] ${styles.spin}`} />
          </div>
        ) : !pages ? (
          <div className="flex h-full items-center justify-center text-[16px] font-bold text-[var(--fg-faint)]">
            {t("docUnavailable")}
          </div>
        ) : (
          <div className={`flex flex-col items-center gap-5 py-6 ${styles.fadeIn}`} style={{ zoom: scale }}>
            {pages.map((p, i) => (
              <div key={i} data-page={i + 1}>
                {p}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
