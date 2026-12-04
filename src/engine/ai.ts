import { cardCaptureValue } from './deck';
import {
  canShakeMonth,
  chooseGoOrStop,
  getAvailableBombMonths,
  playBomb,
  playBombPass,
  playBonusCardFromHand,
  playHandCard,
  selectFloorCard,
} from './rules';
import { calculateScore, getEffectivePiCount, getTargetScore } from './scoring';
import { Card, GameState, PlayerState } from './types';

export type AIAction =
  | { type: 'bonus'; cardId: string }
  | { type: 'bomb'; month: number }
  | { type: 'bomb_pass' }
  | { type: 'play'; cardId: string; declareShake: boolean }
  | { type: 'choose_floor'; cardId: string }
  | { type: 'gostop'; decision: 'go' | 'stop' };

function countSeenCardsOfMonth(state: GameState, playerId: number, month: number): number {
  let seen = 0;
  for (const c of state.floor) if (c.month === month) seen++;
  for (const c of state.players[playerId].hand) if (c.month === month) seen++;
  for (const p of state.players) {
    for (const c of p.captured.gwang) if (c.month === month) seen++;
    for (const c of p.captured.yeol) if (c.month === month) seen++;
    for (const c of p.captured.tti) if (c.month === month) seen++;
    for (const c of p.captured.pi) if (c.month === month) seen++;
  }
  return seen;
}

function cardSynergyBonus(player: PlayerState, card: Card): number {
  let bonus = 0;
  if (card.kind === 'gwang') {
    const gCnt = player.captured.gwang.length;
    if (gCnt === 2) bonus += 16;
    else if (gCnt >= 3) bonus += 20;
    else if (gCnt === 1) bonus += 6;
  }
  if (card.godori) {
    const godoriCount = player.captured.yeol.filter((c) => c.godori).length;
    if (godoriCount === 2) bonus += 22;
    else if (godoriCount === 1) bonus += 8;
  }
  if (card.ttiType && card.ttiType !== 'bi') {
    const sameDan = player.captured.tti.filter((c) => c.ttiType === card.ttiType).length;
    if (sameDan === 2) bonus += 15;
    else if (sameDan === 1) bonus += 5;
  }
  if (card.kind === 'pi' || card.gukjin) {
    const piCnt = getEffectivePiCount(player, true);
    if (piCnt >= 8) bonus += (card.piValue || 2) * 3;
  }
  return bonus;
}

function opponentThreatBonus(state: GameState, playerId: number, card: Card): number {
  let threat = 0;
  for (const opp of state.players) {
    if (opp.id === playerId) continue;
    if (card.kind === 'gwang' && opp.captured.gwang.length >= 2) threat += 14;
    if (card.godori && opp.captured.yeol.filter((c) => c.godori).length === 2) threat += 18;
    if (
      card.ttiType &&
      card.ttiType !== 'bi' &&
      opp.captured.tti.filter((c) => c.ttiType === card.ttiType).length === 2
    ) {
      threat += 12;
    }
    if ((card.piValue >= 2 || card.gukjin) && getEffectivePiCount(opp, true) >= 8) {
      threat += 8;
    }
  }
  return threat;
}

function scoreFloorChoice(state: GameState, playerId: number, card: Card): number {
  const player = state.players[playerId];
  let score = cardCaptureValue(card) + cardSynergyBonus(player, card);
  if (state.difficulty === 'hard') {
    score += opponentThreatBonus(state, playerId, card);
  }
  return score;
}

function evaluatePlayCandidate(
  state: GameState,
  playerId: number,
  card: Card,
  rng: () => number
): number {
  const player = state.players[playerId];
  const diff = state.difficulty;
  const matches = state.floor.filter((f) => f.month === card.month);
  let score = 0;

  if (matches.length === 3) {
    // Eating a 3-card Ppuk stack is almost always phenomenal
    score += 90 + matches.reduce((s, c) => s + cardCaptureValue(c), 0);
  } else if (matches.length >= 1) {
    const bestMatch = matches.reduce((best, c) =>
      scoreFloorChoice(state, playerId, c) > scoreFloorChoice(state, playerId, best) ? c : best
    );
    score += 30 + cardCaptureValue(card) + cardCaptureValue(bestMatch);
    if (diff !== 'easy') {
      score += cardSynergyBonus(player, card) + cardSynergyBonus(player, bestMatch);
    }
    if (diff === 'hard') {
      score += opponentThreatBonus(state, playerId, bestMatch);
      // Slight penalty if 2 cards of this month remain unseen (risk of Ppuk!)
      const seen = countSeenCardsOfMonth(state, playerId, card.month);
      if (matches.length === 1 && 4 - seen === 2) {
        score -= 5;
      }
      // Bonus if completing 4-of-4 safely (no Ppuk possible!)
      if (4 - seen === 0) {
        score += 6;
      }
    }
  } else {
    // Discard onto empty floor slot: prefer throwing low-value / safe cards
    score -= cardCaptureValue(card) * 1.4;
    if (diff !== 'easy') {
      score -= cardSynergyBonus(player, card) * 0.6;
      // Avoid breaking pairs in hand unless necessary
      const sameInHand = player.hand.filter((c) => c.month === card.month).length;
      if (sameInHand === 2) score -= 4;
    }
    if (diff === 'hard') {
      score -= opponentThreatBonus(state, playerId, card) * 1.1;
      // Prefer discarding dead months (where 2+ cards are already captured -> unlikely opponent holds match)
      const seen = countSeenCardsOfMonth(state, playerId, card.month);
      if (seen >= 3) score += 8;
    }
  }

  if (diff === 'easy') {
    score += (rng() - 0.5) * 26;
  } else if (diff === 'medium') {
    score += (rng() - 0.5) * 6;
  }
  return score;
}

function decideGoOrStopAI(state: GameState, playerId: number, rng: () => number): 'go' | 'stop' {
  const player = state.players[playerId];
  const diff = state.difficulty;
  const myScore = calculateScore(player);
  const target = getTargetScore(state.rules);
  const remainingTurns = player.hand.length + player.bombPassTokens;

  if (remainingTurns <= 1) return 'stop';

  // Evaluate opponents' danger
  let maxOppScore = 0;
  let oppCloseToWin = false;
  let oppAlreadyCalledGo = false;
  let anyOppInBak = false;
  const piBakThreshold = state.rules.mode === 'matgo' ? 7 : 5;

  for (const opp of state.players) {
    if (opp.id === playerId) continue;
    const os = calculateScore(opp);
    if (os.baseScore > maxOppScore) maxOppScore = os.baseScore;
    if (os.baseScore >= target - 1) oppCloseToWin = true;
    if (opp.goCount > 0) oppAlreadyCalledGo = true;
    if (
      (myScore.gwangScore > 0 && opp.captured.gwang.length === 0) ||
      (myScore.piScore > 0 &&
        getEffectivePiCount(opp, true) > 0 &&
        getEffectivePiCount(opp, true) <= piBakThreshold)
    ) {
      anyOppInBak = true;
    }
  }

  // If opponent already called Go, stopping immediately triggers Go-Bak (독박)! Almost always Stop!
  if (oppAlreadyCalledGo) return 'stop';

  if (diff === 'easy') {
    if (player.goCount === 0 && remainingTurns >= 4 && !oppCloseToWin && rng() < 0.35) {
      return 'go';
    }
    return 'stop';
  }

  if (diff === 'medium') {
    if (oppCloseToWin) return 'stop';
    if (player.goCount === 0 && remainingTurns >= 3 && maxOppScore <= target - 2) {
      return 'go';
    }
    if (player.goCount === 1 && remainingTurns >= 3 && maxOppScore <= target - 3) {
      return 'go';
    }
    return 'stop';
  }

  // Hard AI: smart risk/reward evaluation
  if (oppCloseToWin) return 'stop';
  if (player.goCount >= 3) return 'stop';

  // Count immediate floor matches in AI's hand
  const matchableInHand = player.hand.filter((c) =>
    state.floor.some((f) => f.month === c.month)
  ).length;

  // If opponent is currently in Gwang-bak or Pi-bak and score is already big, lock it in!
  if (anyOppInBak && myScore.total >= target + 3 && player.goCount >= 1) {
    return 'stop';
  }

  if (player.goCount === 0) {
    if (remainingTurns >= 3 && maxOppScore <= target - 2 && matchableInHand >= 1) {
      return 'go';
    }
    if (remainingTurns >= 4 && maxOppScore <= target - 1 && matchableInHand >= 2) {
      return 'go';
    }
  } else if (player.goCount === 1) {
    if (remainingTurns >= 3 && maxOppScore <= target - 3 && matchableInHand >= 2) {
      return 'go';
    }
  } else if (player.goCount === 2) {
    // Go for 3-Go (×2) if opponent is very far behind and we have clear captures!
    if (remainingTurns >= 2 && maxOppScore <= Math.max(1, target - 4) && matchableInHand >= 2) {
      return 'go';
    }
  }

  return 'stop';
}

export function decideAIMove(state: GameState, rng: () => number = Math.random): AIAction {
  const playerId = state.currentPlayerIndex;
  const player = state.players[playerId];

  if (state.phase === 'choose_gostop') {
    return { type: 'gostop', decision: decideGoOrStopAI(state, playerId, rng) };
  }

  if (state.phase === 'choose_floor' && state.pendingFloorSelection) {
    const choices = state.pendingFloorSelection.matchingCards;
    const best = choices.reduce((a, b) =>
      scoreFloorChoice(state, playerId, b) > scoreFloorChoice(state, playerId, a) ? b : a
    );
    return { type: 'choose_floor', cardId: best.id };
  }

  // Phase === 'playing'
  // 1. Always use bonus cards in hand first
  const bonusCard = player.hand.find((c) => c.kind === 'bonus');
  if (bonusCard) {
    return { type: 'bonus', cardId: bonusCard.id };
  }

  // 2. Check available bombs
  const bombs = getAvailableBombMonths(state, playerId);
  if (bombs.length > 0 && (state.difficulty !== 'easy' || rng() < 0.6)) {
    return { type: 'bomb', month: bombs[0] };
  }

  // 3. If no hand cards left, must use bomb pass token
  if (player.hand.length === 0 && player.bombPassTokens > 0) {
    return { type: 'bomb_pass' };
  }

  // 4. Evaluate each hand card
  let bestCard = player.hand[0];
  let bestScore = -Infinity;
  for (const card of player.hand) {
    const s = evaluatePlayCandidate(state, playerId, card, rng);
    if (s > bestScore) {
      bestScore = s;
      bestCard = card;
    }
  }

  // On hard/medium, if best hand move is a bad discard and we have a bomb pass token, pass instead!
  if (
    state.difficulty !== 'easy' &&
    player.bombPassTokens > 0 &&
    bestScore < -6 &&
    !state.floor.some((f) => f.month === bestCard.month)
  ) {
    return { type: 'bomb_pass' };
  }

  const canShake = canShakeMonth(state, playerId, bestCard.month);
  const declareShake = canShake && (state.difficulty !== 'easy' || rng() < 0.5);

  return { type: 'play', cardId: bestCard.id, declareShake };
}

export function executeAIAction(state: GameState, action: AIAction): GameState {
  switch (action.type) {
    case 'bonus':
      return playBonusCardFromHand(state, action.cardId);
    case 'bomb':
      return playBomb(state, action.month);
    case 'bomb_pass':
      return playBombPass(state);
    case 'play':
      return playHandCard(state, action.cardId, action.declareShake);
    case 'choose_floor':
      return selectFloorCard(state, action.cardId);
    case 'gostop':
      return chooseGoOrStop(state, action.decision);
  }
}
