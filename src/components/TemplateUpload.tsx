import { useState, useRef } from "react";
import {
  FileUp,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
} from "lucide-react";
import { api } from "@/services/api";
import type { TemplateUploadResponse } from "@/types/api";

const ACCEPTED_TYPES = ".pdf,.docx,.pptx,.xlsx,.txt";

interface Props {
  sessionId: string | null;
  onUploaded: (result: TemplateUploadResponse) => void;
}

export default function TemplateUpload({ sessionId, onUploaded }: Props) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<TemplateUploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.uploadTemplate(file, sessionId ?? undefined);
      setResult(res);
      onUploaded(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setResult(null);
    setError(null);
  };

  // Compact view when template is loaded
  if (result) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-green-800">
            Template: {result.filename}
          </p>
          <p className="text-[10px] text-green-600">
            {result.sections.length} sections, {result.tables.length} tables
          </p>
        </div>
        <button
          onClick={clear}
          className="shrink-0 rounded p-1 text-green-600 hover:bg-green-100"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Drop zone */}
      <div
        className={`relative flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed px-4 py-4 transition-colors ${
          dragOver
            ? "border-primary-400 bg-primary-50"
            : "border-gray-300 bg-gray-50 hover:border-primary-300 hover:bg-primary-50/50"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={handleInputChange}
        />

        {uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
            <p className="mt-2 text-xs font-medium text-gray-600">
              Parsing template...
            </p>
          </>
        ) : (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
              <FileUp className="h-5 w-5 text-primary-600" />
            </div>
            <p className="mt-2 text-xs font-medium text-gray-700">
              Upload CPG Template
            </p>
            <p className="text-[10px] text-gray-500">
              PDF, DOCX, PPTX, XLSX, or TXT
            </p>
            <p className="mt-1 text-[10px] text-gray-400">
              Drop file here or click to browse
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
          <p className="text-xs text-red-700">{error}</p>
          <button
            onClick={clear}
            className="ml-auto shrink-0 rounded p-0.5 text-red-400 hover:text-red-600"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
