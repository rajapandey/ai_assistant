from __future__ import annotations

from sentence_transformers import CrossEncoder


class Reranker:
    def __init__(self, model_name: str) -> None:
        self.model = CrossEncoder(model_name)

    def rerank(self, query: str, candidates: list[dict], top_n: int) -> list[dict]:
        if not candidates:
            return []

        pairs = [(query, item["content"]) for item in candidates]
        scores = self.model.predict(pairs).tolist()

        enriched = []
        for item, score in zip(candidates, scores):
            payload = dict(item)
            payload["rerank_score"] = float(score)
            enriched.append(payload)

        enriched.sort(key=lambda row: row["rerank_score"], reverse=True)
        return enriched[:top_n]
