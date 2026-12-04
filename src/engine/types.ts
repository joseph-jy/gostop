export type GameMode = 'matgo' | 'gostop';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameSpeed = 'slow' | 'normal' | 'fast';

export type CardKind = 'gwang' | 'yeol' | 'tti' | 'pi' | 'bonus';
export type TtiType = 'hongdan' | 'cheongdan' | 'chodan' | 'bi';

export interface Card {
  id: string;
  /** 1..12 for normal Hwatu months, 0 for bonus cards */
  month: number;
  kind: CardKind;
  name: string;
  /** Pi count when scored as Pi (1, 2, or 3) */
  piValue: number;
  /** 0..3 index within a month */
  variant: number;
  biGwang?: boolean;
  godori?: boolean;
  ttiType?: TtiType;
  /** 9월 국진: can be scored as either Yeol (1) or Ssang-Pi (2) */
  gukjin?: boolean;
}

export interface GameRules {
  mode: GameMode;
  useBonusCards: boolean;
  threePpukInstantWin: boolean;
  useGwangBak: boolean;
  usePiBak: boolean;
  useMeongBak: boolean;
  useGoBak: boolean;
  useNagari: boolean;
  pointValue: number;
}

export const DEFAULT_RULES_MATGO: GameRules = {
  mode: 'matgo',
  useBonusCards: true,
  threePpukInstantWin: true,
  useGwangBak: true,
  usePiBak: true,
  useMeongBak: true,
  useGoBak: true,
  useNagari: true,
  pointValue: 100,
};

export const DEFAULT_RULES_GOSTOP: GameRules = {
  mode: 'gostop',
  useBonusCards: false,
  threePpukInstantWin: true,
  useGwangBak: true,
  usePiBak: true,
  useMeongBak: true,
  useGoBak: true,
  useNagari: true,
  pointValue: 100,
};

export type GukjinMode = 'auto' | 'yeol' | 'pi';

export interface CapturedPile {
  gwang: Card[];
  yeol: Card[];
  tti: Card[];
  pi: Card[];
}

export interface PlayerState {
  id: number;
  name: string;
  isAI: boolean;
  hand: Card[];
  /** Number of empty "폭탄패" tokens allowing a flip-only turn */
  bombPassTokens: number;
  captured: CapturedPile;
  goCount: number;
  lastGoScore: number;
  shakeCount: number;
  bombCount: number;
  ppukCount: number;
  gukjinMode: GukjinMode;
  money: number;
}

export interface ScoreBreakdown {
  total: number;
  baseScore: number;
  gwangScore: number;
  gwangLabel: string | null;
  yeolScore: number;
  godoriBonus: number;
  ttiScore: number;
  hongdanBonus: number;
  cheongdanBonus: number;
  chodanBonus: number;
  piScore: number;
  piCount: number;
  yeolCount: number;
  ttiCount: number;
  gwangCount: number;
  goBonus: number;
  goMultiplier: number;
  gukjinAsPi: boolean;
  badges: string[];
}

export type GameEventType =
  | 'play'
  | 'flip'
  | 'capture'
  | 'bonus'
  | 'jjok'
  | 'ppuk'
  | 'eat_ppuk'
  | 'self_ppuk_eat'
  | 'tdadak'
  | 'ssakseuri'
  | 'bomb'
  | 'shake'
  | 'chongtong'
  | 'three_ppuk_win'
  | 'go'
  | 'stop'
  | 'nagari'
  | 'steal_pi'
  | 'godori'
  | 'hongdan'
  | 'cheongdan'
  | 'chodan';

export interface GameEvent {
  id: number;
  type: GameEventType;
  playerId: number;
  label: string;
  voiceText?: string;
  detail?: string;
}

export interface FloorSelectionPending {
  stage: 'hand' | 'deck';
  sourceCard: Card;
  matchingCards: Card[];
  /** For resuming turn after selection */
  handCard: Card;
  /** Already flipped deck card (if stage === 'deck' or pre-checked) */
  deckCard: Card | null;
  /** Turn progress carried across the choice so the turn concludes as if uninterrupted */
  prevBadges: string[];
  capturedSoFar: Card[];
  stolenSoFar: number;
  bannerSoFar: string | null;
  wasBomb: boolean;
  wasBombPass: boolean;
}

export interface ShakePending {
  card: Card;
  monthCards: Card[];
}

export interface LoserPayout {
  loserId: number;
  loserName: string;
  basePoints: number;
  multiplier: number;
  reasons: string[];
  finalPoints: number;
  amount: number;
  paidById: number; // differs from loserId if Go-Bak (독박) applies in 3P
}

export interface RoundResult {
  type: 'win' | 'nagari' | 'chongtong' | 'three_ppuk';
  winnerId: number | null;
  winnerName: string | null;
  scoreBreakdown: ScoreBreakdown | null;
  payouts: LoserPayout[];
  totalWonPoints: number;
  totalWonAmount: number;
  nagariMultiplierApplied: number;
  summary: string;
}

export type TurnPhase =
  | 'playing'
  | 'choose_shake'
  | 'choose_floor'
  | 'choose_gostop'
  | 'round_over';

export interface LastTurnVisual {
  playerId: number;
  handCard: Card | null;
  deckCard: Card | null;
  capturedCards: Card[];
  stolenPiCount: number;
  highlightBanner: string | null;
  timestamp: number;
}

export interface GameState {
  rules: GameRules;
  difficulty: Difficulty;
  roundNumber: number;
  dealerIndex: number;
  nagariMultiplier: number;
  phase: TurnPhase;
  currentPlayerIndex: number;
  players: PlayerState[];
  floor: Card[];
  /** Tracks which player created a 3-card ppuk stack for a given month */
  ppukOwners: Record<number, number>;
  deck: Card[];
  pendingFloorSelection: FloorSelectionPending | null;
  pendingShake: ShakePending | null;
  events: GameEvent[];
  nextEventId: number;
  lastTurn: LastTurnVisual | null;
  roundResult: RoundResult | null;
  turnCount: number;
}
