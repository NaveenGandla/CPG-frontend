import { useState, useRef, useEffect } from "react";
import {
  Send,
  RotateCcw,
  Loader2,
  AlertCircle,
  Sparkles,
  FileText,
  BookOpen,
  Stethoscope,
} from "lucide-react";
import { useChat } from "@/hooks/useChat";
import ChatMessageBubble from "@/components/ChatMessageBubble";
import DocumentSelector from "@/components/DocumentSelector";
import TemplateUpload from "@/components/TemplateUpload";
import type { TemplateUploadResponse } from "@/types/api";

const QUICK_ACTIONS = [
  {
    icon: Sparkles,
    label: "Create a CPG",
    prompt:
      "Create a clinical practice guideline for management of Type 2 Diabetes in elderly patients",
  },
  {
    icon: BookOpen,
    label: "Search evidence",
    prompt:
      "Search for the latest evidence on SGLT2 inhibitors for heart failure",
  },
  {
    icon: Stethoscope,
    label: "Review a guideline",
    prompt:
      "What are the key recommendations in current hypertension management guidelines?",
  },
];

export default function ChatPage() {
  const { messages, sessionId, loading, error, sendMessage, setSession, resetChat } =
    useChat();
  const [input, setInput] = useState("");
  const [selectedDocIds, setSelectedDocIds] = useState<Set<string>>(new Set());
  const [showDocs, setShowDocs] = useState(true);
  const [templateInfo, setTemplateInfo] = useState<TemplateUploadResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleTemplateUploaded = (result: TemplateUploadResponse) => {
    setTemplateInfo(result);
    // Sync the session ID from the upload so chat uses the same session
    if (!sessionId) {
      setSession(result.session_id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    let message = input.trim();
    if (selectedDocIds.size > 0 && messages.length === 0) {
      message = `${message}\n\n[Selected ${selectedDocIds.size} source document(s) for reference: ${Array.from(selectedDocIds).join(", ")}]`;
    }

    sendMessage(message);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const handleReset = () => {
    resetChat();
    setTemplateInfo(null);
    setSelectedDocIds(new Set());
  };

  return (
    <div className="flex h-full">
      {/* Main chat area */}
      <div className="flex flex-1 flex-col">
        {/* Chat header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              CPG Assistant
            </h2>
            <p className="text-xs text-gray-500">
              {sessionId
                ? `Session: ${sessionId.slice(0, 8)}...`
                : "New conversation"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="btn-secondary gap-1.5 text-xs"
              onClick={() => setShowDocs(!showDocs)}
            >
              <FileText className="h-3.5 w-3.5" />
              {showDocs ? "Hide" : "Show"} Panel
              {(selectedDocIds.size > 0 || templateInfo) && (
                <span className="rounded-full bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
                  {selectedDocIds.size + (templateInfo ? 1 : 0)}
                </span>
              )}
            </button>
            <button
              className="btn-secondary gap-1.5 text-xs"
              onClick={handleReset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Chat
            </button>
          </div>
        </div>

        {/* Messages area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto custom-scrollbar bg-gray-50 px-6 py-6"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100">
                <Stethoscope className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                CPG Assistant
              </h3>
              <p className="mt-1 max-w-md text-center text-sm text-gray-500">
                Create, modify, and review Clinical Practice Guidelines with
                AI-powered assistance. Upload a template and select source
                documents from the right panel to get started.
              </p>

              {templateInfo && (
                <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-center">
                  <p className="text-sm font-medium text-green-800">
                    Template loaded: {templateInfo.filename}
                  </p>
                  <p className="text-xs text-green-600">
                    {templateInfo.sections.length} sections detected — CPG will follow this format
                  </p>
                </div>
              )}

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action.label}
                    className="card flex items-start gap-3 p-4 text-left hover:shadow-md transition-shadow"
                    onClick={() => handleQuickAction(action.prompt)}
                  >
                    <action.icon className="h-5 w-5 shrink-0 text-primary-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {action.label}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">
                        {action.prompt}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((msg) => (
                <ChatMessageBubble key={msg.id} message={msg} />
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                    <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                  </div>
                  <div className="rounded-2xl border border-gray-200 bg-white px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Thinking...
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="border-t border-red-100 bg-red-50 px-6 py-2">
            <p className="flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4" />
              {error}
            </p>
          </div>
        )}

        {/* Input area */}
        <div className="border-t border-gray-200 bg-white px-6 py-4">
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            <div className="relative flex items-end gap-3">
              <div className="relative flex-1">
                <textarea
                  ref={inputRef}
                  className="input-field min-h-[44px] max-h-40 resize-none pr-12"
                  placeholder="Ask about clinical guidelines, search evidence, or create a CPG..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                className="btn-primary h-[44px] w-[44px] shrink-0 p-0"
                disabled={loading || !input.trim()}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-gray-400">
              Press Enter to send, Shift+Enter for new line
            </p>
          </form>
        </div>
      </div>

      {/* Right sidebar: Template + Documents */}
      {showDocs && (
        <div className="flex w-80 flex-col border-l border-gray-200 bg-white">
          {/* Template upload section */}
          <div className="border-b border-gray-200 p-4">
            <TemplateUpload
              sessionId={sessionId}
              onUploaded={handleTemplateUploaded}
            />
          </div>

          {/* Document selector */}
          <div className="flex-1 overflow-hidden">
            <DocumentSelector
              selectedDocIds={selectedDocIds}
              onSelectionChange={setSelectedDocIds}
            />
          </div>
        </div>
      )}
    </div>
  );
}
