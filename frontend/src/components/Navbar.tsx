import React from 'react';
import { Swords, Trophy, User as UserIcon, LogOut, Zap } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  activeTab: 'lobby' | 'leaderboard' | 'profile';
  setActiveTab: (tab: 'lobby' | 'leaderboard' | 'profile') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, activeTab, setActiveTab, onLogout }) => {
  return (
    <nav className="glass-panel sticky top-0 z-40 px-6 py-3 border-b border-slate-800 flex items-center justify-between">
      {/* Brand Logo */}
      <div 
        onClick={() => setActiveTab('lobby')}
        className="flex items-center gap-3 cursor-pointer group"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-black font-black shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
          <Swords className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-black text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-200 to-white">
            ARENARUSH
          </h1>
          <p className="text-[10px] text-cyan-400/80 tracking-widest uppercase font-semibold">Real-Time Battle Arena</p>
        </div>
      </div>

      {/* Navigation Links */}
      {user && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('lobby')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              activeTab === 'lobby'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Swords className="w-4 h-4" />
            Lobby
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              activeTab === 'leaderboard'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Leaderboard
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              activeTab === 'profile'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            Profile
          </button>
        </div>
      )}

      {/* User Level & Logout */}
      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1 bg-cyan-500/20 text-cyan-400 font-bold text-xs px-2 py-1 rounded-md border border-cyan-500/30">
              <Zap className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
              LVL {user.level}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-bold text-slate-200">{user.username}</div>
              <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-0.5">
                <div 
                  className="bg-gradient-to-r from-cyan-400 to-teal-300 h-full rounded-full"
                  style={{ width: `${(user.xp % 250) / 2.5}%` }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      )}
    </nav>
  );
};
