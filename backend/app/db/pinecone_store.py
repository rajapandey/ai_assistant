from __future__ import annotations

import json
from typing import Any

from pinecone import Pinecone, ServerlessSpec

from app.core.config import get_settings

settings = get_settings()


class PineconeStore:
    def __init__(self) -> None:
        if not settings.pinecone_api_key:
            raise ValueError("PINECONE_API_KEY is required")
        self.client = Pinecone(api_key=settings.pinecone_api_key)
        self.index_name = settings.pinecone_index

    def ensure_index(self, embedding_dim: int) -> None:
        indexes = self.client.list_indexes()
        if hasattr(indexes, "names"):
            existing = set(indexes.names())
        else:
            existing = {item["name"] for item in indexes}
        if self.index_name not in existing:
            self.client.create_index(
                name=self.index_name,
                dimension=embedding_dim,
                metric="cosine",
                spec=ServerlessSpec(cloud=settings.pinecone_cloud, region=settings.pinecone_region),
            )

    def _index(self):
        return self.client.Index(self.index_name)

    def upsert_chunks(
        self,
        source_id: str,
        chunks: list[str],
        embeddings: list[list[float]],
        metadata: dict[str, Any] | None = None,
    ) -> int:
        extra = metadata or {}
        vectors = []
        for idx, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
            vectors.append(
                {
                    "id": f"{source_id}:{idx}",
                    "values": embedding,
                    "metadata": {
                        "source_id": source_id,
                        "chunk_index": idx,
                        "content": chunk,
                        "extra": json.dumps(extra),
                    },
                }
            )
        self._index().upsert(vectors=vectors)
        return len(vectors)

    def similarity_search(
        self,
        query_embedding: list[float],
        top_k: int,
        source_id: str | None = None,
    ) -> list[dict[str, Any]]:
        filter_value: dict[str, Any] | None = None
        if source_id:
            filter_value = {"source_id": {"$eq": source_id}}

        response = self._index().query(
            vector=query_embedding,
            top_k=top_k,
            include_metadata=True,
            filter=filter_value,
        )

        rows: list[dict[str, Any]] = []
        matches = response.matches if hasattr(response, "matches") else response.get("matches", [])
        for match in matches:
            metadata = match.metadata if hasattr(match, "metadata") else match.get("metadata", {})
            match_id = match.id if hasattr(match, "id") else match.get("id")
            score = match.score if hasattr(match, "score") else match.get("score", 0.0)
            rows.append(
                {
                    "id": match_id,
                    "source_id": metadata.get("source_id", ""),
                    "chunk_index": int(metadata.get("chunk_index", 0)),
                    "content": metadata.get("content", ""),
                    "metadata": json.loads(metadata.get("extra", "{}")),
                    "score": float(score),
                }
            )
        return rows
