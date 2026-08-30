import asyncio
import json
import logging
from typing import Dict, Set, Optional, Any
from fastapi import WebSocket, WebSocketDisconnect
from app.core.security import decode_access_token
from app.game.engine import GameEngine
from app.db.session import SessionLocal
from app.services.stats_service import record_match_results

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages active WebSocket connections per room and orchestrates GameEngine instances."""
    def __init__(self):
        # room_id -> Dict[user_id, WebSocket]
        self.room_connections: Dict[str, Dict[str, WebSocket]] = {}
        # room_id -> GameEngine
        self.active_engines: Dict[str, GameEngine] = {}

    def get_or_create_engine(self, room_id: str) -> GameEngine:
        """Fetch active GameEngine or create a new instance for room."""
        if room_id not in self.active_engines:
            async def on_match_finished(summary: Dict[str, Any]):
                db = SessionLocal()
                try:
                    record_match_results(db, summary)
                    logger.info(f"Successfully recorded match results for room {room_id}")
                except Exception as e:
                    logger.error(f"Error persisting match results for room {room_id}: {e}")
                finally:
                    db.close()

            engine = GameEngine(room_id, match_finished_callback=on_match_finished)
            engine.set_broadcast_callback(self.broadcast_to_room)
            self.active_engines[room_id] = engine

        return self.active_engines[room_id]

    async def connect(self, websocket: WebSocket, room_id: str, user_id: str, username: str, avatar: str) -> GameEngine:
        await websocket.accept()

        if room_id not in self.room_connections:
            self.room_connections[room_id] = {}
        self.room_connections[room_id][user_id] = websocket

        engine = self.get_or_create_engine(room_id)
        engine.add_player(user_id, username, avatar)

        # Notify room of new player
        await self.broadcast_to_room(room_id, "player_joined", {
            "user_id": user_id,
            "username": username,
            "avatar": avatar,
            "player_count": len(engine.players)
        })

        # If room has >= 2 players and not started yet, trigger countdown
        if len(engine.players) >= 2 and engine.status == "WAITING":
            asyncio.create_task(engine.start())

        return engine

    def disconnect(self, room_id: str, user_id: str):
        if room_id in self.room_connections:
            if user_id in self.room_connections[room_id]:
                del self.room_connections[room_id][user_id]
            if not self.room_connections[room_id]:
                del self.room_connections[room_id]

        if room_id in self.active_engines:
            engine = self.active_engines[room_id]
            engine.remove_player(user_id)
            if len(engine.players) == 0:
                asyncio.create_task(engine.stop())
                del self.active_engines[room_id]

    async def broadcast_to_room(self, room_id: str, event_type: str, data: Dict[str, Any]):
        if room_id not in self.room_connections:
            return

        message = json.dumps({"type": event_type, "data": data})
        disconnected_users = []

        for user_id, ws in list(self.room_connections[room_id].items()):
            try:
                await ws.send_text(message)
            except Exception:
                disconnected_users.append(user_id)

        for uid in disconnected_users:
            self.disconnect(room_id, uid)

manager = ConnectionManager()
