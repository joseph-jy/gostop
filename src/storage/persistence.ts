import {
  DEFAULT_RULES_GOSTOP,
  DEFAULT_RULES_MATGO,
  Difficulty,
  GameRules,
  GameSpeed,
} from '../engine/types';

export interface AppSettings {
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  showCardLabels: boolean;
  largeText: boolean;
  speed: GameSpeed;
  difficulty: Difficulty;
  matgoRules: GameRules;
  gostopRules: GameRules;
}

export interface PlayerStats {
  money: number;
  wins: number;
  losses: number;
  nagaris: number;
  highestScore: number;
  totalRounds: number;
}

const SETTINGS_KEY = 'hanpan_gostop_settings_v1';
const STATS_KEY = 'hanpan_gostop_stats_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  sfxEnabled: true,
  voiceEnabled: true,
  showCardLabels: true,
  largeText: false,
  speed: 'normal',
  difficulty: 'medium',
  matgoRules: { ...DEFAULT_RULES_MATGO },
  gostopRules: { ...DEFAULT_RULES_GOSTOP },
};

export const DEFAULT_STATS: PlayerStats = {
  money: 100_000,
  wins: 0,
  losses: 0,
  nagaris: 0,
  highestScore: 0,
  totalRounds: 0,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      matgoRules: { ...DEFAULT_RULES_MATGO, ...(parsed.matgoRules || {}), mode: 'matgo' },
      gostopRules: { ...DEFAULT_RULES_GOSTOP, ...(parsed.gostopRules || {}), mode: 'gostop' },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export function getSpeedDelayMs(speed: GameSpeed): number {
  if (speed === 'slow') return 1150;
  if (speed === 'fast') return 420;
  return 760;
}
