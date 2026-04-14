from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    app_env: str = "dev"
    app_host: str = "0.0.0.0"
    app_port: int = 8000

    redis_url: str = "redis://localhost:6379/0"
    pinecone_api_key: str = ""
    pinecone_index: str = "doc-assistant"
    pinecone_cloud: str = "aws"
    pinecone_region: str = "us-east-1"

    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    embed_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    rerank_model: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"

    top_k: int = 12
    final_k: int = 5


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
