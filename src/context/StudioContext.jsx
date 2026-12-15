import { createContext, useContext, useState, useEffect } from 'react';

const StudioContext = createContext(null);
const CREATIONS_KEY = 'aurum_creations';
const VOICES_KEY = 'aurum_cloned_voices';

export function StudioProvider({ children }) {
  const [creations, setCreations] = useState(() => {
    try {
      const raw = localStorage.getItem(CREATIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [clonedVoices, setClonedVoices] = useState(() => {
    try {
      const raw = localStorage.getItem(VOICES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [stagedPhotoUrl, setStagedPhotoUrl] = useState(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState(null);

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

  return (
    <StudioContext.Provider
      value={{
        creations,
        addCreation,
        clonedVoices,
        addClonedVoice,
        stagedPhotoUrl,
        setStagedPhotoUrl,
        selectedVoiceId,
        setSelectedVoiceId,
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
