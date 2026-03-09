import type {
  ChatRequest,
  ChatResponse,
  SearchRequest,
  SearchResponse,
  DocumentListResponse,
  IndexDocumentResponse,
  CPGResponse,
  HealthResponse,
  TemplateUploadResponse,
} from "@/types/api";

const API_BASE = "/api/v1";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export const api = {
  health: () => request<HealthResponse>("/health"),

  chat: (data: ChatRequest) =>
    request<ChatResponse>("/chat", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  search: (data: SearchRequest) =>
    request<SearchResponse>("/search", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listDocuments: (specialty?: string) => {
    const params = new URLSearchParams();
    if (specialty) params.set("specialty", specialty);
    const qs = params.toString();
    return request<DocumentListResponse>(`/documents${qs ? `?${qs}` : ""}`);
  },

  indexDocuments: (documents: Record<string, unknown>[]) =>
    request<IndexDocumentResponse>("/index", {
      method: "POST",
      body: JSON.stringify({ documents }),
    }),

  getCpg: (cpgId: string) => request<CPGResponse>(`/cpg/${cpgId}`),

  uploadTemplate: async (file: File, sessionId?: string): Promise<TemplateUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const params = new URLSearchParams();
    if (sessionId) params.set("session_id", sessionId);
    const qs = params.toString();
    const res = await fetch(`${API_BASE}/template/upload${qs ? `?${qs}` : ""}`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => res.statusText);
      throw new Error(`API error ${res.status}: ${text}`);
    }
    return res.json();
  },
};
