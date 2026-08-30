from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.auth import get_current_user_id
from app.schemas.schemas import GlobalLeaderboard, MatchHistoryItem, ProfileResponse
from app.services.stats_service import get_global_leaderboard, get_user_match_history
from app.services.auth_service import get_user_profile

router = APIRouter(tags=["Statistics & Leaderboard"])

@router.get("/leaderboard", response_model=GlobalLeaderboard)
def leaderboard(limit: int = Query(50, ge=1, le=100), db: Session = Depends(get_db)):
    return get_global_leaderboard(db, limit=limit)

@router.get("/matches/history", response_model=List[MatchHistoryItem])
def match_history(
    limit: int = Query(20, ge=1, le=50),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    return get_user_match_history(db, user_id=user_id, limit=limit)

@router.get("/users/profile/{target_user_id}", response_model=ProfileResponse)
def user_profile(target_user_id: str, db: Session = Depends(get_db)):
    return get_user_profile(db, target_user_id)
