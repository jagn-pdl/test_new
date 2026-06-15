// frontend/src/hooks/useChat.ts
import { useState, useCallback, useRef } from 'react';
import { api } from '../api';
import type { Conversation, Message, ModelId } from '../types';
import { MODEL_OPTIONS } from '../types';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: number | null;
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  error: string | null;
  model: ModelId;
}

export function useChat() {
  const [state, setState] = useState<ChatState>({
    conversations: [],
    activeConversationId: null,
    messages: [],
    streamingContent: '',
    isStreaming: false,
    error: null,
    model: MODEL_OPTIONS[0].id,
  });

  const abortRef = useRef<AbortController | null>(null);

  // ── Conversations ──────────────────────────────────────────────

  const loadConversations = useCallback(async () => {
    try {
      const conversations = await api.getConversations();
      setState((s) => ({ ...s, conversations }));
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message }));
    }
  }, []);

  const selectConversation = useCallback(async (id: number) => {
    try {
      const messages = await api.getMessages(id);
      setState((s) => ({
        ...s,
        activeConversationId: id,
        messages,
        streamingContent: '',
        error: null,
      }));
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message }));
    }
  }, []);

  const startNewChat = useCallback(async () => {
    try {
      const conv = await api.createConversation();
      setState((s) => ({
        ...s,
        conversations: [conv, ...s.conversations],
        activeConversationId: conv.id,
        messages: [],
        streamingContent: '',
        error: null,
      }));
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message }));
    }
  }, []);

  const deleteConversation = useCallback(
    async (id: number) => {
      try {
        await api.deleteConversation(id);
        setState((s) => {
          const conversations = s.conversations.filter((c) => c.id !== id);
          const goToId =
            s.activeConversationId === id
              ? (conversations[0]?.id ?? null)
              : s.activeConversationId;
          return {
            ...s,
            conversations,
            activeConversationId: goToId,
            messages: s.activeConversationId === id ? [] : s.messages,
          };
        });
      } catch (err) {
        setState((s) => ({ ...s, error: (err as Error).message }));
      }
    },
    [],
  );

  const renameConversation = useCallback(async (id: number, title: string) => {
    try {
      const updated = await api.renameConversation(id, title);
      setState((s) => ({
        ...s,
        conversations: s.conversations.map((c) => (c.id === id ? updated : c)),
      }));
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message }));
    }
  }, []);

  // ── Messaging ──────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || state.isStreaming) return;

      let convId = state.activeConversationId;

      // Create a conversation on demand if none is active
      if (convId === null) {
        try {
          const conv = await api.createConversation();
          setState((s) => ({
            ...s,
            conversations: [conv, ...s.conversations],
            activeConversationId: conv.id,
          }));
          convId = conv.id;
        } catch (err) {
          setState((s) => ({ ...s, error: (err as Error).message }));
          return;
        }
      }

      const userMsg: Message = {
        id: Date.now(), // temp id
        conversation_id: convId,
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
      };

      setState((s) => ({
        ...s,
        messages: [...s.messages, userMsg],
        streamingContent: '',
        isStreaming: true,
        error: null,
      }));

      const controller = new AbortController();
      abortRef.current = controller;

      let accumulated = '';

      try {
        await api.streamChat(
          convId,
          text,
          state.model,
          (chunk) => {
            if (chunk.error) {
              setState((s) => ({
                ...s,
                error: chunk.error ?? 'Stream error',
                isStreaming: false,
              }));
              return;
            }
            if (!chunk.done && chunk.content) {
              accumulated += chunk.content;
              setState((s) => ({ ...s, streamingContent: accumulated }));
            }
            if (chunk.done && !chunk.error) {
              const assistantMsg: Message = {
                id: chunk.message_id ?? Date.now(),
                conversation_id: convId!,
                role: 'assistant',
                content: accumulated,
                created_at: new Date().toISOString(),
              };
              setState((s) => {
                // Refresh the conversation title in sidebar (auto-title may have fired)
                api.getConversations().then((conversations) => {
                  setState((inner) => ({ ...inner, conversations }));
                });
                return {
                  ...s,
                  messages: [...s.messages, assistantMsg],
                  streamingContent: '',
                  isStreaming: false,
                };
              });
            }
          },
          controller.signal,
        );
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setState((s) => ({
            ...s,
            error: (err as Error).message,
            isStreaming: false,
            streamingContent: '',
          }));
        } else {
          setState((s) => ({
            ...s,
            isStreaming: false,
            streamingContent: '',
          }));
        }
      } finally {
        abortRef.current = null;
      }
    },
    [state.activeConversationId, state.isStreaming, state.model],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const setModel = useCallback((model: ModelId) => {
    setState((s) => ({ ...s, model }));
  }, []);

  const clearError = useCallback(() => {
    setState((s) => ({ ...s, error: null }));
  }, []);

  return {
    ...state,
    loadConversations,
    selectConversation,
    startNewChat,
    deleteConversation,
    renameConversation,
    sendMessage,
    stopStreaming,
    setModel,
    clearError,
  };
}
