import React, { useEffect, useRef, useState } from 'react';
import { User, GameState, KillFeedItem, NotificationItem } from '../types';
import { GameWebSocket } from '../services/websocket';
import { CanvasRenderer } from '../game/CanvasRenderer';
import { InputHandler } from '../game/InputHandler';
import { audioSystem } from '../game/AudioSystem';
import { HUD } from '../components/HUD';
import { MiniLeaderboard } from '../components/MiniLeaderboard';
import { GameOverModal } from '../components/GameOverModal';

interface GamePageProps {
  user: User;
  roomId: string;
  onBackToLobby: () => void;
}

export const GamePage: React.FC<GamePageProps> = ({ user, roomId, onBackToLobby }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [killFeed, setKillFeed] = useState<KillFeedItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [matchSummary, setMatchSummary] = useState<any | null>(null);

  const wsRef = useRef<GameWebSocket | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('arenarush_token') || '';
    const ws = new GameWebSocket(roomId, token);
    wsRef.current = ws;

    ws.subscribe((type, data) => {
      if (type === 'game_state') {
        setGameState(data);
      } else if (type === 'player_damaged') {
        if (data.victim_id === user.user_id) {
          audioSystem.playHit();
        }
      } else if (type === 'player_eliminated') {
        audioSystem.playKill();
        setKillFeed((prev) => [
          {
            id: Math.random().toString(),
            victim: data.victim_username,
            attacker: data.attacker_username,
            timestamp: Date.now(),
          },
          ...prev,
        ]);
      } else if (type === 'powerup_spawned') {
        setNotifications((prev) => [
          {
            id: Math.random().toString(),
            message: `${data.name} Spawned!`,
            icon: data.icon,
            color: data.color,
            timestamp: Date.now(),
          },
          ...prev,
        ]);
      } else if (type === 'powerup_collected') {
        audioSystem.playPowerup();
      } else if (type === 'match_ended') {
        setMatchSummary(data);
      }
    });

    ws.connect();

    return () => {
      ws.disconnect();
    };
  }, [roomId, user.user_id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    rendererRef.current = new CanvasRenderer(canvas);

    inputHandlerRef.current = new InputHandler(
      canvas,
      (targetX, targetY) => {
        audioSystem.playShoot();
        wsRef.current?.send('player_attack', { target_x: targetX, target_y: targetY });
      },
      () => {
        audioSystem.playDash();
        wsRef.current?.send('player_dash');
      }
    );

    // Send movement direction inputs at 30Hz
    const moveInterval = setInterval(() => {
      if (inputHandlerRef.current && wsRef.current) {
        const vec = inputHandlerRef.current.getMovementVector();
        wsRef.current.send('player_move', { dx: vec.dx, dy: vec.dy });
      }
    }, 33);

    // Render loop
    const renderLoop = () => {
      if (rendererRef.current && gameState && inputHandlerRef.current) {
        rendererRef.current.render(
          gameState,
          user.user_id,
          inputHandlerRef.current.mouseX,
          inputHandlerRef.current.mouseY
        );
      }
      animFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      clearInterval(moveInterval);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (canvas && inputHandlerRef.current) {
        inputHandlerRef.current.destroy(canvas);
      }
    };
  }, [gameState, user.user_id]);

  const handleToggleMute = () => {
    setIsMuted(audioSystem.toggleMute());
  };

  const currentPlayer = gameState?.players.find((p) => p.user_id === user.user_id);

  return (
    <div className="relative w-full h-[calc(100vh-65px)] bg-slate-950 overflow-hidden flex items-center justify-center">
      {/* Canvas Viewport */}
      <canvas
        ref={canvasRef}
        width={1600}
        height={1200}
        className="w-full h-full object-contain cursor-crosshair"
      />

      {/* HUD Overlay */}
      <HUD
        player={currentPlayer}
        timeRemaining={gameState?.time_remaining || 300}
        roomId={roomId}
        killFeed={killFeed}
        notifications={notifications}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Floating Mini Leaderboard */}
      {gameState && (
        <MiniLeaderboard players={gameState.players} currentUserId={user.user_id} />
      )}

      {/* Post-Match Game Over Summary Modal */}
      {matchSummary && (
        <GameOverModal
          summary={matchSummary}
          currentUserId={user.user_id}
          onBackToLobby={onBackToLobby}
        />
      )}
    </div>
  );
};
