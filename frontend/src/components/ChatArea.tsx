import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, Sparkles, Loader2, AlertCircle, X } from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { WelcomeScreen } from './WelcomeScreen';

interface Message {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  created_at: string;
}

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  onDismissError?: () => void;
  onSendMessage: (text: string) => void;
  onMenuToggle: () => void;
  onSelectPrompt: (prompt: string) => void;
  activeConversationTitle: string | null;
  onClearChat: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  error,
  onDismissError,
  onSendMessage,
  onMenuToggle,
  onSelectPrompt,
  activeConversationTitle,
  onClearChat,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to the bottom of the message container
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Adjust input textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputText]);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    onSendMessage(text);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const isNearLimit = inputText.length > 3500;

  return (
    <div className="flex flex-1 flex-col h-full bg-chatBg-deep overflow-hidden">
      {/* Header bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-chatBg-border px-4 sm:px-6 bg-chatBg-sidebar/40 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuToggle}
            aria-label="Open sidebar menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-white truncate max-w-[180px] sm:max-w-[360px] md:max-w-[500px]">
              {activeConversationTitle || "New Conversation"}
            </h2>
            <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-chatBrand-accent animate-pulse" />
              Gemini Flash Model
            </p>
          </div>
        </div>

        {/* Clear Conversation Trigger */}
        {messages.length > 0 && (
          <button
            onClick={onClearChat}
            aria-label="Clear active conversation"
            className="shrink-0 rounded-lg border border-chatBg-border px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-rose-400 hover:border-rose-500/30 transition-all"
          >
            Clear Chat
          </button>
        )}
      </header>

      {/* Main chat viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length === 0 ? (
            <WelcomeScreen onSelectPrompt={onSelectPrompt} />
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3.5 shadow-lg border transition-all ${
                      isUser
                        ? 'bg-chatBrand-primary/15 border-chatBrand-primary/30 text-white'
                        : 'bg-chatBg-card/90 border-chatBg-border text-slate-100'
                    }`}
                  >
                    {/* Role identity badge */}
                    <div className="flex items-center justify-between gap-6 pb-1 text-[11px] font-semibold text-slate-400 select-none">
                      <span className="uppercase tracking-wider flex items-center gap-1.5">
                        {isUser ? "You" : (
                          <>
                            <Sparkles className="h-3 w-3 text-chatBrand-primary" />
                            SmartAI
                          </>
                        )}
                      </span>
                      <span>{formatTime(msg.created_at)}</span>
                    </div>
                    
                    {/* Message content */}
                    <div className="text-[15px] mt-1">
                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed text-slate-200">{msg.content}</p>
                      ) : (
                        <MarkdownRenderer content={msg.content} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing/Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl border border-chatBg-border bg-chatBg-card/90 px-4 py-3.5 shadow-md">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 select-none uppercase tracking-wider pb-1">
                  <Loader2 className="h-3 w-3 animate-spin text-chatBrand-primary" />
                  SmartAI is thinking...
                </div>
                <div className="flex items-center gap-1.5 py-1 px-0.5">
                  <span className="h-2 w-2 rounded-full bg-slate-500 animate-bounce-subtle" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 rounded-full bg-slate-500 animate-bounce-subtle" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 rounded-full bg-slate-500 animate-bounce-subtle" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {/* Error notification banner */}
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex gap-3 items-start max-w-2xl mx-auto shadow-lg animate-shake">
              <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-rose-300">Request Error</h4>
                <p className="text-xs text-rose-300/90 mt-1 break-words">{error}</p>
              </div>
              {onDismissError && (
                <button
                  onClick={onDismissError}
                  aria-label="Dismiss error message"
                  className="rounded-lg p-1 text-rose-400 hover:bg-rose-500/20 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input container */}
      <footer className="shrink-0 border-t border-chatBg-border bg-slate-950/40 px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="relative flex items-end gap-2.5 rounded-2xl border border-chatBg-border bg-chatBg-input px-4 py-3 focus-within:border-slate-500 transition-all duration-200 shadow-inner">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Message prompt for SmartAI"
              placeholder="Ask SmartAI a question (Shift+Enter for newline)..."
              maxLength={4000}
              className="w-full resize-none bg-transparent py-0.5 text-[15px] text-slate-100 placeholder-slate-500 focus:outline-none max-h-48 overflow-y-auto leading-relaxed"
            />
            
            <div className="flex items-center gap-3">
              {isNearLimit && (
                <span className="text-[10px] font-semibold text-amber-400 select-none pb-1">
                  {inputText.length}/4000
                </span>
              )}
              
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isLoading}
                aria-label="Send message to AI"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-chatBrand-primary text-white shadow-md shadow-chatBrand-primary/20 transition-all hover:bg-chatBrand-primary/95 disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-chatBrand-primary/50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-500 select-none">
            SmartAI can make mistakes. Verify important information.
          </p>
        </div>
      </footer>
    </div>
  );
};
