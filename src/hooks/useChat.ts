import { useState, useCallback } from "react";
import { api } from "@/services/api";
import type { ChatMessage } from "@/types/api";

let messageId = 0;
const nextId = () => String(++messageId);

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || loading) return;

      const userMsg: ChatMessage = {
        id: nextId(),
        role: "user",
        content,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);
      setError(null);

      try {
        const res = await api.chat({
          session_id: sessionId ?? undefined,
          message: content,
        });

        if (!sessionId) setSessionId(res.session_id);

        const assistantMsg: ChatMessage = {
          id: nextId(),
          role: "assistant",
          content: res.response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to send message";
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [sessionId, loading]
  );

  const setSession = useCallback((id: string) => {
    setSessionId(id);
  }, []);

  const resetChat = useCallback(() => {
    setMessages([]);
    setSessionId(null);
    setError(null);
    setLoading(false);
  }, []);

  return { messages, sessionId, loading, error, sendMessage, setSession, resetChat };
}
