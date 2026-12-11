import { GameSession, UserStats } from '../hooks/useProgress';

export interface AchievementDefinition {
  id: string;
  title: string;
  subtitle: string;
  xp: number;
  iconKey:
    | 'flag'
    | 'shield'
    | 'clock'
    | 'brain'
    | 'zap'
    | 'sun'
    | 'award'
    | 'lightbulb'
    | 'check-circle'
    | 'heart'
    | 'layers'
    | 'crown'
    | 'timer'
    | 'book'
    | 'wind'
    | 'moon'
    | 'trending-up'
    | 'calculator'
    | 'diamond'
    | 'gem'
    | 'trophy'
    | 'activity'
    | 'cpu'
    | 'sparkles'
    | 'target';
  color: string;
  hexagonBorder: string;
  unlocked: boolean;
  date: 'Unlocked' | 'Locked';
}

function hasThreeGamesInTenMinutes(sessions: GameSession[]): boolean {
  if (sessions.length < 3) return false;
  const sorted = [...sessions].map((s) => s.timestamp).sort((a, b) => a - b);
  for (let i = 0; i <= sorted.length - 3; i++) {
    if (sorted[i + 2] - sorted[i] <= 10 * 60 * 1000) {
      return true;
    }
  }
  return false;
}

function hasWeekendBothDays(sessions: GameSession[]): boolean {
  let hasSat = false;
  let hasSun = false;
  for (const s of sessions) {
    const day = new Date(s.timestamp).getDay();
    if (day === 6) hasSat = true;
    if (day === 0) hasSun = true;
    if (hasSat && hasSun) return true;
  }
  return false;
}

/**
 * Single source of truth for evaluating all 34 Brainova achievements from real user stats and sessions.
 */
export function evaluateAchievements(
  stats: UserStats,
  sessions: GameSession[] = []
): AchievementDefinition[] {
  const highScores = stats.highScores;
  const totalXp = Math.max(
    stats.totalXp || 0,
    sessions.reduce((sum, s) => sum + (s.score || 0), 0)
  );
  const focusSessionsCount = sessions.filter((s) => s.gameType === 'focus').length;
  const mathSessionsCount = sessions.filter((s) => s.gameType === 'math').length;
  const languageSessionsCount = sessions.filter((s) => s.gameType === 'language').length;
  const logicSessionsCount = sessions.filter((s) => s.gameType === 'logic').length;

  const hasEarlySession = sessions.some((s) => new Date(s.timestamp).getHours() < 8);
  const hasNightSession = sessions.some((s) => new Date(s.timestamp).getHours() >= 22);
  const hasFastReaction = sessions.some(
    (s) => typeof s.reactionTime === 'number' && s.reactionTime > 0 && s.reactionTime < 200
  );
  const hasPerfectAccuracy = sessions.some((s) => s.accuracy === 100);
  const reachedLevel10 = sessions.some((s) => (s.maxLevel || 0) >= 10);
  const allCategoriesPlayed = Object.values(highScores).every((score) => (score || 0) > 0);
  const maxCategoryScore = Math.max(...Object.values(highScores).map((s) => s || 0), 0);

  const items: Omit<AchievementDefinition, 'date'>[] = [
    {
      id: 'first_step',
      title: 'First Step',
      subtitle: 'Complete your first game',
      xp: 10,
      iconKey: 'flag',
      color: '#10b981',
      hexagonBorder: 'border-[#10b981]',
      unlocked: stats.totalGamesPlayed > 0,
    },
    {
      id: 'streak_7',
      title: '7 Day Streak',
      subtitle: 'Play for 7 days in a row',
      xp: 20,
      iconKey: 'shield',
      color: '#10b981',
      hexagonBorder: 'border-[#10b981]',
      unlocked: stats.longestStreak >= 7,
    },
    {
      id: 'focus_master',
      title: 'Focus Master',
      subtitle: 'Focus score above 80',
      xp: 30,
      iconKey: 'clock',
      color: '#fbbf24',
      hexagonBorder: 'border-[#fbbf24]',
      unlocked: highScores.focus >= 80,
    },
    {
      id: 'brain_analyzer',
      title: 'Brain Analyzer',
      subtitle: 'Play more than 5 games',
      xp: 25,
      iconKey: 'brain',
      color: '#3b82f6',
      hexagonBorder: 'border-[#3b82f6]',
      unlocked: stats.totalGamesPlayed > 5,
    },
    {
      id: 'quick_thinker',
      title: 'Quick Thinker',
      subtitle: '1,000 Total XP',
      xp: 50,
      iconKey: 'zap',
      color: '#a855f7',
      hexagonBorder: 'border-[#a855f7]',
      unlocked: totalXp >= 1000,
    },
    {
      id: 'early_riser',
      title: 'Early Riser',
      subtitle: 'Play before 8 AM',
      xp: 40,
      iconKey: 'sun',
      color: '#eab308',
      hexagonBorder: 'border-[#eab308]',
      unlocked: hasEarlySession,
    },
    {
      id: 'week_warrior',
      title: 'Week Warrior',
      subtitle: 'Maintain a 7-day streak',
      xp: 60,
      iconKey: 'award',
      color: '#ef4444',
      hexagonBorder: 'border-[#ef4444]',
      unlocked: stats.longestStreak >= 7,
    },
    {
      id: 'logic_legend',
      title: 'Logic Legend',
      subtitle: 'Score 2,000 in logic',
      xp: 100,
      iconKey: 'lightbulb',
      color: '#f97316',
      hexagonBorder: 'border-[#f97316]',
      unlocked: highScores.logic >= 2000,
    },
    {
      id: 'perfect_week',
      title: 'Perfectionist',
      subtitle: 'Finish a game with 100% accuracy',
      xp: 150,
      iconKey: 'check-circle',
      color: '#14b8a6',
      hexagonBorder: 'border-[#14b8a6]',
      unlocked: hasPerfectAccuracy,
    },
    {
      id: 'dedicated_mind',
      title: 'Dedicated Mind',
      subtitle: '14 Day Streak',
      xp: 200,
      iconKey: 'heart',
      color: '#ec4899',
      hexagonBorder: 'border-[#ec4899]',
      unlocked: stats.longestStreak >= 14,
    },
    {
      id: 'habit_builder',
      title: 'Habit Builder',
      subtitle: '30 Day Streak',
      xp: 300,
      iconKey: 'layers',
      color: '#8b5cf6',
      hexagonBorder: 'border-[#8b5cf6]',
      unlocked: stats.longestStreak >= 30,
    },
    {
      id: 'century_mark',
      title: 'Century Mark',
      subtitle: '100 Games Played',
      xp: 250,
      iconKey: 'crown',
      color: '#eab308',
      hexagonBorder: 'border-[#eab308]',
      unlocked: stats.totalGamesPlayed >= 100,
    },
    {
      id: 'speed_demon',
      title: 'Speed Demon',
      subtitle: 'React under 200ms or score 500+ Speed',
      xp: 150,
      iconKey: 'timer',
      color: '#f43f5e',
      hexagonBorder: 'border-[#f43f5e]',
      unlocked: hasFastReaction || highScores.speed >= 500,
    },
    {
      id: 'word_smith',
      title: 'Word Smith',
      subtitle: 'Play 10 language games or score 300+',
      xp: 120,
      iconKey: 'book',
      color: '#6366f1',
      hexagonBorder: 'border-[#6366f1]',
      unlocked: languageSessionsCount >= 10 || highScores.language >= 300,
    },
    {
      id: 'memory_elephant',
      title: 'Memory Elephant',
      subtitle: 'Reach Level 10 in any game',
      xp: 250,
      iconKey: 'brain',
      color: '#94a3b8',
      hexagonBorder: 'border-[#94a3b8]',
      unlocked: reachedLevel10,
    },
    {
      id: 'zen_master',
      title: 'Zen Master',
      subtitle: 'Play 50 Focus games',
      xp: 200,
      iconKey: 'wind',
      color: '#14b8a6',
      hexagonBorder: 'border-[#14b8a6]',
      unlocked: focusSessionsCount >= 50,
    },
    {
      id: 'night_owl',
      title: 'Night Owl',
      subtitle: 'Play after 10 PM',
      xp: 100,
      iconKey: 'moon',
      color: '#6366f1',
      hexagonBorder: 'border-[#6366f1]',
      unlocked: hasNightSession,
    },
    {
      id: 'unstoppable',
      title: 'Unstoppable Force',
      subtitle: 'Score 500+ in any category',
      xp: 150,
      iconKey: 'trending-up',
      color: '#f97316',
      hexagonBorder: 'border-[#f97316]',
      unlocked: maxCategoryScore >= 500,
    },
    {
      id: 'math_whiz',
      title: 'Math Whiz',
      subtitle: 'Play 10 math games or score 500+',
      xp: 120,
      iconKey: 'calculator',
      color: '#0ea5e9',
      hexagonBorder: 'border-[#0ea5e9]',
      unlocked: mathSessionsCount >= 10 || highScores.math >= 500,
    },
    {
      id: 'flawless_run',
      title: 'Flawless Run',
      subtitle: '100% accuracy in a session',
      xp: 200,
      iconKey: 'diamond',
      color: '#06b6d4',
      hexagonBorder: 'border-[#06b6d4]',
      unlocked: hasPerfectAccuracy,
    },
    {
      id: 'elite_mind',
      title: 'Elite Mind',
      subtitle: '10,000 XP Reached',
      xp: 500,
      iconKey: 'gem',
      color: '#d946ef',
      hexagonBorder: 'border-[#d946ef]',
      unlocked: totalXp >= 10000,
    },
    {
      id: 'top_percent',
      title: 'Top Contender',
      subtitle: 'Reach 5,000 Total XP',
      xp: 1000,
      iconKey: 'trophy',
      color: '#fbbf24',
      hexagonBorder: 'border-[#fbbf24]',
      unlocked: totalXp >= 5000,
    },
    {
      id: 'consistent',
      title: 'Steady Growth',
      subtitle: 'Play 5 days in a row',
      xp: 100,
      iconKey: 'activity',
      color: '#22c55e',
      hexagonBorder: 'border-[#22c55e]',
      unlocked: stats.longestStreak >= 5,
    },
    {
      id: 'cognitive_master',
      title: 'Cognitive Master',
      subtitle: 'Record a score in all 10 categories',
      xp: 2000,
      iconKey: 'cpu',
      color: '#c026d3',
      hexagonBorder: 'border-[#c026d3]',
      unlocked: allCategoriesPlayed,
    },
    {
      id: 'puzzle_solver',
      title: 'Puzzle Solver',
      subtitle: 'Play 15 logic games or score 500+',
      xp: 120,
      iconKey: 'sparkles',
      color: '#f43f5e',
      hexagonBorder: 'border-[#f43f5e]',
      unlocked: logicSessionsCount >= 15 || highScores.logic >= 500,
    },
    {
      id: 'social_butterfly',
      title: 'Dedicated Trainee',
      subtitle: 'Play 25 total games',
      xp: 50,
      iconKey: 'activity',
      color: '#0ea5e9',
      hexagonBorder: 'border-[#0ea5e9]',
      unlocked: stats.totalGamesPlayed >= 25,
    },
    {
      id: 'sharp_eyes',
      title: 'Sharp Eyes',
      subtitle: 'Observation score above 80',
      xp: 150,
      iconKey: 'target',
      color: '#a855f7',
      hexagonBorder: 'border-[#a855f7]',
      unlocked: highScores.observation >= 80,
    },
    {
      id: 'creative_spark',
      title: 'Creative Spark',
      subtitle: 'Creativity score above 80',
      xp: 150,
      iconKey: 'sparkles',
      color: '#ec4899',
      hexagonBorder: 'border-[#ec4899]',
      unlocked: highScores.creativity >= 80,
    },
    {
      id: 'multi_tasker',
      title: 'Multi-Tasker',
      subtitle: 'Play 3 games within 10 mins',
      xp: 100,
      iconKey: 'layers',
      color: '#14b8a6',
      hexagonBorder: 'border-[#14b8a6]',
      unlocked: hasThreeGamesInTenMinutes(sessions),
    },
    {
      id: 'weekend_warrior',
      title: 'Weekend Warrior',
      subtitle: 'Play on both Sat & Sun',
      xp: 50,
      iconKey: 'clock',
      color: '#f59e0b',
      hexagonBorder: 'border-[#f59e0b]',
      unlocked: hasWeekendBothDays(sessions),
    },
    {
      id: 'half_century',
      title: 'Half Century',
      subtitle: '50 Games Played',
      xp: 100,
      iconKey: 'flag',
      color: '#eab308',
      hexagonBorder: 'border-[#eab308]',
      unlocked: stats.totalGamesPlayed >= 50,
    },
    {
      id: 'loyal_member',
      title: 'Loyal Member',
      subtitle: '100 Days active',
      xp: 500,
      iconKey: 'heart',
      color: '#f43f5e',
      hexagonBorder: 'border-[#f43f5e]',
      unlocked: stats.streakHistory.length >= 100,
    },
    {
      id: 'super_focus',
      title: 'Executive Strategist',
      subtitle: 'Executive score above 80',
      xp: 200,
      iconKey: 'target',
      color: '#10b981',
      hexagonBorder: 'border-[#10b981]',
      unlocked: highScores.executive >= 80,
    },
    {
      id: 'grand_master',
      title: 'Grand Master',
      subtitle: 'Reach 50,000 XP',
      xp: 1000,
      iconKey: 'crown',
      color: '#fbbf24',
      hexagonBorder: 'border-[#fbbf24]',
      unlocked: totalXp >= 50000,
    },
  ];

  return items.map((item) => ({
    ...item,
    date: item.unlocked ? 'Unlocked' : 'Locked',
  }));
}

export function getUnlockedAchievementsCount(stats: UserStats, sessions: GameSession[] = []): number {
  return evaluateAchievements(stats, sessions).filter((a) => a.unlocked).length;
}
