import uuid
import time
from typing import Optional, Dict, Any, List
from app.redis.client import get_redis
from app.core.config import settings

QUEUE_KEY = "matchmaking_queue"
PLAYER_QUEUE_TIMESTAMP = "matchmaking_timestamps"
ACTIVE_ROOMS_SET = "active_game_rooms"

def add_player_to_queue(user_id: str, username: str, avatar: str) -> Dict[str, Any]:
    """Add player to matchmaking queue."""
    redis = get_redis()
    
    # Store player metadata in queue hash
    player_data = {
        "user_id": user_id,
        "username": username,
        "avatar": avatar,
        "joined_at": time.time()
    }
    
    # Add to set of queued players
    redis.sadd(QUEUE_KEY, user_id)
    redis.set(f"player_meta:{user_id}", str(player_data))

    return check_and_create_match()

def remove_player_from_queue(user_id: str):
    """Remove player from queue."""
    redis = get_redis()
    redis.srem(QUEUE_KEY, user_id)
    redis.delete(f"player_meta:{user_id}")

def get_queue_status(user_id: str) -> Dict[str, Any]:
    """Get status of current queue for a player."""
    redis = get_redis()
    queue_size = redis.scard(QUEUE_KEY)
    
    # Check if player was placed into an active room
    room_id = redis.get(f"player_room:{user_id}")
    if room_id:
        return {
            "status": "matched",
            "queue_count": queue_size,
            "max_players": settings.MAX_PLAYERS_PER_MATCH,
            "estimated_wait_seconds": 0,
            "room_id": room_id
        }

    in_queue = user_id in redis.smembers(QUEUE_KEY)
    if not in_queue:
        return {
            "status": "idle",
            "queue_count": queue_size,
            "max_players": settings.MAX_PLAYERS_PER_MATCH,
            "estimated_wait_seconds": 10,
            "room_id": None
        }

    return {
        "status": "searching",
        "queue_count": queue_size,
        "max_players": settings.MAX_PLAYERS_PER_MATCH,
        "estimated_wait_seconds": max(1, 15 - queue_size * 3),
        "room_id": None
    }

def check_and_create_match() -> Dict[str, Any]:
    """
    Evaluate current queue. If >= min_players or timeout reached, group them into a room.
    """
    redis = get_redis()
    queued_user_ids = list(redis.smembers(QUEUE_KEY))
    
    if len(queued_user_ids) < settings.MIN_PLAYERS_PER_MATCH:
        return {"matched": False, "count": len(queued_user_ids)}

    # Select up to MAX_PLAYERS_PER_MATCH
    selected_players = queued_user_ids[:settings.MAX_PLAYERS_PER_MATCH]
    
    # Create room ID
    room_id = f"ROOM-{uuid.uuid4().hex[:6].upper()}"

    # Remove selected players from queue and assign room
    for uid in selected_players:
        redis.srem(QUEUE_KEY, uid)
        redis.set(f"player_room:{uid}", room_id, ex=3600)

    redis.sadd(ACTIVE_ROOMS_SET, room_id)
    
    return {
        "matched": True,
        "room_id": room_id,
        "player_ids": selected_players
    }
