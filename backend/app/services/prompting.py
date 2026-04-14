from __future__ import annotations

from openai import OpenAI

from app.core.config import get_settings

settings = get_settings()


class PromptService:
    def __init__(self) -> None:
        self.client = OpenAI(api_key=settings.openai_api_key) if settings.openai_api_key else None

    @staticmethod
    def build_context(chunks: list[dict]) -> str:
        sections = []
        for idx, chunk in enumerate(chunks, start=1):
            sections.append(f"[Chunk {idx}] {chunk['content']}")
        return "\n\n".join(sections)

    async def generate_answer(self, question: str, chunks: list[dict]) -> str:
        context = self.build_context(chunks)
        if not self.client:
            return (
                "LLM key is not configured. Here is the best retrieval-based summary:\n\n"
                + "\n\n".join(f"- {item['content']}" for item in chunks[:3])
            )

        system_prompt = (
            "You are a documentation assistant. Use only provided context. "
            "If context is insufficient, say what is missing. "
            "Answer clearly with short sections."
        )
        user_prompt = (
            f"Question:\n{question}\n\n"
            f"Documentation Context:\n{context}\n\n"
            "Return:\n"
            "1) Direct answer\n"
            "2) Key steps/details\n"
            "3) Source chunks used"
        )

        response = self.client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        return response.choices[0].message.content
