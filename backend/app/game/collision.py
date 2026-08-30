import math
from typing import Tuple, Dict, Any, List

class Vector2D:
    def __init__(self, x: float, y: float):
        self.x = float(x)
        self.y = float(y)

    def length(self) -> float:
        return math.sqrt(self.x * self.x + self.y * self.y)

    def normalize(self) -> 'Vector2D':
        l = self.length()
        if l == 0:
            return Vector2D(0, 0)
        return Vector2D(self.x / l, self.y / l)

    def scale(self, factor: float) -> 'Vector2D':
        return Vector2D(self.x * factor, self.y * factor)

    def distance_to(self, other: 'Vector2D') -> float:
        dx = self.x - other.x
        dy = self.y - other.y
        return math.sqrt(dx * dx + dy * dy)

def check_circle_circle_collision(x1: float, y1: float, r1: float, x2: float, y2: float, r2: float) -> bool:
    """Check if two circles overlap."""
    dx = x1 - x2
    dy = y1 - y2
    distance_sq = dx * dx + dy * dy
    radius_sum = r1 + r2
    return distance_sq <= (radius_sum * radius_sum)

def check_circle_aabb_collision(cx: float, cy: float, radius: float, rect: Dict[str, float]) -> bool:
    """
    Check if a circle intersects an Axis-Aligned Bounding Box (rect: {x, y, width, height}).
    """
    rx, ry, rw, rh = rect["x"], rect["y"], rect["width"], rect["height"]
    
    # Find nearest point on rect to circle center
    nearest_x = max(rx, min(cx, rx + rw))
    nearest_y = max(ry, min(cy, ry + rh))
    
    dx = cx - nearest_x
    dy = cy - nearest_y
    
    return (dx * dx + dy * dy) <= (radius * radius)

def clamp_position_to_bounds(x: float, y: float, radius: float, bounds_width: float, bounds_height: float) -> Tuple[float, float]:
    """Ensure circle stays inside arena boundary."""
    clamped_x = max(radius, min(x, bounds_width - radius))
    clamped_y = max(radius, min(y, bounds_height - radius))
    return clamped_x, clamped_y
