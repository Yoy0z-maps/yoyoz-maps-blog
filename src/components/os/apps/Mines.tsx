"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FaBomb } from "react-icons/fa";
import { MdEmojiEvents, MdFlag, MdTimer } from "react-icons/md";
import { useT, type TKey } from "../i18n";
import styles from "../os.module.css";
import { useWm, workArea } from "../store/wm";
import { useMobile } from "../mobile";
import { WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";
import { sfx } from "./sfx";

type Level = "beginner" | "intermediate" | "expert";
type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };
type Status = "ready" | "playing" | "won" | "lost";

const LEVELS: Record<Level, { cols: number; rows: number; mines: number; cell: number }> = {
  beginner: { cols: 9, rows: 9, mines: 10, cell: 36 },
  intermediate: { cols: 16, rows: 16, mines: 40, cell: 30 },
  expert: { cols: 30, rows: 16, mines: 99, cell: 28 },
};
const BEST_KEY = "yoy0z-os:mines:best";
const NUM_COLORS = ["", "#3584e4", "#2ec27e", "#e01b24", "#9141ac", "#c64600", "#0f9b8e", "#5e5c64", "#9a9996"];

const emptyGrid = (n: number): Cell[] => Array.from({ length: n }, () => ({ mine: false, open: false, flag: false, n: 0 }));

function loadBest(): Partial<Record<Level, number>> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function Mines() {
  const mobile = useMobile();
  const [flagMode, setFlagMode] = useState(false);
  const t = useT();
  const { win } = useWin();
  useWindowTitle(t("app.mines"));
  const [level, setLevel] = useState<Level>("beginner");
  const cfg = LEVELS[level];
  const [grid, setGrid] = useState<Cell[]>(() => emptyGrid(cfg.cols * cfg.rows));
  const [status, setStatus] = useState<Status>("ready");
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [exploded, setExploded] = useState<number | null>(null);
  const [pressing, setPressing] = useState(false);
  const [best, setBest] = useState<Partial<Record<Level, number>>>({});
  const [record, setRecord] = useState(false);
  const sized = useRef<Level | null>(null);

  useEffect(() => setBest(loadBest()), []);

  // Fit the window to the board, like the real app does when you change difficulty.
  useEffect(() => {
    if (sized.current === level) return;
    const first = sized.current === null;
    sized.current = level;
    if (first && level === "beginner") return;
    const current = useWm.getState().wins.find((w) => w.id === win.id);
    if (!current || current.maximized || current.tile) return;
    const area = workArea();
    const w = Math.min(area.w - 16, Math.max(400, cfg.cols * (cfg.cell + 3) + 64));
    const h = Math.min(area.h - 16, cfg.rows * (cfg.cell + 3) + 190);
    const x = Math.max(area.x + 8, Math.min(current.x, area.x + area.w - w - 8));
    const y = Math.max(area.y + 8, Math.min(current.y, area.y + area.h - h - 8));
    useWm.getState().update(win.id, { w, h, x, y });
  }, [level, cfg, win.id]);

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => setElapsed((Date.now() - startedAt) / 1000), 100);
    return () => window.clearInterval(id);
  }, [status, startedAt]);

  const reset = (next: Level = level) => {
    const c = LEVELS[next];
    setLevel(next);
    setGrid(emptyGrid(c.cols * c.rows));
    setStatus("ready");
    setElapsed(0);
    setExploded(null);
    setRecord(false);
  };

  const neighbors = (i: number, cols = cfg.cols, rows = cfg.rows) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const out: number[] = [];
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(rr * cols + cc);
      }
    return out;
  };

  const plant = (safe: number): Cell[] => {
    const cells = emptyGrid(cfg.cols * cfg.rows);
    const forbidden = new Set([safe, ...neighbors(safe)]);
    let placed = 0;
    while (placed < cfg.mines) {
      const i = Math.floor(Math.random() * cells.length);
      if (cells[i].mine || forbidden.has(i)) continue;
      cells[i].mine = true;
      placed++;
    }
    cells.forEach((cell, i) => (cell.n = neighbors(i).filter((j) => cells[j].mine).length));
    return cells;
  };

  const finish = (cells: Cell[], won: boolean, boom: number | null, start: number) => {
    const time = (Date.now() - start) / 1000;
    setElapsed(time);
    if (won) {
      cells.forEach((c) => c.mine && (c.flag = true));
      setStatus("won");
      sfx("win");
      const prev = best[level];
      if (prev === undefined || time < prev) {
        const next = { ...best, [level]: time };
        setBest(next);
        setRecord(true);
        try {
          localStorage.setItem(BEST_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
      }
    } else {
      cells.forEach((c) => c.mine && (c.open = true));
      setExploded(boom);
      setStatus("lost");
      sfx("boom");
    }
  };

  const openCells = (cells: Cell[], start: number[]) => {
    const stack = [...start];
    let hit: number | null = null;
    while (stack.length) {
      const i = stack.pop()!;
      const cell = cells[i];
      if (cell.open || cell.flag) continue;
      cell.open = true;
      if (cell.mine) {
        hit = i;
        continue;
      }
      if (cell.n === 0) stack.push(...neighbors(i).filter((j) => !cells[j].open));
    }
    return hit;
  };

  const reveal = (i: number) => {
    if (status === "won" || status === "lost") return;
    let cells = grid.map((c) => ({ ...c }));
    let start = startedAt;
    if (status === "ready") {
      cells = plant(i);
      start = Date.now();
      setStatus("playing");
      setStartedAt(start);
    }
    const cell = cells[i];
    if (cell.flag) return;
    let hit: number | null;
    if (cell.open) {
      // Chord: open the neighbours of a satisfied number.
      const around = neighbors(i);
      if (!cell.n || around.filter((j) => cells[j].flag).length !== cell.n) return;
      hit = openCells(cells, around);
    } else hit = openCells(cells, [i]);
    sfx("click");
    const safeLeft = cells.filter((c) => !c.mine && !c.open).length;
    if (hit !== null) finish(cells, false, hit, start);
    else if (safeLeft === 0) finish(cells, true, null, start);
    setGrid(cells);
  };

  const toggleFlag = (i: number) => {
    if (status === "won" || status === "lost" || grid[i].open) return;
    setGrid((cells) => cells.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)));
    sfx("flag");
  };

  const flags = useMemo(() => grid.filter((c) => c.flag).length, [grid]);
  const face = status === "lost" ? "😵" : status === "won" ? "😎" : pressing ? "😮" : "🙂";
  const levelKey: Record<Level, TKey> = { beginner: "beginner", intermediate: "intermediate", expert: "expert" };

  return (
    <div className="flex h-full flex-col bg-[var(--view)]">
      <WindowHeader>
        <div className="flex rounded-[8px] bg-[var(--input)] p-[3px]" data-nodrag>
          {(Object.keys(LEVELS) as Level[]).map((l) => (
            <button
              key={l}
              onClick={() => reset(l)}
              className={`rounded-[6px] px-3 py-1 text-[13px] ${level === l ? "bg-[var(--active)] font-bold" : "hover:bg-[var(--hover)]"}`}
            >
              {t(levelKey[l])}
            </button>
          ))}
        </div>
        <span className="min-w-0 flex-1 truncate text-center text-[14px] font-bold">{t("app.mines")}</span>
        {mobile && <button aria-label={t("app.mines") + " flag"} aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)} className="rounded-lg bg-[var(--btn)] p-3"><MdFlag />{flagMode ? "✓" : ""}</button>}
      </WindowHeader>

      <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-5 py-2.5">
        <span className="flex w-[90px] items-center gap-1.5 font-bold tabular-nums">
          <MdFlag className="text-[#E95420]" /> {cfg.mines - flags}
        </span>
        <button
          onClick={() => reset()}
          title={t("newGame")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--btn)] text-[22px] hover:bg-[var(--btn-hover)]"
        >
          {face}
        </button>
        <span className="flex w-[90px] items-center justify-end gap-1.5 font-bold tabular-nums">
          <MdTimer className="opacity-70" /> {elapsed.toFixed(status === "playing" ? 0 : 1)}
        </span>
      </div>

      <div className="os-mine-field os-scroll relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-4">
        <div
          className="grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${cfg.cols}, ${cfg.cell}px)` }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerUp={() => setPressing(false)}
          onPointerLeave={() => setPressing(false)}
        >
          {grid.map((cell, i) => {
            const boom = exploded === i;
            const wrongFlag = status === "lost" && cell.flag && !cell.mine;
            return (
              <button
                key={i}
                type="button"
                onPointerDown={(e) => e.button === 0 && setPressing(true)}
                onClick={() => mobile && flagMode ? toggleFlag(i) : reveal(i)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(i);
                }}
                className={`flex items-center justify-center rounded-[5px] font-bold transition-colors ${
                  cell.open
                    ? boom
                      ? "bg-[#e01b24]"
                      : "bg-[var(--hover)]"
                    : "bg-[color-mix(in_srgb,var(--fg)_30%,transparent)] shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)] hover:bg-[color-mix(in_srgb,var(--fg)_40%,transparent)]"
                }`}
                style={{ width: cfg.cell, height: cfg.cell, fontSize: cfg.cell * 0.5 }}
              >
                {cell.open && cell.mine ? (
                  <FaBomb className={boom ? "text-white" : "text-[var(--fg)]"} style={{ fontSize: cfg.cell * 0.45 }} />
                ) : cell.open && cell.n > 0 ? (
                  <span style={{ color: NUM_COLORS[cell.n] }}>{cell.n}</span>
                ) : cell.flag ? (
                  <MdFlag className={wrongFlag ? "text-[var(--fg-faint)] line-through" : "text-[#E95420]"} />
                ) : null}
              </button>
            );
          })}
        </div>

        {(status === "won" || status === "lost") && (
          <div className={`absolute inset-x-0 bottom-4 flex justify-center ${styles.popIn}`}>
            <div className="flex items-center gap-4 rounded-[16px] border border-[var(--line)] bg-[var(--popover)] px-5 py-3 shadow-xl">
              <span className="text-[28px]">{status === "won" ? "🏆" : "💥"}</span>
              <div>
                <p className="text-[15px] font-bold">{t(status === "won" ? "minesWon" : "minesLost")}</p>
                <p className="text-[13px] text-[var(--fg-dim)]">
                  {status === "won" && `${t("seconds", { s: elapsed.toFixed(1) })}`}
                  {status === "won" && record && <span className="ml-2 font-bold text-[#E95420]">{t("newRecord")}</span>}
                  {best[level] !== undefined && (
                    <span className="ml-2 inline-flex items-center gap-1">
                      <MdEmojiEvents /> {t("bestTime")} {t("seconds", { s: best[level]!.toFixed(1) })}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => reset()}
                className="rounded-full bg-[#E95420] px-4 py-1.5 text-[13px] font-bold text-white hover:bg-[#f0662f]"
              >
                {t("playAgain")}
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="shrink-0 border-t border-[var(--line)] px-4 py-1.5 text-center text-[12px] text-[var(--fg-dim)]">
        {t("minesHelp")}
      </p>
    </div>
  );
}
