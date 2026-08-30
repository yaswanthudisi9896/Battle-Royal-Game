import React from 'react';
import { Swords, Shield, Zap, Flame, Trophy, Play, Users } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="relative min-h-[calc(100vh-65px)] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      {/* Dynamic Background Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-pink-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto space-y-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 border border-cyan-500/30 text-cyan-400 font-semibold text-xs tracking-wider uppercase backdrop-blur-md shadow-lg shadow-cyan-500/10 animate-bounce">
          <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
          FAST-PACED REAL-TIME MULTIPLAYER BATTLE ARENA
        </div>

        {/* Main Title */}
        <h1 className="font-display font-black text-5xl sm:text-7xl tracking-tight text-white leading-none">
          DOMINATE THE{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-cyan-500">
            CYBER ARENA
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-300 text-lg sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          Engage in 2–8 player top-down combat. Dash, shoot projectiles, collect power-ups, outplay rivals, and claim top rank on the global leaderboard.
        </p>

        {/* Hero CTA Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStart}
            className="btn-primary px-10 py-5 text-lg tracking-wider flex items-center gap-3 group shadow-cyan-500/30"
          >
            <Play className="w-6 h-6 fill-black group-hover:scale-110 transition-transform" />
            ENTER ARENA
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 text-left">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
              <Swords className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">Server Authoritative</h3>
            <p className="text-sm text-slate-400">
              Deterministic 30Hz server tick loop handles physics, movement validation, projectile collisions, damage, and power-up spawns.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">2–8 Player Matches</h3>
            <p className="text-sm text-slate-400">
              Redis-backed matchmaking queue automatically pairs ready players into room arenas with live countdowns.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">XP & Leaderboards</h3>
            <p className="text-sm text-slate-400">
              Level up your character, accumulate XP, track detailed match history, and fight for top ranking in MySQL/Redis caches.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
