export interface ChatRequest {
  session_id?: string;
  message: string;
}

export interface ChatResponse {
  session_id: string;
  response: string;
}

export interface SearchRequest {
  query: string;
  specialty?: string;
  min_publication_year?: number;
  evidence_level?: string;
  top_k?: number;
}

export interface SearchResultItem {
  id: string;
  title: string;
  content: string;
  score: number;
  specialty: string;
  publication_year: number;
  evidence_level: string;
  source: string;
}

export interface SearchResponse {
  results: SearchResultItem[];
  total: number;
}

export interface DocumentListItem {
  id: string;
  title: string;
  specialty: string;
  publication_year: number;
  evidence_level: string;
  source: string;
  content_preview: string;
}

export interface DocumentListResponse {
  documents: DocumentListItem[];
  total: number;
}

export interface IndexDocumentRequest {
  documents: Record<string, unknown>[];
}

export interface IndexDocumentResponse {
  indexed_count: number;
  total_submitted: number;
}

export interface CPGResponse {
  cpg_id: string;
  version: number;
  cpg: Record<string, unknown>;
}

export interface HealthResponse {
  status: string;
  version: string;
  environment: string;
}

export interface TemplateUploadResponse {
  session_id: string;
  filename: string;
  sections: { heading: string; role: string }[];
  tables: { rows: number; columns: number; headers: string[] }[];
  message: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
