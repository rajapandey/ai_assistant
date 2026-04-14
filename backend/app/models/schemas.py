from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class IngestRequest(BaseModel):
    source_id: str = Field(..., description="Unique source/document id")
    text: str = Field(..., min_length=20)
    metadata: dict[str, Any] | None = None


class IngestResponse(BaseModel):
    source_id: str
    chunks_created: int


class QueryRequest(BaseModel):
    question: str = Field(..., min_length=3)
    source_id: str | None = None
    use_cache: bool = True


class Citation(BaseModel):
    source_id: str
    chunk_index: int
    content: str
    score: float
    rerank_score: float


class QueryResponse(BaseModel):
    answer: str
    citations: list[Citation]
    cache_hit: bool = False
