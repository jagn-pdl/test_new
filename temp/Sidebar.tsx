// frontend/src/components/Sidebar.tsx
import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, MessageSquare, PenLine, Check, X } from 'lucide-react';
import type { Conversation } from '../types';

interface Props {
  conversations: Conversation[];
  activeId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
  onRename: (id: number, title: string) => void;
  collapsed: boolean;
}

export function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onRename,
  collapsed,
}: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId !== null) inputRef.current?.focus();
  }, [editingId]);

  function startEdit(conv: Conversation, e: React.MouseEvent) {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditValue(conv.title);
  }

  function commitEdit(id: number) {
    const trimmed = editValue.trim();
    if (trimmed) onRename(id, trimmed);
    setEditingId(null);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  if (collapsed) return null;

  return (
    <aside className="w-64 flex-shrink-0 h-full flex flex-col bg-surface-raised border-r border-surface-border">
      {/* Header */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-md bg-accent/20 border border-accent/30 flex items-center justify-center">
            <span className="text-accent text-[9px] font-bold font-mono">G</span>
          </div>
          <span className="text-ink-primary font-semibold text-sm tracking-tight">Groq Chat</span>
        </div>
        <button
          onClick={onNew}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm
            bg-accent/10 hover:bg-accent/20 text-accent border border-accent/25
            hover:border-accent/40 transition-colors duration-150 font-medium"
        >
          <Plus size={14} />
          New chat
        </button>
      </div>

      {/* List */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {conversations.length === 0 && (
          <div className="px-3 py-8 text-center text-ink-muted text-xs">
            No conversations yet.
            <br />
            Start a new chat above.
          </div>
        )}

        {conversations.map((conv) => {
          const isActive = conv.id === activeId;
          const isEditing = editingId === conv.id;

          return (
            <div
              key={conv.id}
              onClick={() => !isEditing && onSelect(conv.id)}
              className={[
                'group relative flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm transition-colors duration-100',
                isActive
                  ? 'bg-accent/15 text-ink-primary'
                  : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary',
              ].join(' ')}
            >
              <MessageSquare
                size={13}
                className={`flex-shrink-0 ${isActive ? 'text-accent' : 'text-ink-muted'}`}
              />

              {isEditing ? (
                <div className="flex-1 flex items-center gap-1 min-w-0">
                  <input
                    ref={inputRef}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit(conv.id);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 min-w-0 bg-surface border border-accent/40 rounded px-1.5 py-0.5 text-xs text-ink-primary outline-none"
                  />
                  <button
                    onClick={(e) => { e.stopPropagation(); commitEdit(conv.id); }}
                    className="text-accent hover:text-accent/70"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); cancelEdit(); }}
                    className="text-ink-muted hover:text-ink-secondary"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <>
                  <span className="flex-1 truncate text-xs leading-5">{conv.title}</span>
                  <div className={[
                    'flex-shrink-0 flex items-center gap-1',
                    'opacity-0 group-hover:opacity-100 transition-opacity duration-100',
                  ].join(' ')}>
                    <button
                      onClick={(e) => startEdit(conv, e)}
                      className="p-0.5 rounded text-ink-muted hover:text-ink-primary"
                    >
                      <PenLine size={11} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
                      className="p-0.5 rounded text-ink-muted hover:text-red-400"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
