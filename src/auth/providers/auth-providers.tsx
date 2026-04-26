'use client';

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { AuthModel, UserModel } from '@/auth/lib/models';


export const LocalAuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState<boolean>(true);
  const [auth, setAuth] = useState<AuthModel | undefined>(() => {
    try {
      const raw = localStorage.getItem('auth');
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  });
  const [user, setUser] = useState<UserModel | undefined>(() => {
    try {
      const raw = localStorage.getItem('auth-user');
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  });

  const refreshTimer = useRef<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  useEffect(() => {
    setLoading(false);
    try {
      const raw = localStorage.getItem('auth') || localStorage.getItem('auth-camel');
      const parsed = raw ? JSON.parse(raw) : null;
      const token = parsed?.access_token || parsed?.accessToken;
      if (token) scheduleRefresh(token);
    } catch {}

    return () => {
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
    };
  }, []);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

  function parseJwt(token: string) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(payload)
          .split('')
          .map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join(''),
      );
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function clearRefreshTimer() {
    if (refreshTimer.current) {
      clearTimeout(refreshTimer.current);
      refreshTimer.current = null;
    }
  }

  function scheduleRefresh(token: string) {
    clearRefreshTimer();
    const payload: any = parseJwt(token);
    if (!payload || !payload.exp) return;
    const expiresAt = payload.exp * 1000; 
    const now = Date.now();
    const msBefore = expiresAt - now - 60_000; 
    const delay = Math.max(msBefore, 5000); 
    refreshTimer.current = window.setTimeout(async () => {
      try {
        await refresh();
      } catch (e) {
        console.warn('Scheduled refresh failed', e);
      }
    }, delay) as unknown as number;
  }

  const refresh = async (): Promise<boolean> => {
    if (isRefreshing) return false;
    setIsRefreshing(true);
    try {
      const camel = JSON.parse(localStorage.getItem('auth-camel') || '{}');
      const snake = JSON.parse(localStorage.getItem('auth') || '{}');
      const refreshToken = camel?.refreshToken || snake?.refresh_token;
      if (!refreshToken) {
        setIsRefreshing(false);
        return false;
      }

      const accessToken = camel?.accessToken || snake?.access_token;
      const tokenType = camel?.tokenType || snake?.token_type || 'Bearer';

      console.debug('[auth] refresh() -> POST', `${API_BASE}/auth/refresh`, { refreshToken });

      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(accessToken && { Authorization: `${tokenType} ${accessToken}` }),
        },
        body: JSON.stringify({ refreshToken, refresh_token: refreshToken }),
      });

      console.debug('[auth] refresh() response status', res.status);
      if (!res.ok) {
        const bodyText = await res.text().catch(() => null);
        console.warn('[auth] refresh failed', res.status, bodyText);
        logout();
        setIsRefreshing(false);
        return false;
      }

      const data = await res.json().catch(() => null);
      console.debug('[auth] refresh() response body', data);

      saveAuth(data);
      const token = data.accessToken || data.access_token;
      if (token) scheduleRefresh(token);
      setIsRefreshing(false);
      return true;
    } catch (e) {
      console.warn('refresh error', e);
      logout();
      setIsRefreshing(false);
      return false;
    }
  };


  function saveAuth(remote: any | undefined) {
    if (!remote) {
      setAuth(undefined);
      localStorage.removeItem('auth');
      localStorage.removeItem('auth-camel');
      localStorage.removeItem('auth-user');
      clearRefreshTimer();
      return;
    }

    const model: AuthModel = {
      access_token: remote.accessToken || remote.access_token || '',
      refresh_token: remote.refreshToken || remote.refresh_token || undefined,
      token_type: remote.tokenType || remote.token_type || 'Bearer',
    };

    setAuth(model);
    localStorage.setItem('auth', JSON.stringify(model));

    const camel = {
      accessToken: remote.accessToken || remote.access_token,
      refreshToken: remote.refreshToken || remote.refresh_token,
      tokenType: remote.tokenType || remote.token_type || 'Bearer',
      user: remote.user,
    };
    try {
      localStorage.setItem('auth-camel', JSON.stringify(camel));
      if (remote.user) localStorage.setItem('auth-user', JSON.stringify(remote.user));
    } catch {}

    // refresh automatico jwt
    const token = camel.accessToken || model.access_token;
    if (token) scheduleRefresh(token);
  }

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Login failed');
      }

      const data = await res.json();

      saveAuth(data);
      setUser(data.user);

      setLoading(false);
      return;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    setAuth(undefined);
    setUser(undefined);
    localStorage.removeItem('auth');
    localStorage.removeItem('auth-user');
    localStorage.removeItem('auth-camel');
    clearRefreshTimer();
  };

  const requestPasswordReset = async (email: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, redirectTo: `${window.location.origin}/auth/change-password` }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Password reset request failed');
      }

      setLoading(false);
      return;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const resetPassword = async (token: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Reset password failed');
      }

      setLoading(false);
      return;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const verify = async () => {
    setLoading(true);
    try {
      const rawAuth = localStorage.getItem('auth') || localStorage.getItem('auth-camel');
      if (!rawAuth) {
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(rawAuth);
      const token = parsed?.access_token || parsed?.accessToken;
      const tokenType = parsed?.token_type || parsed?.tokenType || 'Bearer';
      if (!token) {
        setLoading(false);
        return;
      }

      const rawUser = localStorage.getItem('auth-user');
      if (rawUser) {
        try {
          const parsedUser = JSON.parse(rawUser);
          const userId = (parsedUser as any)?.id || (parsedUser as any)?.userId || (parsedUser as any)?.sub;
          if (userId) {
            try {
              const userRes = await fetch(`${API_BASE}/user/${encodeURIComponent(userId)}`, {
                headers: { Authorization: `${tokenType} ${token}` },
              });

              if (userRes.ok) {
                const udata = await userRes.json();
                setUser(udata.user || udata || parsedUser);
                setLoading(false);
                return;
              }

              if (userRes.status === 401 || userRes.status === 403) {
                logout();
                setLoading(false);
                return;
              }

            } catch (e) {

            }
          }

          setUser(parsedUser);
          setLoading(false);
          return;
        } catch (e) {

        }
      }

      setLoading(false);
      return;

      const data = await res.json();
      setUser(data.user || data);
      setLoading(false);
      return;
    } catch (err) {
      console.warn('verify() error', err);
      setLoading(false);
      return;
    }
  };

  const value = {
    loading,
    setLoading,
    auth,
    saveAuth,
    user,
    setUser,
    login,
    requestPasswordReset,
    resetPassword,
    verify,
    refresh,
    logout,
    isAdmin: !!user?.is_admin,
    isAuthenticated: !!(auth?.access_token || auth?.accessToken || user),
  };

  return <LocalAuthContext.Provider value={value}>{children}</LocalAuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(LocalAuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}


