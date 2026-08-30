# ArenaRush — Server-Authoritative Game Engine Specification

## 1. Engine Core Overview

The `GameEngine` runs a fixed **30 Hz** tick loop (`delta_time = 0.0333s`) entirely on the server.

### Tick Loop Sequence:
1. **Timer Evaluation**: Decrement match timer (300s). Trigger match finish when time reaches zero.
2. **Player Movement & Obstacle Collision**: Apply direction vector `(dx, dy)` multiplied by player speed (`240 px/s` base). Test position against Axis-Aligned Bounding Box (AABB) obstacle rects and clamp to map boundaries (`1600x1200`).
3. **Dash Physics**: When active, overrides speed to `650 px/s` for `0.25s` along the dash vector.
4. **Projectile Trajectory & Hit Detection**: Advance projectiles by velocity `(vx, vy)`. Test against AABB obstacles and Player circles. Apply damage and score points.
5. **Power-Up Lifecycle**: Spawn power-ups on designated spots every `12s`. Test circle collision against players. Apply buffs (`HEALTH`, `SPEED`, `DAMAGE`, `SHIELD`).
6. **Respawn Management**: Dead players enter elimination state with a 3.0s countdown before respawning at a random spawn spot.
7. **Broadcast Snapshot**: Serialize full game state payload and send over WebSockets to all connected room clients.

---

## 2. Collision Formulas

### Circle vs. Circle Collision (Player & Projectile Hits)
```
dx = x1 - x2
dy = y1 - y2
distance_squared = dx * dx + dy * dy
is_colliding = distance_squared <= (r1 + r2)^2
```

### Circle vs. AABB Rectangle Collision (Walls & Obstacles)
```
nearest_x = max(rect.x, min(circle.x, rect.x + rect.width))
nearest_y = max(rect.y, min(circle.y, rect.y + rect.height))
dx = circle.x - nearest_x
dy = circle.y - nearest_y
is_colliding = (dx * dx + dy * dy) <= circle.radius^2
```
