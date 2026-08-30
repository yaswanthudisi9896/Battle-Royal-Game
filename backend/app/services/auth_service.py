from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models import User, Profile, PlayerStatistics
from app.schemas.schemas import UserRegister, UserLogin, Token, ProfileResponse
from app.core.security import verify_password, get_password_hash, create_access_token

def register_user(db: Session, user_in: UserRegister) -> User:
    """Register a new user and initialize profile and stats."""
    existing_username = db.query(User).filter(User.username == user_in.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    existing_email = db.query(User).filter(User.email == user_in.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    user = User(
        username=user_in.username,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password)
    )
    db.add(user)
    db.flush()

    # Create associated profile
    profile = Profile(
        user_id=user.id,
        avatar=user_in.avatar or "cyber_warrior",
        xp=0,
        level=1,
        wins=0,
        losses=0,
        total_matches=0
    )
    db.add(profile)

    # Create initial stats record
    stats = PlayerStatistics(user_id=user.id)
    db.add(stats)

    db.commit()
    db.refresh(user)
    return user

def authenticate_user(db: Session, credentials: UserLogin) -> Token:
    """Authenticate user credentials and return JWT token."""
    user = db.query(User).filter(User.username == credentials.username).first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = create_access_token(subject=user.id)
    return Token(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        username=user.username
    )

def get_user_profile(db: Session, user_id: str) -> ProfileResponse:
    """Fetch profile and user stats."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.profile:
        raise HTTPException(status_code=404, detail="User profile not found")

    p = user.profile
    return ProfileResponse(
        user_id=user.id,
        username=user.username,
        email=user.email,
        avatar=p.avatar,
        xp=p.xp,
        level=p.level,
        wins=p.wins,
        losses=p.losses,
        total_matches=p.total_matches,
        total_kills=p.total_kills,
        total_deaths=p.total_deaths,
        total_damage=p.total_damage,
        created_at=user.created_at
    )
