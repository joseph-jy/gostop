// Engine hot-path profile ("scan" step before considering any Rust port).
// Run: npm run bench
// fast-anything rule of thumb: only port a pure function that is a large share
// of runtime AND whose per-call cost is well above the JS<->Rust boundary cost
// (Tauri invoke IPC is ~0.1–1 ms per call).
import { bench, describe } from 'vitest';
import { decideAIMove, executeAIAction } from './ai';
import { startNewRound } from './rules';
import { calculateScore } from './scoring';
import { DEFAULT_RULES_GOSTOP, DEFAULT_RULES_MATGO, GameState } from './types';

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function playRound(state: GameState, rng: () => number): GameState {
  state.players.forEach((p) => (p.isAI = true));
  let steps = 0;
  while (state.phase !== 'round_over' && steps < 200) {
    state = executeAIAction(state, decideAIMove(state, rng));
    steps++;
  }
  return state;
}

// Collect mid-game states for per-call benchmarks.
const sampleStates: GameState[] = [];
{
  const rng = makeRng(42);
  for (let r = 0; r < 20; r++) {
    let state = startNewRound(DEFAULT_RULES_MATGO, 'hard', { rng });
    state.players.forEach((p) => (p.isAI = true));
    for (let i = 0; i < 200 && state.phase !== 'round_over'; i++) {
      sampleStates.push(state);
      state = executeAIAction(state, decideAIMove(state, rng));
    }
  }
}

describe('engine', () => {
  const rng = makeRng(1);
  let i = 0;
  const next = () => sampleStates[i++ % sampleStates.length];

  bench('decideAIMove (hard, per call)', () => {
    decideAIMove(next(), rng);
  });

  bench('decideAIMove + executeAIAction (per turn)', () => {
    const s = next();
    executeAIAction(s, decideAIMove(s, rng));
  });

  bench('calculateScore (per call)', () => {
    calculateScore(next().players[0]);
  });

  bench('full Matgo round, AI vs AI', () => {
    playRound(startNewRound(DEFAULT_RULES_MATGO, 'hard', { rng }), rng);
  });

  bench('full 3P Go-Stop round, AI vs AI', () => {
    playRound(startNewRound(DEFAULT_RULES_GOSTOP, 'hard', { rng }), rng);
  });
});
