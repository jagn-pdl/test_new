// backend/src/types.ts

export type ModelId =
  | 'llama-3.3-70b-versatile'
  | 'mixtral-8x7b-32768'
  | 'gemma2-9b-it';

export const MODEL_OPTIONS: { id: ModelId; label: string }[] = [
  { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
  { id: 'mixtral-8x7b-32768',      label: 'Mixtral 8x7B'  },
  { id: 'gemma2-9b-it',            label: 'Gemma 2 9B'    },
];

export interface Conversation {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  conversation_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export type StreamChunk =
  | { content: string; done: false }
  | { done: true; message_id: number }
  | { error: string; done: true };
