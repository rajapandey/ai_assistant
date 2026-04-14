from __future__ import annotations

import hashlib
import json
from typing import Any

from redis import asyncio as redis

from app.core.config import get_settings

settings = get_settings()


class CacheService:
    def __init__(self) -> None:
        self._client = redis.from_url(settings.redis_url, decode_responses=True)

    @staticmethod
    def _digest(payload: str) -> str:
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    def embedding_key(self, text_value: str) -> str:
        return f"embedding:{self._digest(text_value)}"

    def query_key(self, question: str, source_id: str | None) -> str:
        data = f"{question}::source={source_id or 'all'}"
        return f"answer:{self._digest(data)}"

    async def get_json(self, key: str) -> dict[str, Any] | None:
        raw = await self._client.get(key)
        if not raw:
            return None
        return json.loads(raw)

    async def set_json(self, key: str, value: dict[str, Any], ttl: int) -> None:
        await self._client.set(key, json.dumps(value), ex=ttl)

    async def close(self) -> None:
        await self._client.close()
