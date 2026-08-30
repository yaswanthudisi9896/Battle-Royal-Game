from typing import Dict, Any, Optional
from app.game.collision import Vector2D, clamp_position_to_bounds, check_circle_aabb_collision

class Player:
    def __init__(self, user_id: str, username: str, avatar: str, spawn_x: float, spawn_y: float):
        self.user_id = user_id
        self.username = username
        self.avatar = avatar
        
        # Position & Movement
        self.x = float(spawn_x)
        self.y = float(spawn_y)
        self.spawn_x = float(spawn_x)
        self.spawn_y = float(spawn_y)
        self.radius = 24.0
        self.base_speed = 240.0
        
        # Direction input vector
        self.dir_x = 0.0
        self.dir_y = 0.0

        # Stats & Health
        self.max_health = 100
        self.health = 100
        self.score = 0
        self.kills = 0
        self.deaths = 0
        self.damage_dealt = 0
        
        # Combat & Cooldowns
        self.base_damage = 20
        self.attack_cooldown_time = 0.4  # seconds
        self.dash_cooldown_time = 3.0    # seconds
        
        self.attack_timer = 0.0
        self.dash_timer = 0.0
        
        # Dash state
        self.is_dashing = False
        self.dash_duration = 0.25  # seconds
        self.dash_elapsed = 0.0
        self.dash_vector = Vector2D(0, 0)
        self.dash_speed = 650.0

        # Respawn logic
        self.is_eliminated = False
        self.respawn_timer = 0.0
        self.respawn_delay = 3.0  # seconds

        # Active Power-up Buffs
        self.buffs: Dict[str, float] = {}  # { "SPEED": time_remaining, "DAMAGE": time_remaining, "SHIELD": time_remaining }

    def set_move_direction(self, dir_x: float, dir_y: float):
        """Set normalized movement vector from client input."""
        vec = Vector2D(dir_x, dir_y).normalize()
        self.dir_x = vec.x
        self.dir_y = vec.y

    def trigger_dash(self) -> bool:
        """Trigger dash skill if off cooldown and moving."""
        if self.dash_timer > 0 or self.is_eliminated or self.is_dashing:
            return False

        direction = Vector2D(self.dir_x, self.dir_y)
        if direction.length() == 0:
            # Default dash forward facing right if idle
            direction = Vector2D(1, 0)
        else:
            direction = direction.normalize()

        self.is_dashing = True
        self.dash_elapsed = 0.0
        self.dash_vector = direction
        self.dash_timer = self.dash_cooldown_time
        return True

    def can_attack(self) -> bool:
        return self.attack_timer <= 0 and not self.is_eliminated

    def trigger_attack(self) -> bool:
        if self.can_attack():
            self.attack_timer = self.attack_cooldown_time
            return True
        return False

    def take_damage(self, raw_damage: int, attacker_id: str) -> tuple[int, bool]:
        """
        Apply damage with SHIELD calculation.
        Returns (actual_damage_taken, was_eliminated)
        """
        if self.is_eliminated or self.is_dashing:
            return 0, False

        # Shield reduction
        damage = raw_damage
        if "SHIELD" in self.buffs:
            damage = int(raw_damage * 0.5)

        self.health -= damage
        if self.health <= 0:
            self.health = 0
            self.is_eliminated = True
            self.deaths += 1
            self.respawn_timer = self.respawn_delay
            self.is_dashing = False
            self.buffs.clear()
            return damage, True

        return damage, False

    def apply_buff(self, buff_type: str, info: Dict[str, Any]):
        """Apply power-up effect to player."""
        if buff_type == "HEALTH":
            self.health = min(self.max_health, self.health + info.get("value", 40))
            self.score += 15
        elif buff_type in ["SPEED", "DAMAGE", "SHIELD"]:
            self.buffs[buff_type] = info.get("duration", 6.0)
            self.score += 15

    def respawn(self, spawn_x: float, spawn_y: float):
        """Respawn player at spawn coordinates with restored health."""
        self.x = float(spawn_x)
        self.y = float(spawn_y)
        self.health = self.max_health
        self.is_eliminated = False
        self.respawn_timer = 0.0
        self.is_dashing = False
        self.buffs.clear()

    def update(self, delta_time: float, arena_width: float, arena_height: float, obstacles: list):
        """Update timers, movement, dash physics, obstacle collisions, and buff durations."""
        # Timers decrement
        if self.attack_timer > 0:
            self.attack_timer = max(0.0, self.attack_timer - delta_time)
        
        if self.dash_timer > 0:
            self.dash_timer = max(0.0, self.dash_timer - delta_time)

        # Update active buffs
        expired_buffs = []
        for buff_type, time_left in self.buffs.items():
            new_time = time_left - delta_time
            if new_time <= 0:
                expired_buffs.append(buff_type)
            else:
                self.buffs[buff_type] = new_time
        for eb in expired_buffs:
            del self.buffs[eb]

        # Respawn timer tick
        if self.is_eliminated:
            self.respawn_timer -= delta_time
            return

        # Calculate current effective movement speed
        speed = self.base_speed
        if "SPEED" in self.buffs:
            speed *= 1.4

        # Dashing physics vs normal movement
        if self.is_dashing:
            self.dash_elapsed += delta_time
            move_x = self.dash_vector.x * self.dash_speed * delta_time
            move_y = self.dash_vector.y * self.dash_speed * delta_time
            if self.dash_elapsed >= self.dash_duration:
                self.is_dashing = False
        else:
            move_x = self.dir_x * speed * delta_time
            move_y = self.dir_y * speed * delta_time

        # Test X movement with obstacle collision
        new_x = self.x + move_x
        collided_x = False
        for obs in obstacles:
            if check_circle_aabb_collision(new_x, self.y, self.radius, obs):
                collided_x = True
                break
        if not collided_x:
            self.x = new_x

        # Test Y movement with obstacle collision
        new_y = self.y + move_y
        collided_y = False
        for obs in obstacles:
            if check_circle_aabb_collision(self.x, new_y, self.radius, obs):
                collided_y = True
                break
        if not collided_y:
            self.y = new_y

        # Clamp inside map bounds
        self.x, self.y = clamp_position_to_bounds(self.x, self.y, self.radius, arena_width, arena_height)

    def to_dict(self) -> Dict[str, Any]:
        damage = self.base_damage + (15 if "DAMAGE" in self.buffs else 0)
        return {
            "user_id": self.user_id,
            "username": self.username,
            "avatar": self.avatar,
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "radius": self.radius,
            "health": self.health,
            "max_health": self.max_health,
            "score": self.score,
            "kills": self.kills,
            "deaths": self.deaths,
            "damage_dealt": self.damage_dealt,
            "damage": damage,
            "is_eliminated": self.is_eliminated,
            "respawn_timer": round(max(0.0, self.respawn_timer), 1),
            "is_dashing": self.is_dashing,
            "attack_cooldown": round(max(0.0, self.attack_timer), 2),
            "dash_cooldown": round(max(0.0, self.dash_timer), 2),
            "buffs": list(self.buffs.keys())
        }
