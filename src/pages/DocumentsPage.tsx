import { useState, useEffect, useCallback } from "react";
import {
  Upload,
  Search,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { api } from "@/services/api";
import type { DocumentListItem, SearchResultItem } from "@/types/api";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload state
  const [uploadJson, setUploadJson] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[] | null>(null);
  const [searching, setSearching] = useState(false);

  // Filter state
  const [specialtyFilter, setSpecialtyFilter] = useState("");

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listDocuments(specialtyFilter || undefined);
      setDocuments(res.documents);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [specialtyFilter]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async () => {
    if (!uploadJson.trim()) return;
    setUploading(true);
    setUploadResult(null);
    try {
      const docs = JSON.parse(uploadJson);
      const arr = Array.isArray(docs) ? docs : [docs];
      const res = await api.indexDocuments(arr);
      setUploadResult(
        `Indexed ${res.indexed_count} of ${res.total_submitted} documents`
      );
      setUploadJson("");
      loadDocuments();
    } catch (e) {
      setUploadResult(
        e instanceof Error ? e.message : "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.search({ query: searchQuery, top_k: 20 });
      setSearchResults(res.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex h-full">
      {/* Left panel: Upload & Search */}
      <div className="flex w-96 flex-col border-r border-gray-200 bg-white">
        {/* Upload section */}
        <div className="border-b border-gray-200 p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Upload className="h-4 w-4" />
            Index Documents
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Paste document JSON to index into the knowledge base.
          </p>
          <textarea
            className="input-field mt-3 h-32 resize-none font-mono text-xs"
            placeholder={`[{\n  "id": "doc-1",\n  "title": "Clinical Guideline",\n  "content": "...",\n  "specialty": "Cardiology",\n  "publication_year": 2024,\n  "evidence_level": "High",\n  "source": "WHO"\n}]`}
            value={uploadJson}
            onChange={(e) => setUploadJson(e.target.value)}
          />
          <button
            className="btn-primary mt-2 w-full"
            onClick={handleUpload}
            disabled={uploading || !uploadJson.trim()}
          >
            {uploading ? "Indexing..." : "Index Documents"}
          </button>
          {uploadResult && (
            <div
              className={`mt-2 flex items-center gap-2 rounded-lg p-2 text-xs ${
                uploadResult.startsWith("Indexed")
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {uploadResult.startsWith("Indexed") ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              {uploadResult}
            </div>
          )}
        </div>

        {/* Search section */}
        <div className="flex-1 overflow-hidden p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Search className="h-4 w-4" />
            Search Knowledge Base
          </h2>
          <form onSubmit={handleSearch} className="mt-3">
            <input
              className="input-field"
              placeholder="Search clinical evidence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              className="btn-primary mt-2 w-full"
              type="submit"
              disabled={searching || !searchQuery.trim()}
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchResults && (
            <div className="mt-4 flex-1 overflow-y-auto custom-scrollbar">
              <p className="text-xs font-medium text-gray-500">
                {searchResults.length} results
              </p>
              <div className="mt-2 space-y-2">
                {searchResults.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg border border-gray-100 p-3 hover:border-primary-200 hover:bg-primary-50/30 transition-colors"
                  >
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">
                      {r.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                      {r.content}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge label={r.specialty} />
                      <Badge label={r.evidence_level} />
                      <Badge label={String(r.publication_year)} />
                      <Badge label={`Score: ${r.score.toFixed(2)}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right panel: Document list */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Indexed Documents
            </h2>
            <p className="text-sm text-gray-500">
              {documents.length} documents in the knowledge base
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <input
                className="input-field w-48"
                placeholder="Filter by specialty..."
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
              />
            </div>
            <button
              className="btn-secondary"
              onClick={loadDocuments}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <FileText className="h-12 w-12" />
              <p className="mt-3 text-sm">No documents indexed yet</p>
              <p className="text-xs">
                Use the panel on the left to index documents
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((doc) => (
                <div key={doc.id} className="card p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50">
                      <FileText className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 line-clamp-2">
                        {doc.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                        {doc.content_preview}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    <Badge label={doc.specialty} />
                    <Badge label={doc.evidence_level} />
                    <Badge label={String(doc.publication_year)} />
                    <Badge label={doc.source} variant="outline" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Badge({
  label,
  variant = "filled",
}: {
  label: string;
  variant?: "filled" | "outline";
}) {
  if (!label) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        variant === "outline"
          ? "border border-gray-200 text-gray-600"
          : "bg-gray-100 text-gray-700"
      }`}
    >
      {label}
    </span>
  );
}
