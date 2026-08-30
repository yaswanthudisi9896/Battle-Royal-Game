import React, { useEffect, useState } from 'react';
import { User, MatchHistoryItem, LeaderboardEntry } from '../types';
import { api } from '../services/api';
import { Swords, Trophy, Play, Zap, Flame, Shield, History, ArrowRight } from 'lucide-react';

interface LobbyPageProps {
  user: User;
  onFindMatch: () => void;
  onNavigate: (tab: 'leaderboard' | 'profile') => void;
}

export const LobbyPage: React.FC<LobbyPageProps> = ({ user, onFindMatch, onNavigate }) => {
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [topPlayers, setTopPlayers] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    api.getMatchHistory(3).then(setHistory).catch(console.error);
    api.getLeaderboard(3).then((res) => setTopPlayers(res.top_players)).catch(console.error);
  }, []);

  const winRate = user.total_matches > 0 ? Math.round((user.wins / user.total_matches) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Hero Quick Match Banner */}
      <div className="glass-panel-glow relative overflow-hidden p-8 sm:p-12 rounded-3xl border border-cyan-500/40 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-4 max-w-xl text-center md:text-left relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-cyan-400" />
            LIVE MULTIPLAYER MATCHMAKING
          </div>
          <h1 className="font-display font-black text-4xl sm:text-5xl text-white tracking-tight leading-none">
            READY FOR BATTLE?
          </h1>
          <p className="text-slate-300 text-sm sm:text-base font-medium">
            Jump into real-time 2D arena combat. Outmaneuver opponents, collect power-ups, and level up your player profile.
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={onFindMatch}
          className="btn-primary shrink-0 px-10 py-6 text-xl tracking-wider flex items-center gap-3 group shadow-xl shadow-cyan-500/30 relative z-10"
        >
          <Play className="w-7 h-7 fill-black group-hover:scale-110 transition-transform" />
          FIND MATCH
        </button>
      </div>

      {/* Grid: Player Stats & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Quick Stats Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              PLAYER OVERVIEW
            </h3>
            <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/20">
              LVL {user.level}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                <span>XP PROGRESS</span>
                <span className="text-cyan-400 font-mono">{user.xp % 250} / 250 XP</span>
              </div>
              <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="bg-gradient-to-r from-cyan-400 to-teal-300 h-full rounded-full"
                  style={{ width: `${(user.xp % 250) / 2.5}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-500 uppercase">TOTAL WINS</div>
                <div className="text-xl font-black font-mono text-emerald-400">{user.wins}</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-500 uppercase">WIN RATE</div>
                <div className="text-xl font-black font-mono text-cyan-400">{winRate}%</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-500 uppercase">TOTAL KILLS</div>
                <div className="text-xl font-black font-mono text-rose-400">{user.total_kills}</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-500 uppercase">MATCHES</div>
                <div className="text-xl font-black font-mono text-amber-400">{user.total_matches}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Leaderboard Snippet */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              TOP PLAYERS
            </h3>
            <button 
              onClick={() => onNavigate('leaderboard')}
              className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
            >
              VIEW ALL <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {topPlayers.map((p) => (
              <div key={p.user_id} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-amber-400 text-sm">#{p.rank}</span>
                  <span className="font-semibold text-slate-200 text-sm">{p.username}</span>
                </div>
                <span className="font-mono font-bold text-emerald-400 text-xs">{p.wins} Wins</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Matches Snippet */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-400" />
              RECENT MATCHES
            </h3>
            <button 
              onClick={() => onNavigate('profile')}
              className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
            >
              FULL HISTORY <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {history.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-6">No recent match history found</div>
            ) : (
              history.map((m) => (
                <div key={m.match_id} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${m.result === 'Victory' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {m.result}
                    </span>
                    <span className="text-xs text-slate-400">{m.arena_name}</span>
                  </div>
                  <span className="font-mono font-bold text-cyan-400 text-xs">+{m.xp_gained} XP</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
