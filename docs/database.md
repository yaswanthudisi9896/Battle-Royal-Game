# ArenaRush — Database & ER Diagram Documentation

ArenaRush utilizes **MySQL 8** for persistent database storage and **Redis 7** for real-time state, queues, and caches.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--|| PROFILES : has
    USERS ||--o{ MATCH_PLAYERS : participates
    USERS ||--|| PLAYER_STATISTICS : tracks
    USERS ||--o{ ACHIEVEMENTS : unlocks
    MATCHES ||--o{ MATCH_PLAYERS : contains

    USERS {
        string id PK
        string username UK
        string email UK
        string password_hash
        datetime created_at
    }

    PROFILES {
        string id PK
        string user_id FK
        string avatar
        int xp
        int level
        int wins
        int losses
        int total_matches
        int total_kills
        int total_deaths
        int total_damage
    }

    MATCHES {
        string id PK
        string room_id UK
        string arena_name
        string status
        int max_players
        string winner_id FK
        datetime started_at
        datetime ended_at
        int duration_seconds
    }

    MATCH_PLAYERS {
        string id PK
        string match_id FK
        string user_id FK
        int score
        int kills
        int deaths
        int damage_dealt
        int xp_gained
        int placement
    }

    PLAYER_STATISTICS {
        string id PK
        string user_id FK
        int highest_score
        int longest_win_streak
        int current_win_streak
        int powerups_collected
    }
```

## Redis Key Structure

| Key Pattern | Data Type | Description |
|-------------|-----------|-------------|
| `matchmaking_queue` | Set | Set of user IDs searching for a match |
| `active_game_rooms` | Set | Set of currently active room IDs |
| `player_room:{user_id}` | String | Maps user_id to their assigned room_id |
| `global_leaderboard_cache_50` | String (JSON) | Cached leaderboard array (60s TTL) |
