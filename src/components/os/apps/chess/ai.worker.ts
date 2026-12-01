import { bestMove, type State } from "./engine";

self.onmessage = (event: MessageEvent<{ id: number; state: State; level: 1 | 2 | 3 }>) => {
  const { id, state, level } = event.data;
  const move = bestMove(state, level);
  (self as unknown as Worker).postMessage({ id, move });
};
