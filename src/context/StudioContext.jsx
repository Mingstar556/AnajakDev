import { createContext, useContext, useState, useEffect } from 'react';

const StudioContext = createContext(null);
const CREATIONS_KEY = 'aurum_creations';
const VOICES_KEY = 'aurum_cloned_voices';
const CONVERSATIONS_KEY = 'anajak_conversations';

function safeLoadArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StudioProvider({ children }) {
  const [creations, setCreations] = useState(() => safeLoadArray(CREATIONS_KEY));
  const [clonedVoices, setClonedVoices] = useState(() => safeLoadArray(VOICES_KEY));
  const [conversations, setConversations] = useState(() => safeLoadArray(CONVERSATIONS_KEY));
  const [activeConversationId, setActiveConversationId] = useState(null);

  const [stagedPhotoUrl, setStagedPhotoUrl] = useState(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CREATIONS_KEY, JSON.stringify(creations.slice(0, 24)));
    } catch {
      // Ignore storage limits
    }
  }, [creations]);

  useEffect(() => {
    try {
      localStorage.setItem(VOICES_KEY, JSON.stringify(clonedVoices.slice(0, 12)));
    } catch {
      // Ignore storage limits
    }
  }, [clonedVoices]);

  useEffect(() => {
    try {
      const compact = conversations.slice(0, 20).map((conv) => ({
        ...conv,
        messages: (conv.messages || []).slice(-20).map((m) => ({
          id: m.id,
          role: m.role,
          text: m.text,
          model: m.model,
          effort: m.effort,
          ratio: m.ratio,
          mode: m.mode,
          createdAt: m.createdAt,
        })),
      }));
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage limits
    }
  }, [conversations]);

  const addCreation = (item) => {
    const entry = {
      ...item,
      id: `cr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setCreations((prev) => [entry, ...prev]);
  };

  const addClonedVoice = (voice) => {
    const entry = {
      ...voice,
      id: `vc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toLocaleDateString(),
    };
    setClonedVoices((prev) => [entry, ...prev]);
    return entry;
  };

  const removeClonedVoice = (id) => {
    setClonedVoices((prev) => prev.filter((v) => v.id !== id));
    if (selectedVoiceId === id) setSelectedVoiceId(null);
  };

  const upsertConversation = ({ id, tool, title, messages }) => {
    const convId = id || `conv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const cleanTitle = (title || 'Untitled session').trim().slice(0, 48);
    const updatedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setConversations((prev) => {
      const exists = prev.some((c) => c.id === convId);
      if (exists) {
        return prev.map((c) =>
          c.id === convId ? { ...c, title: c.title || cleanTitle, messages, updatedAt } : c,
        );
      }
      return [{ id: convId, tool, title: cleanTitle, messages, updatedAt }, ...prev];
    });
    setActiveConversationId(convId);
    return convId;
  };

  const startNewConversation = () => {
    setActiveConversationId(null);
  };

  return (
    <StudioContext.Provider
      value={{
        creations,
        addCreation,
        clonedVoices,
        addClonedVoice,
        removeClonedVoice,
        conversations,
        activeConversationId,
        setActiveConversationId,
        upsertConversation,
        startNewConversation,
        stagedPhotoUrl,
        setStagedPhotoUrl,
        selectedVoiceId,
        setSelectedVoiceId,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
