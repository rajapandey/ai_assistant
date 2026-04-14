from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import register_routes
from app.core.config import get_settings
from app.db.pinecone_store import PineconeStore
from app.services.cache import CacheService
from app.services.chunking import SemanticChunker
from app.services.embedding import EmbeddingService
from app.services.prompting import PromptService
from app.services.reranking import Reranker

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    cache = CacheService()
    app.state.cache = cache
    app.state.chunker = SemanticChunker(settings.embed_model)
    app.state.embedding_service = EmbeddingService(settings.embed_model, cache=cache)
    app.state.vector_store = PineconeStore()
    app.state.vector_store.ensure_index(
        embedding_dim=app.state.embedding_service.embedding_dim
    )
    app.state.reranker = Reranker(settings.rerank_model)
    app.state.prompt_service = PromptService()
    try:
        yield
    finally:
        await cache.close()


app = FastAPI(
    title="AI Documentation Assistant API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_routes(app)
