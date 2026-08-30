import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { QueueStatus } from '../types';
import { Loader2, Users, Timer, X } from 'lucide-react';

interface MatchmakingPageProps {
  onMatchFound: (roomId: string) => void;
  onCancel: () => void;
}

export const MatchmakingPage: React.FC<MatchmakingPageProps> = ({ onMatchFound, onCancel }) => {
  const [queueStatus, setQueueStatus] = useState<QueueStatus>({
    status: 'searching',
    queue_count: 1,
    max_players: 8,
    estimated_wait_seconds: 10,
    room_id: null,
  });

  useEffect(() => {
    // Join matchmaking queue on load
    api.joinQueue().then((status) => {
      setQueueStatus(status);
      if (status.status === 'matched' && status.room_id) {
        onMatchFound(status.room_id);
      }
    }).catch(console.error);

    // Poll queue status every 1.5s
    const interval = setInterval(async () => {
      try {
        const res = await api.getQueueStatus();
        setQueueStatus(res);
        if (res.status === 'matched' && res.room_id) {
          clearInterval(interval);
          onMatchFound(res.room_id);
        }
      } catch (err) {
        console.error('Error fetching queue status:', err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [onMatchFound]);

  const handleCancel = async () => {
    try {
      await api.leaveQueue();
    } catch (e) {
      console.error(e);
    }
    onCancel();
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-6 text-center">
      <div className="glass-panel-glow max-w-md w-full p-10 rounded-3xl border border-cyan-500/40 relative shadow-2xl space-y-8 animate-fade-in">
        {/* Radar Spinner */}
        <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-cyan-500/40 animate-pulse" />
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
        </div>

        {/* Status Header */}
        <div className="space-y-2">
          <h2 className="font-display font-black text-2xl tracking-wide text-white">
            SEARCHING FOR PLAYERS...
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Finding high-rank opponents for battle room assignment
          </p>
        </div>

        {/* Matchmaking Info Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase">PLAYERS FOUND</div>
              <div className="text-lg font-black font-mono text-cyan-400">
                {queueStatus.queue_count} / {queueStatus.max_players}
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Timer className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold text-slate-500 uppercase">ESTIMATED WAIT</div>
              <div className="text-lg font-black font-mono text-amber-400">
                ~{queueStatus.estimated_wait_seconds}s
              </div>
            </div>
          </div>
        </div>

        {/* Cancel Action */}
        <button
          onClick={handleCancel}
          className="btn-secondary w-full py-3.5 text-sm flex items-center justify-center gap-2"
        >
          <X className="w-4 h-4 text-rose-400" />
          CANCEL QUEUE
        </button>
      </div>
    </div>
  );
};
