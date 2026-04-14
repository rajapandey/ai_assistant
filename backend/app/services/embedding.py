from __future__ import annotations

from sentence_transformers import SentenceTransformer

from app.services.cache import CacheService


class EmbeddingService:
    def __init__(self, model_name: str, cache: CacheService) -> None:
        self.model = SentenceTransformer(model_name)
        self.cache = cache

    @property
    def embedding_dim(self) -> int:
        return self.model.get_sentence_embedding_dimension()

    async def encode(self, text_value: str) -> list[float]:
        key = self.cache.embedding_key(text_value)
        cached = await self.cache.get_json(key)
        if cached and "vector" in cached:
            return cached["vector"]

        vector = self.model.encode(text_value, normalize_embeddings=True).tolist()
        await self.cache.set_json(key, {"vector": vector}, ttl=60 * 60 * 24)
        return vector

    async def encode_many(self, text_values: list[str]) -> list[list[float]]:
        vectors = self.model.encode(text_values, normalize_embeddings=True).tolist()
        for text_value, vector in zip(text_values, vectors):
            key = self.cache.embedding_key(text_value)
            await self.cache.set_json(key, {"vector": vector}, ttl=60 * 60 * 24)
        return vectors
