# AI Documentation Assistant

Production-minded starter template for an AI-powered documentation assistant with:

- React frontend (Vite + TypeScript)
- Python backend (FastAPI)
- Semantic chunking for ingestion
- Retrieval + reranking for high-quality context selection
- Prompt orchestration for grounded answers
- Pinecone (vector storage + similarity search)
- Redis caching (query + embedding cache)
- Docker Compose for local infrastructure only (Redis)

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   └── services/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── types/
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Quick Start

1. Copy env file:

```bash
cp .env.example .env
```

2. Start infrastructure only (Redis):

```bash
docker compose up -d
```

3. Run backend locally:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

4. Run frontend locally:

```bash
cd frontend
npm install
npm run dev
```

5. Open:
- Frontend: http://localhost:5173
- Backend docs: http://localhost:8000/docs

## API Endpoints

- `POST /api/v1/ingest` - Ingest documentation content
- `POST /api/v1/query` - Ask a question over ingested docs
- `GET /api/v1/health` - Health check

## Notes

- Set `PINECONE_API_KEY` in `.env` and keep `PINECONE_INDEX` / region values valid for your Pinecone project.
- Set `OPENAI_API_KEY` in `.env` to use OpenAI for answer generation.
- If no LLM key is provided, the backend returns a retrieval-based fallback answer.
- Semantic chunking and reranking are local and deterministic in this starter.
- For Vercel deployment, run frontend and backend as separate deploys and point `VITE_API_BASE_URL` to your backend URL.
