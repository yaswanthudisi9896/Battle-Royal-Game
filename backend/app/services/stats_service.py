from typing import List, Dict, Any
from datetime import datetime, timezone
import json
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models import User, Profile, Match, MatchPlayer, PlayerStatistics
from app.schemas.schemas import LeaderboardEntry, GlobalLeaderboard, MatchHistoryItem, MatchPlayerDetail
from app.redis.client import get_redis

def calculate_xp_level(current_xp: int) -> tuple[int, int]:
    """
    Calculate Level and XP for next level based on total XP.
    Formula: Level N requires N * 250 total XP.
    Returns (level, xp_in_current_level)
    """
    level = 1
    xp_required = 250
    while current_xp >= xp_required:
        current_xp -= xp_required
        level += 1
        xp_required = level * 250
    return level, current_xp

def record_match_results(db: Session, match_summary: Dict[str, Any]) -> Match:
    """
    Record completed match, update user profiles, statistics, and XP.
    match_summary structure:
    {
      "room_id": str,
      "arena_name": str,
      "started_at": datetime,
      "ended_at": datetime,
      "duration_seconds": int,
      "winner_id": str,
      "players": [
         {"user_id": str, "score": int, "kills": int, "deaths": int, "damage": int, "placement": int}
      ]
    }
    """
    room_id = match_summary["room_id"]
    match = Match(
        room_id=room_id,
        arena_name=match_summary.get("arena_name", "Neo Cyber Arena"),
        status="FINISHED",
        max_players=len(match_summary["players"]),
        winner_id=match_summary.get("winner_id"),
        started_at=match_summary.get("started_at"),
        ended_at=match_summary.get("ended_at", datetime.now(timezone.utc)),
        duration_seconds=match_summary.get("duration_seconds", 300)
    )
    db.add(match)
    db.flush()

    for p in match_summary["players"]:
        user_id = p["user_id"]
        score = p.get("score", 0)
        kills = p.get("kills", 0)
        deaths = p.get("deaths", 0)
        damage = p.get("damage", 0)
        placement = p.get("placement", 1)

        # Base XP logic: Score + (Kills * 50) + (1st place bonus 200, 2nd 100)
        xp_gained = max(10, score + (kills * 50) + (200 if placement == 1 else 100 if placement == 2 else 50))

        mp = MatchPlayer(
            match_id=match.id,
            user_id=user_id,
            score=score,
            kills=kills,
            deaths=deaths,
            damage_dealt=damage,
            xp_gained=xp_gained,
            placement=placement
        )
        db.add(mp)

        # Update User Profile
        profile = db.query(Profile).filter(Profile.user_id == user_id).first()
        if profile:
            profile.total_matches += 1
            profile.total_kills += kills
            profile.total_deaths += deaths
            profile.total_damage += damage
            profile.xp += xp_gained
            
            if placement == 1:
                profile.wins += 1
            else:
                profile.losses += 1
            
            # Recalculate level
            level, _ = calculate_xp_level(profile.xp)
            profile.level = level

        # Update Player Statistics
        stats = db.query(PlayerStatistics).filter(PlayerStatistics.user_id == user_id).first()
        if not stats:
            stats = PlayerStatistics(user_id=user_id)
            db.add(stats)

        if score > stats.highest_score:
            stats.highest_score = score
        
        if placement == 1:
            stats.current_win_streak += 1
            if stats.current_win_streak > stats.longest_win_streak:
                stats.longest_win_streak = stats.current_win_streak
        else:
            stats.current_win_streak = 0

    db.commit()

    # Invalidate Redis Leaderboard Cache
    redis = get_redis()
    redis.delete("global_leaderboard_cache")

    return match

def get_global_leaderboard(db: Session, limit: int = 50) -> GlobalLeaderboard:
    """Fetch global leaderboard (uses Redis cache when available)."""
    redis = get_redis()
    cache_key = f"global_leaderboard_cache_{limit}"
    
    cached = redis.get(cache_key)
    if cached:
        try:
            data = json.loads(cached)
            return GlobalLeaderboard(**data)
        except Exception:
            pass

    # Query profiles sorted by Wins desc, then XP desc
    profiles = (
        db.query(Profile)
        .join(User, Profile.user_id == User.id)
        .order_by(desc(Profile.wins), desc(Profile.xp))
        .limit(limit)
        .all()
    )

    entries = []
    for rank, p in enumerate(profiles, start=1):
        user = p.user
        stats = db.query(PlayerStatistics).filter(PlayerStatistics.user_id == user.id).first()
        win_rate = round((p.wins / p.total_matches * 100), 1) if p.total_matches > 0 else 0.0
        
        entries.append(LeaderboardEntry(
            rank=rank,
            user_id=user.id,
            username=user.username,
            avatar=p.avatar,
            level=p.level,
            xp=p.xp,
            wins=p.wins,
            total_matches=p.total_matches,
            win_rate=win_rate,
            total_kills=p.total_kills,
            highest_score=stats.highest_score if stats else 0
        ))

    result = GlobalLeaderboard(top_players=entries, total_count=len(entries))
    
    try:
        redis.set(cache_key, json.dumps(result.model_dump()), ex=60) # Cache for 60s
    except Exception:
        pass

    return result

def get_user_match_history(db: Session, user_id: str, limit: int = 20) -> List[MatchHistoryItem]:
    """Retrieve match history for a user."""
    match_players = (
        db.query(MatchPlayer)
        .filter(MatchPlayer.user_id == user_id)
        .order_by(desc(MatchPlayer.id))
        .limit(limit)
        .all()
    )

    history = []
    for mp in match_players:
        match = mp.match
        if not match:
            continue

        # Get all players in this match
        all_mps = db.query(MatchPlayer).filter(MatchPlayer.match_id == match.id).all()
        player_details = []
        for p in all_mps:
            p_user = db.query(User).filter(User.id == p.user_id).first()
            p_profile = p_user.profile if p_user else None
            player_details.append(MatchPlayerDetail(
                username=p_user.username if p_user else "Unknown",
                avatar=p_profile.avatar if p_profile else "cyber_warrior",
                score=p.score,
                kills=p.kills,
                deaths=p.deaths,
                damage_dealt=p.damage_dealt,
                placement=p.placement,
                xp_gained=p.xp_gained
            ))

        result_str = "Victory" if mp.placement == 1 else "Defeat"

        history.append(MatchHistoryItem(
            match_id=match.id,
            room_id=match.room_id,
            arena_name=match.arena_name,
            result=result_str,
            score=mp.score,
            kills=mp.kills,
            deaths=mp.deaths,
            damage=mp.damage_dealt,
            placement=mp.placement,
            xp_gained=mp.xp_gained,
            duration_seconds=match.duration_seconds,
            played_at=match.ended_at or match.created_at,
            players=player_details
        ))

    return history
