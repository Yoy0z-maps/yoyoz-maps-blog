/* A compact chess rules engine + alpha-beta AI. Squares: 0 = a8 … 63 = h1. */

export type Color = "w" | "b";
export type PieceType = "P" | "N" | "B" | "R" | "Q" | "K";
export type Piece = { c: Color; t: PieceType };
export type Board = (Piece | null)[];
export type Castling = { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };
export type State = {
  board: Board;
  turn: Color;
  castling: Castling;
  ep: number | null;
  half: number;
  full: number;
};
export type Move = {
  from: number;
  to: number;
  piece: Piece;
  captured: Piece | null;
  promo?: PieceType;
  castle?: "K" | "Q";
  ep?: boolean;
};
export type Result = null | "checkmate" | "stalemate" | "material" | "fifty";

export const other = (c: Color): Color => (c === "w" ? "b" : "w");
export const rankOf = (s: number) => s >> 3;
export const fileOf = (s: number) => s & 7;
const sq = (r: number, f: number) => r * 8 + f;
const inside = (r: number, f: number) => r >= 0 && r < 8 && f >= 0 && f < 8;
export const squareName = (s: number) => `${"abcdefgh"[fileOf(s)]}${8 - rankOf(s)}`;

const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];

export function initialState(): State {
  const back: PieceType[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];
  const board: Board = Array(64).fill(null);
  for (let f = 0; f < 8; f++) {
    board[sq(0, f)] = { c: "b", t: back[f] };
    board[sq(1, f)] = { c: "b", t: "P" };
    board[sq(6, f)] = { c: "w", t: "P" };
    board[sq(7, f)] = { c: "w", t: back[f] };
  }
  return { board, turn: "w", castling: { wK: true, wQ: true, bK: true, bQ: true }, ep: null, half: 0, full: 1 };
}

export function attacked(board: Board, s: number, by: Color): boolean {
  if (s < 0) return false;
  const r = rankOf(s);
  const f = fileOf(s);
  const pr = by === "w" ? r + 1 : r - 1;
  for (const df of [-1, 1]) {
    if (!inside(pr, f + df)) continue;
    const p = board[sq(pr, f + df)];
    if (p && p.c === by && p.t === "P") return true;
  }
  for (const [dr, df] of KNIGHT) {
    if (!inside(r + dr, f + df)) continue;
    const p = board[sq(r + dr, f + df)];
    if (p && p.c === by && p.t === "N") return true;
  }
  for (const [dr, df] of KING) {
    if (!inside(r + dr, f + df)) continue;
    const p = board[sq(r + dr, f + df)];
    if (p && p.c === by && p.t === "K") return true;
  }
  const slide = (dirs: number[][], types: PieceType[]) => {
    for (const [dr, df] of dirs) {
      let rr = r + dr;
      let ff = f + df;
      while (inside(rr, ff)) {
        const p = board[sq(rr, ff)];
        if (p) {
          if (p.c === by && types.includes(p.t)) return true;
          break;
        }
        rr += dr;
        ff += df;
      }
    }
    return false;
  };
  return slide(DIAG, ["B", "Q"]) || slide(ORTH, ["R", "Q"]);
}

export const kingSquare = (board: Board, c: Color) =>
  board.findIndex((p) => p !== null && p.c === c && p.t === "K");

export const inCheck = (state: State, c: Color = state.turn) =>
  attacked(state.board, kingSquare(state.board, c), other(c));

function pseudoMoves(state: State, capturesOnly = false): Move[] {
  const { board, turn } = state;
  const moves: Move[] = [];
  const push = (from: number, to: number, piece: Piece, extra: Partial<Move> = {}) => {
    const captured = extra.ep ? board[sq(rankOf(from), fileOf(to))] : board[to];
    if (capturesOnly && !captured && !extra.promo) return;
    moves.push({ from, to, piece, captured, ...extra });
  };

  for (let s = 0; s < 64; s++) {
    const p = board[s];
    if (!p || p.c !== turn) continue;
    const r = rankOf(s);
    const f = fileOf(s);

    if (p.t === "P") {
      const dir = turn === "w" ? -1 : 1;
      const start = turn === "w" ? 6 : 1;
      const last = turn === "w" ? 0 : 7;
      const addPawn = (to: number, extra: Partial<Move> = {}) => {
        if (rankOf(to) === last) for (const t of ["Q", "R", "B", "N"] as PieceType[]) push(s, to, p, { ...extra, promo: t });
        else push(s, to, p, extra);
      };
      const one = r + dir;
      if (inside(one, f) && !board[sq(one, f)]) {
        addPawn(sq(one, f));
        if (r === start && !board[sq(r + 2 * dir, f)] && !capturesOnly) push(s, sq(r + 2 * dir, f), p);
      }
      for (const df of [-1, 1]) {
        if (!inside(one, f + df)) continue;
        const t = sq(one, f + df);
        const target = board[t];
        if (target && target.c !== turn) addPawn(t);
        else if (state.ep === t) push(s, t, p, { ep: true });
      }
      continue;
    }

    if (p.t === "N" || p.t === "K") {
      for (const [dr, df] of p.t === "N" ? KNIGHT : KING) {
        if (!inside(r + dr, f + df)) continue;
        const t = sq(r + dr, f + df);
        const target = board[t];
        if (!target || target.c !== turn) push(s, t, p);
      }
      if (p.t === "K" && !capturesOnly) {
        const home = turn === "w" ? 7 : 0;
        const them = other(turn);
        if (s === sq(home, 4) && !attacked(board, s, them)) {
          const rights = state.castling;
          const kSide = turn === "w" ? rights.wK : rights.bK;
          const qSide = turn === "w" ? rights.wQ : rights.bQ;
          const rook = (file: number) => {
            const x = board[sq(home, file)];
            return x && x.c === turn && x.t === "R";
          };
          if (
            kSide &&
            rook(7) &&
            !board[sq(home, 5)] &&
            !board[sq(home, 6)] &&
            !attacked(board, sq(home, 5), them) &&
            !attacked(board, sq(home, 6), them)
          )
            push(s, sq(home, 6), p, { castle: "K" });
          if (
            qSide &&
            rook(0) &&
            !board[sq(home, 1)] &&
            !board[sq(home, 2)] &&
            !board[sq(home, 3)] &&
            !attacked(board, sq(home, 3), them) &&
            !attacked(board, sq(home, 2), them)
          )
            push(s, sq(home, 2), p, { castle: "Q" });
        }
      }
      continue;
    }

    const dirs = p.t === "B" ? DIAG : p.t === "R" ? ORTH : [...DIAG, ...ORTH];
    for (const [dr, df] of dirs) {
      let rr = r + dr;
      let ff = f + df;
      while (inside(rr, ff)) {
        const t = sq(rr, ff);
        const target = board[t];
        if (target) {
          if (target.c !== turn) push(s, t, p);
          break;
        }
        push(s, t, p);
        rr += dr;
        ff += df;
      }
    }
  }
  return moves;
}

const CORNER_RIGHTS: Record<number, keyof Castling> = { 56: "wQ", 63: "wK", 0: "bQ", 7: "bK" };

export function makeMove(state: State, m: Move): State {
  const board = state.board.slice();
  board[m.to] = m.promo ? { c: m.piece.c, t: m.promo } : m.piece;
  board[m.from] = null;
  if (m.ep) board[sq(rankOf(m.from), fileOf(m.to))] = null;
  if (m.castle) {
    const r = rankOf(m.from);
    if (m.castle === "K") {
      board[sq(r, 5)] = board[sq(r, 7)];
      board[sq(r, 7)] = null;
    } else {
      board[sq(r, 3)] = board[sq(r, 0)];
      board[sq(r, 0)] = null;
    }
  }
  const castling = { ...state.castling };
  if (m.piece.t === "K") {
    if (m.piece.c === "w") castling.wK = castling.wQ = false;
    else castling.bK = castling.bQ = false;
  }
  if (CORNER_RIGHTS[m.from]) castling[CORNER_RIGHTS[m.from]] = false;
  if (CORNER_RIGHTS[m.to]) castling[CORNER_RIGHTS[m.to]] = false;
  return {
    board,
    turn: other(state.turn),
    castling,
    ep: m.piece.t === "P" && Math.abs(m.from - m.to) === 16 ? (m.from + m.to) / 2 : null,
    half: m.piece.t === "P" || m.captured ? 0 : state.half + 1,
    full: state.turn === "b" ? state.full + 1 : state.full,
  };
}

function isLegal(state: State, m: Move) {
  const next = makeMove(state, m);
  return !attacked(next.board, kingSquare(next.board, state.turn), next.turn);
}

export const legalMoves = (state: State) => pseudoMoves(state).filter((m) => isLegal(state, m));

function insufficient(board: Board) {
  const rest = board.filter((p) => p && p.t !== "K") as Piece[];
  return rest.length === 0 || (rest.length === 1 && (rest[0].t === "B" || rest[0].t === "N"));
}

export function gameResult(state: State, moves = legalMoves(state)): Result {
  if (moves.length === 0) return inCheck(state) ? "checkmate" : "stalemate";
  if (insufficient(state.board)) return "material";
  if (state.half >= 100) return "fifty";
  return null;
}

export function toSan(state: State, m: Move): string {
  let san: string;
  if (m.castle) san = m.castle === "K" ? "O-O" : "O-O-O";
  else {
    const dest = squareName(m.to);
    if (m.piece.t === "P") {
      san = m.captured ? `${"abcdefgh"[fileOf(m.from)]}x${dest}` : dest;
      if (m.promo) san += `=${m.promo}`;
    } else {
      const rivals = legalMoves(state).filter(
        (x) => x.piece.t === m.piece.t && x.to === m.to && x.from !== m.from,
      );
      let dis = "";
      if (rivals.length) {
        if (rivals.every((x) => fileOf(x.from) !== fileOf(m.from))) dis = "abcdefgh"[fileOf(m.from)];
        else if (rivals.every((x) => rankOf(x.from) !== rankOf(m.from))) dis = String(8 - rankOf(m.from));
        else dis = squareName(m.from);
      }
      san = `${m.piece.t}${dis}${m.captured ? "x" : ""}${dest}`;
    }
  }
  const next = makeMove(state, m);
  if (inCheck(next)) san += gameResult(next) === "checkmate" ? "#" : "+";
  return san;
}

/* --------------------------------- AI --------------------------------- */

const VALUE: Record<PieceType, number> = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };

// Piece-square tables from white's point of view (index 0 = a8).
const PST: Record<PieceType, number[]> = {
  P: [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  N: [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15,
    20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  B: [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10,
    5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10,
    -10, -10, -10, -10, -10, -20,
  ],
  R: [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0,
    0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0,
  ],
  Q: [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0,
    -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10,
    -10, -20,
  ],
  K: [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40,
    -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20,
    -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20,
  ],
};

function evaluate(board: Board): number {
  let score = 0;
  for (let s = 0; s < 64; s++) {
    const p = board[s];
    if (!p) continue;
    const v = VALUE[p.t] + PST[p.t][p.c === "w" ? s : s ^ 56];
    score += p.c === "w" ? v : -v;
  }
  return score;
}

const MATE = 100000;

function order(moves: Move[]) {
  return moves.sort((a, b) => {
    const sa = (a.captured ? VALUE[a.captured.t] * 10 - VALUE[a.piece.t] : 0) + (a.promo ? 800 : 0);
    const sb = (b.captured ? VALUE[b.captured.t] * 10 - VALUE[b.piece.t] : 0) + (b.promo ? 800 : 0);
    return sb - sa;
  });
}

function quiesce(state: State, alpha: number, beta: number, depth: number): number {
  const sign = state.turn === "w" ? 1 : -1;
  const stand = sign * evaluate(state.board);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (depth === 0) return alpha;
  for (const m of order(pseudoMoves(state, true))) {
    if (!isLegal(state, m)) continue;
    const score = -quiesce(makeMove(state, m), -beta, -alpha, depth - 1);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(state: State, depth: number, alpha: number, beta: number, ply: number): number {
  if (depth === 0) return quiesce(state, alpha, beta, 3);
  const moves = legalMoves(state);
  if (moves.length === 0) return inCheck(state) ? -MATE + ply : 0;
  if (state.half >= 100) return 0;
  let best = -Infinity;
  for (const m of order(moves)) {
    const score = -negamax(makeMove(state, m), depth - 1, -beta, -alpha, ply + 1);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

/** level 1 = easy, 2 = normal, 3 = hard */
export function bestMove(state: State, level: 1 | 2 | 3): Move | null {
  const moves = order(legalMoves(state));
  if (moves.length === 0) return null;
  if (level === 1 && Math.random() < 0.3) return moves[Math.floor(Math.random() * moves.length)];
  const depth = level === 3 ? 4 : level === 2 ? 3 : 1;
  // A little variety among (nearly) equally good moves.
  const margin = level === 1 ? 60 : level === 2 ? 15 : 0;
  const scored: { m: Move; score: number }[] = [];
  let alpha = -Infinity;
  for (const m of moves) {
    // Window keeps scores exact for anything within `margin` of the best so far.
    const score = -negamax(makeMove(state, m), depth - 1, -Infinity, -(alpha - margin - 1), 1);
    scored.push({ m, score });
    if (score > alpha) alpha = score;
  }
  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((x) => x.score >= scored[0].score - margin);
  return top[Math.floor(Math.random() * top.length)].m;
}
