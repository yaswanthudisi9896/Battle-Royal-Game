import { GameState, PlayerState, ProjectileState, PowerUpState } from '../types';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private animFrameId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  public render(gameState: GameState, currentUserId: string, mouseX: number, mouseY: number) {
    const ctx = this.ctx;
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    // 1. Clear Screen
    ctx.fillStyle = '#080b11';
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Arena Grid Pattern
    ctx.strokeStyle = '#121929';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 3. Draw Arena Outer Boundaries & Obstacles
    if (gameState.arena) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, gameState.arena.width - 4, gameState.arena.height - 4);

      // Render obstacles
      gameState.arena.obstacles.forEach((obs) => {
        // Obstacle fill gradient
        const grad = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.width, obs.y + obs.height);
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(1, '#0f172a');
        ctx.fillStyle = grad;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Obstacle neon border
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      });
    }

    // 4. Render Power-ups
    gameState.powerups.forEach((pup) => {
      this.drawPowerUp(pup);
    });

    // 5. Render Projectiles
    gameState.projectiles.forEach((proj) => {
      this.drawProjectile(proj);
    });

    // 6. Render Players
    gameState.players.forEach((player) => {
      const isSelf = player.user_id === currentUserId;
      this.drawPlayer(player, isSelf);
    });

    // 7. Render Aim Crosshair
    this.drawCrosshair(mouseX, mouseY);
  }

  private drawPowerUp(pup: PowerUpState) {
    const ctx = this.ctx;
    const time = Date.now() / 300;
    const hoverY = Math.sin(time) * 4;

    // Glowing aura
    ctx.save();
    ctx.shadowColor = pup.color;
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.arc(pup.x, pup.y + hoverY, pup.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();

    ctx.strokeStyle = pup.color;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Icon text
    ctx.font = '14px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pup.icon, pup.x, pup.y + hoverY);
    ctx.restore();
  }

  private drawProjectile(proj: ProjectileState) {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    // Motion trail line
    ctx.beginPath();
    ctx.moveTo(proj.x, proj.y);
    ctx.lineTo(proj.x - proj.vx * 0.05, proj.y - proj.vy * 0.05);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = proj.radius * 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayer(player: PlayerState, isSelf: boolean) {
    const ctx = this.ctx;

    if (player.is_eliminated) {
      // Draw ghost tombstone / skull state
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#64748b';
      ctx.fill();

      ctx.globalAlpha = 1.0;
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`RESPAWNING (${player.respawn_timer}s)`, player.x, player.y - player.radius - 12);
      ctx.restore();
      return;
    }

    ctx.save();

    // Dash particle trail effect
    if (player.is_dashing) {
      ctx.shadowColor = isSelf ? '#06b6d4' : '#f43f5e';
      ctx.shadowBlur = 20;
    }

    // Player Body Outer Ring
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    
    // Gradient fill
    const mainColor = isSelf ? '#06b6d4' : '#f43f5e';
    const fillGrad = ctx.createRadialGradient(player.x, player.y, 5, player.x, player.y, player.radius);
    fillGrad.addColorStop(0, isSelf ? '#22d3ee' : '#fb7185');
    fillGrad.addColorStop(1, isSelf ? '#0891b2' : '#e11d48');
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Border Glow
    ctx.strokeStyle = isSelf ? '#67e8f9' : '#fda4af';
    ctx.lineWidth = isSelf ? 3.5 : 2.5;
    ctx.stroke();

    // Shield Aura
    if (player.buffs.includes('SHIELD')) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Username Tag & Level
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${player.username} ${player.buffs.map(b => b === 'HEALTH' ? '❤️' : b === 'SPEED' ? '⚡' : b === 'DAMAGE' ? '💥' : '🛡️').join('')}`, player.x, player.y - player.radius - 14);

    // Health Bar
    const barW = 44;
    const barH = 6;
    const barX = player.x - barW / 2;
    const barY = player.y - player.radius - 8;

    // Background bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);

    // Current HP bar
    const hpPct = Math.max(0, player.health / player.max_health);
    const hpW = barW * hpPct;
    ctx.fillStyle = hpPct > 0.5 ? '#10b981' : hpPct > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(barX, barY, hpW, barH);

    ctx.restore();
  }

  private drawCrosshair(x: number, y: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - 12, y); ctx.lineTo(x - 4, y);
    ctx.moveTo(x + 4, y);  ctx.lineTo(x + 12, y);
    ctx.moveTo(x, y - 12); ctx.lineTo(x, y - 4);
    ctx.moveTo(x, y + 4);  ctx.lineTo(x, y + 12);
    ctx.stroke();

    ctx.restore();
  }
}
