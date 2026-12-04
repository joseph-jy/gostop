import { createDeck, shuffleCards, sortHand } from './deck';
import { calculateRoundResult, calculateScore, getTargetScore } from './scoring';
import {
  Card,
  Difficulty,
  FloorSelectionPending,
  GameEvent,
  GameEventType,
  GameRules,
  GameState,
  GukjinMode,
  PlayerState,
} from './types';

function cloneState(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((p) => ({
      ...p,
      hand: [...p.hand],
      captured: {
        gwang: [...p.captured.gwang],
        yeol: [...p.captured.yeol],
        tti: [...p.captured.tti],
        pi: [...p.captured.pi],
      },
    })),
    floor: [...state.floor],
    ppukOwners: { ...state.ppukOwners },
    deck: [...state.deck],
    events: [...state.events],
    pendingFloorSelection: state.pendingFloorSelection
      ? {
          ...state.pendingFloorSelection,
          matchingCards: [...state.pendingFloorSelection.matchingCards],
          handCapturedIds: [...state.pendingFloorSelection.handCapturedIds],
          bonusFlippedDuringTurn: [...state.pendingFloorSelection.bonusFlippedDuringTurn],
        }
      : null,
    pendingShake: state.pendingShake
      ? {
          card: state.pendingShake.card,
          monthCards: [...state.pendingShake.monthCards],
        }
      : null,
  };
}

function addEvent(
  state: GameState,
  type: GameEventType,
  playerId: number,
  label: string,
  voiceText?: string,
  detail?: string
): void {
  const ev: GameEvent = {
    id: state.nextEventId++,
    type,
    playerId,
    label,
    voiceText,
    detail,
  };
  state.events.push(ev);
  if (state.events.length > 40) {
    state.events = state.events.slice(-40);
  }
}

function addCardsToCaptured(player: PlayerState, cards: Card[]): void {
  for (const card of cards) {
    if (card.kind === 'gwang') player.captured.gwang.push(card);
    else if (card.kind === 'yeol') player.captured.yeol.push(card);
    else if (card.kind === 'tti') player.captured.tti.push(card);
    else player.captured.pi.push(card); // 'pi' and 'bonus'
  }
}

/**
 * Steal `count` pi cards from each opponent (preferring 1-pi over 2-pi/3-pi).
 * Returns total stolen cards.
 */
function stealPiFromOpponents(state: GameState, winnerId: number, countPerOpponent = 1): Card[] {
  const winner = state.players[winnerId];
  const stolen: Card[] = [];

  for (const opp of state.players) {
    if (opp.id === winnerId) continue;
    for (let i = 0; i < countPerOpponent; i++) {
      if (opp.captured.pi.length === 0) break;
      // Prefer single pi (piValue === 1), then smallest piValue
      let bestIdx = opp.captured.pi.findIndex((c) => c.piValue === 1);
      if (bestIdx === -1) {
        let minVal = Infinity;
        opp.captured.pi.forEach((c, idx) => {
          if (c.piValue < minVal) {
            minVal = c.piValue;
            bestIdx = idx;
          }
        });
      }
      if (bestIdx >= 0) {
        const [card] = opp.captured.pi.splice(bestIdx, 1);
        winner.captured.pi.push(card);
        stolen.push(card);
      }
    }
  }

  if (stolen.length > 0) {
    addEvent(state, 'steal_pi', winnerId, `피 ${stolen.length}장 뺏기`);
  }
  return stolen;
}

function hasFourOfMonth(cards: Card[]): number | null {
  const counts = new Map<number, number>();
  for (const c of cards) {
    if (c.month === 0) continue;
    const next = (counts.get(c.month) ?? 0) + 1;
    counts.set(c.month, next);
    if (next === 4) return c.month;
  }
  return null;
}

function createInitialPlayers(
  rules: GameRules,
  prevPlayers?: PlayerState[]
): PlayerState[] {
  const names =
    rules.mode === 'matgo'
      ? ['아버지', '김 기사 AI']
      : ['아버지', '김 기사 AI', '박 여사 AI'];

  return names.map((name, idx) => ({
    id: idx,
    name,
    isAI: idx !== 0,
    hand: [],
    bombPassTokens: 0,
    captured: { gwang: [], yeol: [], tti: [], pi: [] },
    goCount: 0,
    lastGoScore: 0,
    shakeCount: 0,
    bombCount: 0,
    ppukCount: 0,
    gukjinMode: 'auto',
    money: prevPlayers?.[idx]?.money ?? 100_000,
  }));
}

export function startNewRound(
  rules: GameRules,
  difficulty: Difficulty,
  options?: {
    roundNumber?: number;
    dealerIndex?: number;
    nagariMultiplier?: number;
    prevPlayers?: PlayerState[];
    rng?: () => number;
  }
): GameState {
  const rng = options?.rng ?? Math.random;
  const playerCount = rules.mode === 'matgo' ? 2 : 3;
  const handSize = rules.mode === 'matgo' ? 10 : 7;
  const floorSize = rules.mode === 'matgo' ? 8 : 6;
  const dealerIndex = (options?.dealerIndex ?? 0) % playerCount;

  // Retry dealing if floor starts with 4 of the same month
  let players: PlayerState[] = [];
  let floor: Card[] = [];
  let deck: Card[] = [];
  for (let attempt = 0; attempt < 25; attempt++) {
    players = createInitialPlayers(rules, options?.prevPlayers);
    deck = shuffleCards(createDeck(rules.useBonusCards), rng);

    for (let p = 0; p < playerCount; p++) {
      const idx = (dealerIndex + p) % playerCount;
      players[idx].hand = sortHand(deck.splice(0, handSize));
    }
    floor = deck.splice(0, floorSize);

    // Replace any bonus cards that landed on the initial floor: dealer collects them!
    let guard = 0;
    while (floor.some((c) => c.kind === 'bonus') && deck.length > 0 && guard < 10) {
      guard++;
      const bonusIdx = floor.findIndex((c) => c.kind === 'bonus');
      if (bonusIdx >= 0) {
        const [bonusCard] = floor.splice(bonusIdx, 1);
        players[dealerIndex].captured.pi.push(bonusCard);
        const replacement = deck.shift();
        if (replacement) floor.push(replacement);
      }
    }

    if (hasFourOfMonth(floor) === null) break;
  }

  const state: GameState = {
    rules: { ...rules },
    difficulty,
    roundNumber: options?.roundNumber ?? 1,
    dealerIndex,
    nagariMultiplier: options?.nagariMultiplier ?? 1,
    phase: 'playing',
    currentPlayerIndex: dealerIndex,
    players,
    floor,
    ppukOwners: {},
    deck,
    pendingFloorSelection: null,
    pendingShake: null,
    events: [],
    nextEventId: 1,
    lastTurn: null,
    roundResult: null,
    turnCount: 0,
  };

  // Check initial Chongtong (4 of same month in hand) starting from dealer
  for (let offset = 0; offset < playerCount; offset++) {
    const idx = (dealerIndex + offset) % playerCount;
    const chongMonth = hasFourOfMonth(state.players[idx].hand);
    if (chongMonth !== null) {
      addEvent(
        state,
        'chongtong',
        idx,
        `총통! (${chongMonth}월 4장)`,
        '총통!',
        `${state.players[idx].name} 손패에 ${chongMonth}월 4장`
      );
      finalizeWin(state, idx, 'chongtong');
      return state;
    }
  }

  return state;
}

export function canPlayBomb(state: GameState, playerId: number, month: number): boolean {
  if (month === 0) return false;
  const player = state.players[playerId];
  const inHand = player.hand.filter((c) => c.month === month);
  const onFloor = state.floor.filter((c) => c.month === month);
  return inHand.length === 3 && onFloor.length === 1;
}

export function canShakeMonth(state: GameState, playerId: number, month: number): boolean {
  if (month === 0) return false;
  const player = state.players[playerId];
  const inHand = player.hand.filter((c) => c.month === month);
  const onFloor = state.floor.filter((c) => c.month === month);
  return inHand.length === 3 && onFloor.length === 0;
}

export function getAvailableBombMonths(state: GameState, playerId: number): number[] {
  const player = state.players[playerId];
  const counts = new Map<number, number>();
  for (const c of player.hand) {
    if (c.month === 0) continue;
    counts.set(c.month, (counts.get(c.month) ?? 0) + 1);
  }
  const months: number[] = [];
  for (const [m, cnt] of counts.entries()) {
    if (cnt === 3 && state.floor.filter((f) => f.month === m).length === 1) {
      months.push(m);
    }
  }
  return months;
}

function areFloorChoicesIdentical(cards: Card[]): boolean {
  if (cards.length !== 2) return false;
  return (
    cards[0].kind === 'pi' &&
    cards[1].kind === 'pi' &&
    cards[0].piValue === cards[1].piValue
  );
}

/**
 * Draw next regular card from deck; any bonus cards drawn are immediately captured as Pi.
 */
function drawFromDeck(
  state: GameState,
  playerId: number
): { deckCard: Card | null; bonusCards: Card[] } {
  const bonusCards: Card[] = [];
  while (state.deck.length > 0) {
    const top = state.deck.shift()!;
    if (top.kind === 'bonus') {
      state.players[playerId].captured.pi.push(top);
      bonusCards.push(top);
      addEvent(state, 'bonus', playerId, `보너스패! (${top.name})`, '보너스!');
    } else {
      return { deckCard: top, bonusCards };
    }
  }
  return { deckCard: null, bonusCards };
}

function applyMoneyPayouts(state: GameState): void {
  const result = state.roundResult;
  if (!result || result.winnerId === null) return;
  const winner = state.players[result.winnerId];
  for (const p of result.payouts) {
    const payer = state.players[p.paidById];
    payer.money -= p.amount;
    winner.money += p.amount;
  }
}

function finalizeWin(
  state: GameState,
  winnerId: number,
  winType: 'win' | 'chongtong' | 'three_ppuk'
): void {
  const winner = state.players[winnerId];
  state.roundResult = calculateRoundResult(
    winner,
    state.players,
    state.rules,
    state.nagariMultiplier,
    winType
  );
  applyMoneyPayouts(state);
  state.phase = 'round_over';
  state.pendingFloorSelection = null;
  state.pendingShake = null;
}

function checkJokboAnnouncements(
  state: GameState,
  playerId: number,
  prevBadges: Set<string>
): void {
  const after = calculateScore(state.players[playerId]);
  for (const badge of after.badges) {
    if (!prevBadges.has(badge)) {
      if (badge === '고도리') addEvent(state, 'godori', playerId, '고도리!', '고도리!');
      else if (badge === '홍단') addEvent(state, 'hongdan', playerId, '홍단!', '홍단!');
      else if (badge === '청단') addEvent(state, 'cheongdan', playerId, '청단!', '청단!');
      else if (badge === '초단') addEvent(state, 'chodan', playerId, '초단!', '초단!');
    }
  }
}

function concludeTurnAfterResolution(
  state: GameState,
  playerId: number,
  prevBadges: Set<string>,
  turnVisual: {
    handCard: Card | null;
    deckCard: Card | null;
    capturedCards: Card[];
    stolenPiCount: number;
    highlightBanner: string | null;
  }
): GameState {
  state.turnCount += 1;
  state.lastTurn = {
    playerId,
    ...turnVisual,
    timestamp: state.turnCount,
  };

  // Check 3-ppuk instant win
  const player = state.players[playerId];
  if (state.rules.threePpukInstantWin && player.ppukCount >= 3) {
    addEvent(state, 'three_ppuk_win', playerId, '쓰리뻑 승리!', '쓰리뻑 승리!');
    state.lastTurn.highlightBanner = '쓰리뻑 즉시 승리!';
    finalizeWin(state, playerId, 'three_ppuk');
    return state;
  }

  // Check floor sweep (싹쓸이) if floor is empty and not the very last turn
  const everyoneEmpty = state.players.every(
    (p) => p.hand.length === 0 && p.bombPassTokens === 0
  );
  if (
    state.floor.length === 0 &&
    turnVisual.capturedCards.length > 0 &&
    !everyoneEmpty &&
    state.deck.length > 0
  ) {
    addEvent(state, 'ssakseuri', playerId, '싹쓸이!', '싹쓸이!');
    const stolen = stealPiFromOpponents(state, playerId, 1);
    state.lastTurn.stolenPiCount += stolen.length;
    state.lastTurn.highlightBanner = state.lastTurn.highlightBanner
      ? `${state.lastTurn.highlightBanner} · 싹쓸이!`
      : '싹쓸이!';
  }

  checkJokboAnnouncements(state, playerId, prevBadges);

  // Check scoring for Go/Stop
  const score = calculateScore(player);
  const target = getTargetScore(state.rules);
  const canScore = score.baseScore >= target && score.baseScore > player.lastGoScore;

  if (canScore) {
    const hasMovesLeft = player.hand.length > 0 || player.bombPassTokens > 0;
    if (!hasMovesLeft || state.deck.length === 0) {
      // Final turn: automatic Stop!
      addEvent(state, 'stop', playerId, '스톱!', '스톱!');
      finalizeWin(state, playerId, 'win');
      return state;
    }
    state.phase = 'choose_gostop';
    return state;
  }

  // Check Nagari (all hands and bomb tokens exhausted)
  if (everyoneEmpty || state.deck.length === 0) {
    // Only Nagari when next player cannot play or all players finished
    const nextIdx = (playerId + 1) % state.players.length;
    const nextPlayer = state.players[nextIdx];
    const nextHasMove = nextPlayer.hand.length > 0 || nextPlayer.bombPassTokens > 0;
    if (everyoneEmpty || !nextHasMove) {
      addEvent(state, 'nagari', playerId, '나가리! (무승부)', '나가리!');
      state.roundResult = {
        type: 'nagari',
        winnerId: null,
        winnerName: null,
        scoreBreakdown: null,
        payouts: [],
        totalWonPoints: 0,
        totalWonAmount: 0,
        nagariMultiplierApplied: state.nagariMultiplier,
        summary: '승부가 나지 않아 나가리! 다음 판 배수가 올라갑니다.',
      };
      state.phase = 'round_over';
      return state;
    }
  }

  // Advance to next player who has cards or bomb tokens
  advanceTurn(state);
  return state;
}

function advanceTurn(state: GameState): void {
  const count = state.players.length;
  for (let step = 1; step <= count; step++) {
    const next = (state.currentPlayerIndex + step) % count;
    const p = state.players[next];
    if (p.hand.length > 0 || p.bombPassTokens > 0) {
      state.currentPlayerIndex = next;
      state.phase = 'playing';
      return;
    }
  }
  // Fallback Nagari if nobody has moves
  state.roundResult = {
    type: 'nagari',
    winnerId: null,
    winnerName: null,
    scoreBreakdown: null,
    payouts: [],
    totalWonPoints: 0,
    totalWonAmount: 0,
    nagariMultiplierApplied: state.nagariMultiplier,
    summary: '승부가 나지 않아 나가리!',
  };
  state.phase = 'round_over';
}

/**
 * Play a bonus card directly from hand: goes to captured Pi, draws replacement card from deck,
 * and player keeps their turn!
 */
export function playBonusCardFromHand(state: GameState, cardId: string): GameState {
  if (state.phase !== 'playing') return state;
  const next = cloneState(state);
  const playerId = next.currentPlayerIndex;
  const player = next.players[playerId];
  const idx = player.hand.findIndex((c) => c.id === cardId);
  if (idx === -1) return state;
  const card = player.hand[idx];
  if (card.kind !== 'bonus') return state;

  player.hand.splice(idx, 1);
  player.captured.pi.push(card);
  addEvent(next, 'bonus', playerId, `보너스패 사용! (${card.name})`, '보너스!');

  // Steal 1 pi from opponents? In standard Matgo, playing bonus from hand draws 1 replacement card
  // and steals 1 pi from opponent! (Let's steal 1 pi if opponent has pi — classic fun Matgo feel!)
  const stolen = stealPiFromOpponents(next, playerId, 1);

  if (next.deck.length > 0) {
    const replacement = next.deck.shift()!;
    player.hand = sortHand([...player.hand, replacement]);
  }

  next.lastTurn = {
    playerId,
    handCard: card,
    deckCard: null,
    capturedCards: [card],
    stolenPiCount: stolen.length,
    highlightBanner: `보너스패 ${card.piValue}피!`,
    timestamp: ++next.turnCount,
  };

  return next;
}

/**
 * Play a Bomb (3 cards of same month in hand + 1 on floor).
 * Captures all 4, gives 2 bombPassTokens, +1 bombCount, steals 1 pi, then flips 1 deck card!
 */
export function playBomb(state: GameState, month: number): GameState {
  if (state.phase !== 'playing') return state;
  const playerId = state.currentPlayerIndex;
  if (!canPlayBomb(state, playerId, month)) return state;

  const next = cloneState(state);
  const player = next.players[playerId];
  const prevBadges = new Set(calculateScore(player).badges);

  const handCards = player.hand.filter((c) => c.month === month);
  player.hand = player.hand.filter((c) => c.month !== month);
  const floorCardIdx = next.floor.findIndex((c) => c.month === month);
  const [floorCard] = next.floor.splice(floorCardIdx, 1);

  const capturedCards: Card[] = [...handCards, floorCard];
  addCardsToCaptured(player, capturedCards);
  player.bombCount += 1;
  player.bombPassTokens += 2;

  addEvent(next, 'bomb', playerId, `폭탄! (${month}월)`, '폭탄!');
  const stolen = stealPiFromOpponents(next, playerId, 1);

  // Now flip 1 card from deck as normal
  const { deckCard, bonusCards } = drawFromDeck(next, playerId);
  capturedCards.push(...bonusCards);

  if (!deckCard) {
    return concludeTurnAfterResolution(next, playerId, prevBadges, {
      handCard: handCards[0],
      deckCard: null,
      capturedCards,
      stolenPiCount: stolen.length,
      highlightBanner: '폭탄!',
    });
  }

  return resolveDeckCardOnly(next, playerId, prevBadges, {
    handCard: handCards[0],
    deckCard,
    alreadyCaptured: capturedCards,
    alreadyStolenCount: stolen.length,
    banner: '폭탄!',
    wasBomb: true,
    wasBombPass: false,
  });
}

/**
 * Use an empty bomb pass token (폭탄패): skips playing a hand card, flips 1 card from deck.
 */
export function playBombPass(state: GameState): GameState {
  if (state.phase !== 'playing') return state;
  const playerId = state.currentPlayerIndex;
  if (state.players[playerId].bombPassTokens <= 0) return state;

  const next = cloneState(state);
  const player = next.players[playerId];
  const prevBadges = new Set(calculateScore(player).badges);
  player.bombPassTokens -= 1;

  const { deckCard, bonusCards } = drawFromDeck(next, playerId);
  if (!deckCard) {
    return concludeTurnAfterResolution(next, playerId, prevBadges, {
      handCard: null,
      deckCard: null,
      capturedCards: [...bonusCards],
      stolenPiCount: 0,
      highlightBanner: null,
    });
  }

  return resolveDeckCardOnly(next, playerId, prevBadges, {
    handCard: null,
    deckCard,
    alreadyCaptured: [...bonusCards],
    alreadyStolenCount: 0,
    banner: null,
    wasBomb: false,
    wasBombPass: true,
  });
}

function resolveDeckCardOnly(
  state: GameState,
  playerId: number,
  prevBadges: Set<string>,
  ctx: {
    handCard: Card | null;
    deckCard: Card;
    alreadyCaptured: Card[];
    alreadyStolenCount: number;
    banner: string | null;
    wasBomb: boolean;
    wasBombPass: boolean;
  }
): GameState {
  const player = state.players[playerId];
  const matches = state.floor.filter((c) => c.month === ctx.deckCard.month);
  let banner = ctx.banner;
  let stolenCount = ctx.alreadyStolenCount;
  const captured = [...ctx.alreadyCaptured];

  if (matches.length === 0) {
    state.floor.push(ctx.deckCard);
  } else if (matches.length === 1) {
    state.floor = state.floor.filter((c) => c.id !== matches[0].id);
    const won = [ctx.deckCard, matches[0]];
    addCardsToCaptured(player, won);
    captured.push(...won);
  } else if (matches.length === 3) {
    // Ate a 3-card Ppuk stack with the flipped deck card!
    const ids = new Set(matches.map((m) => m.id));
    state.floor = state.floor.filter((c) => !ids.has(c.id));
    const won = [ctx.deckCard, ...matches];
    addCardsToCaptured(player, won);
    captured.push(...won);
    const isSelfPpuk = state.ppukOwners[ctx.deckCard.month] === playerId;
    delete state.ppukOwners[ctx.deckCard.month];
    const stealAmt = isSelfPpuk ? 2 : 1;
    const label = isSelfPpuk ? '자뻑 먹기!' : '뻑 먹기!';
    addEvent(state, isSelfPpuk ? 'self_ppuk_eat' : 'eat_ppuk', playerId, label, label);
    banner = banner ? `${banner} · ${label}` : label;
    stolenCount += stealPiFromOpponents(state, playerId, stealAmt).length;
  } else if (matches.length === 2) {
    if (areFloorChoicesIdentical(matches)) {
      const picked = matches[0];
      state.floor = state.floor.filter((c) => c.id !== picked.id);
      const won = [ctx.deckCard, picked];
      addCardsToCaptured(player, won);
      captured.push(...won);
    } else {
      state.phase = 'choose_floor';
      state.pendingFloorSelection = {
        stage: 'deck',
        sourceCard: ctx.deckCard,
        matchingCards: matches,
        handCard: ctx.handCard ?? ctx.deckCard,
        handCapturedIds: captured.map((c) => c.id),
        handMatchedCount: 0,
        handLeftOnFloorId: null,
        deckCard: ctx.deckCard,
        bonusFlippedDuringTurn: [],
        wasBomb: ctx.wasBomb,
        wasBombPass: ctx.wasBombPass,
      };
      return state;
    }
  }

  return concludeTurnAfterResolution(state, playerId, prevBadges, {
    handCard: ctx.handCard,
    deckCard: ctx.deckCard,
    capturedCards: captured,
    stolenPiCount: stolenCount,
    highlightBanner: banner,
  });
}

/**
 * Play a regular card from the active player's hand.
 * If `declareShake` is undefined and the player holds 3 of this month with 0 on floor
 * and is human, enters `choose_shake` phase so they can opt in/out of 흔들기.
 */
export function playHandCard(
  state: GameState,
  cardId: string,
  declareShake?: boolean
): GameState {
  if (state.phase !== 'playing' && state.phase !== 'choose_shake') return state;
  const playerId = state.currentPlayerIndex;
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return state;

  if (card.kind === 'bonus') {
    return playBonusCardFromHand(state, cardId);
  }

  // Check shake opportunity (3 of same month in hand, 0 on floor)
  if (
    declareShake === undefined &&
    !player.isAI &&
    canShakeMonth(state, playerId, card.month)
  ) {
    const next = cloneState(state);
    next.phase = 'choose_shake';
    next.pendingShake = {
      card,
      monthCards: player.hand.filter((c) => c.month === card.month),
    };
    return next;
  }

  const next = cloneState(state);
  next.phase = 'playing';
  next.pendingShake = null;

  const activePlayer = next.players[playerId];
  const prevBadges = new Set(calculateScore(activePlayer).badges);

  if (declareShake && canShakeMonth(next, playerId, card.month)) {
    activePlayer.shakeCount += 1;
    addEvent(next, 'shake', playerId, `흔들기! (${card.month}월)`, '흔들기!');
  }

  // Remove handCard from hand
  activePlayer.hand = activePlayer.hand.filter((c) => c.id !== card.id);
  const handMatches = next.floor.filter((c) => c.month === card.month);

  // Flip deck card immediately to evaluate Jjok / Ppuk / Tdadak accurately!
  const { deckCard, bonusCards } = drawFromDeck(next, playerId);
  const capturedCards: Card[] = [...bonusCards];
  let stolenCount = 0;
  let banner: string | null = declareShake ? '흔들기!' : null;

  // Case A: Same month flipped from deck as handCard!
  if (deckCard && deckCard.month === card.month) {
    if (handMatches.length === 0) {
      // 쪽 (Jjok)!
      const won = [card, deckCard];
      addCardsToCaptured(activePlayer, won);
      capturedCards.push(...won);
      addEvent(next, 'jjok', playerId, '쪽!', '쪽!');
      banner = banner ? `${banner} · 쪽!` : '쪽!';
      stolenCount += stealPiFromOpponents(next, playerId, 1).length;
      return concludeTurnAfterResolution(next, playerId, prevBadges, {
        handCard: card,
        deckCard,
        capturedCards,
        stolenPiCount: stolenCount,
        highlightBanner: banner,
      });
    }
    if (handMatches.length === 1) {
      // 뻑 (Ppuk / 설사)!
      next.floor.push(card, deckCard);
      activePlayer.ppukCount += 1;
      next.ppukOwners[card.month] = playerId;
      addEvent(
        next,
        'ppuk',
        playerId,
        `뻑! (${activePlayer.ppukCount}뻑)`,
        activePlayer.ppukCount === 3 ? '쓰리뻑!' : '뻑!'
      );
      banner = `뻑! (${activePlayer.ppukCount}뻑)`;
      return concludeTurnAfterResolution(next, playerId, prevBadges, {
        handCard: card,
        deckCard,
        capturedCards,
        stolenPiCount: stolenCount,
        highlightBanner: banner,
      });
    }
    if (handMatches.length === 2) {
      // 따닥 (Tdadak)! Captures all 4 cards + steals 1 pi
      const matchIds = new Set(handMatches.map((m) => m.id));
      next.floor = next.floor.filter((c) => !matchIds.has(c.id));
      const won = [card, deckCard, ...handMatches];
      addCardsToCaptured(activePlayer, won);
      capturedCards.push(...won);
      addEvent(next, 'tdadak', playerId, '따닥!', '따닥!');
      banner = banner ? `${banner} · 따닥!` : '따닥!';
      stolenCount += stealPiFromOpponents(next, playerId, 1).length;
      return concludeTurnAfterResolution(next, playerId, prevBadges, {
        handCard: card,
        deckCard,
        capturedCards,
        stolenPiCount: stolenCount,
        highlightBanner: banner,
      });
    }
  }

  // Case B: Deck card is a different month (or deck is empty)
  // Step 1: Resolve hand card on floor
  if (handMatches.length === 0) {
    next.floor.push(card);
  } else if (handMatches.length === 1) {
    next.floor = next.floor.filter((c) => c.id !== handMatches[0].id);
    const won = [card, handMatches[0]];
    addCardsToCaptured(activePlayer, won);
    capturedCards.push(...won);
  } else if (handMatches.length === 3) {
    // Ate a 3-card Ppuk stack!
    const ids = new Set(handMatches.map((m) => m.id));
    next.floor = next.floor.filter((c) => !ids.has(c.id));
    const won = [card, ...handMatches];
    addCardsToCaptured(activePlayer, won);
    capturedCards.push(...won);
    const isSelfPpuk = next.ppukOwners[card.month] === playerId;
    delete next.ppukOwners[card.month];
    const stealAmt = isSelfPpuk ? 2 : 1;
    const label = isSelfPpuk ? '자뻑 먹기!' : '뻑 먹기!';
    addEvent(next, isSelfPpuk ? 'self_ppuk_eat' : 'eat_ppuk', playerId, label, label);
    banner = banner ? `${banner} · ${label}` : label;
    stolenCount += stealPiFromOpponents(next, playerId, stealAmt).length;
  } else if (handMatches.length === 2) {
    if (areFloorChoicesIdentical(handMatches)) {
      const picked = handMatches[0];
      next.floor = next.floor.filter((c) => c.id !== picked.id);
      const won = [card, picked];
      addCardsToCaptured(activePlayer, won);
      capturedCards.push(...won);
    } else {
      // Wait for player/AI to pick one of the 2 floor cards
      next.phase = 'choose_floor';
      next.pendingFloorSelection = {
        stage: 'hand',
        sourceCard: card,
        matchingCards: handMatches,
        handCard: card,
        handCapturedIds: capturedCards.map((c) => c.id),
        handMatchedCount: 2,
        handLeftOnFloorId: null,
        deckCard,
        bonusFlippedDuringTurn: bonusCards,
        wasBomb: false,
        wasBombPass: false,
      };
      return next;
    }
  }

  // Step 2: Resolve deck card on floor
  if (!deckCard) {
    return concludeTurnAfterResolution(next, playerId, prevBadges, {
      handCard: card,
      deckCard: null,
      capturedCards,
      stolenPiCount: stolenCount,
      highlightBanner: banner,
    });
  }

  return resolveDeckCardOnly(next, playerId, prevBadges, {
    handCard: card,
    deckCard,
    alreadyCaptured: capturedCards,
    alreadyStolenCount: stolenCount,
    banner,
    wasBomb: false,
    wasBombPass: false,
  });
}

/**
 * Resolve `choose_floor` phase when player or AI picks one of the 2 matching floor cards.
 */
export function selectFloorCard(state: GameState, targetFloorCardId: string): GameState {
  if (state.phase !== 'choose_floor' || !state.pendingFloorSelection) return state;
  const pending: FloorSelectionPending = state.pendingFloorSelection;
  const chosen = pending.matchingCards.find((c) => c.id === targetFloorCardId);
  if (!chosen) return state;

  const next = cloneState(state);
  const playerId = next.currentPlayerIndex;
  const player = next.players[playerId];
  const prevBadges = new Set(calculateScore(player).badges);

  next.phase = 'playing';
  next.pendingFloorSelection = null;

  // Capture sourceCard + chosen
  next.floor = next.floor.filter((c) => c.id !== chosen.id);
  const wonNow = [pending.sourceCard, chosen];
  addCardsToCaptured(player, wonNow);

  if (pending.stage === 'hand') {
    const capturedSoFar = [...pending.bonusFlippedDuringTurn, ...wonNow];
    if (!pending.deckCard) {
      return concludeTurnAfterResolution(next, playerId, prevBadges, {
        handCard: pending.handCard,
        deckCard: null,
        capturedCards: capturedSoFar,
        stolenPiCount: 0,
        highlightBanner: null,
      });
    }
    return resolveDeckCardOnly(next, playerId, prevBadges, {
      handCard: pending.handCard,
      deckCard: pending.deckCard,
      alreadyCaptured: capturedSoFar,
      alreadyStolenCount: 0,
      banner: null,
      wasBomb: pending.wasBomb,
      wasBombPass: pending.wasBombPass,
    });
  }

  // stage === 'deck'
  return concludeTurnAfterResolution(next, playerId, prevBadges, {
    handCard: pending.wasBombPass ? null : pending.handCard,
    deckCard: pending.deckCard,
    capturedCards: wonNow,
    stolenPiCount: 0,
    highlightBanner: pending.wasBomb ? '폭탄!' : null,
  });
}

export function resolveShakeChoice(state: GameState, shouldShake: boolean): GameState {
  if (state.phase !== 'choose_shake' || !state.pendingShake) return state;
  const cardId = state.pendingShake.card.id;
  return playHandCard(state, cardId, shouldShake);
}

export function chooseGoOrStop(state: GameState, decision: 'go' | 'stop'): GameState {
  if (state.phase !== 'choose_gostop') return state;
  const next = cloneState(state);
  const playerId = next.currentPlayerIndex;
  const player = next.players[playerId];
  const score = calculateScore(player);

  if (decision === 'stop') {
    addEvent(next, 'stop', playerId, '스톱!', '스톱!');
    finalizeWin(next, playerId, 'win');
    return next;
  }

  // GO!
  player.goCount += 1;
  player.lastGoScore = score.baseScore;
  const goVoice =
    player.goCount === 1
      ? '원고!'
      : player.goCount === 2
        ? '투고!'
        : player.goCount === 3
          ? '쓰리고!'
          : player.goCount === 4
            ? '포고!'
            : `${player.goCount}고!`;
  addEvent(next, 'go', playerId, `${player.goCount}고!`, goVoice);
  if (next.lastTurn) {
    next.lastTurn.highlightBanner = goVoice;
  }

  advanceTurn(next);
  return next;
}

export function setPlayerGukjinMode(
  state: GameState,
  playerId: number,
  mode: GukjinMode
): GameState {
  const next = cloneState(state);
  next.players[playerId].gukjinMode = mode;
  return next;
}
