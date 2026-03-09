import { useState, useEffect } from "react";
import {
  Search,
  FileText,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Check,
} from "lucide-react";
import { api } from "@/services/api";
import type { DocumentListItem, SearchResultItem } from "@/types/api";

interface Props {
  selectedDocIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
}

export default function DocumentSelector({
  selectedDocIds,
  onSelectionChange,
}: Props) {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [searchResults, setSearchResults] = useState<SearchResultItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    api
      .listDocuments()
      .then((r) => setDocuments(r.documents))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const res = await api.search({ query: searchQuery, top_k: 20 });
      setSearchResults(res.results);
    } catch {
      // ignore
    }
  };

  const toggleDoc = (id: string) => {
    const next = new Set(selectedDocIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  const selectAll = () => {
    const all = new Set((searchResults ?? documents).map((d) => d.id));
    onSelectionChange(all);
  };

  const deselectAll = () => onSelectionChange(new Set());

  const displayDocs = searchResults ?? documents;

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <button
        className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Source Documents
          {selectedDocIds.size > 0 && (
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700">
              {selectedDocIds.size}
            </span>
          )}
        </span>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-gray-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-gray-400" />
        )}
      </button>

      {expanded && (
        <>
          {/* Search */}
          <div className="border-t border-gray-100 px-4 py-3">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  className="input-field pl-9 text-xs"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {displayDocs.length} documents
              </span>
              <div className="flex gap-2">
                <button
                  className="text-xs text-primary-600 hover:text-primary-800"
                  onClick={selectAll}
                >
                  Select all
                </button>
                <button
                  className="text-xs text-gray-500 hover:text-gray-700"
                  onClick={deselectAll}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Document list */}
          <div className="flex-1 overflow-y-auto custom-scrollbar border-t border-gray-100">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-4 w-4 animate-spin text-gray-400" />
              </div>
            ) : displayDocs.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-gray-400">
                No documents found
              </p>
            ) : (
              <div className="divide-y divide-gray-50">
                {displayDocs.map((doc) => {
                  const selected = selectedDocIds.has(doc.id);
                  return (
                    <button
                      key={doc.id}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                        selected
                          ? "bg-primary-50"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => toggleDoc(doc.id)}
                    >
                      <div
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          selected
                            ? "border-primary-600 bg-primary-600"
                            : "border-gray-300"
                        }`}
                      >
                        {selected && (
                          <Check className="h-3 w-3 text-white" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-900 line-clamp-1">
                          {doc.title}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {"specialty" in doc && (
                            <span className="inline-flex rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
                              {doc.specialty}
                            </span>
                          )}
                          {"evidence_level" in doc && (
                            <span className="inline-flex rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
                              {doc.evidence_level}
                            </span>
                          )}
                          {"score" in doc && (
                            <span className="inline-flex rounded bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600">
                              Score:{" "}
                              {(doc as SearchResultItem).score.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
