'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearSession, getEmail, getToken, setSession } from './api';

type AuthValue = {
  ready: boolean;
  token: string | null;
  email: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setToken(getToken());
    setEmail(getEmail());
    setReady(true);
  }, []);

  const login = useCallback(async (emailValue: string, password: string) => {
    const { accessToken } = await api.login(emailValue, password);
    setSession(accessToken, emailValue);
    setToken(accessToken);
    setEmail(emailValue);
  }, []);

  const register = useCallback(async (emailValue: string, password: string) => {
    const { accessToken } = await api.register(emailValue, password);
    setSession(accessToken, emailValue);
    setToken(accessToken);
    setEmail(emailValue);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setEmail(null);
  }, []);

  const value = useMemo(
    () => ({ ready, token, email, login, register, logout }),
    [ready, token, email, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
