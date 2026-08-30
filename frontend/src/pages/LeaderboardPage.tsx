import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { LeaderboardEntry } from '../types';
import { Trophy, Zap, Flame, Award, Loader2 } from 'lucide-react';

export const LeaderboardPage: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getLeaderboard(50).then((res) => {
      setEntries(res.top_players);
      setLoading(false);
    }).catch(console.error);
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel-glow p-8 rounded-3xl border border-cyan-500/30 flex items-center justify-between shadow-2xl relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 fill-amber-400" />
            GLOBAL CHAMPIONSHIP RANKINGS
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
            HALL OF FAME
          </h1>
          <p className="text-sm text-slate-400 font-medium">
            Top ranked ArenaRush combatants cached real-time with Redis
          </p>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            <span className="text-xs text-slate-400 font-semibold">Loading global rankings...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-[10px] font-bold tracking-widest text-slate-400 uppercase border-b border-slate-800">
                  <th className="py-4 px-6">RANK</th>
                  <th className="py-4 px-6">PLAYER</th>
                  <th className="py-4 px-6">LEVEL</th>
                  <th className="py-4 px-6">WINS</th>
                  <th className="py-4 px-6">WIN RATE</th>
                  <th className="py-4 px-6">KILLS</th>
                  <th className="py-4 px-6">HIGH SCORE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm font-semibold">
                {entries.map((entry) => (
                  <tr key={entry.user_id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold">
                      {entry.rank === 1 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">🥇</span>
                      ) : entry.rank === 2 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-400/20 text-slate-300 border border-slate-400/30">🥈</span>
                      ) : entry.rank === 3 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-700/20 text-amber-600 border border-amber-700/30">🥉</span>
                      ) : (
                        <span className="text-slate-400">#{entry.rank}</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-white font-bold">{entry.username}</td>
                    <td className="py-4 px-6 font-mono text-cyan-400">LVL {entry.level}</td>
                    <td className="py-4 px-6 font-mono text-emerald-400">{entry.wins}</td>
                    <td className="py-4 px-6 font-mono text-slate-300">{entry.win_rate}%</td>
                    <td className="py-4 px-6 font-mono text-rose-400">{entry.total_kills}</td>
                    <td className="py-4 px-6 font-mono text-amber-400">{entry.highest_score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
