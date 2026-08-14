import React from 'react';
import { MessageSquare, Plus, Trash2, X, Brain } from 'lucide-react';

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onNewChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeId,
  onSelect,
  onDelete,
  onNewChat,
  isOpen,
  onClose,
}) => {
  return (
    <>
      {/* Backdrop overlay for mobile screen viewports when sidebar is sliding-in */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar container */}
      <aside
        aria-label="Conversations sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-chatBg-sidebar border-r border-chatBg-border transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-chatBg-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chatBrand-primary shadow-lg shadow-chatBrand-primary/20">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-none">SmartAI</h1>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">AI Assistant</span>
            </div>
          </div>
          {/* Close button for mobile screen viewports only */}
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New Chat Trigger Button */}
        <div className="px-4 py-4">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            aria-label="Create new conversation"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-chatBrand-primary px-4 py-3 text-[14px] font-semibold text-white hover:bg-chatBrand-primary/95 hover:shadow-lg hover:shadow-chatBrand-primary/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-chatBrand-primary/50"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        {/* Conversation List Scroll View */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Recent Conversations
          </div>
          {conversations.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-slate-500 italic select-none">
              No recent chats
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    onSelect(conv.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onSelect(conv.id);
                      onClose();
                    }
                  }}
                  className={`group relative flex items-center justify-between rounded-xl p-3 text-[14px] font-medium cursor-pointer transition-all duration-200 select-none outline-none focus:ring-1 focus:ring-chatBrand-primary/50 ${
                    isActive
                      ? 'bg-chatBg-card text-white border border-chatBg-border/80 shadow-md'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-8">
                    <MessageSquare className={`h-4 w-4 shrink-0 ${isActive ? 'text-chatBrand-primary' : 'text-slate-500 group-hover:text-slate-400'}`} />
                    <span className="truncate">{conv.title}</span>
                  </div>

                  {/* Delete Conversation Button */}
                  <button
                    onClick={(e) => onDelete(conv.id, e)}
                    aria-label={`Delete conversation ${conv.title}`}
                    className="absolute right-2 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 rounded-lg p-1.5 text-slate-400 hover:bg-slate-900 hover:text-rose-400 transition-all duration-150"
                    title="Delete Conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer info */}
        <div className="p-4 border-t border-chatBg-border bg-slate-950/20 text-center">
          <p className="text-[11px] text-slate-500 font-medium">SmartAI Chatbot v1.0.0</p>
        </div>
      </aside>
    </>
  );
};
