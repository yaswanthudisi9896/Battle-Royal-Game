import React from 'react';
import { Trophy, Swords, Zap, Shield, ArrowRight } from 'lucide-react';

interface GameOverModalProps {
  summary: any;
  currentUserId: string;
  onBackToLobby: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ summary, currentUserId, onBackToLobby }) => {
  const players = summary.players || [];
  const myPlayer = players.find((p: any) => p.user_id === currentUserId);
  const isWinner = myPlayer?.placement === 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fade-in">
      <div className="glass-panel-glow max-w-lg w-full p-8 rounded-3xl border border-cyan-500/40 text-center relative overflow-hidden shadow-2xl">
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-cyan-500/20 blur-3xl rounded-full" />

        {/* Trophy Icon & Header */}
        <div className="relative z-10">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-cyan-500 to-teal-400 p-0.5 shadow-xl shadow-cyan-500/30 mb-4">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center text-amber-400">
              <Trophy className="w-10 h-10 fill-amber-400" />
            </div>
          </div>

          <h2 className="font-display font-black text-3xl tracking-tight text-white mb-1">
            MATCH COMPLETE
          </h2>
          <p className="text-sm font-semibold text-cyan-400 uppercase tracking-widest mb-6">
            {isWinner ? '🏆 VICTORY UNLOCKED' : 'BATTLE FINISHED'}
          </p>

          {/* Player Personal Stat Cards */}
          {myPlayer && (
            <div className="grid grid-cols-4 gap-2 mb-6">
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">SCORE</div>
                <div className="text-lg font-black font-mono text-cyan-400">{myPlayer.score}</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">KILLS</div>
                <div className="text-lg font-black font-mono text-rose-400">{myPlayer.kills}</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">DAMAGE</div>
                <div className="text-lg font-black font-mono text-amber-400">{myPlayer.damage}</div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">PLACEMENT</div>
                <div className="text-lg font-black font-mono text-emerald-400">#{myPlayer.placement}</div>
              </div>
            </div>
          )}

          {/* Full Match Scoreboard */}
          <div className="bg-slate-900/60 rounded-2xl p-3 border border-slate-800 max-h-48 overflow-y-auto mb-6">
            <div className="text-[10px] font-bold text-slate-400 uppercase text-left mb-2 px-2">FINAL RANKINGS</div>
            <div className="flex flex-col gap-1">
              {players.map((p: any) => (
                <div
                  key={p.user_id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                    p.user_id === currentUserId ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-400">#{p.placement}</span>
                    <span>{p.username}</span>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="text-slate-400">{p.kills} Kills</span>
                    <span className="font-bold text-cyan-400">{p.score} PTS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Action Button */}
          <button
            onClick={onBackToLobby}
            className="btn-primary w-full py-4 text-base tracking-wide flex items-center justify-center gap-2 group"
          >
            RETURN TO LOBBY
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
