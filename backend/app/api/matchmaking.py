from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.auth import get_current_user_id
from app.schemas.schemas import QueueStatus
from app.services.auth_service import get_user_profile
from app.services.matchmaking_service import (
    add_player_to_queue,
    remove_player_from_queue,
    get_queue_status
)

router = APIRouter(prefix="/matchmaking", tags=["Matchmaking"])

@router.post("/join", response_model=QueueStatus)
def join_matchmaking(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    profile = get_user_profile(db, user_id)
    add_player_to_queue(user_id, profile.username, profile.avatar)
    status_data = get_queue_status(user_id)
    return QueueStatus(**status_data)

@router.post("/leave")
def leave_matchmaking(user_id: str = Depends(get_current_user_id)):
    remove_player_from_queue(user_id)
    return {"message": "Left matchmaking queue"}

@router.get("/status", response_model=QueueStatus)
def matchmaking_status(user_id: str = Depends(get_current_user_id)):
    status_data = get_queue_status(user_id)
    return QueueStatus(**status_data)
