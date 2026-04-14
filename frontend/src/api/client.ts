import type {
  IngestRequest,
  IngestResponse,
  QueryRequest,
  QueryResponse,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

async function request<T>(path: string, method: string, payload?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export function ingestDocument(payload: IngestRequest): Promise<IngestResponse> {
  return request("/api/v1/ingest", "POST", payload);
}

export function queryAssistant(payload: QueryRequest): Promise<QueryResponse> {
  return request("/api/v1/query", "POST", payload);
}
