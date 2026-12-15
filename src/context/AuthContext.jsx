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

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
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
    setUser((prev) => (prev ? { ...prev, credits: prev.credits + amount } : prev));
  };

  const spendCredits = (amount) => {
    setUser((prev) =>
      prev ? { ...prev, credits: Math.max(0, prev.credits - amount) } : prev,
    );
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
