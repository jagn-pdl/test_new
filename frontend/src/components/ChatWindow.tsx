// frontend/src/components/ChatWindow.tsx
import { useEffect, useRef, useState } from 'react';
import { Send, Square, AlertCircle, X } from 'lucide-react';
import type { Message, ModelId } from '../types';
import { MessageBubble, StreamingBubble } from './MessageBubble';
import { ModelSwitcher } from './ModelSwitcher';

interface Props {
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  error: string | null;
  model: ModelId;
  onSend: (text: string) => void;
  onStop: () => void;
  onModelChange: (model: ModelId) => void;
  onClearError: () => void;
}

export function ChatWindow({
  messages,
  streamingContent,
  isStreaming,
  error,
  model,
  onSend,
  onStop,
  onModelChange,
  onClearError,
}: Props) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isEmpty = messages.length === 0 && !isStreaming;

  // Auto-scroll to bottom when messages or streaming content changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  function handleSubmit() {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    onSend(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
            <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/25 flex items-center justify-center">
              <span className="text-accent font-bold font-mono text-lg">G</span>
            </div>
            <p className="text-ink-secondary text-sm max-w-xs">
              Send a message to start chatting. Groq streams responses in real time.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isStreaming && <StreamingBubble content={streamingContent} />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="mx-4 mb-2 flex items-start gap-2 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-xs animate-fade-in">
          <AlertCircle size={13} className="flex-shrink-0 mt-0.5" />
          <span className="flex-1">{error}</span>
          <button onClick={onClearError} className="hover:text-red-300 transition-colors">
            <X size={12} />
          </button>
        </div>
      )}

      {/* Input bar */}
      <div className="border-t border-surface-border bg-surface px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 bg-surface-raised border border-surface-border rounded-2xl px-4 py-3 focus-within:border-accent/50 transition-colors duration-150">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Send a message…"
              rows={1}
              disabled={isStreaming}
              className="flex-1 resize-none bg-transparent text-ink-primary placeholder-ink-muted text-sm outline-none min-h-[24px] max-h-[200px] leading-6 disabled:opacity-50"
            />

            {isStreaming ? (
              <button
                onClick={onStop}
                className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors duration-150"
              >
                <Square size={14} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-accent hover:bg-accent-dim text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <Send size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mt-2 px-1">
            <ModelSwitcher model={model} onChange={onModelChange} disabled={isStreaming} />
            <span className="text-ink-muted text-[11px]">
              {isStreaming ? 'Generating…' : 'Shift + Enter for new line'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
