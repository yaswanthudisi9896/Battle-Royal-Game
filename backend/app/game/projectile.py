import uuid
from typing import Dict, Any
from app.game.collision import Vector2D

class Projectile:
    def __init__(
        self,
        owner_id: str,
        x: float,
        y: float,
        target_x: float,
        target_y: float,
        damage: int = 20,
        speed: float = 650.0,
        radius: float = 8.0,
        max_range: float = 700.0
    ):
        self.id = f"proj-{uuid.uuid4().hex[:8]}"
        self.owner_id = owner_id
        self.x = float(x)
        self.y = float(y)
        self.start_x = float(x)
        self.start_y = float(y)
        self.damage = damage
        self.speed = speed
        self.radius = radius
        self.max_range = max_range
        self.is_destroyed = False

        # Calculate directional velocity vector
        direction = Vector2D(target_x - x, target_y - y).normalize()
        if direction.length() == 0:
            direction = Vector2D(1, 0)
        
        self.vx = direction.x * speed
        self.vy = direction.y * speed

    def update(self, delta_time: float):
        """Advance position based on velocity and check range limit."""
        if self.is_destroyed:
            return

        self.x += self.vx * delta_time
        self.y += self.vy * delta_time

        # Check distance traveled
        traveled = Vector2D(self.x - self.start_x, self.y - self.start_y).length()
        if traveled >= self.max_range:
            self.is_destroyed = True

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "owner_id": self.owner_id,
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "vx": round(self.vx, 2),
            "vy": round(self.vy, 2),
            "radius": self.radius,
            "damage": self.damage
        }
