# ⚔️ ArenaRush — Real-Time 2D Multiplayer Battle Arena

**ArenaRush** is a full-stack, production-grade 2D top-down real-time multiplayer browser battle arena supporting 2–8 players per match. Built with a **server-authoritative architecture**, **FastAPI**, **WebSockets**, **HTML5 Canvas 2D**, **React 18 (TypeScript)**, **MySQL 8**, **Redis 7**, and **Docker**.

![ArenaRush Banner](https://img.shields.io/badge/ArenaRush-Production--Grade-06b6d4?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis_7-DC382D?style=for-the-badge&logo=redis&logoColor=white)

---

## 🚀 Live Access

- **Frontend Game Application**: [http://localhost:3000](http://localhost:3000)
- **FastAPI REST API & Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

## 🌟 Key Features & Technical Highlights

- ⚙️ **Server-Authoritative Game Engine**: 30 Hz server tick loop evaluates 8-way WASD input vectors, dash velocity spikes, wall AABB collisions, projectile trajectories, player hit detection, damage, scoring, and power-up spawns.
- ⚡ **Real-Time WebSockets**: Sub-millisecond JSON state synchronization, event broadcasting, and reconnect windows.
- 🤝 **Redis Matchmaking Queue**: Queue system that automatically groups searching players (2–8 per room) with a countdown trigger and timeout fallback.
- 🎨 **60 FPS HTML5 Canvas 2D**: Custom particle trails, neon glowing obstacle hitboxes, floating power-up auras, overhead health bars, username tags, and aim crosshairs.
- 🎵 **Web Audio Synthesizer**: Procedural Web Audio API sound generator for shooting, dashing, hitting, killing, and power-up pickup effects with zero external asset downloads.
- 📊 **Progression & Statistics**: XP leveling system, kill/death tracking, win rate %, match history filters, and Redis-cached global leaderboards.
- 🔒 **Security**: JWT authentication, bcrypt password hashing, input validation, and rate limiting.
- 🐳 **Docker & Docker Compose**: Single-command multi-container startup orchestration.

---

## 🎮 Game Controls & Rules Summary

### Controls

| Action | Key | Description & Cooldown |
| :--- | :--- | :--- |
| **8-Way Movement** | `W`, `A`, `S`, `D` / `Arrow Keys` | Moves character in 8 directions at base speed (`240 px/s`). |
| **Cyber Dash** | `Spacebar` | High-speed dash burst (`650 px/s`). **Cooldown: 3.0s**. |
| **Plasma Attack** | **Left Click** or `K` | Shoots a plasma projectile toward mouse crosshair. **Cooldown: 0.4s**. |

### Scoring & Power-ups

- **Scoring**: +1 Pt per 1 HP damage dealt, +100 Pts per elimination, +15 Pts per power-up.
- **Power-ups**:
  - ❤️ **Health Boost**: Restores +40 HP
  - ⚡ **Speed Boost**: +40% movement speed for 6s
  - 💥 **Damage Boost**: +15 projectile damage for 6s
  - 🛡️ **Shield**: Absorbs 50% of incoming damage for 6s
- 📜 For full mechanics, see [Official Game Rules & Mechanics Guide](docs/game-rules.md).

---

## 🏗️ Architecture & Infrastructure Diagram

```
                 React + TypeScript Client
                            │
                     HTTP / WebSocket
                            │
                            ▼
                    FastAPI Server
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
    Auth / API         Game Engine         Matchmaking
        │                   │                   │
        ▼                   ▼                   ▼
      MySQL               Redis               Redis
```

---

## 📁 Directory Structure

```text
arenarush/
│
├── backend/
│   ├── app/
│   │   ├── api/          # REST Endpoints (/auth, /matchmaking, /leaderboard)
│   │   ├── core/         # Config, Security, JWT, Password Hashing
│   │   ├── db/           # SQLAlchemy Session & Engine (MySQL / SQLite)
│   │   ├── models/       # ORM Models (User, Profile, Match, Statistics)
│   │   ├── schemas/      # Pydantic Request/Response Schemas
│   │   ├── services/     # Auth, Matchmaking Queue, Stats Services
│   │   ├── game/         # GameEngine (30Hz tick loop, Player, Projectile, PowerUp, Collision)
│   │   ├── redis/        # Redis Client & In-Memory Fallback Wrapper
│   │   └── websocket/    # Connection Manager & Event Routing
│   ├── tests/            # Pytest suite & WebSocket Load Testing Script
│   ├── requirements.txt  # Python Dependencies
│   └── Dockerfile        # Python 3.12 Container Build
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, HUD, MiniLeaderboard, GameOverModal
│   │   ├── pages/        # Landing, Auth, Lobby, Matchmaking, Game, Leaderboard, Profile
│   │   ├── game/         # CanvasRenderer, InputHandler, AudioSystem
│   │   ├── services/     # API Client & GameWebSocket Client
│   │   └── types/        # TypeScript Interfaces
│   ├── package.json
│   ├── nginx.conf        # Nginx Production Reverse Proxy
│   └── Dockerfile        # Vite Multi-Stage Nginx Build
│
├── docs/
│   ├── game-rules.md         # Full Game Rules & Scoring Specs
│   ├── architecture.md       # System Topology & Design Decisions
│   ├── websocket-protocol.md # WebSocket JSON Event Specifications
│   ├── database.md           # Entity Relationship Diagram (ERD) & Redis Schemas
│   └── game-engine.md        # 30Hz Tick Loop & Collision Math Formulas
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🛠️ Quick Start Guide

### Option 1: Run with Docker Compose (Recommended)

Start the entire application (MySQL 8, Redis 7, FastAPI Backend, React Frontend) in a single command:

```bash
docker compose up --build
```

Access the app at:
- **Game UI**: [http://localhost:3000](http://localhost:3000)
- **API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Option 2: Standalone Local Setup

#### 1. Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt email-validator
```

Run FastAPI Backend Server (with SQLite fallback enabled):
```bash
USE_SQLITE=true PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend Setup

In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

Open your browser at `http://localhost:3000`.

---

## 🧪 Testing & Verification

### Pytest Unit & Integration Tests

Run the backend automated test suite:
```bash
PYTHONPATH=backend backend/.venv/bin/pytest backend/tests/
```

### Concurrent Load Test Simulation

Run the WebSocket stress-testing script to simulate 10–50 concurrent bot connections sending inputs:
```bash
PYTHONPATH=backend backend/.venv/bin/python backend/tests/load_test.py
```

---

## 📚 Documentation Index

- 📜 [Official Game Rules Guide](docs/game-rules.md)
- 📐 [Architecture Documentation](docs/architecture.md)
- 🔌 [WebSocket Protocol Specifications](docs/websocket-protocol.md)
- 🗄️ [Database ER Diagram & Redis Schema](docs/database.md)
- ⚙️ [Server Game Engine & Physics Math](docs/game-engine.md)
