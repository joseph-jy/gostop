import {
  Card,
  GameRules,
  LoserPayout,
  PlayerState,
  RoundResult,
  ScoreBreakdown,
} from './types';

function hasIds(cards: Card[], ids: string[]): boolean {
  const set = new Set(cards.map((c) => c.id));
  return ids.every((id) => set.has(id));
}

function evaluateWithGukjin(player: PlayerState, gukjinAsPi: boolean): ScoreBreakdown {
  const { gwang, yeol, tti, pi } = player.captured;
  const hasGukjin = yeol.some((c) => c.gukjin);
  const effectiveGukjinAsPi = hasGukjin && gukjinAsPi;

  const badges: string[] = [];

  // 1. 광 (Gwang)
  const gwangCount = gwang.length;
  const hasBiGwang = gwang.some((c) => c.biGwang);
  let gwangScore = 0;
  let gwangLabel: string | null = null;
  if (gwangCount === 5) {
    gwangScore = 15;
    gwangLabel = '오광';
  } else if (gwangCount === 4) {
    gwangScore = 4;
    gwangLabel = '사광';
  } else if (gwangCount === 3) {
    if (hasBiGwang) {
      gwangScore = 2;
      gwangLabel = '비삼광';
    } else {
      gwangScore = 3;
      gwangLabel = '삼광';
    }
  }
  if (gwangLabel) badges.push(gwangLabel);

  // 2. 열끗 (Yeol) & 고도리
  const effectiveYeol = effectiveGukjinAsPi ? yeol.filter((c) => !c.gukjin) : yeol;
  const yeolCount = effectiveYeol.length;
  const godoriBonus = hasIds(effectiveYeol, ['m02_0', 'm04_0', 'm08_1']) ? 5 : 0;
  if (godoriBonus > 0) badges.push('고도리');
  const yeolCountScore = yeolCount >= 5 ? yeolCount - 4 : 0;
  const yeolScore = yeolCountScore + godoriBonus;

  // 3. 띠 (Tti) & 홍단/청단/초단
  const ttiCount = tti.length;
  const hongdanBonus = hasIds(tti, ['m01_1', 'm02_1', 'm03_1']) ? 3 : 0;
  const cheongdanBonus = hasIds(tti, ['m06_1', 'm09_1', 'm10_1']) ? 3 : 0;
  const chodanBonus = hasIds(tti, ['m04_1', 'm05_1', 'm07_1']) ? 3 : 0;
  if (hongdanBonus > 0) badges.push('홍단');
  if (cheongdanBonus > 0) badges.push('청단');
  if (chodanBonus > 0) badges.push('초단');
  const ttiCountScore = ttiCount >= 5 ? ttiCount - 4 : 0;
  const ttiScore = ttiCountScore + hongdanBonus + cheongdanBonus + chodanBonus;

  // 4. 피 (Pi)
  const rawPiCount = pi.reduce((sum, c) => sum + c.piValue, 0);
  const piCount = rawPiCount + (effectiveGukjinAsPi ? 2 : 0);
  const piScore = piCount >= 10 ? piCount - 9 : 0;

  // 5. Base & Go bonuses
  const baseScore = gwangScore + yeolScore + ttiScore + piScore;
  const goBonus = player.goCount;
  const goMultiplier = player.goCount >= 3 ? Math.pow(2, player.goCount - 2) : 1;
  const total = baseScore > 0 ? (baseScore + goBonus) * goMultiplier : 0;

  return {
    total,
    baseScore,
    gwangScore,
    gwangLabel,
    yeolScore,
    godoriBonus,
    ttiScore,
    hongdanBonus,
    cheongdanBonus,
    chodanBonus,
    piScore,
    piCount,
    yeolCount,
    ttiCount,
    gwangCount,
    goBonus,
    goMultiplier,
    gukjinAsPi: effectiveGukjinAsPi,
    badges,
  };
}

export function calculateScore(player: PlayerState): ScoreBreakdown {
  const hasGukjin = player.captured.yeol.some((c) => c.gukjin);
  if (!hasGukjin) {
    return evaluateWithGukjin(player, false);
  }
  if (player.gukjinMode === 'yeol') {
    return evaluateWithGukjin(player, false);
  }
  if (player.gukjinMode === 'pi') {
    return evaluateWithGukjin(player, true);
  }
  // Auto: pick higher baseScore; tie-break toward pi if piCount >= 8 else yeol if yeolCount >= 4
  const asYeol = evaluateWithGukjin(player, false);
  const asPi = evaluateWithGukjin(player, true);
  if (asPi.baseScore > asYeol.baseScore) return asPi;
  if (asYeol.baseScore > asPi.baseScore) return asYeol;
  if (asPi.piCount >= 8) return asPi;
  return asYeol;
}

export function getTargetScore(rules: GameRules): number {
  return rules.mode === 'matgo' ? 7 : 3;
}

export function getEffectivePiCount(player: PlayerState, preferMaxPi = false): number {
  const basePi = player.captured.pi.reduce((sum, c) => sum + c.piValue, 0);
  const hasGukjin = player.captured.yeol.some((c) => c.gukjin);
  if (!hasGukjin) return basePi;
  if (preferMaxPi) return basePi + 2;
  const score = calculateScore(player);
  return score.piCount;
}

export function calculateRoundResult(
  winner: PlayerState,
  allPlayers: PlayerState[],
  rules: GameRules,
  nagariMultiplier: number,
  winType: 'win' | 'chongtong' | 'three_ppuk' = 'win'
): RoundResult {
  const losers = allPlayers.filter((p) => p.id !== winner.id);
  const effectiveNagari = rules.useNagari ? Math.max(1, nagariMultiplier) : 1;

  if (winType === 'chongtong' || winType === 'three_ppuk') {
    const fixedPoints = winType === 'chongtong' ? 10 : rules.mode === 'matgo' ? 7 : 5;
    const label = winType === 'chongtong' ? '총통 즉시 승리' : '3뻑 즉시 승리';
    const payouts: LoserPayout[] = losers.map((loser) => {
      const reasons = [label];
      if (effectiveNagari > 1) reasons.push(`나가리 ×${effectiveNagari}`);
      const finalPoints = fixedPoints * effectiveNagari;
      return {
        loserId: loser.id,
        loserName: loser.name,
        basePoints: fixedPoints,
        multiplier: effectiveNagari,
        reasons,
        finalPoints,
        amount: finalPoints * rules.pointValue,
        paidById: loser.id,
      };
    });
    const totalWonPoints = payouts.reduce((s, p) => s + p.finalPoints, 0);
    const totalWonAmount = payouts.reduce((s, p) => s + p.amount, 0);
    return {
      type: winType,
      winnerId: winner.id,
      winnerName: winner.name,
      scoreBreakdown: calculateScore(winner),
      payouts,
      totalWonPoints,
      totalWonAmount,
      nagariMultiplierApplied: effectiveNagari,
      summary: `${winner.name} ${label}! (${totalWonPoints}점)`,
    };
  }

  const breakdown = calculateScore(winner);
  const baseWithGo = breakdown.baseScore + breakdown.goBonus;
  const piBakThreshold = rules.mode === 'matgo' ? 7 : 5;

  // Check if any loser declared Go (for 3P Go-Bak / 독박)
  const goLoser = rules.useGoBak ? losers.find((l) => l.goCount > 0) : undefined;

  const payouts: LoserPayout[] = losers.map((loser) => {
    let multiplier = 1;
    const reasons: string[] = [];

    if (winner.goCount >= 3) {
      const goMult = Math.pow(2, winner.goCount - 2);
      multiplier *= goMult;
      reasons.push(`${winner.goCount}고 ×${goMult}`);
    }

    if (winner.shakeCount > 0) {
      const m = Math.pow(2, winner.shakeCount);
      multiplier *= m;
      reasons.push(`흔들기 ×${m}`);
    }

    if (winner.bombCount > 0) {
      const m = Math.pow(2, winner.bombCount);
      multiplier *= m;
      reasons.push(`폭탄 ×${m}`);
    }

    if (rules.useMeongBak && breakdown.yeolCount >= 7) {
      multiplier *= 2;
      reasons.push('멍박(멍따) ×2');
    }

    if (rules.useGwangBak && breakdown.gwangScore > 0 && loser.captured.gwang.length === 0) {
      multiplier *= 2;
      reasons.push('광박 ×2');
    }

    if (rules.usePiBak && breakdown.piScore > 0) {
      const loserPi = getEffectivePiCount(loser, true);
      if (loserPi > 0 && loserPi <= piBakThreshold) {
        multiplier *= 2;
        reasons.push(`피박(${loserPi}피) ×2`);
      }
    }

    if (rules.useGoBak && rules.mode === 'matgo' && loser.goCount > 0) {
      multiplier *= 2;
      reasons.push('고박 ×2');
    }

    if (effectiveNagari > 1) {
      multiplier *= effectiveNagari;
      reasons.push(`나가리 ×${effectiveNagari}`);
    }

    const paidById =
      rules.useGoBak && rules.mode === 'gostop' && goLoser ? goLoser.id : loser.id;

    if (rules.useGoBak && rules.mode === 'gostop' && goLoser && loser.id !== goLoser.id) {
      reasons.push(`${goLoser.name} 고박 독박`);
    }

    const finalPoints = baseWithGo * multiplier;
    return {
      loserId: loser.id,
      loserName: loser.name,
      basePoints: baseWithGo,
      multiplier,
      reasons,
      finalPoints,
      amount: finalPoints * rules.pointValue,
      paidById,
    };
  });

  const totalWonPoints = payouts.reduce((s, p) => s + p.finalPoints, 0);
  const totalWonAmount = payouts.reduce((s, p) => s + p.amount, 0);

  return {
    type: 'win',
    winnerId: winner.id,
    winnerName: winner.name,
    scoreBreakdown: breakdown,
    payouts,
    totalWonPoints,
    totalWonAmount,
    nagariMultiplierApplied: effectiveNagari,
    summary: `${winner.name} 승리! (${totalWonPoints}점, ${totalWonAmount.toLocaleString()}원)`,
  };
}
