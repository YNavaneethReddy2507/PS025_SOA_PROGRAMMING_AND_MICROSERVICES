import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Wallet } from '../types';
import api from '../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  wallet: Wallet | null;
  login: (usernameOrEmail: string, password: string) => Promise<User | null>;
  logout: () => void;
  refreshWallet: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isTokenExpired(jwt: string | null): boolean {
  if (!jwt) return true;
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function readStoredUser(): User | null {
  try {
    const rawToken = localStorage.getItem('token');
    if (isTokenExpired(rawToken)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
    const saved = localStorage.getItem('user');
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object' || !parsed.id || !parsed.role) {
      localStorage.removeItem('user');
      return null;
    }
    // Strip any legacy stored token copy inside the user profile object
    return {
      id: parsed.id,
      username: parsed.username,
      email: parsed.email,
      role: parsed.role,
    };
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [token, setToken] = useState<string | null>(() => {
    const raw = localStorage.getItem('token');
    return isTokenExpired(raw) ? null : raw;
  });
  const [wallet, setWallet] = useState<Wallet | null>(null);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setWallet(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const refreshWallet = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get('/payments/wallet');
      if (res.data) {
        setWallet(res.data);
      }
    } catch {
      // keep state unchanged if transient
    }
  }, [token]);

  useEffect(() => {
    const onAuthExpired = () => logout();
    window.addEventListener('bidvelocity-auth-expired', onAuthExpired);
    return () => window.removeEventListener('bidvelocity-auth-expired', onAuthExpired);
  }, [logout]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      refreshWallet();
    } else {
      localStorage.removeItem('token');
      setWallet(null);
    }
  }, [token, refreshWallet]);

  useEffect(() => {
    if (user) {
      const safeUser: User = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      };
      localStorage.setItem('user', JSON.stringify(safeUser));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (usernameOrEmail: string, password: string): Promise<User | null> => {
    try {
      const cleanId = usernameOrEmail.trim();
      const res = await api.post('/auth/login', {
        usernameOrEmail: cleanId,
        username: cleanId,
        email: cleanId,
        password,
      });
      const data = res.data;
      const authToken = data.token || data.accessToken;
      if (!authToken) return null;
      const loggedUser: User = {
        id: data.id || data.userId,
        username: data.username,
        email: data.email,
        role: data.role,
      };
      localStorage.setItem('token', authToken);
      setToken(authToken);
      setUser(loggedUser);
      return loggedUser;
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      console.warn(`Authentication failed (HTTP ${status ?? 'network_error'})`);
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, wallet, login, logout, refreshWallet }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
