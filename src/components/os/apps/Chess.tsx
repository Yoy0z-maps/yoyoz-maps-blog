"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { MdAdd, MdSwapVert, MdTune, MdUndo } from "react-icons/md";
import { useT } from "../i18n";
import styles from "../os.module.css";
import { useUi } from "../store/ui";
import { HeaderButton, WindowHeader, useWin } from "../Window";
import { useWindowTitle } from "../WindowLayer";
import {
  bestMove,
  fileOf,
  gameResult,
  inCheck,
  initialState,
  kingSquare,
  legalMoves,
  makeMove,
  other,
  rankOf,
  toSan,
  type Color,
  type Move,
  type Piece,
  type PieceType,
  type State,
} from "./chess/engine";
import { sfx } from "./sfx";

type Entry = { state: State; san: string; move: Move | null };
type Level = 1 | 2 | 3;

const GLYPH: Record<PieceType, string> = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" };
const START_COUNT: Record<PieceType, number> = { P: 8, N: 2, B: 2, R: 2, Q: 1, K: 1 };
const VALUE: Record<PieceType, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const PIECE_FONT = '"Apple Symbols","Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif';

function PieceGlyph({ piece, size }: { piece: Piece; size: string }) {
  const white = piece.c === "w";
  return (
    <span
      className="pointer-events-none select-none leading-none"
      style={{
        fontFamily: PIECE_FONT,
        fontSize: size,
        color: white ? "#fbfbfb" : "#1c1c1c",
        textShadow: white
          ? "0 1px 0 #222, 0 -1px 0 #222, 1px 0 0 #222, -1px 0 0 #222, 0 3px 6px rgba(0,0,0,0.35)"
          : "0 1px 0 rgba(255,255,255,0.25), 0 3px 6px rgba(0,0,0,0.35)",
      }}
    >
      {GLYPH[piece.t]}
      {"︎"}
    </span>
  );
}

export default function Chess() {
  const t = useT();
  const { win } = useWin();
  useWindowTitle(t("app.chess"));
  const [entries, setEntries] = useState<Entry[]>(() => [{ state: initialState(), san: "", move: null }]);
  const [mode, setMode] = useState<"ai" | "pvp">("ai");
  const [human, setHuman] = useState<Color>("w");
  const [level, setLevel] = useState<Level>(2);
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [promo, setPromo] = useState<{ from: number; to: number } | null>(null);
  const [thinking, setThinking] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const request = useRef(0);
  const dragFrom = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const state = entries[entries.length - 1].state;
  const lastMove = entries[entries.length - 1].move;
  const legal = useMemo(() => legalMoves(state), [state]);
  const result = useMemo(() => gameResult(state, legal), [state, legal]);
  const check = useMemo(() => inCheck(state), [state]);
  const aiTurn = mode === "ai" && state.turn !== human && !result;

  useEffect(() => {
    try {
      workerRef.current = new Worker(new URL("./chess/ai.worker.ts", import.meta.url));
    } catch {
      workerRef.current = null;
    }
    return () => workerRef.current?.terminate();
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [entries.length]);

  const play = (from: State, m: Move) => {
    const next = makeMove(from, m);
    setEntries((list) => [...list, { state: next, san: toSan(from, m), move: m }]);
    setSelected(null);
    setPromo(null);
    sfx(inCheck(next) ? "check" : m.captured ? "capture" : "move");
  };

  // Computer opponent (runs in a worker so the desktop stays responsive).
  useEffect(() => {
    if (!aiTurn) return;
    const id = ++request.current;
    const started = Date.now();
    let cancelled = false;
    setThinking(true);
    const finish = (m: Move | null) => {
      if (cancelled) return;
      window.setTimeout(() => {
        if (cancelled) return;
        setThinking(false);
        if (m) play(state, m);
      }, Math.max(0, 500 - (Date.now() - started)));
    };
    const worker = workerRef.current;
    if (worker) {
      worker.onmessage = (e: MessageEvent<{ id: number; move: Move | null }>) => {
        if (e.data.id === id) finish(e.data.move);
      };
      worker.postMessage({ id, state, level });
    } else window.setTimeout(() => finish(bestMove(state, level)), 30);
    return () => {
      cancelled = true;
      setThinking(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiTurn, state, level]);

  const canMove = !result && !aiTurn && !promo;

  const tryMove = (from: number, to: number) => {
    const candidates = legal.filter((m) => m.from === from && m.to === to);
    if (!candidates.length) return false;
    if (candidates.some((m) => m.promo)) setPromo({ from, to });
    else play(state, candidates[0]);
    return true;
  };

  const onSquare = (s: number) => {
    if (!canMove) return;
    if (selected !== null && tryMove(selected, s)) return;
    const p = state.board[s];
    setSelected(p && p.c === state.turn && s !== selected ? s : null);
  };

  const newGame = (nextMode: "ai" | "pvp", color: Color = "w") => {
    request.current++;
    setThinking(false);
    setMode(nextMode);
    setHuman(color);
    setFlipped(nextMode === "ai" && color === "b");
    setEntries([{ state: initialState(), san: "", move: null }]);
    setSelected(null);
    setPromo(null);
  };

  const undo = () => {
    request.current++;
    setThinking(false);
    setPromo(null);
    setSelected(null);
    setEntries((list) => {
      let n = list.length - 1;
      if (mode === "ai") while (n > 1 && list[n - 1].state.turn !== human) n--;
      return list.slice(0, Math.max(1, n));
    });
  };

  const openNewGameMenu = (x: number, y: number) =>
    useUi.getState().openMenu(x, y, [
      { label: `${t("vsComputer")} · ${t("playWhite")}`, onClick: () => newGame("ai", "w") },
      { label: `${t("vsComputer")} · ${t("playBlack")}`, onClick: () => newGame("ai", "b") },
      { label: t("twoPlayers"), onClick: () => newGame("pvp") },
    ]);

  const openLevelMenu = (x: number, y: number) =>
    useUi.getState().openMenu(x, y, [
      { label: t("difficulty"), disabled: true },
      ...([1, 2, 3] as Level[]).map((l) => ({
        label: t(l === 1 ? "easy" : l === 2 ? "normal" : "hard"),
        checked: level === l,
        onClick: () => setLevel(l),
      })),
    ]);

  const captured = useMemo(() => {
    const count = (c: Color) => {
      const left: Record<PieceType, number> = { P: 0, N: 0, B: 0, R: 0, Q: 0, K: 0 };
      for (const p of state.board) if (p && p.c === c) left[p.t]++;
      return (["Q", "R", "B", "N", "P"] as PieceType[]).flatMap((type) =>
        Array(Math.max(0, START_COUNT[type] - left[type])).fill(type),
      ) as PieceType[];
    };
    return { w: count("w"), b: count("b") };
  }, [state]);
  const material = (c: Color) => captured[other(c)].reduce((sum, p) => sum + VALUE[p], 0);
  const diff = material("w") - material("b");

  const sideName = (c: Color) => t(c === "w" ? "white" : "black");
  let status: string;
  if (result === "checkmate") {
    const winner = other(state.turn);
    status = mode === "ai" ? t(winner === human ? "youWin" : "youLose") : t("checkmateWin", { side: sideName(winner) });
  } else if (result === "stalemate") status = t("stalemate");
  else if (result === "material") status = t("drawMaterial");
  else if (result === "fifty") status = t("draw50");
  else if (thinking) status = t("thinking");
  else status = t(state.turn === "w" ? "whiteToMove" : "blackToMove") + (check ? ` · ${t("check")}` : "");

  const targets = selected !== null ? legal.filter((m) => m.from === selected) : [];
  const checkSquare = check ? kingSquare(state.board, state.turn) : -1;
  const order = Array.from({ length: 64 }, (_, i) => (flipped ? 63 - i : i));
  const cell = "min(calc((100cqw - 40px) / 8), calc((100cqh - 40px) / 8))";

  const pairs: [number, string, string][] = [];
  for (let i = 1; i < entries.length; i += 2) pairs.push([(i + 1) / 2, entries[i].san, entries[i + 1]?.san ?? ""]);

  return (
    <div className="flex h-full bg-[var(--view)]">
      <WindowHeader>
        <HeaderButton
          title={t("newGame")}
          onClick={() => {
            const r = document.activeElement?.getBoundingClientRect();
            openNewGameMenu(r?.left ?? win.x + 10, (r?.bottom ?? win.y + 46) + 4);
          }}
          className="text-[14px] font-bold"
        >
          <MdAdd className="text-[18px]" /> {t("newGame")}
        </HeaderButton>
        <span className="min-w-0 flex-1 truncate text-center text-[14px] font-bold">{t("app.chess")}</span>
        <HeaderButton title={t("undoMove")} onClick={undo} disabled={entries.length < 2}>
          <MdUndo />
        </HeaderButton>
        <HeaderButton title={t("flipBoard")} onClick={() => setFlipped((f) => !f)}>
          <MdSwapVert />
        </HeaderButton>
        <HeaderButton
          title={t("difficulty")}
          disabled={mode !== "ai"}
          onClick={() => {
            const r = document.activeElement?.getBoundingClientRect();
            openLevelMenu((r?.left ?? 0) - 120, (r?.bottom ?? 0) + 4);
          }}
        >
          <MdTune />
        </HeaderButton>
      </WindowHeader>

      <div className="os-chess-board relative min-w-0 flex-1 [container-type:size]">
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative grid grid-cols-8 overflow-hidden rounded-[6px] shadow-[0_8px_30px_rgba(0,0,0,0.35)] [grid-template-rows:repeat(8,minmax(0,1fr))]"
            style={{ width: `calc(${cell} * 8)`, height: `calc(${cell} * 8)` }}
          >
            {order.map((s) => {
              const light = (rankOf(s) + fileOf(s)) % 2 === 0;
              const piece = state.board[s];
              const target = targets.find((m) => m.to === s);
              const isLast = lastMove && (lastMove.from === s || lastMove.to === s);
              const showFile = flipped ? rankOf(s) === 0 : rankOf(s) === 7;
              const showRank = flipped ? fileOf(s) === 7 : fileOf(s) === 0;
              const movable = canMove && piece?.c === state.turn;
              return (
                <div
                  key={s}
                  onClick={() => onSquare(s)}
                  onDragOver={(e) => dragFrom.current !== null && e.preventDefault()}
                  onDrop={(e: DragEvent) => {
                    e.preventDefault();
                    if (dragFrom.current !== null && !tryMove(dragFrom.current, s)) setSelected(null);
                    dragFrom.current = null;
                  }}
                  className="relative flex min-h-0 min-w-0 items-center justify-center overflow-hidden"
                  style={{
                    background: light ? "#F0D9B5" : "#B58863",
                    cursor: movable || target ? "pointer" : "default",
                  }}
                >
                  {isLast && <span className="absolute inset-0 bg-[rgba(255,214,10,0.38)]" />}
                  {selected === s && <span className="absolute inset-0 bg-[rgba(233,84,32,0.55)]" />}
                  {checkSquare === s && (
                    <span className="absolute inset-0" style={{ background: "radial-gradient(circle, rgba(255,0,0,0.85) 0%, rgba(231,0,0,0.5) 35%, transparent 72%)" }} />
                  )}
                  {showFile && (
                    <span className="absolute bottom-[2px] right-[4px] text-[11px] font-bold" style={{ color: light ? "#B58863" : "#F0D9B5" }}>
                      {"abcdefgh"[fileOf(s)]}
                    </span>
                  )}
                  {showRank && (
                    <span className="absolute left-[3px] top-[1px] text-[11px] font-bold" style={{ color: light ? "#B58863" : "#F0D9B5" }}>
                      {8 - rankOf(s)}
                    </span>
                  )}
                  {piece && (
                    <span
                      draggable={movable}
                      onDragStart={(e) => {
                        dragFrom.current = s;
                        setSelected(s);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => (dragFrom.current = null)}
                      className="relative z-[1] flex h-full w-full items-center justify-center"
                    >
                      <PieceGlyph piece={piece} size={`calc(${cell} * 0.8)`} />
                    </span>
                  )}
                  {target && (
                    <span
                      className="pointer-events-none absolute z-[2] rounded-full"
                      style={
                        target.captured
                          ? { inset: "4%", border: `calc(${cell} * 0.08) solid rgba(20,20,20,0.35)` }
                          : { width: "28%", height: "28%", background: "rgba(20,20,20,0.3)" }
                      }
                    />
                  )}
                </div>
              );
            })}

            {promo && (
              <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/45 ${styles.fadeIn}`}>
                <p className="rounded-full bg-black/60 px-4 py-1 text-[14px] font-bold text-white">{t("promoteTo")}</p>
                <div className="flex gap-2 rounded-[14px] bg-[var(--popover)] p-2 shadow-xl">
                  {(["Q", "R", "B", "N"] as PieceType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        const m = legal.find((x) => x.from === promo.from && x.to === promo.to && x.promo === type);
                        if (m) play(state, m);
                      }}
                      className="flex items-center justify-center rounded-[10px] bg-[#B58863] hover:bg-[#E95420]"
                      style={{ width: `calc(${cell} * 1.1)`, height: `calc(${cell} * 1.1)` }}
                    >
                      <PieceGlyph piece={{ c: state.turn, t: type }} size={`calc(${cell} * 0.85)`} />
                    </button>
                  ))}
                </div>
                <button onClick={() => setPromo(null)} className="text-[13px] text-white/80 hover:underline">
                  {t("cancel")}
                </button>
              </div>
            )}

            {result && (
              <div className={`absolute inset-0 z-10 flex items-center justify-center bg-black/40 ${styles.fadeIn}`}>
                <div className={`rounded-[18px] bg-[var(--popover)] px-8 py-6 text-center text-[var(--fg)] shadow-2xl ${styles.popIn}`}>
                  <p className="text-[40px]">{result === "checkmate" ? (mode === "ai" && other(state.turn) !== human ? "😵" : "🏆") : "🤝"}</p>
                  <p className="mt-2 text-[18px] font-bold">{status}</p>
                  <p className="mt-1 text-[13px] text-[var(--fg-dim)]">
                    {result === "checkmate" ? t("checkmateWin", { side: sideName(other(state.turn)) }) : t("draw")}
                  </p>
                  <button
                    onClick={() => newGame(mode, human)}
                    className="mt-5 rounded-full bg-[#E95420] px-5 py-2 text-[14px] font-bold text-white hover:bg-[#f0662f]"
                  >
                    {t("playAgain")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="flex w-[230px] shrink-0 flex-col border-l border-[var(--line)] bg-[var(--sidebar)]">
        <div className="border-b border-[var(--line)] p-4">
          <p className="text-[12px] text-[var(--fg-dim)]">
            {mode === "ai"
              ? `${t("vsComputer")} · ${t(level === 1 ? "easy" : level === 2 ? "normal" : "hard")}`
              : t("twoPlayers")}
          </p>
          <p className={`mt-1 flex items-center gap-2 text-[15px] font-bold ${check && !result ? "text-[#e5533c]" : ""}`}>
            {thinking && <span className={`h-3.5 w-3.5 rounded-full border-2 border-[var(--line)] border-t-[#E95420] ${styles.spin}`} />}
            {!thinking && !result && (
              <span
                className="h-3.5 w-3.5 rounded-full border border-black/40"
                style={{ background: state.turn === "w" ? "#fbfbfb" : "#1c1c1c" }}
              />
            )}
            {status}
          </p>
        </div>
        {(["b", "w"] as Color[]).map((c) => (
          <div key={c} className="flex min-h-[40px] items-center gap-1 border-b border-[var(--line)] px-4 py-2">
            <span className="mr-1 text-[12px] text-[var(--fg-dim)]">{sideName(c)}</span>
            <span className="flex flex-wrap" style={{ fontFamily: PIECE_FONT }}>
              {captured[other(c)].map((type, i) => (
                <span key={i} className="-mr-1 text-[18px]" style={{ color: other(c) === "w" ? "#bbb" : "var(--fg)" }}>
                  {GLYPH[type]}
                  {"︎"}
                </span>
              ))}
            </span>
            {(c === "w" ? diff : -diff) > 0 && (
              <span className="ml-auto text-[12px] font-bold text-[var(--fg-dim)]">+{Math.abs(diff)}</span>
            )}
          </div>
        ))}
        <p className="px-4 pb-1 pt-3 text-[12px] font-bold text-[var(--fg-dim)]">{t("moves")}</p>
        <div ref={listRef} className="os-scroll os-selectable min-h-0 flex-1 overflow-y-auto px-2 pb-3 text-[13px] tabular-nums">
          {pairs.map(([n, w, b]) => (
            <div key={n} className="grid grid-cols-[32px_1fr_1fr] rounded-[6px] px-2 py-[3px] odd:bg-[var(--hover)]">
              <span className="text-[var(--fg-faint)]">{n}.</span>
              <span className="font-medium">{w}</span>
              <span className="font-medium">{b}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
