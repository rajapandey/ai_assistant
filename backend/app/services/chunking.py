from __future__ import annotations

import re

import numpy as np
from sentence_transformers import SentenceTransformer


class SemanticChunker:
    def __init__(self, model_name: str, max_chunk_chars: int = 1200) -> None:
        self.model = SentenceTransformer(model_name)
        self.max_chunk_chars = max_chunk_chars

    @staticmethod
    def _split_sentences(text: str) -> list[str]:
        sentences = re.split(r"(?<=[.!?])\s+", text.strip())
        return [s.strip() for s in sentences if s.strip()]

    @staticmethod
    def _cosine(a: np.ndarray, b: np.ndarray) -> float:
        denom = (np.linalg.norm(a) * np.linalg.norm(b)) + 1e-8
        return float(np.dot(a, b) / denom)

    def chunk(self, text: str) -> list[str]:
        sentences = self._split_sentences(text)
        if not sentences:
            return []

        embeddings = self.model.encode(sentences, convert_to_numpy=True, normalize_embeddings=True)
        chunks: list[str] = []
        current = [sentences[0]]

        for index in range(1, len(sentences)):
            similarity = self._cosine(embeddings[index - 1], embeddings[index])
            candidate = " ".join(current + [sentences[index]])

            if similarity < 0.45 or len(candidate) > self.max_chunk_chars:
                chunks.append(" ".join(current))
                current = [sentences[index]]
            else:
                current.append(sentences[index])

        if current:
            chunks.append(" ".join(current))

        return chunks
