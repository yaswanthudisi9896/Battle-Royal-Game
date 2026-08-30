import React, { useEffect, useState } from 'react';
import { User, MatchHistoryItem } from '../types';
import { api } from '../services/api';
import { User as UserIcon, Zap, Swords, Trophy, History, Shield, Calendar } from 'lucide-react';

interface ProfilePageProps {
  user: User;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ user }) => {
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'victory' | 'defeat'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMatchHistory(20).then((data) => {
      setHistory(data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const filteredHistory = history.filter((m) => {
    if (filter === 'victory') return m.result === 'Victory';
    if (filter === 'defeat') return m.result === 'Defeat';
    return true;
  });

  const winRate = user.total_matches > 0 ? Math.round((user.wins / user.total_matches) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">
      {/* Profile Header */}
      <div className="glass-panel-glow p-8 rounded-3xl border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 p-0.5 shadow-lg shadow-cyan-500/30">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
              <UserIcon className="w-10 h-10" />
            </div>
          </div>

          <div>
            <h1 className="font-display font-black text-3xl text-white tracking-tight">
              {user.username}
            </h1>
            <p className="text-xs text-slate-400 font-medium">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-cyan-400" />
              LEVEL {user.level} WARRIOR
            </div>
          </div>
        </div>

        {/* XP Level Bar */}
        <div className="w-full md:w-64 space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-400">
            <span>LEVEL PROGRESS</span>
            <span className="text-cyan-400 font-mono">{user.xp % 250} / 250 XP</span>
          </div>
          <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-teal-300 h-full rounded-full"
              style={{ width: `${(user.xp % 250) / 2.5}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="text-[10px] font-bold text-slate-500 uppercase">WINS / LOSSES</div>
          <div className="text-2xl font-black font-mono text-emerald-400">{user.wins} / {user.losses}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="text-[10px] font-bold text-slate-500 uppercase">WIN RATE</div>
          <div className="text-2xl font-black font-mono text-cyan-400">{winRate}%</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="text-[10px] font-bold text-slate-500 uppercase">TOTAL KILLS</div>
          <div className="text-2xl font-black font-mono text-rose-400">{user.total_kills}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="text-[10px] font-bold text-slate-500 uppercase">TOTAL DAMAGE</div>
          <div className="text-2xl font-black font-mono text-amber-400">{user.total_damage}</div>
        </div>
      </div>

      {/* Match History Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="font-bold text-xl text-white flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            MATCH HISTORY
          </h3>

          {/* Filter Pills */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'all' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => setFilter('victory')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'victory' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              VICTORIES
            </button>
            <button
              onClick={() => setFilter('defeat')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'defeat' ? 'bg-rose-500 text-black' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              DEFEATS
            </button>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 font-semibold">
            No match history found under this filter
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((item) => (
              <div
                key={item.match_id}
                className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${
                    item.result === 'Victory' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    {item.result}
                  </span>
                  <div>
                    <div className="font-bold text-white text-sm">{item.arena_name}</div>
                    <div className="text-xs text-slate-400 font-mono">ROOM: {item.room_id}</div>
                  </div>
                </div>

                <div className="flex items-center gap-6 font-mono text-xs">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">K / D</span>
                    <span className="font-bold text-slate-200">{item.kills} / {item.deaths}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">DAMAGE</span>
                    <span className="font-bold text-amber-400">{item.damage}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">SCORE</span>
                    <span className="font-bold text-cyan-400">{item.score}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">XP GAINED</span>
                    <span className="font-bold text-emerald-400">+{item.xp_gained} XP</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
