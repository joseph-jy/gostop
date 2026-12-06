import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CapturedStrip } from './components/CapturedStrip';
import { DeckStack } from './components/DeckStack';
import { HwatuCard } from './components/HwatuCard';
import {
  FloorSelectModal,
  GoStopModal,
  JokboGuideModal,
  RoundResultModal,
  SettingsModal,
  ShakeModal,
} from './components/Modals';
import {
  DeckFlipAnim,
  FlyingCardAnim,
  ImpactBurstAnim,
  TurnAnimationLayer,
} from './components/TurnAnimationLayer';
import { decideAIMove, executeAIAction } from './engine/ai';
import {
  canShakeMonth,
  chooseGoOrStop,
  getAvailableBombMonths,
  playBomb,
  playBombPass,
  playHandCard,
  resolveShakeChoice,
  selectFloorCard,
  setPlayerGukjinMode,
  startNewRound,
} from './engine/rules';
import { calculateScore, getTargetScore } from './engine/scoring';
import { Card, Difficulty, GameMode, GameSpeed, GameState } from './engine/types';
import {
  AppSettings,
  DEFAULT_STATS,
  getSpeedDelayMs,
  loadSettings,
  loadStats,
  PlayerStats,
  saveSettings,
  saveStats,
} from './storage/persistence';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '초급 (편하게)',
  medium: '중급 (재밌게)',
  hard: '고수 (진지하게)',
};

const SPEED_LABELS = {
  slow: '느리게',
  normal: '보통',
  fast: '빠르게',
} as const;

function getAnimScale(speed: GameSpeed): number {
  if (speed === 'fast') return 0.68;
  if (speed === 'slow') return 1.35;
  return 1.0;
}

interface Point {
  x: number;
  y: number;
}

type FloorSlotId =
  | 'L2T'
  | 'L1T'
  | 'L0T'
  | 'L2B'
  | 'L1B'
  | 'L0B'
  | 'R0T'
  | 'R1T'
  | 'R2T'
  | 'R0B'
  | 'R1B'
  | 'R2B';

const LEFT_WING_SLOTS: FloorSlotId[] = ['L2T', 'L1T', 'L0T', 'L2B', 'L1B', 'L0B'];
const RIGHT_WING_SLOTS: FloorSlotId[] = ['R0T', 'R1T', 'R2T', 'R0B', 'R1B', 'R2B'];
const SLOT_FILL_ORDER: FloorSlotId[] = [
  'L0T',
  'R0T',
  'L0B',
  'R0B',
  'L1T',
  'R1T',
  'L1B',
  'R1B',
  'L2T',
  'R2T',
  'L2B',
  'R2B',
];

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [selectedMode, setSelectedMode] = useState<GameMode>('matgo');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [calloutText, setCalloutText] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // Hangame-style turn animation states
  const [isAnimating, setIsAnimating] = useState(false);
  const [flyingCards, setFlyingCards] = useState<FlyingCardAnim[]>([]);
  const [deckFlip, setDeckFlip] = useState<DeckFlipAnim | null>(null);
  const [impactBursts, setImpactBursts] = useState<ImpactBurstAnim[]>([]);
  const [hiddenHandIds, setHiddenHandIds] = useState<Set<string>>(() => new Set());
  const [hiddenFloorIds, setHiddenFloorIds] = useState<Set<string>>(() => new Set());
  const [impactFloorMonth, setImpactFloorMonth] = useState<number | null>(null);
  const [tableShake, setTableShake] = useState<'none' | 'normal' | 'heavy'>('none');
  const [deckLifting, setDeckLifting] = useState(false);
  const [deckConsumedPreview, setDeckConsumedPreview] = useState(0);

  const tableRef = useRef<HTMLElement | null>(null);
  const slotMapRef = useRef<Map<number, FloorSlotId>>(new Map());
  const slotRoundKeyRef = useRef<string>('');
  const animSessionRef = useRef<number>(0);
  const animUidRef = useRef<number>(1);
  const lastEventIdRef = useRef<number>(0);
  const recordedRoundRef = useRef<number>(-1);
  const calloutTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const nextUid = () => `a_${animUidRef.current++}`;

  const clearAnimations = useCallback(() => {
    animSessionRef.current += 1;
    setIsAnimating(false);
    setFlyingCards([]);
    setDeckFlip(null);
    setImpactBursts([]);
    setHiddenHandIds(new Set());
    setHiddenFloorIds(new Set());
    setImpactFloorMonth(null);
    setTableShake('none');
    setDeckLifting(false);
    setDeckConsumedPreview(0);
  }, []);

  useEffect(() => {
    return () => {
      animSessionRef.current += 1;
      if (calloutTimerRef.current) window.clearTimeout(calloutTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  // Sync sound engine settings & save settings
  useEffect(() => {
    soundEngine.sfxEnabled = settings.sfxEnabled;
    soundEngine.voiceEnabled = settings.voiceEnabled;
    saveSettings(settings);
  }, [settings]);

  // Save stats
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const showCallout = useCallback((text: string) => {
    setCalloutText(text);
    if (calloutTimerRef.current) {
      window.clearTimeout(calloutTimerRef.current);
    }
    calloutTimerRef.current = window.setTimeout(() => {
      setCalloutText(null);
    }, 1500);
  }, []);

  const triggerTableShake = useCallback((level: 'normal' | 'heavy') => {
    setTableShake('none');
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    window.requestAnimationFrame(() => {
      setTableShake(level);
      shakeTimerRef.current = window.setTimeout(() => {
        setTableShake('none');
      }, level === 'heavy' ? 360 : 220);
    });
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, text: string, variant: ImpactBurstAnim['variant']) => {
      const key = nextUid();
      setImpactBursts((prev) => [...prev, { key, x, y, text, variant }]);
      window.setTimeout(() => {
        setImpactBursts((prev) => prev.filter((b) => b.key !== key));
      }, 650);
    },
    []
  );

  // Measure DOM coordinates relative to .felt-table
  const getRelCenter = useCallback((selector: string): Point | null => {
    const table = tableRef.current;
    if (!table) return null;
    const el = table.querySelector(selector);
    if (!el) return null;
    const tRect = table.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      x: r.left - tRect.left + r.width / 2,
      y: r.top - tRect.top + r.height / 2,
    };
  }, []);

  const getDeckPos = useCallback((): Point => {
    return (
      getRelCenter('[data-deck-top]') ??
      getRelCenter('[data-deck-stack]') ?? { x: 480, y: 240 }
    );
  }, [getRelCenter]);

  const getFloorMonthPos = useCallback(
    (month: number): Point | null => {
      return getRelCenter(`[data-floor-month="${month}"]`);
    },
    [getRelCenter]
  );

  const getOpenFloorPos = useCallback(
    (slotIndex = 0): Point => {
      const table = tableRef.current;
      if (!table) return { x: 460 + slotIndex * 84, y: 260 };

      const emptySlotCenters: Point[] = [];
      for (const slotId of SLOT_FILL_ORDER) {
        const el = table.querySelector(`[data-floor-slot="${slotId}"][data-floor-slot-empty="true"]`);
        if (el) {
          const tRect = table.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          emptySlotCenters.push({
            x: r.left - tRect.left + r.width / 2,
            y: r.top - tRect.top + r.height / 2,
          });
        }
      }
      if (emptySlotCenters.length > 0) {
        return emptySlotCenters[Math.min(slotIndex, emptySlotCenters.length - 1)];
      }

      const floorArea = table.querySelector('[data-floor-area]');
      if (!floorArea) return { x: 460 + slotIndex * 84, y: 260 };
      const tRect = table.getBoundingClientRect();
      const fRect = floorArea.getBoundingClientRect();
      return {
        x: fRect.left - tRect.left + fRect.width / 2 + (slotIndex % 2 === 0 ? -120 : 120),
        y: fRect.top - tRect.top + fRect.height / 2,
      };
    },
    []
  );

  const getHandOrigin = useCallback(
    (playerId: number, cardId?: string): Point => {
      if (playerId === 0 && cardId) {
        const cardPos = getRelCenter(`[data-hand-card-id="${cardId}"]`);
        if (cardPos) return cardPos;
      }
      if (playerId === 0) {
        const handCenter = getRelCenter('.human-hand');
        if (handCenter) return handCenter;
      } else {
        const opp = getRelCenter(`[data-opponent-id="${playerId}"]`);
        if (opp) return { x: opp.x, y: opp.y + 18 };
      }
      return { x: 420, y: playerId === 0 ? 540 : 80 };
    },
    [getRelCenter]
  );

  const getCaptureDest = useCallback(
    (playerId: number): Point => {
      const pos = getRelCenter(`[data-captured-player="${playerId}"]`);
      if (pos) return pos;
      return getHandOrigin(playerId);
    },
    [getRelCenter, getHandOrigin]
  );

  /**
   * Multi-stage Hangame Matgo turn choreography:
   * 1) Hand card arc-throw & 탁! impact slam (with burst + shockwave + micro table shake)
   * 2) Center deck 3D flip (rotateY 0 -> 180deg) with dramatic reveal pause
   * 3) Flipped deck card strike onto floor (쪽 / 따닥 / 뻑 / 짝!)
   * 4) Matched cards sweep together into the player's captured strip
   * 5) Commit pure engine `finalState`
   */
  const runTurnChoreography = useCallback(
    async (
      prevState: GameState,
      finalState: GameState,
      meta: {
        playerId: number;
        handCards: Card[];
        isBomb?: boolean;
        isBonusHand?: boolean;
        pauseAfterHand?: boolean;
        resumeFromFloorChoice?: {
          chosenCard: Card;
          sourceCard: Card;
          stage: 'hand' | 'deck';
          deckCard: Card | null;
        };
      }
    ) => {
      const session = ++animSessionRef.current;
      const alive = () => animSessionRef.current === session;
      const wait = (ms: number) =>
        new Promise<void>((resolve) => window.setTimeout(resolve, Math.max(16, Math.round(ms))));

      const scale = getAnimScale(settings.speed);
      const { playerId, handCards, isBomb, isBonusHand, pauseAfterHand, resumeFromFloorChoice } =
        meta;

      setIsAnimating(true);
      setHoveredMonth(null);

      const deckPos = getDeckPos();
      const captureDest = getCaptureDest(playerId);
      const prevMaxEventId = prevState.events.length
        ? prevState.events[prevState.events.length - 1].id
        : 0;
      const newEvents = finalState.events.filter((e) => e.id > prevMaxEventId);

      const isJjok = newEvents.some((e) => e.type === 'jjok');
      const isPpuk = newEvents.some((e) => e.type === 'ppuk');
      const isTdadak = newEvents.some((e) => e.type === 'tdadak');
      const isEatPpuk = newEvents.some(
        (e) => e.type === 'eat_ppuk' || e.type === 'self_ppuk_eat'
      );

      // Special fast path: Bonus card played directly from hand
      if (isBonusHand && handCards.length === 1) {
        const bonusCard = handCards[0];
        const origin = getHandOrigin(playerId, bonusCard.id);
        setHiddenHandIds(new Set([bonusCard.id]));
        const dur = 240 * scale;
        setFlyingCards([
          {
            key: nextUid(),
            card: bonusCard,
            fromX: origin.x,
            fromY: origin.y,
            toX: captureDest.x,
            toY: captureDest.y,
            durationMs: dur,
            tiltDeg: 0,
            mode: 'throw_match',
            zIndex: 65,
          },
        ]);
        soundEngine.playMatchSlap(false);
        await wait(dur * 0.85);
        if (!alive()) return;
        spawnBurst(captureDest.x, captureDest.y, `+${bonusCard.piValue}피!`, 'bonus');

        // Brief replacement card flip from deck
        const prevHandIds = new Set(prevState.players[playerId].hand.map((c) => c.id));
        const drawnReplacement = finalState.players[playerId].hand.find(
          (c) => !prevHandIds.has(c.id)
        );
        if (drawnReplacement) {
          const liveDeckPos = getDeckPos();
          setDeckLifting(true);
          if (prevState.deck.length > finalState.deck.length) {
            setDeckConsumedPreview(1);
          }
          soundEngine.playFlip();
          const fDur = 210 * scale;
          setFlyingCards([
            {
              key: nextUid(),
              card: drawnReplacement,
              fromX: liveDeckPos.x,
              fromY: liveDeckPos.y,
              toX: origin.x,
              toY: origin.y,
              durationMs: fDur,
              tiltDeg: 0,
              mode: 'throw_soft',
              zIndex: 62,
            },
          ]);
          await wait(fDur);
          if (!alive()) return;
          setDeckLifting(false);
        } else {
          await wait(140 * scale);
          if (!alive()) return;
        }

        setFlyingCards([]);
        setHiddenHandIds(new Set());
        setDeckConsumedPreview(0);
        setIsAnimating(false);
        setGameState(finalState);
        return;
      }

      // Track card positions on floor for sweep phase
      let handLanding: Point | null = null;
      let deckLanding: Point | null = null;
      const primaryHandCard = handCards[0] ?? null;
      const handMatches = primaryHandCard
        ? prevState.floor.filter((c) => c.month === primaryHandCard.month)
        : [];
      const activeOverlays: FlyingCardAnim[] = [];

      // Case A: Resuming after user picked 1 of 2 floor cards in FloorSelectModal
      if (resumeFromFloorChoice) {
        const targetPos =
          getFloorMonthPos(resumeFromFloorChoice.chosenCard.month) ?? getOpenFloorPos(0);
        handLanding = targetPos;
        soundEngine.playMatchSlap(false);
        spawnBurst(targetPos.x, targetPos.y, '탁!', 'match');
        setImpactFloorMonth(resumeFromFloorChoice.chosenCard.month);
        triggerTableShake('normal');
        await wait(160 * scale);
        if (!alive()) return;
        setImpactFloorMonth(null);
      }

      // STAGE 1: Hand Card Throw & Slam ("탁!")
      if (handCards.length > 0 && !resumeFromFloorChoice) {
        setHiddenHandIds(new Set(handCards.map((c) => c.id)));
        const month = handCards[0].month;
        const matchedPos = handMatches.length > 0 ? getFloorMonthPos(month) : null;
        handLanding = matchedPos
          ? { x: matchedPos.x + 8, y: matchedPos.y + 6 }
          : getOpenFloorPos(0);

        const throwDur = (isBomb ? 230 : 205) * scale;
        handCards.forEach((c, idx) => {
          const origin = getHandOrigin(playerId, c.id);
          const offsetX = isBomb ? (idx - 1) * 14 : 0;
          const offsetY = isBomb ? (idx - 1) * 5 : 0;
          activeOverlays.push({
            key: nextUid(),
            card: c,
            fromX: origin.x,
            fromY: origin.y,
            toX: handLanding!.x + offsetX,
            toY: handLanding!.y + offsetY,
            durationMs: throwDur,
            tiltDeg: isBomb ? (idx - 1) * 10 : handMatches.length > 0 ? 7 : -3,
            mode: isBomb ? 'throw_bomb' : handMatches.length > 0 ? 'throw_match' : 'throw_soft',
            zIndex: 60 + idx,
            delayMs: isBomb ? idx * 40 : 0,
          });
        });

        setFlyingCards([...activeOverlays]);

        // Wait until exact impact moment (~82% of flight)
        await wait(throwDur * 0.82 + (isBomb ? 75 : 0));
        if (!alive()) return;

        if (isBomb) {
          soundEngine.playMatchSlap(true);
          spawnBurst(handLanding.x, handLanding.y, '폭탄!!', 'heavy');
          setImpactFloorMonth(month);
          triggerTableShake('heavy');
        } else if (handMatches.length > 0) {
          const heavyHandHit = handMatches.length === 3;
          soundEngine.playMatchSlap(heavyHandHit);
          spawnBurst(
            handLanding.x,
            handLanding.y,
            heavyHandHit ? '뻑먹기!' : '탁!',
            heavyHandHit ? 'heavy' : 'match'
          );
          setImpactFloorMonth(month);
          triggerTableShake(heavyHandHit ? 'heavy' : 'normal');
        } else {
          soundEngine.playSoftTap();
        }

        // Hit-stop pause so the player savors the slam!
        await wait((isBomb ? 210 : handMatches.length > 0 ? 175 : 130) * scale);
        if (!alive()) return;
        setImpactFloorMonth(null);

        if (pauseAfterHand) {
          setFlyingCards([]);
          setHiddenHandIds(new Set());
          setIsAnimating(false);
          setGameState(finalState);
          return;
        }
      }

      // Determine deck card & any bonus cards drawn from deck
      const deckCard: Card | null = resumeFromFloorChoice
        ? resumeFromFloorChoice.stage === 'hand'
          ? resumeFromFloorChoice.deckCard
          : null
        : finalState.lastTurn?.deckCard ?? finalState.pendingFloorSelection?.deckCard ?? null;

      const consumedDeckCount = Math.max(0, prevState.deck.length - finalState.deck.length);
      const deckBonusCards =
        !resumeFromFloorChoice && consumedDeckCount > 0
          ? prevState.deck.slice(0, consumedDeckCount).filter((c) => c.kind === 'bonus')
          : [];

      // STAGE 2: Bonus sparkle from deck (if any) + 3D Deck Flip!
      let previewConsumed = 0;
      if (deckBonusCards.length > 0) {
        for (const bCard of deckBonusCards) {
          const liveDeckPos = getDeckPos();
          if (previewConsumed < consumedDeckCount) {
            previewConsumed += 1;
            setDeckConsumedPreview(previewConsumed);
          }
          soundEngine.playSpecial();
          spawnBurst(liveDeckPos.x, liveDeckPos.y - 12, `보너스 +${bCard.piValue}피!`, 'bonus');
          await wait(190 * scale);
          if (!alive()) return;
        }
      }

      if (deckCard) {
        const liveDeckPos = getDeckPos();
        setDeckLifting(true);
        if (previewConsumed < consumedDeckCount) {
          previewConsumed += 1;
          setDeckConsumedPreview(previewConsumed);
        }
        soundEngine.playFlip();
        const flipDur = 270 * scale;
        setDeckFlip({
          key: nextUid(),
          card: deckCard,
          x: liveDeckPos.x,
          y: liveDeckPos.y,
          durationMs: flipDur,
        });

        // Wait for 3D flip + split-second suspenseful reveal at peak
        await wait(flipDur + 125 * scale);
        if (!alive()) return;
        setDeckFlip(null);
        setDeckLifting(false);

        // STAGE 3: Flipped Deck Card Strike onto Floor!
        const sameMonthAsHand = Boolean(primaryHandCard && deckCard.month === primaryHandCard.month);
        const deckMatchesOnPrevFloor = prevState.floor.filter((c) => c.month === deckCard.month);

        if (sameMonthAsHand && handLanding) {
          deckLanding = { x: handLanding.x + 12, y: handLanding.y + 8 };
        } else if (deckMatchesOnPrevFloor.length > 0) {
          const mPos = getFloorMonthPos(deckCard.month);
          deckLanding = mPos ? { x: mPos.x + 8, y: mPos.y + 6 } : getOpenFloorPos(1);
        } else {
          deckLanding = getOpenFloorPos(handMatches.length === 0 ? 1 : 0);
        }

        const isDeckMatch =
          isJjok || isTdadak || (!sameMonthAsHand && deckMatchesOnPrevFloor.length > 0);
        const isDeckHeavy =
          isJjok || isTdadak || isEatPpuk || (!sameMonthAsHand && deckMatchesOnPrevFloor.length === 3);

        const strikeDur = 195 * scale;
        const deckOverlay: FlyingCardAnim = {
          key: nextUid(),
          card: deckCard,
          fromX: liveDeckPos.x,
          fromY: liveDeckPos.y - 20,
          toX: deckLanding.x,
          toY: deckLanding.y,
          durationMs: strikeDur,
          tiltDeg: isDeckMatch ? -8 : isPpuk ? 14 : 4,
          mode: isDeckHeavy ? 'throw_bomb' : isDeckMatch ? 'throw_match' : 'throw_soft',
          zIndex: 68,
        };
        activeOverlays.push(deckOverlay);
        setFlyingCards([...activeOverlays]);

        await wait(strikeDur * 0.82);
        if (!alive()) return;

        if (isPpuk) {
          soundEngine.playPpuk();
          spawnBurst(deckLanding.x, deckLanding.y, '뻑!', 'ppuk');
          if (primaryHandCard) setImpactFloorMonth(primaryHandCard.month);
          triggerTableShake('normal');
        } else if (isTdadak) {
          soundEngine.playMatchSlap(true);
          spawnBurst(deckLanding.x, deckLanding.y, '따닥!!', 'heavy');
          if (primaryHandCard) setImpactFloorMonth(primaryHandCard.month);
          triggerTableShake('heavy');
        } else if (isJjok) {
          soundEngine.playMatchSlap(true);
          spawnBurst(deckLanding.x, deckLanding.y, '쪽!!', 'heavy');
          triggerTableShake('heavy');
        } else if (isDeckMatch) {
          soundEngine.playMatchSlap(isDeckHeavy);
          spawnBurst(
            deckLanding.x,
            deckLanding.y,
            isDeckHeavy ? '뻑먹기!' : '짝!',
            isDeckHeavy ? 'heavy' : 'match'
          );
          setImpactFloorMonth(deckCard.month);
          triggerTableShake(isDeckHeavy ? 'heavy' : 'normal');
        } else {
          soundEngine.playSoftTap();
        }

        await wait((isDeckHeavy ? 230 : isDeckMatch ? 180 : 120) * scale);
        if (!alive()) return;
        setImpactFloorMonth(null);
      }

      // STAGE 4: Capture Sweep (cards swoop together into winner's captured strip!)
      const capturedCards =
        finalState.phase === 'choose_floor'
          ? []
          : finalState.lastTurn?.capturedCards ?? [];

      if (capturedCards.length > 0) {
        const floorIdsToHide = new Set(
          capturedCards
            .filter((c) => prevState.floor.some((f) => f.id === c.id))
            .map((c) => c.id)
        );
        setHiddenFloorIds(floorIdsToHide);

        soundEngine.playCapture();
        const sweepDur = 230 * scale;
        const sweepItems: FlyingCardAnim[] = capturedCards.slice(0, 6).map((c, idx) => {
          const isFromDeck = deckCard && c.month === deckCard.month && deckLanding;
          const fromPos = isFromDeck
            ? deckLanding!
            : getFloorMonthPos(c.month) ?? handLanding ?? deckLanding ?? deckPos;
          return {
            key: nextUid(),
            card: c,
            fromX: fromPos.x + (idx % 2 === 0 ? -6 : 6),
            fromY: fromPos.y,
            toX: captureDest.x,
            toY: captureDest.y,
            durationMs: sweepDur,
            tiltDeg: (idx - 2) * 5,
            mode: 'sweep',
            zIndex: 70 + idx,
            delayMs: idx * 24,
          };
        });
        setFlyingCards(sweepItems);
        await wait(sweepDur + Math.min(4, sweepItems.length) * 24);
        if (!alive()) return;
      }

      // STAGE 5: Commit final state cleanly
      setFlyingCards([]);
      setDeckFlip(null);
      setHiddenHandIds(new Set());
      setHiddenFloorIds(new Set());
      setImpactFloorMonth(null);
      setDeckLifting(false);
      setDeckConsumedPreview(0);
      setIsAnimating(false);
      setGameState(finalState);
    },
    [
      settings.speed,
      getDeckPos,
      getCaptureDest,
      getHandOrigin,
      getFloorMonthPos,
      getOpenFloorPos,
      spawnBurst,
      triggerTableShake,
    ]
  );

  // Trigger dramatic banner + Korean voice for special game events
  useEffect(() => {
    if (!gameState) return;
    const newEvents = gameState.events.filter((e) => e.id > lastEventIdRef.current);
    if (newEvents.length === 0) return;

    lastEventIdRef.current = newEvents[newEvents.length - 1].id;

    let spoken: string | null = null;

    for (const ev of newEvents) {
      if (ev.voiceText) spoken = ev.voiceText;

      if (ev.type === 'ppuk') {
        showCallout(ev.label);
      } else if (
        ev.type === 'jjok' ||
        ev.type === 'tdadak' ||
        ev.type === 'bomb' ||
        ev.type === 'shake' ||
        ev.type === 'ssakseuri' ||
        ev.type === 'eat_ppuk' ||
        ev.type === 'self_ppuk_eat' ||
        ev.type === 'bonus' ||
        ev.type === 'go' ||
        ev.type === 'godori' ||
        ev.type === 'hongdan' ||
        ev.type === 'cheongdan' ||
        ev.type === 'chodan' ||
        ev.type === 'chongtong' ||
        ev.type === 'three_ppuk_win'
      ) {
        soundEngine.playSpecial();
        showCallout(ev.label);
      }
    }

    if (spoken) {
      soundEngine.speak(spoken);
    }
  }, [gameState, showCallout]);

  // Record round stats & play win/lose sound once per completed round
  useEffect(() => {
    if (!gameState || gameState.phase !== 'round_over' || !gameState.roundResult) return;
    if (recordedRoundRef.current === gameState.roundNumber) return;
    recordedRoundRef.current = gameState.roundNumber;

    const res = gameState.roundResult;
    const humanMoney = gameState.players[0].money;

    if (res.type === 'nagari') {
      soundEngine.playLose();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        nagaris: prev.nagaris + 1,
        totalRounds: prev.totalRounds + 1,
      }));
    } else if (res.winnerId === 0) {
      soundEngine.playWin();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        wins: prev.wins + 1,
        totalRounds: prev.totalRounds + 1,
        highestScore: Math.max(prev.highestScore, res.totalWonPoints),
      }));
    } else {
      soundEngine.playLose();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        losses: prev.losses + 1,
        totalRounds: prev.totalRounds + 1,
      }));
    }
  }, [gameState]);

  // AI turn scheduler (uses the exact same Hangame-style turn choreography!)
  useEffect(() => {
    if (!gameState || isAnimating) return;
    if (gameState.phase === 'round_over') return;
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer.isAI) return;

    const delay = Math.round(getSpeedDelayMs(settings.speed) * 0.55);
    const timer = window.setTimeout(() => {
      const action = decideAIMove(gameState);

      if (action.type === 'gostop') {
        const next = executeAIAction(gameState, action);
        setGameState(next);
        return;
      }

      let resolved = executeAIAction(gameState, action);
      // Seamlessly auto-resolve AI's floor choice(s) so the AI turn animates fluidly in one sweep
      let safety = 0;
      while (
        resolved.phase === 'choose_floor' &&
        resolved.players[resolved.currentPlayerIndex]?.isAI &&
        safety < 3
      ) {
        safety++;
        const followUp = decideAIMove(resolved);
        resolved = executeAIAction(resolved, followUp);
      }

      if (action.type === 'bonus') {
        const bonusCard = currentPlayer.hand.find((c) => c.id === action.cardId);
        void runTurnChoreography(gameState, resolved, {
          playerId: currentPlayer.id,
          handCards: bonusCard ? [bonusCard] : [],
          isBonusHand: true,
        });
      } else if (action.type === 'bomb') {
        const bombCards = currentPlayer.hand.filter((c) => c.month === action.month);
        void runTurnChoreography(gameState, resolved, {
          playerId: currentPlayer.id,
          handCards: bombCards,
          isBomb: true,
        });
      } else if (action.type === 'bomb_pass') {
        void runTurnChoreography(gameState, resolved, {
          playerId: currentPlayer.id,
          handCards: [],
        });
      } else if (action.type === 'play') {
        const playedCard = currentPlayer.hand.find((c) => c.id === action.cardId);
        void runTurnChoreography(gameState, resolved, {
          playerId: currentPlayer.id,
          handCards: playedCard ? [playedCard] : [],
        });
      } else {
        setGameState(resolved);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [gameState, isAnimating, settings.speed, runTurnChoreography]);

  const startGame = (mode: GameMode) => {
    clearAnimations();
    setSelectedMode(mode);
    const rules = mode === 'matgo' ? settings.matgoRules : settings.gostopRules;
    const initialPlayers = Array.from({ length: mode === 'matgo' ? 2 : 3 }, (_, idx) => ({
      id: idx,
      name: idx === 0 ? '나' : idx === 1 ? '김 기사 AI' : '박 여사 AI',
      isAI: idx !== 0,
      hand: [],
      bombPassTokens: 0,
      captured: { gwang: [], yeol: [], tti: [], pi: [] },
      goCount: 0,
      lastGoScore: 0,
      shakeCount: 0,
      bombCount: 0,
      ppukCount: 0,
      gukjinMode: 'auto' as const,
      money: idx === 0 ? stats.money : 100_000,
    }));

    lastEventIdRef.current = 0;
    recordedRoundRef.current = -1;
    setHoveredMonth(null);
    setCalloutText(null);
    soundEngine.playFlip();

    const fresh = startNewRound(rules, settings.difficulty, {
      roundNumber: 1,
      dealerIndex: 0,
      nagariMultiplier: 1,
      prevPlayers: initialPlayers,
    });
    setGameState(fresh);
  };

  const handleNextRound = () => {
    if (!gameState) return;
    clearAnimations();
    const mode = gameState.rules.mode;
    const rules = mode === 'matgo' ? settings.matgoRules : settings.gostopRules;
    const wasNagari = gameState.roundResult?.type === 'nagari';
    const nextDealer =
      !wasNagari && gameState.roundResult?.winnerId !== null
        ? gameState.roundResult!.winnerId
        : (gameState.dealerIndex + 1) % gameState.players.length;
    const nextNagariMult =
      wasNagari && rules.useNagari ? Math.min(8, gameState.nagariMultiplier * 2) : 1;

    lastEventIdRef.current = 0;
    setHoveredMonth(null);
    setCalloutText(null);
    soundEngine.playFlip();

    const next = startNewRound(rules, settings.difficulty, {
      roundNumber: gameState.roundNumber + 1,
      dealerIndex: nextDealer,
      nagariMultiplier: nextNagariMult,
      prevPlayers: gameState.players,
    });
    setGameState(next);
  };

  const handleHumanPlayCard = (card: Card) => {
    if (!gameState || isAnimating) return;
    if (gameState.phase !== 'playing') return;
    if (gameState.currentPlayerIndex !== 0) return;

    const next = playHandCard(gameState, card.id);
    if (next === gameState) return;

    // If shake choice is needed, open ShakeModal immediately before throwing
    if (next.phase === 'choose_shake') {
      setGameState(next);
      return;
    }

    const pauseAfterHand =
      next.phase === 'choose_floor' && next.pendingFloorSelection?.stage === 'hand';

    void runTurnChoreography(gameState, next, {
      playerId: 0,
      handCards: [card],
      isBonusHand: card.kind === 'bonus',
      pauseAfterHand,
    });
  };

  const handleHumanBomb = (month: number) => {
    if (!gameState || isAnimating || gameState.phase !== 'playing' || gameState.currentPlayerIndex !== 0)
      return;
    const bombCards = gameState.players[0].hand.filter((c) => c.month === month);
    const next = playBomb(gameState, month);
    if (next === gameState) return;

    void runTurnChoreography(gameState, next, {
      playerId: 0,
      handCards: bombCards,
      isBomb: true,
    });
  };

  const handleHumanBombPass = () => {
    if (!gameState || isAnimating || gameState.phase !== 'playing' || gameState.currentPlayerIndex !== 0)
      return;
    const next = playBombPass(gameState);
    if (next === gameState) return;

    void runTurnChoreography(gameState, next, {
      playerId: 0,
      handCards: [],
    });
  };

  const handleHumanShakeChoice = (shouldShake: boolean) => {
    if (!gameState || !gameState.pendingShake) return;
    const card = gameState.pendingShake.card;
    const next = resolveShakeChoice(gameState, shouldShake);
    const pauseAfterHand =
      next.phase === 'choose_floor' && next.pendingFloorSelection?.stage === 'hand';

    // Close modal visually by moving into animation immediately
    void runTurnChoreography(gameState, next, {
      playerId: 0,
      handCards: [card],
      pauseAfterHand,
    });
  };

  const handleHumanFloorSelect = (cardId: string) => {
    if (!gameState || !gameState.pendingFloorSelection) return;
    const pending = gameState.pendingFloorSelection;
    const chosenCard = pending.matchingCards.find((c) => c.id === cardId);
    if (!chosenCard) return;

    const next = selectFloorCard(gameState, cardId);
    void runTurnChoreography(gameState, next, {
      playerId: 0,
      handCards: [],
      resumeFromFloorChoice: {
        chosenCard,
        sourceCard: pending.sourceCard,
        stage: pending.stage,
        deckCard: pending.deckCard,
      },
    });
  };

  const cycleSpeed = () => {
    const order = ['slow', 'normal', 'fast'] as const;
    const next = order[(order.indexOf(settings.speed) + 1) % order.length];
    setSettings((s) => ({ ...s, speed: next }));
  };

  const handleResetStats = () => {
    setStats({ ...DEFAULT_STATS });
    if (gameState) {
      setGameState((prev) => {
        if (!prev) return prev;
        const players = prev.players.map((p) => ({ ...p, money: 100_000 }));
        return { ...prev, players };
      });
    }
  };

  // Group floor cards by month for super clean visual stacking
  const floorGroupMap = useMemo(() => {
    const map = new Map<number, Card[]>();
    if (!gameState) return map;
    for (const c of gameState.floor) {
      const list = map.get(c.month) ?? [];
      list.push(c);
      map.set(c.month, list);
    }
    return map;
  }, [gameState]);

  const floorGroups = useMemo(() => {
    return Array.from(floorGroupMap.entries()).sort((a, b) => a[0] - b[0]);
  }, [floorGroupMap]);

  const roundSlotKey = gameState
    ? `${gameState.rules.mode}-${gameState.roundNumber}`
    : '';

  // Keep each floor month pinned to a stable Matgo slot around the center deck
  const floorSlotAssignments = useMemo(() => {
    const nextMap = new Map<number, FloorSlotId>();
    if (!gameState) return nextMap;

    const baseMap =
      slotRoundKeyRef.current === roundSlotKey
        ? slotMapRef.current
        : new Map<number, FloorSlotId>();

    const usedSlots = new Set<FloorSlotId>();
    for (const [month, slotId] of baseMap.entries()) {
      if (floorGroupMap.has(month)) {
        nextMap.set(month, slotId);
        usedSlots.add(slotId);
      }
    }

    for (const [month] of floorGroups) {
      if (nextMap.has(month)) continue;
      const openSlot = SLOT_FILL_ORDER.find((slot) => !usedSlots.has(slot));
      if (openSlot) {
        nextMap.set(month, openSlot);
        usedSlots.add(openSlot);
      }
    }

    return nextMap;
  }, [gameState, roundSlotKey, floorGroupMap, floorGroups]);

  useEffect(() => {
    slotMapRef.current = floorSlotAssignments;
    slotRoundKeyRef.current = roundSlotKey;
  }, [floorSlotAssignments, roundSlotKey]);

  const slotToMonth = useMemo(() => {
    const rev = new Map<FloorSlotId, number>();
    for (const [month, slotId] of floorSlotAssignments.entries()) {
      rev.set(slotId, month);
    }
    return rev;
  }, [floorSlotAssignments]);

  const floorMonthSet = useMemo(() => {
    if (!gameState) return new Set<number>();
    return new Set(gameState.floor.map((c) => c.month));
  }, [gameState]);

  const rootClass = `app-root ${settings.largeText ? 'app-large-text' : ''}`;

  // ======================== HOME / LOBBY SCREEN ========================
  if (!gameState) {
    return (
      <div className={`${rootClass} home-screen`}>
        <div className="home-card">
          <div className="home-emblem">🎴</div>
          <h1 className="home-title">한판 고스톱</h1>
          <p className="home-subtitle">
            인터넷 없이 언제나 가볍게 즐기는 2인 맞고 · 3인 고스톱
          </p>

          <div className="home-stats-bar">
            <div className="stat-item">
              <span className="stat-label">보유 머니</span>
              <strong className="stat-value">{stats.money.toLocaleString()}원</strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">전적</span>
              <strong className="stat-value">
                {stats.wins}승 {stats.losses}패
                {stats.nagaris > 0 ? ` (${stats.nagaris}무)` : ''}
              </strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">최고 점수</span>
              <strong className="stat-value">{stats.highestScore}점</strong>
            </div>
          </div>

          <div className="home-section">
            <div className="home-section-label">1. AI 난이도 선택</div>
            <div className="difficulty-row">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  className={`diff-btn ${settings.difficulty === diff ? 'active' : ''}`}
                  onClick={() => setSettings((s) => ({ ...s, difficulty: diff }))}
                >
                  {DIFFICULTY_LABELS[diff]}
                </button>
              ))}
            </div>
          </div>

          <div className="home-section">
            <div className="home-section-label">2. 바로 게임 시작</div>
            <div className="mode-grid">
              <button
                type="button"
                className="mode-card mode-card--matgo"
                onClick={() => startGame('matgo')}
              >
                <div className="mode-card-badge">1 : 1 대전</div>
                <div className="mode-card-title">2인 맞고</div>
                <div className="mode-card-desc">
                  손패 10장 · 바닥 8장 · <strong>7점</strong> 스톱
                  <br />
                  {settings.matgoRules.useBonusCards ? '보너스패(2피·3피) 포함' : '기본 48장'}
                </div>
                <div className="mode-card-cta">맞고 치기 →</div>
              </button>

              <button
                type="button"
                className="mode-card mode-card--gostop"
                onClick={() => startGame('gostop')}
              >
                <div className="mode-card-badge">1 : 2 대전</div>
                <div className="mode-card-title">3인 고스톱</div>
                <div className="mode-card-desc">
                  손패 7장 · 바닥 6장 · <strong>3점</strong> 스톱
                  <br />
                  박·독박(고박) 정통 3인전
                </div>
                <div className="mode-card-cta">3인 고스톱 치기 →</div>
              </button>
            </div>
          </div>

          <div className="home-footer-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowSettings(true)}
            >
              ⚙️ 규칙 · 소리 설정
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowGuide(true)}
            >
              📖 족보 · 점수 안내
            </button>
          </div>
        </div>

        {showSettings && (
          <SettingsModal
            settings={settings}
            activeMode={selectedMode}
            onChange={setSettings}
            onResetStats={handleResetStats}
            onClose={() => setShowSettings(false)}
          />
        )}
        {showGuide && <JokboGuideModal onClose={() => setShowGuide(false)} />}
      </div>
    );
  }

  // ======================== GAME TABLE SCREEN ========================
  const human = gameState.players[0];
  const opponents = gameState.players.slice(1);
  const humanScore = calculateScore(human);
  const targetScore = getTargetScore(gameState.rules);
  const isHumanTurnVisual =
    gameState.phase === 'playing' && gameState.currentPlayerIndex === 0;
  const canHumanAct = !isAnimating && isHumanTurnVisual;
  const availableBombs = canHumanAct ? getAvailableBombMonths(gameState, 0) : [];
  const activePlayer = gameState.players[gameState.currentPlayerIndex];
  const visibleDeckCount = Math.max(0, gameState.deck.length - deckConsumedPreview);

  const renderFloorSlot = (slotId: FloorSlotId) => {
    const month = slotToMonth.get(slotId);
    const cards = month !== undefined ? floorGroupMap.get(month) : undefined;
    if (month === undefined || !cards || cards.length === 0) {
      return (
        <div
          key={slotId}
          className="floor-slot floor-slot--empty"
          data-floor-slot={slotId}
          data-floor-slot-empty="true"
        />
      );
    }

    const isHighlighted = hoveredMonth === month;
    const isPpukStack = cards.length === 3;
    const isImpacted = impactFloorMonth === month;

    return (
      <div key={slotId} className="floor-slot" data-floor-slot={slotId}>
        <div
          data-floor-month={month}
          className={[
            'floor-group',
            isHighlighted ? 'floor-group--highlighted' : '',
            isPpukStack ? 'floor-group--ppuk' : '',
            isImpacted ? 'floor-group--impact' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {isPpukStack && <span className="ppuk-stack-badge">뻑! (3장)</span>}
          <div className="floor-group-cards">
            {cards.map((card, i) => (
              <div
                key={card.id}
                className={`floor-card-offset ${
                  hiddenFloorIds.has(card.id) ? 'card-slot--hidden' : ''
                }`}
                style={{
                  marginLeft: i === 0 ? 0 : cards.length >= 3 ? -38 : -28,
                  zIndex: i + 1,
                }}
              >
                <HwatuCard
                  card={card}
                  size="md"
                  showLabels={settings.showCardLabels}
                  highlighted={isHighlighted}
                  data-floor-card-id={card.id}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`${rootClass} table-screen`}>
      {/* TOP BAR */}
      <header className="top-bar">
        <div className="top-bar-left">
          <button
            type="button"
            className="top-btn"
            onClick={() => {
              clearAnimations();
              setGameState(null);
            }}
          >
            ← 처음으로
          </button>
          <span className="mode-pill">
            {gameState.rules.mode === 'matgo' ? '2인 맞고' : '3인 고스톱'} · 제{' '}
            {gameState.roundNumber}판
          </span>
          <span className="diff-pill">{DIFFICULTY_LABELS[gameState.difficulty]}</span>
          {gameState.nagariMultiplier > 1 && (
            <span className="nagari-pill">나가리 ×{gameState.nagariMultiplier}배!</span>
          )}
        </div>

        <div className="top-bar-right">
          <button
            type="button"
            className={`top-btn ${settings.sfxEnabled ? 'top-btn--on' : ''}`}
            onClick={() => setSettings((s) => ({ ...s, sfxEnabled: !s.sfxEnabled }))}
            title="효과음 켜기/끄기"
          >
            {settings.sfxEnabled ? '🔊 효과음' : '🔇 효과음 끔'}
          </button>
          <button
            type="button"
            className={`top-btn ${settings.voiceEnabled ? 'top-btn--on' : ''}`}
            onClick={() => setSettings((s) => ({ ...s, voiceEnabled: !s.voiceEnabled }))}
            title="한국어 음성 안내 켜기/끄기"
          >
            {settings.voiceEnabled ? '🗣️ 음성' : '🗣️ 음성 끔'}
          </button>
          <button
            type="button"
            className="top-btn"
            onClick={cycleSpeed}
            title="게임 속도 변경"
          >
            ⚡ 속도: {SPEED_LABELS[settings.speed]}
          </button>
          <button type="button" className="top-btn" onClick={() => setShowGuide(true)}>
            📖 족보
          </button>
          <button type="button" className="top-btn" onClick={() => setShowSettings(true)}>
            ⚙️ 설정
          </button>
        </div>
      </header>

      {/* MAIN GREEN FELT TABLE */}
      <main
        ref={tableRef}
        className={[
          'felt-table',
          tableShake === 'normal' ? 'felt-table--shake' : '',
          tableShake === 'heavy' ? 'felt-table--shake-heavy' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* OPPONENTS AREA */}
        <section
          className={`opponents-row ${
            opponents.length === 2 ? 'opponents-row--two' : 'opponents-row--one'
          }`}
        >
          {opponents.map((opp) => {
            const oppScore = calculateScore(opp);
            const isOppActive =
              gameState.phase !== 'round_over' &&
              gameState.currentPlayerIndex === opp.id;
            return (
              <div
                key={opp.id}
                data-opponent-id={opp.id}
                className={`opponent-panel ${isOppActive ? 'opponent-panel--active' : ''}`}
              >
                <div className="opponent-header">
                  <div className="opponent-identity">
                    <span className="opponent-name">{opp.name}</span>
                    {isOppActive && <span className="turn-dot">생각중...</span>}
                    {opp.goCount > 0 && (
                      <span className="status-chip status-chip--red">{opp.goCount}고</span>
                    )}
                    {opp.shakeCount > 0 && (
                      <span className="status-chip status-chip--gold">흔들기</span>
                    )}
                    {opp.bombCount > 0 && (
                      <span className="status-chip status-chip--gold">폭탄</span>
                    )}
                    {opp.ppukCount > 0 && (
                      <span className="status-chip">{opp.ppukCount}뻑</span>
                    )}
                  </div>
                  <div className="opponent-score-box">
                    <span className="opponent-score">{oppScore.total}점</span>
                    <span className="opponent-hand-count">
                      패 {opp.hand.length}장
                      {opp.bombPassTokens > 0 ? ` (+폭탄패 ${opp.bombPassTokens})` : ''}
                    </span>
                  </div>
                </div>

                <div className="opponent-body">
                  <div className="opponent-backs">
                    {opp.hand.map((c, idx) => (
                      <div
                        key={c.id}
                        className={`opponent-back-slot ${
                          hiddenHandIds.has(c.id) ? 'card-slot--hidden' : ''
                        }`}
                        style={{ zIndex: idx }}
                      >
                        <HwatuCard faceDown size="xs" />
                      </div>
                    ))}
                  </div>
                  <CapturedStrip
                    player={opp}
                    compact
                    showLabels={settings.showCardLabels}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* CENTER FLOOR + MATGO-STYLE CENTER DECK */}
        <section className="center-board" data-floor-area>
          <div className="matgo-field">
            {/* Left Floor Wing (slots hug the center deck) */}
            <div className="floor-wing floor-wing--left">
              {LEFT_WING_SLOTS.map(renderFloorSlot)}
            </div>

            {/* Dead-Center 3D Stacked Deck */}
            <div className="center-deck-hub">
              <DeckStack count={visibleDeckCount} lifting={deckLifting} />
              {floorGroups.length === 0 && (
                <div className="floor-empty-notice">바닥이 비었습니다!</div>
              )}
            </div>

            {/* Right Floor Wing (slots radiate outward from the center deck) */}
            <div className="floor-wing floor-wing--right">
              {RIGHT_WING_SLOTS.map(renderFloorSlot)}
            </div>
          </div>

          {/* Compact Last Turn History Corner Card */}
          {gameState.lastTurn && (gameState.lastTurn.handCard || gameState.lastTurn.deckCard) && (
            <div className="last-turn-box">
              <div className="last-turn-title">
                {gameState.players[gameState.lastTurn.playerId].name} 최근 패
              </div>
              <div className="last-turn-cards">
                {gameState.lastTurn.handCard && (
                  <div className="last-turn-item">
                    <HwatuCard
                      card={gameState.lastTurn.handCard}
                      size="sm"
                      showLabels={settings.showCardLabels}
                    />
                    <span>낸 패</span>
                  </div>
                )}
                {gameState.lastTurn.deckCard && (
                  <div className="last-turn-item">
                    <HwatuCard
                      card={gameState.lastTurn.deckCard}
                      size="sm"
                      showLabels={settings.showCardLabels}
                    />
                    <span>뒤집은 패</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* HUMAN PLAYER AREA */}
        <section className={`human-area ${isHumanTurnVisual ? 'human-area--active' : ''}`}>
          {/* Human Info + Captured Strip */}
          <div className="human-top-row">
            <div className="human-status">
              <div className="human-name-row">
                <span className="human-name">나</span>
                <span className="human-score-pill">
                  <strong>{humanScore.total}점</strong>
                  <small> / 목표 {targetScore}점</small>
                </span>
                {human.goCount > 0 && (
                  <span className="status-chip status-chip--red">{human.goCount}고</span>
                )}
                {human.shakeCount > 0 && (
                  <span className="status-chip status-chip--gold">
                    흔들기 ×{Math.pow(2, human.shakeCount)}
                  </span>
                )}
                {human.bombCount > 0 && (
                  <span className="status-chip status-chip--gold">
                    폭탄 ×{Math.pow(2, human.bombCount)}
                  </span>
                )}
                {human.ppukCount > 0 && (
                  <span className="status-chip">{human.ppukCount}뻑</span>
                )}
                {humanScore.badges.map((b) => (
                  <span key={b} className="status-chip status-chip--jokbo">
                    {b}
                  </span>
                ))}
              </div>
              <div className="human-money">보유 {human.money.toLocaleString()}원</div>
            </div>

            <CapturedStrip
              player={human}
              showLabels={settings.showCardLabels}
              onToggleGukjin={(mode) =>
                setGameState((prev) => (prev ? setPlayerGukjinMode(prev, 0, mode) : prev))
              }
            />
          </div>

          {/* Turn prompt & Special Action Buttons */}
          <div className="turn-bar">
            <div className={`turn-prompt ${isHumanTurnVisual ? 'turn-prompt--mine' : ''}`}>
              {isHumanTurnVisual
                ? isAnimating
                  ? '✨ 패를 맞추는 중...'
                  : '👉 내 차례입니다 — 낼 화투패를 클릭하세요!'
                : gameState.phase === 'round_over'
                  ? '판이 끝났습니다.'
                  : `${activePlayer.name} 차례입니다...`}
            </div>

            {canHumanAct && (
              <div className="special-actions">
                {availableBombs.map((month) => (
                  <button
                    key={month}
                    type="button"
                    className="btn-special btn-special--bomb"
                    onClick={() => handleHumanBomb(month)}
                  >
                    💣 {month}월 폭탄 치기! (×2배)
                  </button>
                ))}
                {human.bombPassTokens > 0 && (
                  <button
                    type="button"
                    className="btn-special btn-special--pass"
                    onClick={handleHumanBombPass}
                  >
                    🃏 폭탄패로 패 뒤집기 ({human.bombPassTokens}장 남음)
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Human Hand Cards */}
          <div className="human-hand">
            {human.hand.map((card) => {
              const isHidden = hiddenHandIds.has(card.id);
              const isMatchable =
                canHumanAct && (card.kind === 'bonus' || floorMonthSet.has(card.month));
              const isBombCard = canHumanAct && availableBombs.includes(card.month);
              const isShakeCard =
                canHumanAct && !isBombCard && canShakeMonth(gameState, 0, card.month);
              return (
                <HwatuCard
                  key={card.id}
                  card={card}
                  size="lg"
                  showLabels={settings.showCardLabels}
                  matchable={isMatchable}
                  dimmed={!isHumanTurnVisual}
                  bombBadge={isBombCard}
                  shakeBadge={isShakeCard}
                  className={isHidden ? 'card-slot--hidden' : ''}
                  data-hand-card-id={card.id}
                  onClick={canHumanAct ? () => handleHumanPlayCard(card) : undefined}
                  onMouseEnter={
                    canHumanAct && card.month > 0
                      ? () => setHoveredMonth(card.month)
                      : undefined
                  }
                  onMouseLeave={() => setHoveredMonth(null)}
                />
              );
            })}
            {human.hand.length === 0 && human.bombPassTokens > 0 && (
              <div className="hand-empty-hint">
                손패를 모두 냈습니다. 위의 <strong>폭탄패로 패 뒤집기</strong> 버튼을 눌러주세요!
              </div>
            )}
          </div>
        </section>

        {/* HANGAME-STYLE ANIMATION OVERLAY (Fly / 3D Flip / Impact Burst / Sweep) */}
        <TurnAnimationLayer
          flyingCards={flyingCards}
          deckFlip={deckFlip}
          impactBursts={impactBursts}
          showLabels={settings.showCardLabels}
        />

        {/* DRAMATIC FLOATING CALLOUT BANNER */}
        {calloutText && (
          <div className="callout-overlay" aria-live="polite">
            <div className="callout-banner">{calloutText}</div>
          </div>
        )}
      </main>

      {/* INTERACTIVE MODALS */}
      {!isAnimating &&
        gameState.phase === 'choose_gostop' &&
        gameState.currentPlayerIndex === 0 && (
          <GoStopModal
            state={gameState}
            onDecision={(dec) =>
              setGameState((prev) => (prev ? chooseGoOrStop(prev, dec) : prev))
            }
          />
        )}

      {!isAnimating &&
        gameState.phase === 'choose_floor' &&
        gameState.currentPlayerIndex === 0 &&
        gameState.pendingFloorSelection && (
          <FloorSelectModal
            sourceCard={gameState.pendingFloorSelection.sourceCard}
            choices={gameState.pendingFloorSelection.matchingCards}
            showLabels={settings.showCardLabels}
            onSelect={handleHumanFloorSelect}
          />
        )}

      {!isAnimating &&
        gameState.phase === 'choose_shake' &&
        gameState.currentPlayerIndex === 0 &&
        gameState.pendingShake && (
          <ShakeModal
            cards={gameState.pendingShake.monthCards}
            showLabels={settings.showCardLabels}
            onChoice={handleHumanShakeChoice}
          />
        )}

      {!isAnimating && gameState.phase === 'round_over' && gameState.roundResult && (
        <RoundResultModal
          result={gameState.roundResult}
          humanMoney={human.money}
          nagariNextMultiplier={
            gameState.rules.useNagari ? Math.min(8, gameState.nagariMultiplier * 2) : 1
          }
          onNextRound={handleNextRound}
          onGoHome={() => {
            clearAnimations();
            setGameState(null);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          activeMode={gameState.rules.mode}
          onChange={setSettings}
          onResetStats={handleResetStats}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showGuide && <JokboGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};

export default App;
