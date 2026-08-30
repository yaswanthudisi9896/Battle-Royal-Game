from datetime import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# Authentication
class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=30)
    email: EmailStr
    password: str = Field(..., min_length=6)
    avatar: Optional[str] = "cyber_warrior"

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    username: str

class TokenData(BaseModel):
    user_id: Optional[str] = None

# User & Profile
class ProfileResponse(BaseModel):
    user_id: str
    username: str
    email: str
    avatar: str
    xp: int
    level: int
    wins: int
    losses: int
    total_matches: int
    total_kills: int
    total_deaths: int
    total_damage: int
    created_at: datetime

    class Config:
        from_attributes = True

# Leaderboard
class LeaderboardEntry(BaseModel):
    rank: int
    user_id: str
    username: str
    avatar: str
    level: int
    xp: int
    wins: int
    total_matches: int
    win_rate: float
    total_kills: int
    highest_score: int

class GlobalLeaderboard(BaseModel):
    top_players: List[LeaderboardEntry]
    total_count: int

# Match History
class MatchPlayerDetail(BaseModel):
    username: str
    avatar: str
    score: int
    kills: int
    deaths: int
    damage_dealt: int
    placement: int
    xp_gained: int

class MatchHistoryItem(BaseModel):
    match_id: str
    room_id: str
    arena_name: str
    result: str  # "Victory", "Defeat", "Completed"
    score: int
    kills: int
    deaths: int
    damage: int
    placement: int
    xp_gained: int
    duration_seconds: int
    played_at: datetime
    players: List[MatchPlayerDetail]

# Game / Matchmaking
class QueueStatus(BaseModel):
    status: str  # "searching", "matched", "idle"
    queue_count: int
    max_players: int
    estimated_wait_seconds: int
    room_id: Optional[str] = None

# WebSocket Messages
class WSClientMessage(BaseModel):
    type: str  # "player_move", "player_attack", "player_dash", "player_ready", "player_ping"
    data: Dict[str, Any] = {}

class WSServerMessage(BaseModel):
    type: str  # "game_state", "player_joined", "player_left", "player_damaged", "player_eliminated", "powerup_spawned", "match_started", "match_ended", "error", "pong"
    data: Dict[str, Any] = {}
