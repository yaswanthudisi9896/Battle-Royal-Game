import os
from typing import Optional
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ArenaRush"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = "arenarush-super-secret-key-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database (MySQL / SQLite fallback for tests)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "mysql+pymysql://arenarush_user:arenarush_pass@localhost:3306/arenarush_db"
    )
    ASYNC_DATABASE_URL: str = os.getenv(
        "ASYNC_DATABASE_URL", 
        "mysql+aiomysql://arenarush_user:arenarush_pass@localhost:3306/arenarush_db"
    )
    
    # Redis
    REDIS_HOST: str = os.getenv("REDIS_HOST", "localhost")
    REDIS_PORT: int = int(os.getenv("REDIS_PORT", "6379"))
    REDIS_PASSWORD: Optional[str] = os.getenv("REDIS_PASSWORD", None)
    
    # Game Settings
    TICK_RATE: int = 30  # Server ticks per second (30 Hz)
    MATCH_DURATION_SECONDS: int = 300  # 5 minutes
    MIN_PLAYERS_PER_MATCH: int = 2
    MAX_PLAYERS_PER_MATCH: int = 8
    MATCHMAKING_TIMEOUT_SECONDS: int = 15  # Auto-start with available players after 15s
    
    # Rate Limiting
    AUTH_RATE_LIMIT: str = "10/minute"
    API_RATE_LIMIT: str = "120/minute"

    class Config:
        case_sensitive = True

settings = Settings()
