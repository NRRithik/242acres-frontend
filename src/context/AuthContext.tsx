'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../lib/api';
import { User } from '../types';

interface AuthModalState {
  isOpen: boolean;
  initialTab: 'login' | 'register';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
  register: (userData: { name: string; email: string; password: string; phone?: string; role?: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
  logout: () => Promise<void>;
  authModal: AuthModalState;
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authModal, setAuthModal] = useState<AuthModalState>({ isOpen: false, initialTab: 'login' });

  // Load user profile on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        if (res.success && res.data?.user) {
          setUser(res.data.user);
        }
      } catch (err) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const refreshRes = await authApi.refreshToken(refreshToken);
            if (refreshRes.success && refreshRes.data) {
              localStorage.setItem('accessToken', refreshRes.data.accessToken);
              localStorage.setItem('refreshToken', refreshRes.data.refreshToken);
              setUser(refreshRes.data.user);
            }
          } catch (refreshErr) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setUser(null);
          }
        } else {
          localStorage.removeItem('accessToken');
          setUser(null);
        }
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Listen for global session expiry events
    const handleSessionExpired = () => {
      setUser(null);
      setAuthModal({ isOpen: true, initialTab: 'login' });
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('session-expired', handleSessionExpired);
      return () => window.removeEventListener('session-expired', handleSessionExpired);
    }
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const res = await authApi.login(credentials);
      if (res.success && res.data) {
        localStorage.setItem('accessToken', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        setUser(res.data.user);
        setAuthModal({ isOpen: false, initialTab: 'login' });
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const register = async (userData: { name: string; email: string; password: string; phone?: string; role?: string }) => {
    try {
      const res = await authApi.register(userData);
      if (res.success && res.data) {
        localStorage.setItem('accessToken', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        setUser(res.data.user);
        setAuthModal({ isOpen: false, initialTab: 'login' });
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await authApi.logout(refreshToken).catch(() => {});
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
    }
  };

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModal({ isOpen: true, initialTab: tab });
  };

  const closeAuthModal = () => {
    setAuthModal({ isOpen: false, initialTab: 'login' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        authModal,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
