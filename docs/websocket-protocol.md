# ArenaRush — WebSocket Protocol Specification

WebSocket Endpoint: `ws://<host>:8000/ws/room/{room_id}?token={jwt_access_token}`

All WebSocket messages are structured JSON payloads containing `type` and `data`.

---

## 1. Client → Server Events

### `player_move`
Sent continuously by client input handler at ~30 Hz.
```json
{
  "type": "player_move",
  "data": {
    "dx": 0.7071,
    "dy": -0.7071
  }
}
```

### `player_attack`
Triggered when player clicks left mouse button or presses `K`.
```json
{
  "type": "player_attack",
  "data": {
    "target_x": 450.5,
    "target_y": 620.0
  }
}
```

### `player_dash`
Triggered when player presses `Spacebar`.
```json
{
  "type": "player_dash",
  "data": {}
}
```

### `player_ping`
Latency tracking check.
```json
{
  "type": "player_ping",
  "data": {
    "time": 1725000000000
  }
}
```

---

## 2. Server → Client Events

### `game_state`
Snapshot broadcasted every server tick (30 Hz).
```json
{
  "type": "game_state",
  "data": {
    "room_id": "ROOM-8F32A",
    "status": "ACTIVE",
    "time_remaining": 284,
    "players": [
      {
        "user_id": "usr-123",
        "username": "CyberWarrior",
        "x": 450.2,
        "y": 600.8,
        "health": 100,
        "max_health": 100,
        "score": 350,
        "kills": 3,
        "deaths": 1,
        "attack_cooldown": 0.0,
        "dash_cooldown": 2.1,
        "buffs": ["SPEED"]
      }
    ],
    "projectiles": [],
    "powerups": []
  }
}
```

### `player_damaged`
```json
{
  "type": "player_damaged",
  "data": {
    "victim_id": "usr-456",
    "attacker_id": "usr-123",
    "damage": 20,
    "health": 80
  }
}
```

### `player_eliminated`
```json
{
  "type": "player_eliminated",
  "data": {
    "victim_id": "usr-456",
    "attacker_id": "usr-123",
    "victim_username": "EnemyPlayer",
    "attacker_username": "CyberWarrior"
  }
}
```

### `powerup_spawned`
```json
{
  "type": "powerup_spawned",
  "data": {
    "id": "pup-912a",
    "x": 800.0,
    "y": 350.0,
    "type": "HEALTH",
    "name": "Health Boost",
    "icon": "❤️",
    "color": "#ef4444"
  }
}
```

### `match_ended`
```json
{
  "type": "match_ended",
  "data": {
    "room_id": "ROOM-8F32A",
    "winner_id": "usr-123",
    "duration_seconds": 300,
    "players": [
      {
        "user_id": "usr-123",
        "username": "CyberWarrior",
        "score": 850,
        "kills": 7,
        "deaths": 2,
        "damage": 1240,
        "placement": 1
      }
    ]
  }
}
```
