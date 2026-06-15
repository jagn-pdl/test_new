// frontend/src/api.ts
import type { Conversation, Message, ModelId, StreamChunk } from './types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Conversations
  getConversations(): Promise<Conversation[]> {
    return request('/api/conversations');
  },

  createConversation(title?: string): Promise<Conversation> {
    return request('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  deleteConversation(id: number): Promise<{ success: true }> {
    return request(`/api/conversations/${id}`, { method: 'DELETE' });
  },

  renameConversation(id: number, title: string): Promise<Conversation> {
    return request(`/api/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    });
  },

  getMessages(conversationId: number): Promise<Message[]> {
    return request(`/api/conversations/${conversationId}/messages`);
  },

  // Streaming chat
  async streamChat(
    conversationId: number,
    message: string,
    model: ModelId,
    onChunk: (chunk: StreamChunk) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation_id: conversationId, message, model }),
      signal,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith('data: ')) continue;
        const json = line.slice('data: '.length);
        try {
          const chunk = JSON.parse(json) as StreamChunk;
          onChunk(chunk);
        } catch {
          // malformed chunk — skip
        }
      }
    }
  },
};
