import { createContext, useContext, useState, useEffect } from 'react';
import { backend } from '../services/backend';

const AuthContext = createContext(null);
const STORAGE_KEY = 'anajak_user';

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function sanitizeStoredUser(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  if (typeof raw.name !== 'string' || !raw.name) return null;
  if (typeof raw.email !== 'string' || !raw.email) return null;
  if (raw.provider !== 'google' && raw.provider !== 'email') return null;
  if (!Number.isFinite(raw.credits) || raw.credits < 0) return null;
  return {
    id: raw.id,
    name: raw.name.slice(0, 80),
    email: raw.email.slice(0, 120),
    provider: raw.provider,
    avatarInitials: getInitials(raw.name),
    credits: Math.floor(raw.credits),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const valid = sanitizeStoredUser(JSON.parse(saved));
      if (!valid) localStorage.removeItem(STORAGE_KEY);
      return valid;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  const loginWithEmail = async (email) => {
    const res = await backend.authenticateEmail(email, 'login');
    setUser({
      id: `usr_${Date.now()}`,
      name: res.name,
      email: res.email,
      provider: 'email',
      avatarInitials: getInitials(res.name || email),
      credits: res.credits,
    });
  };

  const signupWithEmail = async (name, email) => {
    const res = await backend.authenticateEmail(email, 'signup');
    const cleanName = name.trim() || res.name;
    setUser({
      id: `usr_${Date.now()}`,
      name: cleanName,
      email: res.email,
      provider: 'email',
      avatarInitials: getInitials(cleanName),
      credits: res.credits,
    });
  };

  const loginWithGoogle = async (account) => {
    const res = await backend.authenticateOAuth(account);
    setUser({
      id: `ggl_${Date.now()}`,
      name: res.name,
      email: res.email,
      provider: 'google',
      avatarInitials: getInitials(res.name),
      credits: res.credits,
    });
  };

  const addCredits = (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setUser((prev) => (prev ? { ...prev, credits: prev.credits + Math.floor(amount) } : prev));
  };

  const hasEnoughCredits = (cost) => {
    if (!user) return false;
    return user.credits >= cost;
  };

  const spendCredits = (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return true;
    if (!user || user.credits < amount) return false;
    setUser((prev) =>
      prev ? { ...prev, credits: Math.max(0, prev.credits - Math.floor(amount)) } : prev,
    );
    return true;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        addCredits,
        hasEnoughCredits,
        spendCredits,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
