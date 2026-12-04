import { describe, expect, it } from 'vitest';
import { decideAIMove, executeAIAction } from './ai';
import { BONUS_CARDS, createDeck, STANDARD_DECK } from './deck';
import {
  canPlayBomb,
  chooseGoOrStop,
  playBomb,
  playBonusCardFromHand,
  playHandCard,
  selectFloorCard,
  setPlayerGukjinMode,
  startNewRound,
} from './rules';
import { calculateRoundResult, calculateScore } from './scoring';
import {
  Card,
  DEFAULT_RULES_GOSTOP,
  DEFAULT_RULES_MATGO,
  GameState,
  PlayerState,
} from './types';

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function getCard(id: string): Card {
  const c = [...STANDARD_DECK, ...BONUS_CARDS].find((x) => x.id === id);
  if (!c) throw new Error(`Unknown card ${id}`);
  return { ...c };
}

function emptyPlayer(id: number, name = `P${id}`): PlayerState {
  return {
    id,
    name,
    isAI: id !== 0,
    hand: [],
    bombPassTokens: 0,
    captured: { gwang: [], yeol: [], tti: [], pi: [] },
    goCount: 0,
    lastGoScore: 0,
    shakeCount: 0,
    bombCount: 0,
    ppukCount: 0,
    gukjinMode: 'auto',
    money: 100_000,
  };
}

describe('Deck integrity', () => {
  it('has 48 standard Hwatu cards and 2 bonus cards', () => {
    expect(createDeck(false)).toHaveLength(48);
    expect(createDeck(true)).toHaveLength(50);

    // Every month 1..12 has exactly 4 cards
    for (let m = 1; m <= 12; m++) {
      expect(STANDARD_DECK.filter((c) => c.month === m)).toHaveLength(4);
    }
    expect(STANDARD_DECK.filter((c) => c.kind === 'gwang')).toHaveLength(5);
    expect(STANDARD_DECK.filter((c) => c.godori)).toHaveLength(3);
    expect(STANDARD_DECK.filter((c) => c.ttiType === 'hongdan')).toHaveLength(3);
    expect(STANDARD_DECK.filter((c) => c.ttiType === 'cheongdan')).toHaveLength(3);
    expect(STANDARD_DECK.filter((c) => c.ttiType === 'chodan')).toHaveLength(3);
  });
});

describe('Scoring & multipliers', () => {
  it('scores Gwang combinations accurately (비삼광, 삼광, 사광, 오광)', () => {
    const p = emptyPlayer(0);
    p.captured.gwang = [getCard('m01_0'), getCard('m03_0'), getCard('m12_0')];
    expect(calculateScore(p).gwangScore).toBe(2);
    expect(calculateScore(p).gwangLabel).toBe('비삼광');

    p.captured.gwang = [getCard('m01_0'), getCard('m03_0'), getCard('m08_0')];
    expect(calculateScore(p).gwangScore).toBe(3);
    expect(calculateScore(p).gwangLabel).toBe('삼광');

    p.captured.gwang.push(getCard('m11_0'));
    expect(calculateScore(p).gwangScore).toBe(4);
    expect(calculateScore(p).gwangLabel).toBe('사광');

    p.captured.gwang.push(getCard('m12_0'));
    expect(calculateScore(p).gwangScore).toBe(15);
    expect(calculateScore(p).gwangLabel).toBe('오광');
  });

  it('scores Godori, Hongdan/Cheongdan/Chodan, and 9월 국진 auto-optimization', () => {
    const p = emptyPlayer(0);
    p.captured.yeol = [getCard('m02_0'), getCard('m04_0'), getCard('m08_1'), getCard('m09_0')];
    p.captured.tti = [getCard('m01_1'), getCard('m02_1'), getCard('m03_1')];
    // Give 9 pi so 국진 as 쌍피 gives 11피 (+2점), whereas as 열끗 gives 4열 (0 extra)
    p.captured.pi = [
      getCard('m01_2'),
      getCard('m01_3'),
      getCard('m02_2'),
      getCard('m02_3'),
      getCard('m03_2'),
      getCard('m03_3'),
      getCard('m04_2'),
      getCard('m11_1'), // 2pi -> total 9pi
    ];

    const autoScore = calculateScore(p);
    expect(autoScore.godoriBonus).toBe(5);
    expect(autoScore.hongdanBonus).toBe(3);
    expect(autoScore.gukjinAsPi).toBe(true);
    expect(autoScore.piCount).toBe(11);
    expect(autoScore.piScore).toBe(2);
    expect(autoScore.baseScore).toBe(10);

    // Manually forcing yeol reduces score
    p.gukjinMode = 'yeol';
    const forcedYeol = calculateScore(p);
    expect(forcedYeol.gukjinAsPi).toBe(false);
    expect(forcedYeol.piScore).toBe(0);
    expect(forcedYeol.baseScore).toBe(8);
  });

  it('applies Go bonuses, 3-Go multiplier, Gwang-bak, Pi-bak, and 3P Go-bak (독박)', () => {
    const winner = emptyPlayer(0, '아버지');
    winner.captured.gwang = [getCard('m01_0'), getCard('m03_0'), getCard('m08_0')]; // 3점
    winner.captured.pi = [
      getCard('m01_2'),
      getCard('m01_3'),
      getCard('m02_2'),
      getCard('m02_3'),
      getCard('m03_2'),
      getCard('m03_3'),
      getCard('m04_2'),
      getCard('m11_1'),
      getCard('m12_3'),
    ]; // 11피 -> 2점
    winner.goCount = 3; // +3점, ×2

    const loserA = emptyPlayer(1, '김 기사 AI');
    loserA.captured.pi = [getCard('m05_2'), getCard('m05_3')]; // 2피 -> 피박, 0광 -> 광박
    loserA.goCount = 1; // 고박 독박!

    const loserB = emptyPlayer(2, '박 여사 AI');
    loserB.captured.gwang = [getCard('m11_0')]; // 광박 면제
    loserB.captured.pi = [
      getCard('m06_2'),
      getCard('m06_3'),
      getCard('m07_2'),
      getCard('m07_3'),
      getCard('m08_2'),
      getCard('m08_3'),
    ]; // 6피 -> 3인 피박(<=5피) 면제

    const result = calculateRoundResult(winner, [winner, loserA, loserB], DEFAULT_RULES_GOSTOP, 1);
    // base=5, +3go=8; loserA: 3go(×2) * gwangbak(×2) * pibak(×2) = ×8 => 64점
    // loserB: 3go(×2) => 16점, paid by loserA due to Go-Bak!
    expect(result.payouts[0].finalPoints).toBe(64);
    expect(result.payouts[0].paidById).toBe(1);
    expect(result.payouts[1].finalPoints).toBe(16);
    expect(result.payouts[1].paidById).toBe(1);
    expect(result.totalWonPoints).toBe(80);
  });
});

describe('Special rules: Jjok, Ppuk, 3-Ppuk instant win, Bomb, Bonus cards', () => {
  it('triggers 쪽 (Jjok) and steals 1 pi from opponent', () => {
    const state: GameState = startNewRound(DEFAULT_RULES_MATGO, 'medium', { rng: makeRng(1) });
    state.phase = 'playing';
    state.currentPlayerIndex = 0;
    state.players[0].hand = [getCard('m01_0'), getCard('m02_0')];
    state.players[1].hand = [getCard('m03_0'), getCard('m04_0')];
    state.players[1].captured.pi = [getCard('m05_2')];
    state.floor = [getCard('m06_2')]; // no month 1 on floor
    state.deck = [getCard('m01_1'), getCard('m07_2'), getCard('m08_2')];

    const next = playHandCard(state, 'm01_0', false);
    expect(next.players[0].captured.gwang.map((c) => c.id)).toContain('m01_0');
    expect(next.players[0].captured.tti.map((c) => c.id)).toContain('m01_1');
    expect(next.players[0].captured.pi.map((c) => c.id)).toContain('m05_2');
    expect(next.players[1].captured.pi).toHaveLength(0);
    expect(next.events.some((e) => e.type === 'jjok')).toBe(true);
  });

  it('triggers 3-Ppuk instant win when enabled', () => {
    const state: GameState = startNewRound(DEFAULT_RULES_MATGO, 'medium', { rng: makeRng(2) });
    state.phase = 'playing';
    state.currentPlayerIndex = 0;
    state.players[0].ppukCount = 2;
    state.players[0].hand = [getCard('m01_0'), getCard('m02_0')];
    state.players[1].hand = [getCard('m03_0'), getCard('m04_0')];
    state.floor = [getCard('m01_2'), getCard('m06_2')];
    state.deck = [getCard('m01_3'), getCard('m07_2')];

    const next = playHandCard(state, 'm01_0', false);
    expect(next.phase).toBe('round_over');
    expect(next.roundResult?.type).toBe('three_ppuk');
    expect(next.roundResult?.winnerId).toBe(0);
  });

  it('handles Bomb (폭탄) + 2 bombPassTokens + bonus cards cleanly', () => {
    const state: GameState = startNewRound(DEFAULT_RULES_MATGO, 'medium', { rng: makeRng(3) });
    state.phase = 'playing';
    state.currentPlayerIndex = 0;
    state.players[0].hand = [
      getCard('bonus_3pi'),
      getCard('m01_0'),
      getCard('m01_1'),
      getCard('m01_2'),
      getCard('m02_0'),
    ];
    state.players[1].hand = [getCard('m03_0'), getCard('m04_0')];
    state.players[1].captured.pi = [getCard('m05_2'), getCard('m05_3')];
    state.floor = [getCard('m01_3'), getCard('m06_2')];
    state.deck = [getCard('m07_2'), getCard('m08_2'), getCard('m09_2')];

    // Play bonus card first: keeps turn, draws replacement, steals 1 pi
    const afterBonus = playBonusCardFromHand(state, 'bonus_3pi');
    expect(afterBonus.currentPlayerIndex).toBe(0);
    expect(afterBonus.players[0].captured.pi.map((c) => c.id)).toContain('bonus_3pi');
    expect(afterBonus.players[0].hand.map((c) => c.id)).toContain('m07_2');

    // Now play Bomb on month 1
    expect(canPlayBomb(afterBonus, 0, 1)).toBe(true);
    const afterBomb = playBomb(afterBonus, 1);
    expect(afterBomb.players[0].bombCount).toBe(1);
    expect(afterBomb.players[0].bombPassTokens).toBe(2);
    expect(afterBomb.events.some((e) => e.type === 'bomb')).toBe(true);
  });

  it('requires baseScore to increase after calling Go before allowing Stop', () => {
    const state = startNewRound(DEFAULT_RULES_MATGO, 'medium', { rng: makeRng(4) });
    state.phase = 'choose_gostop';
    state.currentPlayerIndex = 0;
    state.players[0].captured.gwang = [getCard('m01_0'), getCard('m03_0'), getCard('m08_0')]; // 3
    state.players[0].captured.yeol = [getCard('m02_0'), getCard('m04_0'), getCard('m08_1')]; // 5 => base 8
    state.players[0].hand = [getCard('m05_2')];

    const afterGo = chooseGoOrStop(state, 'go');
    expect(afterGo.players[0].goCount).toBe(1);
    expect(afterGo.players[0].lastGoScore).toBe(8);
    expect(afterGo.phase).toBe('playing');

    // Also test gukjin mode switcher
    const toggled = setPlayerGukjinMode(afterGo, 0, 'pi');
    expect(toggled.players[0].gukjinMode).toBe('pi');
  });
});

describe('Full AI vs AI simulations (stress test)', () => {
  it('completes 100 Matgo (2P with bonus cards) rounds without deadlocks or card leaks', () => {
    const rng = makeRng(2026);
    let wins = 0;
    let nagaris = 0;

    for (let round = 0; round < 100; round++) {
      let state = startNewRound(DEFAULT_RULES_MATGO, round % 2 === 0 ? 'hard' : 'medium', {
        rng,
        dealerIndex: round % 2,
      });
      // Make both players AI for simulation
      state.players.forEach((p) => (p.isAI = true));

      let steps = 0;
      while (state.phase !== 'round_over' && steps < 200) {
        const action = decideAIMove(state, rng);
        state = executeAIAction(state, action);
        steps++;
      }

      expect(state.phase).toBe('round_over');
      expect(steps).toBeLessThan(200);
      expect(state.roundResult).not.toBeNull();

      // Verify total cards across all zones still equals 50!
      const totalCards =
        state.deck.length +
        state.floor.length +
        state.players.reduce(
          (sum, p) =>
            sum +
            p.hand.length +
            p.captured.gwang.length +
            p.captured.yeol.length +
            p.captured.tti.length +
            p.captured.pi.length,
          0
        );
      expect(totalCards).toBe(50);

      if (state.roundResult?.type === 'nagari') nagaris++;
      else wins++;
    }

    expect(wins).toBeGreaterThan(50);
    expect(wins + nagaris).toBe(100);
  });

  it('completes 100 3-player Go-Stop rounds without deadlocks or card leaks', () => {
    const rng = makeRng(7777);
    let wins = 0;

    for (let round = 0; round < 100; round++) {
      let state = startNewRound(DEFAULT_RULES_GOSTOP, round % 3 === 0 ? 'easy' : 'hard', {
        rng,
        dealerIndex: round % 3,
      });
      state.players.forEach((p) => (p.isAI = true));

      let steps = 0;
      while (state.phase !== 'round_over' && steps < 200) {
        const action = decideAIMove(state, rng);
        state = executeAIAction(state, action);
        steps++;
      }

      expect(state.phase).toBe('round_over');
      expect(steps).toBeLessThan(200);

      const totalCards =
        state.deck.length +
        state.floor.length +
        state.players.reduce(
          (sum, p) =>
            sum +
            p.hand.length +
            p.captured.gwang.length +
            p.captured.yeol.length +
            p.captured.tti.length +
            p.captured.pi.length,
          0
        );
      expect(totalCards).toBe(48);

      if (state.roundResult?.type !== 'nagari') wins++;
    }

    expect(wins).toBeGreaterThan(60);
  });
});

describe('Floor selection mid-turn', () => {
  function stateWith(players: PlayerState[], floor: string[], deck: string[]): GameState {
    return {
      rules: { ...DEFAULT_RULES_MATGO },
      difficulty: 'hard',
      roundNumber: 1,
      dealerIndex: 0,
      nagariMultiplier: 1,
      phase: 'playing',
      currentPlayerIndex: 0,
      players,
      floor: floor.map(getCard),
      ppukOwners: {},
      deck: deck.map(getCard),
      pendingFloorSelection: null,
      pendingShake: null,
      events: [],
      nextEventId: 1,
      lastTurn: null,
      roundResult: null,
      turnCount: 0,
    };
  }

  it('keeps jokbo announcement and hand captures when the flipped card needs a choice', () => {
    const me = emptyPlayer(0);
    me.hand = ['m03_1', 'm11_2', 'm11_3'].map(getCard);
    me.captured.tti.push(getCard('m01_1'), getCard('m02_1'));
    const opp = emptyPlayer(1);
    opp.hand = ['m05_0', 'm05_1'].map(getCard);
    // 3월 홍단 matches 3월 피 on floor (completes 홍단); flipped 7월 피 matches two 7월 cards
    const s = stateWith([me, opp], ['m03_2', 'm07_0', 'm07_1'], ['m07_2', 'm06_0', 'm06_1']);

    const afterPlay = playHandCard(s, 'm03_1');
    expect(afterPlay.phase).toBe('choose_floor');
    expect(afterPlay.pendingFloorSelection?.stage).toBe('deck');

    const done = selectFloorCard(afterPlay, 'm07_1');
    expect(done.events.some((e) => e.type === 'hongdan')).toBe(true);
    expect(done.lastTurn?.capturedCards.map((c) => c.id).sort()).toEqual(
      ['m03_1', 'm03_2', 'm07_1', 'm07_2'].sort()
    );
  });

  it('keeps the shake banner when the flipped card needs a choice', () => {
    const me = emptyPlayer(0);
    me.hand = ['m06_0', 'm06_1', 'm06_2', 'm11_2'].map(getCard);
    const opp = emptyPlayer(1);
    opp.hand = ['m05_0', 'm05_1'].map(getCard);
    // Shake 6월 (none on floor); flipped 3월 홍단 matches two 3월 floor cards
    const s = stateWith([me, opp], ['m03_0', 'm03_2', 'm12_1'], ['m03_1', 'm12_2', 'm12_3']);
    const afterPlay = playHandCard(s, 'm06_0', true);
    expect(afterPlay.pendingFloorSelection?.stage).toBe('deck');
    const done = selectFloorCard(afterPlay, 'm03_0');
    expect(done.players[0].shakeCount).toBe(1);
    expect(done.lastTurn?.highlightBanner).toContain('흔들기');
  });
});
