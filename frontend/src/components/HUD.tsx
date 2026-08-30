import React from 'react';
import { Heart, Timer, Zap, Target, Volume2, VolumeX, ShieldAlert } from 'lucide-react';
import { PlayerState, KillFeedItem, NotificationItem } from '../types';

interface HUDProps {
  player: PlayerState | undefined;
  timeRemaining: number;
  roomId: string;
  killFeed: KillFeedItem[];
  notifications: NotificationItem[];
  isMuted: boolean;
  onToggleMute: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  player,
  timeRemaining,
  roomId,
  killFeed,
  notifications,
  isMuted,
  onToggleMute
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const health = player ? player.health : 100;
  const maxHealth = player ? player.max_health : 100;
  const hpPct = Math.max(0, (health / maxHealth) * 100);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-6">
      {/* Top Bar HUD */}
      <div className="flex items-start justify-between w-full">
        {/* Player Health & Score */}
        <div className="pointer-events-auto flex items-center gap-4 bg-slate-900/90 backdrop-blur-md p-3 px-5 rounded-2xl border border-slate-800 shadow-xl">
          {/* Health Section */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Heart className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
                <span>HEALTH</span>
                <span className="text-rose-400 font-mono">{health} / {maxHealth}</span>
              </div>
              <div className="w-40 h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className={`h-full transition-all duration-200 rounded-full ${
                    hpPct > 50 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : hpPct > 25 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-800" />

          {/* Score */}
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SCORE</div>
            <div className="text-xl font-black font-mono text-cyan-400">{player?.score || 0}</div>
          </div>
        </div>

        {/* Center Match Timer */}
        <div className="pointer-events-auto flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-6 py-2.5 rounded-2xl border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
          <Timer className="w-5 h-5 text-cyan-400 animate-pulse" />
          <span className="font-mono font-black text-2xl tracking-wider text-slate-100">
            {formatTime(timeRemaining)}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold ml-2">
            {roomId}
          </span>
        </div>

        {/* Top Right: Audio Toggle & Kill Feed */}
        <div className="flex flex-col items-end gap-3">
          <button
            onClick={onToggleMute}
            className="pointer-events-auto p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors shadow-lg"
            title="Toggle Sound"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
          </button>

          {/* Kill Feed Logs */}
          <div className="flex flex-col gap-1.5 max-w-xs">
            {killFeed.slice(0, 4).map((kf) => (
              <div key={kf.id} className="bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-2 shadow animate-fade-in">
                <span className="text-rose-400 font-bold">{kf.attacker}</span>
                <span className="text-slate-400 text-[10px]">eliminated</span>
                <span className="text-slate-300 font-bold">{kf.victim}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications Popups */}
      <div className="self-center flex flex-col items-center gap-2">
        {notifications.map((n) => (
          <div key={n.id} className="bg-slate-900/95 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-500/40 text-cyan-300 font-bold text-sm flex items-center gap-2 shadow-xl animate-bounce">
            <span>{n.icon}</span>
            <span>{n.message}</span>
          </div>
        ))}
      </div>

      {/* Bottom Ability Cooldowns */}
      <div className="pointer-events-auto flex items-center justify-center gap-4">
        {/* Attack Ability */}
        <div className="relative bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-800 flex items-center gap-3 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/40 font-bold">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">ATTACK</div>
            <div className="text-[10px] text-slate-400">CLICK / K</div>
          </div>
          {player && player.attack_cooldown > 0 && (
            <div className="absolute inset-0 bg-slate-950/80 rounded-2xl flex items-center justify-center font-mono font-bold text-cyan-400 text-sm">
              {player.attack_cooldown}s
            </div>
          )}
        </div>

        {/* Dash Ability */}
        <div className="relative bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-800 flex items-center gap-3 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40 font-bold">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200">CYBER DASH</div>
            <div className="text-[10px] text-slate-400">SPACEBAR</div>
          </div>
          {player && player.dash_cooldown > 0 && (
            <div className="absolute inset-0 bg-slate-950/80 rounded-2xl flex items-center justify-center font-mono font-bold text-amber-400 text-sm">
              {player.dash_cooldown}s
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
