import asyncio
import time
import random
import logging
from typing import Dict, List, Any, Optional, Callable
from app.game.arena import Arena
from app.game.player import Player
from app.game.projectile import Projectile
from app.game.powerups import PowerUp
from app.game.collision import check_circle_circle_collision, check_circle_aabb_collision

logger = logging.getLogger(__name__)

class GameEngine:
    """
    Server-authoritative game loop manager for a single match room.
    Executes fixed 30Hz update loop, handles physics, collisions, combat, and scoring.
    """
    def __init__(self, room_id: str, match_finished_callback: Optional[Callable] = None):
        self.room_id = room_id
        self.match_finished_callback = match_finished_callback
        
        self.arena = Arena()
        self.players: Dict[str, Player] = {}
        self.projectiles: List[Projectile] = []
        self.powerups: List[PowerUp] = []
        
        # State & Timers
        self.status = "WAITING"  # WAITING, COUNTDOWN, ACTIVE, FINISHED
        self.countdown_seconds = 3
        self.duration_seconds = 300  # 5 minutes
        self.time_remaining = 300
        
        self.started_at: Optional[float] = None
        self.ended_at: Optional[float] = None
        
        self.powerup_spawn_timer = 0.0
        self.powerup_spawn_interval = 12.0  # seconds
        
        self.is_running = False
        self._loop_task: Optional[asyncio.Task] = None
        self.broadcast_callback: Optional[Callable] = None

    def set_broadcast_callback(self, callback: Callable):
        self.broadcast_callback = callback

    def add_player(self, user_id: str, username: str, avatar: str) -> Player:
        """Add player and place at available spawn point."""
        spawn_idx = len(self.players) % len(self.arena.spawn_points)
        spawn_pt = self.arena.spawn_points[spawn_idx]
        
        player = Player(
            user_id=user_id,
            username=username,
            avatar=avatar,
            spawn_x=spawn_pt["x"],
            spawn_y=spawn_pt["y"]
        )
        self.players[user_id] = player
        return player

    def remove_player(self, user_id: str):
        """Handle player disconnect / leave."""
        if user_id in self.players:
            del self.players[user_id]

    def handle_input(self, user_id: str, message_type: str, data: Dict[str, Any]):
        """Process incoming client control frames."""
        player = self.players.get(user_id)
        if not player or player.is_eliminated or self.status != "ACTIVE":
            return

        if message_type == "player_move":
            dir_x = float(data.get("dx", 0))
            dir_y = float(data.get("dy", 0))
            player.set_move_direction(dir_x, dir_y)

        elif message_type == "player_dash":
            player.trigger_dash()

        elif message_type == "player_attack":
            if player.trigger_attack():
                target_x = float(data.get("target_x", player.x + 100))
                target_y = float(data.get("target_y", player.y))
                
                # Spawn projectile
                damage = player.base_damage + (15 if "DAMAGE" in player.buffs else 0)
                proj = Projectile(
                    owner_id=user_id,
                    x=player.x,
                    y=player.y,
                    target_x=target_x,
                    target_y=target_y,
                    damage=damage
                )
                self.projectiles.append(proj)

    async def start(self):
        """Start match countdown and tick loop."""
        if self.is_running:
            return
        
        self.is_running = True
        self.status = "COUNTDOWN"
        
        # Countdown phase
        for i in range(self.countdown_seconds, 0, -1):
            self.countdown_seconds = i
            await self._broadcast_event("countdown_tick", {"seconds": i})
            await asyncio.sleep(1.0)
        
        self.status = "ACTIVE"
        self.started_at = time.time()
        await self._broadcast_event("match_started", {"room_id": self.room_id})

        # Start 30Hz game loop
        self._loop_task = asyncio.create_task(self._game_loop())

    async def stop(self):
        """Stop game loop."""
        self.is_running = False
        if self._loop_task:
            self._loop_task.cancel()

    async def _game_loop(self):
        tick_rate = 30
        delta_time = 1.0 / tick_rate
        
        last_time = time.time()
        
        try:
            while self.is_running and self.status == "ACTIVE":
                now = time.time()
                dt = now - last_time
                last_time = now

                # 1. Update Match Timer
                elapsed = now - self.started_at
                self.time_remaining = max(0, int(self.duration_seconds - elapsed))
                if self.time_remaining <= 0:
                    await self._finish_match()
                    break

                # 2. Update Players
                for player in list(self.players.values()):
                    if player.is_eliminated:
                        player.update(dt, self.arena.width, self.arena.height, self.arena.obstacles)
                        if player.respawn_timer <= 0:
                            # Select random spawn point
                            spawn_pt = random.choice(self.arena.spawn_points)
                            player.respawn(spawn_pt["x"], spawn_pt["y"])
                            await self._broadcast_event("player_respawned", {"user_id": player.user_id})
                    else:
                        player.update(dt, self.arena.width, self.arena.height, self.arena.obstacles)

                # 3. Update Projectiles & Collisions
                for proj in list(self.projectiles):
                    proj.update(dt)
                    if proj.is_destroyed:
                        self.projectiles.remove(proj)
                        continue

                    # Check obstacle collision
                    collided_wall = False
                    for obs in self.arena.obstacles:
                        if check_circle_aabb_collision(proj.x, proj.y, proj.radius, obs):
                            collided_wall = True
                            break
                    if collided_wall:
                        self.projectiles.remove(proj)
                        continue

                    # Check player hits
                    for target in self.players.values():
                        if target.user_id == proj.owner_id or target.is_eliminated:
                            continue

                        if check_circle_circle_collision(proj.x, proj.y, proj.radius, target.x, target.y, target.radius):
                            attacker = self.players.get(proj.owner_id)
                            dmg_taken, eliminated = target.take_damage(proj.damage, proj.owner_id)
                            
                            if attacker:
                                attacker.damage_dealt += dmg_taken
                                attacker.score += dmg_taken  # +1 point per damage point

                            await self._broadcast_event("player_damaged", {
                                "victim_id": target.user_id,
                                "attacker_id": proj.owner_id,
                                "damage": dmg_taken,
                                "health": target.health
                            })

                            if eliminated:
                                if attacker:
                                    attacker.kills += 1
                                    attacker.score += 100  # +100 points per elimination
                                
                                await self._broadcast_event("player_eliminated", {
                                    "victim_id": target.user_id,
                                    "attacker_id": proj.owner_id,
                                    "victim_username": target.username,
                                    "attacker_username": attacker.username if attacker else "Arena"
                                })

                            self.projectiles.remove(proj)
                            break

                # 4. Power-up Spawning & Collection
                self.powerup_spawn_timer += dt
                if self.powerup_spawn_timer >= self.powerup_spawn_interval:
                    self.powerup_spawn_timer = 0.0
                    if len(self.powerups) < 4:
                        spot = random.choice(self.arena.powerup_spawn_spots)
                        pup = PowerUp(spot["x"], spot["y"])
                        self.powerups.append(pup)
                        await self._broadcast_event("powerup_spawned", pup.to_dict())

                # Check powerup pickup
                for pup in list(self.powerups):
                    for player in self.players.values():
                        if player.is_eliminated:
                            continue
                        if check_circle_circle_collision(player.x, player.y, player.radius, pup.x, pup.y, pup.radius):
                            player.apply_buff(pup.type, pup.info)
                            self.powerups.remove(pup)
                            await self._broadcast_event("powerup_collected", {
                                "user_id": player.user_id,
                                "username": player.username,
                                "powerup_id": pup.id,
                                "type": pup.type,
                                "icon": pup.info["icon"]
                            })
                            break

                # 5. Broadcast Game State
                await self._broadcast_state()
                
                await asyncio.sleep(delta_time)

        except asyncio.CancelledError:
            pass

    async def _finish_match(self):
        """Conclude match, calculate placements, save results."""
        self.status = "FINISHED"
        self.ended_at = time.time()
        self.is_running = False

        # Rank players by score descending
        ranked_players = sorted(self.players.values(), key=lambda p: p.score, reverse=True)
        
        winner_id = ranked_players[0].user_id if ranked_players else None

        player_summaries = []
        for placement, p in enumerate(ranked_players, start=1):
            player_summaries.append({
                "user_id": p.user_id,
                "username": p.username,
                "score": p.score,
                "kills": p.kills,
                "deaths": p.deaths,
                "damage": p.damage_dealt,
                "placement": placement
            })

        summary = {
            "room_id": self.room_id,
            "arena_name": self.arena.name,
            "started_at": self.started_at,
            "ended_at": self.ended_at,
            "duration_seconds": int(self.ended_at - self.started_at) if self.started_at else 300,
            "winner_id": winner_id,
            "players": player_summaries
        }

        await self._broadcast_event("match_ended", summary)

        if self.match_finished_callback:
            try:
                await self.match_finished_callback(summary)
            except Exception as e:
                logger.error(f"Error executing match finished callback: {e}")

    async def _broadcast_state(self):
        """Serialize and send full game state snapshot to clients."""
        state = self.to_dict()
        await self._broadcast_event("game_state", state)

    async def _broadcast_event(self, event_type: str, data: Dict[str, Any]):
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(self.room_id, event_type, data)
            except Exception as e:
                logger.error(f"Error in broadcast callback: {e}")

    def to_dict(self) -> Dict[str, Any]:
        return {
            "room_id": self.room_id,
            "status": self.status,
            "time_remaining": self.time_remaining,
            "players": [p.to_dict() for p in self.players.values()],
            "projectiles": [pr.to_dict() for pr in self.projectiles],
            "powerups": [pu.to_dict() for pu in self.powerups],
            "arena": self.arena.to_dict()
        }
