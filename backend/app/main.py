import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import engine, Base, get_db
from app.api import auth, matchmaking, stats
from app.websocket.manager import manager
from app.core.security import decode_access_token
from app.services.auth_service import get_user_profile

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("arenarush")

# Create database tables automatically on startup if missing
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include REST Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(matchmaking.router, prefix=settings.API_V1_STR)
app.include_router(stats.router, prefix=settings.API_V1_STR)

@app.get("/health")
def health_check():
    return {"status": "healthy", "project": settings.PROJECT_NAME, "version": settings.VERSION}

@app.websocket("/ws/room/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    token: str = Query(...)
):
    user_id = decode_access_token(token)
    if not user_id:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    # Fetch user details
    db = next(get_db())
    try:
        profile = get_user_profile(db, user_id)
        username = profile.username
        avatar = profile.avatar
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    finally:
        db.close()

    engine = await manager.connect(websocket, room_id, user_id, username, avatar)

    try:
        while True:
            data_text = await websocket.receive_text()
            try:
                msg = json.loads(data_text)
                msg_type = msg.get("type")
                msg_data = msg.get("data", {})

                if msg_type == "player_ping":
                    await websocket.send_json({"type": "pong", "data": {"time": msg_data.get("time")}})
                else:
                    engine.handle_input(user_id, msg_type, msg_data)

            except Exception as e:
                logger.error(f"Error handling WS message from user {user_id}: {e}")

    except WebSocketDisconnect:
        manager.disconnect(room_id, user_id)
        await manager.broadcast_to_room(room_id, "player_left", {
            "user_id": user_id,
            "username": username
        })
