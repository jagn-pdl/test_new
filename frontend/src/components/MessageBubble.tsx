// frontend/src/components/MessageBubble.tsx
import type { Message } from '../types';

interface Props {
  message: Message;
  /** When true, render streaming cursor after content */
  streaming?: boolean;
}

export function MessageBubble({ message, streaming }: Props) {
  const isUser = message.role === 'user';

  return (
    <div
      className={[
        'flex w-full animate-slide-in',
        isUser ? 'justify-end' : 'justify-start',
      ].join(' ')}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center mr-3 mt-0.5">
          <span className="text-accent text-[10px] font-semibold font-mono">AI</span>
        </div>
      )}

      <div
        className={[
          'max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-accent text-white rounded-tr-sm'
            : 'bg-surface-raised border border-surface-border text-ink-primary rounded-tl-sm',
        ].join(' ')}
      >
        <span className="whitespace-pre-wrap break-words">{message.content}</span>
        {streaming && (
          <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 align-middle animate-blink" />
        )}
      </div>
    </div>
  );
}

interface StreamingBubbleProps {
  content: string;
}

export function StreamingBubble({ content }: StreamingBubbleProps) {
  return (
    <div className="flex w-full animate-slide-in justify-start">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center mr-3 mt-0.5">
        <span className="text-accent text-[10px] font-semibold font-mono">AI</span>
      </div>
      <div className="max-w-[75%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed bg-surface-raised border border-surface-border text-ink-primary">
        {content ? (
          <>
            <span className="whitespace-pre-wrap break-words">{content}</span>
            <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 align-middle animate-blink" />
          </>
        ) : (
          <span className="flex gap-1 items-center h-4">
            <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}
