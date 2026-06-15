// frontend/src/App.tsx
import { useEffect, useState } from 'react';
import { PanelLeftClose, PanelLeft } from 'lucide-react';
import { useChat } from './hooks/useChat';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';

export default function App() {
  const chat = useChat();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Load conversations on mount
  useEffect(() => {
    chat.loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When a new activeConversationId is set from sidebar, re-load messages
  // (selectConversation already does this; handled inside useChat)

  return (
    <div className="flex h-screen bg-surface text-ink-primary overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.activeConversationId}
        onSelect={chat.selectConversation}
        onNew={chat.startNewChat}
        onDelete={chat.deleteConversation}
        onRename={chat.renameConversation}
        collapsed={sidebarCollapsed}
      />

      {/* Main area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-b border-surface-border bg-surface">
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-hover transition-colors duration-150"
            aria-label={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
          >
            {sidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          </button>

          {chat.activeConversationId !== null && (
            <span className="text-sm text-ink-secondary truncate">
              {chat.conversations.find((c) => c.id === chat.activeConversationId)?.title ?? ''}
            </span>
          )}
        </header>

        {/* Chat */}
        <div className="flex-1 overflow-hidden">
          <ChatWindow
            messages={chat.messages}
            streamingContent={chat.streamingContent}
            isStreaming={chat.isStreaming}
            error={chat.error}
            model={chat.model}
            onSend={chat.sendMessage}
            onStop={chat.stopStreaming}
            onModelChange={chat.setModel}
            onClearError={chat.clearError}
          />
        </div>
      </main>
    </div>
  );
}
