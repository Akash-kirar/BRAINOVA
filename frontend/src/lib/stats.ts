import type { GameSession, UserStats } from '../hooks/useProgress';

/**
 * Formats a Date in the user's local timezone as YYYY-MM-DD so charts, streaks,
 * and daily missions align on the same local calendar day.
 */
export function getLocalDateString(date: Date = new Date()): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

/**
 * Calculates the composite Brain Score across all 10 cognitive categories.
 */
export function calculateBrainScore(highScores?: Partial<UserStats['highScores']> | null): number {
  if (!highScores) return 0;
  const categories: (keyof UserStats['highScores'])[] = [
    'memory',
    'speed',
    'focus',
    'logic',
    'math',
    'language',
    'visual',
    'observation',
    'executive',
    'creativity',
  ];
  const total = categories.reduce((sum, key) => sum + (Number(highScores[key]) || 0), 0);
  return Math.round(total / categories.length);
}

/**
 * Returns authoritative total XP (including bonus XP and legacy session totals).
 */
export function calculateTotalXP(
  stats?: Pick<UserStats, 'totalXp'> | null,
  sessions: Pick<GameSession, 'score'>[] = []
): number {
  const sessionXp = sessions.reduce((acc, curr) => acc + (curr.score || 0), 0);
  return Math.max(stats?.totalXp || 0, sessionXp);
}
