import uuid
import random
from typing import Dict, Any

POWERUP_TYPES = {
    "HEALTH": {"name": "Health Boost", "icon": "❤️", "color": "#ef4444", "value": 40},
    "SPEED": {"name": "Speed Boost", "icon": "⚡", "color": "#eab308", "duration": 6.0, "multiplier": 1.4},
    "DAMAGE": {"name": "Damage Boost", "icon": "💥", "color": "#f97316", "duration": 6.0, "bonus": 15},
    "SHIELD": {"name": "Shield", "icon": "🛡️", "color": "#3b82f6", "duration": 6.0, "reduction": 0.5}
}

class PowerUp:
    def __init__(self, x: float, y: float, powerup_type: str = None):
        self.id = f"pup-{uuid.uuid4().hex[:8]}"
        self.x = float(x)
        self.y = float(y)
        self.radius = 16.0
        self.type = powerup_type or random.choice(list(POWERUP_TYPES.keys()))
        self.info = POWERUP_TYPES[self.type]
        self.is_collected = False

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "type": self.type,
            "name": self.info["name"],
            "icon": self.info["icon"],
            "color": self.info["color"],
            "radius": self.radius
        }
