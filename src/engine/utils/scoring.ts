import type { GameId } from '../types';

const BEST_SCORES_KEY = 'campus_crush_games_best_scores_v1';
const PLAYED_COUNT_KEY = 'campus_crush_games_played_v1';

export type BestScoreMap = Partial<Record<GameId, number>>;
export type PlayedCountMap = Partial<Record<GameId, number>>;

export function calculateTimeBonus(
  elapsedSeconds: number,
  targetSeconds: number,
  maxBonus: number
): number {
  if (elapsedSeconds >= targetSeconds) return 0;
  const ratio = Math.max(0, (targetSeconds - elapsedSeconds) / targetSeconds);
  return Math.round(ratio * maxBonus);
}

export function calculateStreakBonus(streak: number, stepPoints = 15): number {
  if (streak <= 1) return 0;
  return (streak - 1) * stepPoints;
}

export function formatScore(score: number): string {
  return Math.max(0, Math.round(score)).toLocaleString('en-US');
}

export function loadBestScores(): BestScoreMap {
  try {
    const raw = window.localStorage.getItem(BEST_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as BestScoreMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveBestScore(gameId: GameId, score: number): {
  bestScores: BestScoreMap;
  isNewBest: boolean;
} {
  const current = loadBestScores();
  const previous = current[gameId] ?? 0;
  const isNewBest = score > previous;
  const next: BestScoreMap = isNewBest ? { ...current, [gameId]: score } : current;

  if (isNewBest) {
    try {
      window.localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }

  return { bestScores: next, isNewBest };
}

export function loadPlayedCounts(): PlayedCountMap {
  try {
    const raw = window.localStorage.getItem(PLAYED_COUNT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PlayedCountMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function incrementPlayedCount(gameId: GameId): PlayedCountMap {
  const current = loadPlayedCounts();
  const next: PlayedCountMap = {
    ...current,
    [gameId]: (current[gameId] ?? 0) + 1,
  };
  try {
    window.localStorage.setItem(PLAYED_COUNT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
