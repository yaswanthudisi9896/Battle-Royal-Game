import logging
from typing import Optional, Any, List, Set, Dict
import json
from app.core.config import settings

logger = logging.getLogger(__name__)

class MockRedisClient:
    """In-memory Redis fallback for local testing or when Redis server is offline."""
    def __init__(self):
        self._store: Dict[str, Any] = {}
        self._sets: Dict[str, Set[str]] = {}
        self._lists: Dict[str, List[str]] = {}

    def get(self, name: str) -> Optional[str]:
        val = self._store.get(name)
        if isinstance(val, (dict, list)):
            return json.dumps(val)
        return str(val) if val is not None else None

    def set(self, name: str, value: Any, ex: Optional[int] = None) -> bool:
        self._store[name] = value
        return True

    def delete(self, *names: str) -> int:
        count = 0
        for n in names:
            if n in self._store:
                del self._store[n]
                count += 1
            if n in self._sets:
                del self._sets[n]
                count += 1
            if n in self._lists:
                del self._lists[n]
                count += 1
        return count

    def sadd(self, name: str, *values: str) -> int:
        if name not in self._sets:
            self._sets[name] = set()
        added = 0
        for v in values:
            if v not in self._sets[name]:
                self._sets[name].add(v)
                added += 1
        return added

    def srem(self, name: str, *values: str) -> int:
        if name not in self._sets:
            return 0
        removed = 0
        for v in values:
            if v in self._sets[name]:
                self._sets[name].remove(v)
                removed += 1
        return removed

    def smembers(self, name: str) -> Set[str]:
        return self._sets.get(name, set()).copy()

    def scard(self, name: str) -> int:
        return len(self._sets.get(name, set()))

    def rpush(self, name: str, *values: str) -> int:
        if name not in self._lists:
            self._lists[name] = []
        self._lists[name].extend(values)
        return len(self._lists[name])

    def lpop(self, name: str) -> Optional[str]:
        if name in self._lists and len(self._lists[name]) > 0:
            return self._lists[name].pop(0)
        return None

    def llen(self, name: str) -> int:
        return len(self._lists.get(name, []))

redis_client = None

def get_redis():
    global redis_client
    if redis_client is not None:
        return redis_client
    
    try:
        import redis
        client = redis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            password=settings.REDIS_PASSWORD,
            decode_responses=True,
            socket_timeout=1.5
        )
        client.ping()
        logger.info("Connected to Redis server successfully.")
        redis_client = client
        return redis_client
    except Exception as e:
        logger.warning(f"Could not connect to Redis ({e}). Using MockRedisClient fallback.")
        redis_client = MockRedisClient()
        return redis_client
