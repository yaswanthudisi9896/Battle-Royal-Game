import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# Base class for SQLAlchemy models
Base = declarative_base()

def get_engine_url():
    url = settings.DATABASE_URL
    # If standard MySQL connection fails or SQLite environment is forced
    if os.getenv("USE_SQLITE", "false").lower() == "true":
        return "sqlite:///./arenarush.db"
    return url

db_url = get_engine_url()

# Handle SQLite vs MySQL connect args
connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}

engine = create_engine(
    db_url,
    pool_pre_ping=True,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """Dependency for obtaining DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
