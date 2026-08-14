import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface Message {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  created_at: string;
}

// Relative URL works perfectly with the Vite dev server proxy
const API_BASE = '/api';
const STORAGE_ACTIVE_KEY = 'smartai_active_conversation_id';

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_ACTIVE_KEY) || null;
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync activeId with localStorage
  useEffect(() => {
    if (activeId) {
      localStorage.setItem(STORAGE_ACTIVE_KEY, activeId);
    } else {
      localStorage.removeItem(STORAGE_ACTIVE_KEY);
    }
  }, [activeId]);

  // 1. Fetch conversations list on startup
  const fetchConversations = async () => {
    try {
      const res = await fetch(`${API_BASE}/conversations`);
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      setConversations(data);
    } catch (err: any) {
      console.error(err);
      setError("Backend server is unreachable. Please make sure the Python server is running.");
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // 2. Fetch messages whenever the active conversation changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!activeId) {
        setMessages([]);
        return;
      }
      try {
        setError(null);
        const res = await fetch(`${API_BASE}/conversations/${activeId}`);
        if (!res.ok) {
          if (res.status === 404) {
            setActiveId(null);
            return;
          }
          throw new Error("Failed to load conversation history");
        }
        const data = await res.json();
        setMessages(data);
      } catch (err: any) {
        console.error(err);
        setError("Error loading conversation history. Check your connection.");
      }
    };

    fetchMessages();
  }, [activeId]);

  // 3. Send message handler
  const handleSendMessage = async (text: string) => {
    const cleanText = text.trim();
    if (!cleanText || isLoading) return;

    setIsLoading(true);
    setError(null);

    // Optimistic UI updates: append user message locally with a temp ID
    const tempId = `temp-${Date.now()}`;
    const userMsg: Message = {
      id: tempId,
      conversation_id: activeId || '',
      role: 'user',
      content: cleanText,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMsg]);

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          conversation_id: activeId || undefined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        // Rollback optimistic update
        setMessages(prev => prev.filter(m => m.id !== tempId));
        throw new Error(data.detail || "An error occurred while getting response");
      }

      // If it was a new conversation, update active ID and refresh sidebar list
      if (!activeId) {
        setActiveId(data.conversation_id);
        await Promise.all([
          (async () => {
            const historyRes = await fetch(`${API_BASE}/conversations/${data.conversation_id}`);
            if (historyRes.ok) {
              const historyData = await historyRes.json();
              setMessages(historyData);
            }
          })(),
          fetchConversations()
        ]);
      } else {
        // Refresh messages & sidebar to get correct timestamps and update sorted list order
        await Promise.all([
          (async () => {
            const historyRes = await fetch(`${API_BASE}/conversations/${data.conversation_id}`);
            if (historyRes.ok) {
              const historyData = await historyRes.json();
              setMessages(historyData);
            }
          })(),
          fetchConversations()
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to communicate with the chatbot service.");
      // Rollback the optimistic update since request failed
      setMessages(prev => prev.filter(m => m.id !== tempId));
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Delete conversation handler
  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering selection
    
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      const res = await fetch(`${API_BASE}/conversations/${id}`, {
        method: 'DELETE'
      });
      
      if (!res.ok) throw new Error("Failed to delete conversation");

      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
      
      await fetchConversations();
    } catch (err: any) {
      console.error(err);
      setError("Failed to delete conversation.");
    }
  };

  // 5. New Chat handler
  const handleNewChat = () => {
    setActiveId(null);
    setMessages([]);
    setError(null);
  };

  // 6. Clear active chat
  const handleClearChat = async () => {
    if (!activeId) return;
    if (!confirm("Are you sure you want to clear this conversation?")) return;
    
    try {
      const res = await fetch(`${API_BASE}/conversations/${activeId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error("Failed to clear conversation");
      
      setActiveId(null);
      setMessages([]);
      await fetchConversations();
    } catch (err: any) {
      console.error(err);
      setError("Failed to clear conversation.");
    }
  };

  // Find active conversation title
  const activeConversationTitle = conversations.find(c => c.id === activeId)?.title || null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-chatBg-deep text-slate-100">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onDelete={handleDeleteConversation}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <ChatArea
        messages={messages}
        isLoading={isLoading}
        error={error}
        onDismissError={() => setError(null)}
        onSendMessage={handleSendMessage}
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        onSelectPrompt={handleSendMessage}
        activeConversationTitle={activeConversationTitle}
        onClearChat={handleClearChat}
      />
    </div>
  );
}
