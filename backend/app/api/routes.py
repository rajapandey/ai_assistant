from __future__ import annotations

from fastapi import APIRouter, FastAPI, HTTPException, Request

from app.core.config import get_settings
from app.db.pinecone_store import PineconeStore
from app.models.schemas import IngestRequest, IngestResponse, QueryRequest, QueryResponse
from app.services.chunking import SemanticChunker
from app.services.embedding import EmbeddingService
from app.services.prompting import PromptService
from app.services.reranking import Reranker

settings = get_settings()
router = APIRouter(prefix="/api/v1", tags=["assistant"])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/ingest", response_model=IngestResponse)
async def ingest(request: Request, payload: IngestRequest) -> IngestResponse:
    chunker: SemanticChunker = request.app.state.chunker
    embedding_service: EmbeddingService = request.app.state.embedding_service
    vector_store: PineconeStore = request.app.state.vector_store

    chunks = chunker.chunk(payload.text)
    if not chunks:
        raise HTTPException(status_code=400, detail="No valid chunks generated from input text")

    embeddings = await embedding_service.encode_many(chunks)
    created = vector_store.upsert_chunks(
        source_id=payload.source_id,
        chunks=chunks,
        embeddings=embeddings,
        metadata=payload.metadata,
    )
    return IngestResponse(source_id=payload.source_id, chunks_created=created)


@router.post("/query", response_model=QueryResponse)
async def query(request: Request, payload: QueryRequest) -> QueryResponse:
    cache = request.app.state.cache
    embedding_service: EmbeddingService = request.app.state.embedding_service
    reranker: Reranker = request.app.state.reranker
    prompt_service: PromptService = request.app.state.prompt_service
    vector_store: PineconeStore = request.app.state.vector_store

    cache_key = cache.query_key(payload.question, payload.source_id)
    if payload.use_cache:
        cached = await cache.get_json(cache_key)
        if cached:
            cached["cache_hit"] = True
            return QueryResponse(**cached)

    query_embedding = await embedding_service.encode(payload.question)
    candidates = vector_store.similarity_search(
        query_embedding=query_embedding,
        top_k=settings.top_k,
        source_id=payload.source_id,
    )
    reranked = reranker.rerank(payload.question, candidates, top_n=settings.final_k)
    if not reranked:
        raise HTTPException(status_code=404, detail="No relevant chunks found")

    answer = await prompt_service.generate_answer(payload.question, reranked)
    response = QueryResponse(answer=answer, citations=reranked, cache_hit=False)
    await cache.set_json(cache_key, response.model_dump(), ttl=60 * 10)
    return response


def register_routes(app: FastAPI) -> None:
    app.include_router(router)
