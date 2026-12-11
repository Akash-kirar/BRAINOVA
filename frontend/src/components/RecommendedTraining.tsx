import React, { useMemo } from 'react';
import { Grid3X3, Brain, Play, Zap, Sparkles, Crown, Target, Calculator } from 'lucide-react';
import { allGames } from '../App';

interface Session {
  gameType: string;
  score: number;
}

interface RecommendedTrainingProps {
  onPlay?: (gameId: string) => void;
  sessions?: Session[];
}

export default function RecommendedTraining({ onPlay, sessions = [] }: RecommendedTrainingProps) {
  // Determine weakest category
  const getWeakestCategory = () => {
    if (!sessions || sessions.length === 0) {
      // Default fallback
      return 'Logic';
    }

    const categoryStats: Record<string, { totalScore: number; count: number }> = {};
    
    sessions.forEach(session => {
      // Map session gameType (e.g., 'memory') to allGames category (e.g., 'Memory')
      const cat = session.gameType.charAt(0).toUpperCase() + session.gameType.slice(1);
      
      if (!categoryStats[cat]) {
        categoryStats[cat] = { totalScore: 0, count: 0 };
      }
      categoryStats[cat].totalScore += session.score;
      categoryStats[cat].count += 1;
    });

    let weakestCategory = 'Logic';
    let lowestAvg = Infinity;

    Object.keys(categoryStats).forEach(cat => {
      const avg = categoryStats[cat].totalScore / categoryStats[cat].count;
      if (avg < lowestAvg) {
        lowestAvg = avg;
        weakestCategory = cat;
      }
    });

    return weakestCategory;
  };

  const weakestCategory = getWeakestCategory();

  // Pick 3 games from the weakest category
  const recommendations = useMemo(() => {
    // Filter allGames by the weakest category
    const categoryGames = allGames.filter(g => g.category === weakestCategory);
    
    // If we don't have enough games in that category, just mix with allGames
    let pool = categoryGames.length >= 3 ? categoryGames : allGames;

    // Use a simple seed based on the current day to keep recommendations stable for the day
    const today = new Date();
    const seed = today.getDate() + today.getMonth();
    
    // Shuffle pool with seed
    const shuffled = [...pool].sort((a, b) => {
      const hashA = (a.id.charCodeAt(0) + seed) % 10;
      const hashB = (b.id.charCodeAt(0) + seed) % 10;
      return hashA - hashB;
    });

    return shuffled.slice(0, 3).map(game => ({
      id: game.id,
      gameId: game.id,
      name: game.title,
      category: game.category,
      icon: (game as any).icon,
      iconBg: `${(game as any).color} border ${(game as any).border || 'border-white/10'}`,
      isPremium: (game as any).isPremium
    }));
  }, [weakestCategory]);

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-[#a855f7]" />
        <h3 className="text-lg sm:text-[20px] font-bold text-white">AI Recommended Training</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {recommendations.map((item) => (
          <div 
            key={item.id}
            onClick={() => onPlay && onPlay(item.gameId)}
            className="flex justify-between items-center bg-[#181922] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 cursor-pointer hover:bg-[#1e202c] hover:border-white/15 transition-colors shadow-sm group gap-3"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                {item.icon}
              </div>
              <div className="text-left min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h4 className="font-bold text-[15px] sm:text-base text-white tracking-tight mb-0.5 line-clamp-1">{item.name}</h4>
                  {item.isPremium && (
                    <Crown className="w-4 h-4 text-[#f59e0b] shrink-0" />
                  )}
                </div>
                <p className="text-xs text-white/50 truncate">{item.category} • Focus area</p>
              </div>
            </div>
            <div className="shrink-0 w-8 h-8 rounded-full bg-white/[0.05] group-hover:bg-white/10 flex items-center justify-center transition-colors">
              <Play className="w-4 h-4 text-white/60 group-hover:text-white transition-colors ml-0.5" strokeWidth={2} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

