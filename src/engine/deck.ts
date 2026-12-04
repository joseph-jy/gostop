import { Card } from './types';

export const MONTH_NAMES: Record<number, string> = {
  0: '보너스',
  1: '1월 송학',
  2: '2월 매조',
  3: '3월 벚꽃',
  4: '4월 흑싸리',
  5: '5월 난초',
  6: '6월 모란',
  7: '7월 홍싸리',
  8: '8월 공산',
  9: '9월 국화',
  10: '10월 단풍',
  11: '11월 오동',
  12: '12월 비',
};

export const MONTH_SHORT: Record<number, string> = {
  0: '보너스',
  1: '1월',
  2: '2월',
  3: '3월',
  4: '4월',
  5: '5월',
  6: '6월',
  7: '7월',
  8: '8월',
  9: '9월',
  10: '10월',
  11: '11월',
  12: '12월',
};

export const STANDARD_DECK: Card[] = [
  // 1월 송학
  { id: 'm01_0', month: 1, kind: 'gwang', name: '송학 광', piValue: 0, variant: 0 },
  { id: 'm01_1', month: 1, kind: 'tti', name: '송학 홍단', piValue: 0, variant: 1, ttiType: 'hongdan' },
  { id: 'm01_2', month: 1, kind: 'pi', name: '송학 피1', piValue: 1, variant: 2 },
  { id: 'm01_3', month: 1, kind: 'pi', name: '송학 피2', piValue: 1, variant: 3 },

  // 2월 매조
  { id: 'm02_0', month: 2, kind: 'yeol', name: '매조 (고도리)', piValue: 0, variant: 0, godori: true },
  { id: 'm02_1', month: 2, kind: 'tti', name: '매조 홍단', piValue: 0, variant: 1, ttiType: 'hongdan' },
  { id: 'm02_2', month: 2, kind: 'pi', name: '매조 피1', piValue: 1, variant: 2 },
  { id: 'm02_3', month: 2, kind: 'pi', name: '매조 피2', piValue: 1, variant: 3 },

  // 3월 벚꽃
  { id: 'm03_0', month: 3, kind: 'gwang', name: '벚꽃 광', piValue: 0, variant: 0 },
  { id: 'm03_1', month: 3, kind: 'tti', name: '벚꽃 홍단', piValue: 0, variant: 1, ttiType: 'hongdan' },
  { id: 'm03_2', month: 3, kind: 'pi', name: '벚꽃 피1', piValue: 1, variant: 2 },
  { id: 'm03_3', month: 3, kind: 'pi', name: '벚꽃 피2', piValue: 1, variant: 3 },

  // 4월 흑싸리
  { id: 'm04_0', month: 4, kind: 'yeol', name: '흑싸리 새 (고도리)', piValue: 0, variant: 0, godori: true },
  { id: 'm04_1', month: 4, kind: 'tti', name: '흑싸리 초단', piValue: 0, variant: 1, ttiType: 'chodan' },
  { id: 'm04_2', month: 4, kind: 'pi', name: '흑싸리 피1', piValue: 1, variant: 2 },
  { id: 'm04_3', month: 4, kind: 'pi', name: '흑싸리 피2', piValue: 1, variant: 3 },

  // 5월 난초
  { id: 'm05_0', month: 5, kind: 'yeol', name: '난초 다리', piValue: 0, variant: 0 },
  { id: 'm05_1', month: 5, kind: 'tti', name: '난초 초단', piValue: 0, variant: 1, ttiType: 'chodan' },
  { id: 'm05_2', month: 5, kind: 'pi', name: '난초 피1', piValue: 1, variant: 2 },
  { id: 'm05_3', month: 5, kind: 'pi', name: '난초 피2', piValue: 1, variant: 3 },

  // 6월 모란
  { id: 'm06_0', month: 6, kind: 'yeol', name: '모란 나비', piValue: 0, variant: 0 },
  { id: 'm06_1', month: 6, kind: 'tti', name: '모란 청단', piValue: 0, variant: 1, ttiType: 'cheongdan' },
  { id: 'm06_2', month: 6, kind: 'pi', name: '모란 피1', piValue: 1, variant: 2 },
  { id: 'm06_3', month: 6, kind: 'pi', name: '모란 피2', piValue: 1, variant: 3 },

  // 7월 홍싸리
  { id: 'm07_0', month: 7, kind: 'yeol', name: '홍싸리 멧돼지', piValue: 0, variant: 0 },
  { id: 'm07_1', month: 7, kind: 'tti', name: '홍싸리 초단', piValue: 0, variant: 1, ttiType: 'chodan' },
  { id: 'm07_2', month: 7, kind: 'pi', name: '홍싸리 피1', piValue: 1, variant: 2 },
  { id: 'm07_3', month: 7, kind: 'pi', name: '홍싸리 피2', piValue: 1, variant: 3 },

  // 8월 공산
  { id: 'm08_0', month: 8, kind: 'gwang', name: '공산 달 광', piValue: 0, variant: 0 },
  { id: 'm08_1', month: 8, kind: 'yeol', name: '공산 기러기 (고도리)', piValue: 0, variant: 1, godori: true },
  { id: 'm08_2', month: 8, kind: 'pi', name: '공산 피1', piValue: 1, variant: 2 },
  { id: 'm08_3', month: 8, kind: 'pi', name: '공산 피2', piValue: 1, variant: 3 },

  // 9월 국화
  { id: 'm09_0', month: 9, kind: 'yeol', name: '국진 (열끗/쌍피)', piValue: 2, variant: 0, gukjin: true },
  { id: 'm09_1', month: 9, kind: 'tti', name: '국화 청단', piValue: 0, variant: 1, ttiType: 'cheongdan' },
  { id: 'm09_2', month: 9, kind: 'pi', name: '국화 피1', piValue: 1, variant: 2 },
  { id: 'm09_3', month: 9, kind: 'pi', name: '국화 피2', piValue: 1, variant: 3 },

  // 10월 단풍
  { id: 'm10_0', month: 10, kind: 'yeol', name: '단풍 사슴', piValue: 0, variant: 0 },
  { id: 'm10_1', month: 10, kind: 'tti', name: '단풍 청단', piValue: 0, variant: 1, ttiType: 'cheongdan' },
  { id: 'm10_2', month: 10, kind: 'pi', name: '단풍 피1', piValue: 1, variant: 2 },
  { id: 'm10_3', month: 10, kind: 'pi', name: '단풍 피2', piValue: 1, variant: 3 },

  // 11월 오동
  { id: 'm11_0', month: 11, kind: 'gwang', name: '오동 광', piValue: 0, variant: 0 },
  { id: 'm11_1', month: 11, kind: 'pi', name: '오동 쌍피', piValue: 2, variant: 1 },
  { id: 'm11_2', month: 11, kind: 'pi', name: '오동 피1', piValue: 1, variant: 2 },
  { id: 'm11_3', month: 11, kind: 'pi', name: '오동 피2', piValue: 1, variant: 3 },

  // 12월 비
  { id: 'm12_0', month: 12, kind: 'gwang', name: '비광', piValue: 0, variant: 0, biGwang: true },
  { id: 'm12_1', month: 12, kind: 'yeol', name: '비 제비', piValue: 0, variant: 1 },
  { id: 'm12_2', month: 12, kind: 'tti', name: '비 띠', piValue: 0, variant: 2, ttiType: 'bi' },
  { id: 'm12_3', month: 12, kind: 'pi', name: '비 쌍피', piValue: 2, variant: 3 },
];

export const BONUS_CARDS: Card[] = [
  { id: 'bonus_2pi', month: 0, kind: 'bonus', name: '황금 쌍피 (2피)', piValue: 2, variant: 0 },
  { id: 'bonus_3pi', month: 0, kind: 'bonus', name: '황금 쓰리피 (3피)', piValue: 3, variant: 1 },
];

export function createDeck(useBonusCards: boolean): Card[] {
  const base = STANDARD_DECK.map((c) => ({ ...c }));
  if (useBonusCards) {
    return [...base, ...BONUS_CARDS.map((c) => ({ ...c }))];
  }
  return base;
}

export function shuffleCards<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sortHand(cards: Card[]): Card[] {
  const kindOrder: Record<Card['kind'], number> = {
    bonus: -1,
    gwang: 0,
    yeol: 1,
    tti: 2,
    pi: 3,
  };
  return [...cards].sort((a, b) => {
    if (a.month !== b.month) {
      if (a.month === 0) return -1;
      if (b.month === 0) return 1;
      return a.month - b.month;
    }
    if (kindOrder[a.kind] !== kindOrder[b.kind]) {
      return kindOrder[a.kind] - kindOrder[b.kind];
    }
    return a.variant - b.variant;
  });
}

export function cardCaptureValue(card: Card): number {
  if (card.kind === 'bonus') return 12 + card.piValue * 2;
  if (card.kind === 'gwang') return card.biGwang ? 18 : 24;
  if (card.gukjin) return 17;
  if (card.godori) return 15;
  if (card.kind === 'tti') return card.ttiType === 'bi' ? 6 : 11;
  if (card.kind === 'yeol') return 9;
  if (card.piValue >= 2) return 14;
  return 4;
}
