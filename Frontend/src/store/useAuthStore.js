import { useState, useEffect } from 'react';

const STORAGE_KEY = 'voltix_user';

export function useAuthStore() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncAuth = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        setUser(saved ? JSON.parse(saved) : null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener('voltix-auth-change', syncAuth);
    return () => window.removeEventListener('voltix-auth-change', syncAuth);
  }, []);

  const login = (userData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
    window.dispatchEvent(new Event('voltix-auth-change'));
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    window.dispatchEvent(new Event('voltix-auth-change'));
  };

  return {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };
}