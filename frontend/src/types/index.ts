export type IngestRequest = {
  source_id: string;
  text: string;
  metadata?: Record<string, unknown>;
};

export type IngestResponse = {
  source_id: string;
  chunks_created: number;
};

export type QueryRequest = {
  question: string;
  source_id?: string;
  use_cache?: boolean;
};

export type Citation = {
  source_id: string;
  chunk_index: number;
  content: string;
  score: number;
  rerank_score: number;
};

export type QueryResponse = {
  answer: string;
  citations: Citation[];
  cache_hit: boolean;
};
