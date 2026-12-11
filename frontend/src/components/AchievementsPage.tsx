import React, { useMemo, useState } from 'react';
import {
  Award,
  Target,
  Zap,
  Sun,
  Shield,
  Lightbulb,
  CheckCircle,
  Heart,
  Layers,
  Crown,
  Timer,
  Book,
  Brain,
  Wind,
  Moon,
  TrendingUp,
  Calculator,
  Diamond,
  Gem,
  Trophy,
  Activity,
  Cpu,
  Check,
  Lock as LockIcon,
  Sparkles,
  Flag,
  Clock,
} from 'lucide-react';
import { GameSession, UserStats } from '../hooks/useProgress';
import { AchievementDefinition, evaluateAchievements } from '../lib/achievements';
import { PageContainer, SubPageHeader } from './ui/PageShell';

interface AchievementsPageProps {
  stats: UserStats;
  sessions?: GameSession[];
  onBack: () => void;
}

function AchievementIcon({ iconKey, color }: { iconKey: AchievementDefinition['iconKey']; color: string }) {
  const props = { className: 'w-6 h-6 sm:w-7 sm:h-7', style: { color }, strokeWidth: 2 };
  switch (iconKey) {
    case 'flag': return <Flag {...props} />;
    case 'shield': return <Shield {...props} />;
    case 'clock': return <Clock {...props} />;
    case 'brain': return <Brain {...props} />;
    case 'zap': return <Zap {...props} />;
    case 'sun': return <Sun {...props} />;
    case 'award': return <Award {...props} />;
    case 'lightbulb': return <Lightbulb {...props} />;
    case 'check-circle': return <CheckCircle {...props} />;
    case 'heart': return <Heart {...props} />;
    case 'layers': return <Layers {...props} />;
    case 'crown': return <Crown {...props} />;
    case 'timer': return <Timer {...props} />;
    case 'book': return <Book {...props} />;
    case 'wind': return <Wind {...props} />;
    case 'moon': return <Moon {...props} />;
    case 'trending-up': return <TrendingUp {...props} />;
    case 'calculator': return <Calculator {...props} />;
    case 'diamond': return <Diamond {...props} />;
    case 'gem': return <Gem {...props} />;
    case 'trophy': return <Trophy {...props} />;
    case 'activity': return <Activity {...props} />;
    case 'cpu': return <Cpu {...props} />;
    case 'sparkles': return <Sparkles {...props} />;
    case 'target': return <Target {...props} />;
  }
}

export default function AchievementsPage({ onBack, stats, sessions = [] }: AchievementsPageProps) {
  const [filter, setFilter] = useState<'all' | 'locked' | 'unlocked'>('all');

  const allAchievements = useMemo(
    () => evaluateAchievements(stats, sessions),
    [stats, sessions]
  );

  const filteredAchievements = useMemo(() => {
    if (filter === 'locked') return allAchievements.filter((a) => !a.unlocked);
    if (filter === 'unlocked') return allAchievements.filter((a) => a.unlocked);
    return allAchievements;
  }, [allAchievements, filter]);

  const unlockedCount = useMemo(
    () => allAchievements.filter((a) => a.unlocked).length,
    [allAchievements]
  );

  return (
    <div className="flex flex-col h-[100dvh] bg-[#07090e] font-sans text-white relative z-50">
      <SubPageHeader title="Achievements" onBack={onBack} />

      <div className="flex-1 overflow-y-auto pb-20">
        <PageContainer className="pt-5">
          {/* Top Trophy Card */}
          <div className="bg-[#12131f] rounded-[22px] sm:rounded-[24px] p-4 sm:p-6 border border-white/[0.08] mb-6 sm:mb-8 flex items-center gap-4 sm:gap-6 relative overflow-hidden">
            <div className="relative w-20 h-20 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center">
              <div className="absolute inset-2 rounded-full border border-purple-500/25" />
              <div className="absolute inset-4 sm:inset-5 rounded-full border border-purple-400/15" />

              <div className="relative z-10 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-b from-blue-500 to-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center border border-purple-300/30">
                <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
            </div>

            <div className="flex-1 min-w-0 relative z-10">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl sm:text-[40px] font-bold text-white tracking-tight leading-none">{unlockedCount}</span>
                <span className="text-base sm:text-[20px] text-white/50 font-medium">/ {allAchievements.length}</span>
              </div>
              <p className="text-xs sm:text-[14px] text-white/70 mb-3 sm:mb-4 font-medium truncate">Achievements Unlocked</p>

              <div className="h-2 bg-[#1c1f2e] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-400 rounded-full transition-all duration-500"
                  style={{ width: `${(unlockedCount / allAchievements.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2.5 sm:gap-3 mb-6 overflow-x-auto pb-1 hide-scrollbar">
            {([
              { id: 'all', label: `All (${allAchievements.length})` },
              { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
              { id: 'locked', label: `Locked (${allAchievements.length - unlockedCount})` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 sm:px-5 py-2 rounded-full font-semibold text-xs sm:text-[14px] whitespace-nowrap flex items-center gap-2 transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-purple-600 text-white border border-purple-400/40'
                    : 'bg-[#12131f] text-white/60 border border-white/[0.07] hover:text-white'
                }`}
              >
                {tab.id === 'locked' && <LockIcon className="w-3.5 h-3.5" />}
                {tab.id === 'unlocked' && <Check className="w-3.5 h-3.5" />}
                {tab.label}
              </button>
            ))}
          </div>

          {/* List Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <h3 className="font-semibold text-[15px] sm:text-[16px] text-white capitalize">{filter}</h3>
            <div className="flex-1 h-[1px] bg-white/10" />
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {filteredAchievements.map((ach) => (
              <div
                key={ach.id}
                className={`border rounded-[20px] p-4 sm:p-5 flex items-center gap-3.5 sm:gap-5 transition-colors relative overflow-hidden ${
                  ach.unlocked
                    ? 'bg-[#131524] border-purple-500/30 hover:bg-[#181a2c]'
                    : 'bg-[#10121c] border-white/[0.06] hover:bg-[#141724]'
                }`}
              >
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
                  <div
                    className={`absolute inset-0 bg-[#0b0d14] border-2 ${ach.hexagonBorder} ${ach.unlocked ? 'opacity-80' : 'opacity-35'}`}
                    style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', borderRadius: '4px' }}
                  />
                  <div className={`relative z-10 ${ach.unlocked ? '' : 'opacity-60'}`}>
                    <AchievementIcon iconKey={ach.iconKey} color={ach.color} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-[15px] sm:text-[16px] text-white mb-0.5 sm:mb-1 tracking-wide truncate">{ach.title}</h4>
                  <p className="text-xs sm:text-[13px] text-[#9ca3af] mb-1.5 sm:mb-2 line-clamp-2">{ach.subtitle}</p>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="text-xs sm:text-[13px] font-bold text-yellow-400">{ach.xp} XP</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 sm:gap-3 shrink-0">
                  {ach.unlocked ? (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={3} />
                    </div>
                  ) : (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                      <LockIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/30" />
                    </div>
                  )}
                  <span className={`text-[11px] sm:text-[12px] font-medium ${ach.unlocked ? 'text-emerald-400' : 'text-white/40'}`}>
                    {ach.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </PageContainer>
      </div>
    </div>
  );
}
