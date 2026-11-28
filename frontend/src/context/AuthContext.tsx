import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Wallet } from '../types';
import api from '../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  wallet: Wallet | null;
  login: (usernameOrEmail: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshWallet: () => Promise<void>;
  setDirectToken: (token: string, user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [wallet, setWallet] = useState<Wallet | null>(null);

  const refreshWallet = async () => {
    if (!token) return;
    try {
      const res = await api.get('/payments/wallet');
      if (res.data) {
        setWallet(res.data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      refreshWallet();
    } else {
      localStorage.removeItem('token');
      setWallet(null);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (usernameOrEmail: string, password: string): Promise<boolean> => {
    try {
      const res = await api.post('/auth/login', {
        usernameOrEmail: usernameOrEmail.trim(),
        username: usernameOrEmail.trim(),
        email: usernameOrEmail.trim(),
        password,
      });
      const data = res.data;
      const authToken = data.token || data.accessToken;
      const loggedUser: User = {
        id: data.id || data.userId,
        username: data.username,
        email: data.email,
        role: data.role,
        token: authToken,
      };
      setToken(authToken);
      setUser(loggedUser);
      return true;
    } catch (err) {
      console.error("Login error", err);
      return false;
    }
  };

  const setDirectToken = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setWallet(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, wallet, login, logout, refreshWallet, setDirectToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
