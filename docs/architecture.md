# ArenaRush — System Architecture Documentation

ArenaRush is a production-grade 2D real-time top-down multiplayer battle arena built with a **server-authoritative** model.

## 1. System Topology

```
                  ┌───────────────────────────────────────┐
                  │       React + TypeScript Client       │
                  │    HTML5 Canvas 2D Rendering Engine   │
                  └───────────────────┬───────────────────┘
                                      │
                         ┌────────────┴────────────┐
                         │ WebSocket / HTTP REST   │
                         └────────────┬────────────┘
                                      │
                  ┌───────────────────▼───────────────────┐
                  │          FastAPI App Server           │
                  │ (JWT Auth, Router, WS Connection Mgr) │
                  └───────────┬───────────────┬───────────┘
                              │               │
              ┌───────────────┴───────┐     ┌─┴─────────────────────┐
              │  Server Authoritative │     │  Matchmaking Queue    │
              │      GameEngine       │     │     & Room State      │
              └───────────────┬───────┘     └─┬─────────────────────┘
                              │               │
                  ┌───────────▼───────────────▼───────────┐
                  │                Redis                  │
                  │  (Queues, Active Rooms, Cache)        │
                  └───────────────────┬───────────────────┘
                                      │
                  ┌───────────────────▼───────────────────┐
                  │               MySQL 8                 │
                  │  (Users, Profiles, Matches, Stats)    │
                  └───────────────────────────────────────┘
```

## 2. Component Design Rationale

### Frontend (React 18, Vite, TypeScript, Canvas 2D)
- **HTML5 Canvas 2D**: Chosen for zero-dependency high FPS rendering of 200+ entities (players, projectiles, power-ups, obstacles) with customized particle effects and health bars.
- **Web Audio API**: Procedural sound generation for shoot, dash, hit, kill, and powerup effects without loading external media files.

### Backend (Python 3.12, FastAPI, WebSockets)
- **FastAPI**: Asynchronous web framework supporting high-concurrency WebSocket connections alongside REST routes.
- **Server Authoritative Engine**: Game loop runs at 30Hz (`dt ≈ 0.033s`). The server validates input vectors (`dx`, `dy`), updates positions, performs Axis-Aligned Bounding Box (AABB) wall collisions and Circle-to-Circle player/projectile collisions, applies damage, spawns powerups, and broadcasts state snapshots.

### Database & Cache (MySQL 8 + Redis)
- **MySQL 8**: Persistent storage for user credentials (hashed with bcrypt), profiles, match summaries, match player placements, XP levels, and player statistics.
- **Redis 7**: High-frequency matchmaking queue, active room state tracking, temporary session metadata, and global leaderboard caching.
