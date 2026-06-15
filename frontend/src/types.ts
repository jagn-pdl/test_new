// frontend/src/types.ts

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

export type ModelId =
  | 'llama-3.3-70b-versatile'
  | 'llama-3.1-8b-instant'
  | 'openai/gpt-oss-120b';

export const MODEL_OPTIONS: { id: ModelId; label: string }[] = [
  { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
  { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B' },
  { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B' },
];

export interface StreamChunk {
  content?: string;
  done: boolean;
  message_id?: number;
  error?: string;
}
