import React, { useMemo, useState } from 'react';
import { ChevronLeft, Crown, ChevronRight } from 'lucide-react';
import { getLeaderboardAvatar } from '../hooks/useLeaderboard';
import UserAvatar from './UserAvatar';

interface LeaderboardPageProps {
  onBack: () => void;
  profileName?: string;
  entries: any[];
  loading: boolean;
  currentUserId: string | null;
}

interface DisplayUser {
  id?: string;
  rank: number;
  name: string;
  xp: string;
  image: string;
  isCurrentUser: boolean;
  isEmpty?: boolean;
}

export default function LeaderboardPage({ onBack, profileName, entries, loading, currentUserId }: LeaderboardPageProps) {
  const [showMore, setShowMore] = useState(false);

  const rankedUsers = useMemo<DisplayUser[]>(() => {
    return entries.map((entry, index) => {
      const isCurrentUser = entry.id === currentUserId;
      const displayName = isCurrentUser
        ? profileName
          ? `${profileName} (You)`
          : `${entry.name} (You)`
        : entry.name;

      return {
        id: entry.id,
        rank: index + 1,
        name: displayName,
        xp: `${entry.xp.toLocaleString()} XP`,
        image: getLeaderboardAvatar(entry.avatarUrl, entry.id),
        isCurrentUser,
      };
    });
  }, [entries, currentUserId, profileName]);

  const userRank = rankedUsers.find((user) => user.isCurrentUser)?.rank ?? null;

  const allListUsers = rankedUsers.slice(3);

  let initialUsers = allListUsers.slice(0, 7);
  if (userRank && userRank > 10) {
    const userEntry = allListUsers.find((user) => user.isCurrentUser);
    if (userEntry) {
      initialUsers = [...allListUsers.slice(0, 6), userEntry];
    }
  }

  const displayedUsers = showMore ? allListUsers : initialUsers;

  const getPodiumUser = (targetRank: number): DisplayUser => {
    const user = rankedUsers[targetRank - 1];
    if (user) return user;

    return {
      rank: targetRank,
      name: '',
      xp: '',
      image: '',
      isCurrentUser: false,
      isEmpty: true,
    };
  };

  const rank1 = getPodiumUser(1);
  const rank2 = getPodiumUser(2);
  const rank3 = getPodiumUser(3);

  return (
    <div className="flex flex-col h-[100dvh] bg-[#050505] font-sans text-white relative z-50">
      {/* Header */}
      <div className="w-full max-w-5xl mx-auto flex items-center px-4 sm:px-6 lg:px-8 py-4 sm:py-5 shrink-0 bg-[#050505] z-10 sticky top-0">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center -ml-2 text-white cursor-pointer">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="font-bold text-[18px]">Leaderboard</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pb-24 w-full max-w-5xl mx-auto">
        {/* Podium */}
        <div className="flex justify-center items-end gap-2 sm:gap-4 mb-8 mt-6 sm:mt-10 px-1 sm:px-2 max-w-xl mx-auto">
          {/* Rank 2 */}
          <div className="flex flex-col items-center flex-1 min-w-0">
            {!rank2.isEmpty && (
              <div
                className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 ${rank2.isCurrentUser ? 'border-[#10b981]' : 'border-slate-300'} mb-2 relative overflow-hidden`}
              >
                <UserAvatar src={rank2.image} name={rank2.name} userId={rank2.id} className="w-full h-full" />
              </div>
            )}
            <div className="bg-gradient-to-b from-slate-700 to-[#121217] w-full rounded-t-2xl flex flex-col items-center pt-3 sm:pt-4 pb-6 sm:pb-8 px-1.5 h-[126px] sm:h-[140px] border border-white/5">
              <div className="w-6 h-6 rounded-full bg-slate-400 flex items-center justify-center text-white font-bold text-xs mb-1.5 sm:mb-2 shrink-0">
                2
              </div>
              {!rank2.isEmpty && (
                <>
                  <h3
                    className={`font-bold ${rank2.isCurrentUser ? 'text-[#10b981]' : 'text-white'} text-xs sm:text-[16px] mb-1 truncate w-full text-center`}
                  >
                    {rank2.name}
                  </h3>
                  <span className="text-[10px] sm:text-[12px] text-white/50 truncate w-full text-center">{rank2.xp}</span>
                </>
              )}
            </div>
          </div>

          {/* Rank 1 */}
          <div className="flex flex-col items-center flex-1 min-w-0 z-10">
            {!rank1.isEmpty && <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-[#f59e0b] mb-1 fill-[#f59e0b]" />}
            {!rank1.isEmpty && (
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 ${rank1.isCurrentUser ? 'border-[#10b981]' : 'border-[#f59e0b]'} mb-2 relative overflow-hidden`}
              >
                <UserAvatar src={rank1.image} name={rank1.name} userId={rank1.id} className="w-full h-full" />
              </div>
            )}
            <div className="bg-gradient-to-b from-yellow-700/80 to-[#121217] w-full rounded-t-2xl flex flex-col items-center justify-start pt-4 sm:pt-6 pb-8 sm:pb-12 px-1.5 h-[160px] sm:h-[180px] shadow-[0_0_30px_rgba(245,158,11,0.15)] border border-yellow-500/20">
              <div className="text-[#fcd34d] font-bold text-2xl sm:text-3xl mb-1.5 sm:mb-2">1</div>
              {!rank1.isEmpty && (
                <>
                  <h3
                    className={`font-bold ${rank1.isCurrentUser ? 'text-[#10b981]' : 'text-white'} text-sm sm:text-[18px] mb-1 truncate w-full text-center`}
                  >
                    {rank1.name}
                  </h3>
                  <span className="text-[11px] sm:text-[13px] text-white/70 truncate w-full text-center">{rank1.xp}</span>
                </>
              )}
            </div>
          </div>

          {/* Rank 3 */}
          <div className="flex flex-col items-center flex-1 min-w-0">
            {!rank3.isEmpty && (
              <div
                className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 ${rank3.isCurrentUser ? 'border-[#10b981]' : 'border-orange-700'} mb-2 relative overflow-hidden`}
              >
                <UserAvatar src={rank3.image} name={rank3.name} userId={rank3.id} className="w-full h-full" />
              </div>
            )}
            <div className="bg-gradient-to-b from-orange-900/60 to-[#121217] w-full rounded-t-2xl flex flex-col items-center pt-3 sm:pt-4 pb-6 sm:pb-8 px-1.5 h-[112px] sm:h-[120px] border border-orange-500/10">
              <div className="w-6 h-6 rounded-full bg-orange-700 flex items-center justify-center text-white font-bold text-xs mb-1.5 sm:mb-2 shrink-0">
                3
              </div>
              {!rank3.isEmpty && (
                <>
                  <h3
                    className={`font-bold ${rank3.isCurrentUser ? 'text-[#10b981]' : 'text-white'} text-xs sm:text-[16px] mb-1 truncate w-full text-center`}
                  >
                    {rank3.name}
                  </h3>
                  <span className="text-[10px] sm:text-[12px] text-white/50 truncate w-full text-center">{rank3.xp}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* List */}
        <div className="bg-[#121217] rounded-2xl p-2 border border-white/5">
          {loading && rankedUsers.length === 0 && (
            <div className="text-center py-8 text-white/40 text-[14px]">Loading leaderboard...</div>
          )}

          {!loading && rankedUsers.length === 0 && (
            <div className="text-center py-8 text-white/40 text-[14px]">No players yet.</div>
          )}

          {displayedUsers.map((user, idx) => (
            <div
              key={user.rank}
              className={`flex items-center gap-4 p-3 rounded-xl ${
                idx !== displayedUsers.length - 1 || !showMore ? 'border-b border-white/5' : ''
              }`}
            >
              <div className="w-6 font-bold text-white/70 text-center">{user.rank}</div>
              <div
                className={`w-10 h-10 rounded-full border-2 ${user.isCurrentUser ? 'border-[#10b981]' : 'border-white/10'} overflow-hidden shrink-0`}
              >
                <UserAvatar src={user.image} name={user.name} userId={user.id} className="w-full h-full" />
              </div>
              <div className={`flex-1 min-w-0 font-bold truncate ${user.isCurrentUser ? 'text-[#10b981]' : 'text-white'}`}>
                {user.name}
              </div>
              <div className="text-xs sm:text-[14px] text-white/60 shrink-0">{user.xp}</div>
              <ChevronRight className="w-5 h-5 text-white/30" />
            </div>
          ))}

          {!showMore && allListUsers.length > initialUsers.length && (
            <button
              onClick={() => setShowMore(true)}
              className="w-full text-center py-4 font-medium text-white/70 hover:text-white transition-colors text-[14px]"
            >
              More
            </button>
          )}
        </div>

        <p className="text-center text-white/30 text-[13px] mt-8">Leaderboard updates in real-time</p>
      </div>
    </div>
  );
}
