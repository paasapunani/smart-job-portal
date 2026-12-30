import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { PublicUser, RegisterInput } from '../types';
import { authService } from '../services';
import { setAuthToken } from '../services/api';

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  demoMode: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (input: RegisterInput) => Promise<PublicUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'careerconnect.auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved) as { token: string; user: PublicUser };
        setAuthToken(parsed.token);
        // Re-validate the token server-side; if it is stale we fall back to the saved copy.
        try {
          const fresh = await authService.me();
          setUser(fresh);
        } catch {
          setUser(parsed.user);
        }
      } catch {
        // Corrupt or missing saved session - treat as signed out.
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user: u, token } = await authService.login(email, password);
    setAuthToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: u }));
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const { user: u, token } = await authService.register(input);
    setAuthToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: u }));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const fresh = await authService.me();
    setUser(fresh);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      demoMode: !import.meta.env.VITE_API_URL,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
