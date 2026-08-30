import React from 'react';
import { PlayerState } from '../types';

interface MiniLeaderboardProps {
  players: PlayerState[];
  currentUserId: string;
}

export const MiniLeaderboard: React.FC<MiniLeaderboardProps> = ({ players, currentUserId }) => {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="absolute top-24 right-6 z-30 pointer-events-auto bg-slate-900/90 backdrop-blur-md p-3 px-4 rounded-2xl border border-slate-800 shadow-xl min-w-[200px]">
      <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">
        LEADERBOARD
      </div>
      <div className="flex flex-col gap-1.5">
        {sortedPlayers.map((p, idx) => {
          const isSelf = p.user_id === currentUserId;
          return (
            <div
              key={p.user_id}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                isSelf ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800/40 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-400 font-bold">#{idx + 1}</span>
                <span className="truncate max-w-[100px]">{p.username}</span>
              </div>
              <span className="font-mono font-bold text-cyan-400">{p.score}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
