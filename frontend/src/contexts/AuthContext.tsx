import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_URL } from '../lib/api';

interface User {
  id: string;
  email: string;
  name?: string;
  is_admin?: boolean;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  user: User | null;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_STORAGE_KEY = 'session';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): React.ReactElement {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);

  const validateToken = useCallback(async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.status === 200) {
        const data = await response.json();
        const u = data?.user;
        if (u) {
          setUser({ id: u.id, email: u.email, name: u.name, is_admin: u.is_admin });
          setIsAdmin(u.is_admin === true);
          return true;
        }
        return false;
      }

      if (response.status === 401) {
        return false;
      }

      return false;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }, []);

  useEffect(() => {
    const checkAuthStatus = async (): Promise<void> => {
      const token = localStorage.getItem(SESSION_STORAGE_KEY);

      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        setIsLoading(false);
        return;
      }

      const isValid = await validateToken(token);

      if (isValid) {
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setUser(null);
      }

      setIsLoading(false);
    };

    checkAuthStatus();
  }, [validateToken]);

  const login = useCallback((token: string): void => {
    localStorage.setItem(SESSION_STORAGE_KEY, token);
    setIsLoading(true);
    setIsAuthenticated(false);

    validateToken(token).then((isValid) => {
      if (!isValid) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setUser(null);
      } else {
        setIsAuthenticated(true);
      }
      setIsLoading(false);
    });
  }, [validateToken]);

  const logout = useCallback((): void => {
    const token = localStorage.getItem(SESSION_STORAGE_KEY);
    void fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        : undefined,
      credentials: 'include',
    }).catch((err) => {
      console.warn('Logout request failed:', err);
    });

    localStorage.removeItem(SESSION_STORAGE_KEY);
    setIsAuthenticated(false);
    setIsAdmin(false);
    setUser(null);
  }, []);

  const value: AuthContextType = {
    isAuthenticated,
    isLoading,
    isAdmin,
    user,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
