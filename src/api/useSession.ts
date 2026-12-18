import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, errorMessage, Panel, User } from './client';

interface Credentials {
  user: User;
  token: string;
}

const expiredMessage = 'Your session has ended. Sign in again to continue.';
const roles = { website: 'customer', vendor: 'vendor', admin: 'super_admin' };

function canAccess(user: User | null | undefined, panel: Panel): user is User {
  return Boolean(user && Number.isSafeInteger(user.id) && typeof user.full_name === 'string' &&
    typeof user.email === 'string' && user.role === roles[panel] &&
    (panel !== 'vendor' || user.vendor_profile?.status === 'approved'));
}

export function useSession(panel: Panel) {
  const key = `bandra-street-token-${panel}`;
  const token = useRef(localStorage.getItem(key) ?? sessionStorage.getItem(key));
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(Boolean(token.current));
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const clear = useCallback(() => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
    token.current = null;
    setUser(null);
  }, [key]);

  const request = useCallback(async <T = any,>(path: string, options: Parameters<typeof api>[1] = {}) => {
    const current = token.current;
    if (!current) throw new ApiError(401, 'Sign in to continue.');
    try {
      return await api<T>(path, { ...options, token: current });
    } catch (error) {
      if (!options.signal?.aborted && error instanceof ApiError && error.status === 401 && token.current === current) {
        clear();
        setError(expiredMessage);
      }
      throw error;
    }
  }, [clear]);

  const restore = useCallback(async (signal?: AbortSignal) => {
    if (!token.current) return;
    const restoringToken = token.current;
    setChecking(true);
    setError('');
    try {
      const current = await request<User>('/auth/me', { signal });
      if (signal?.aborted || token.current !== restoringToken) return;
      if (!canAccess(current, panel)) {
        clear();
        setError('This account cannot access this panel.');
      } else {
        setUser(current);
      }
    } catch (error) {
      if (!signal?.aborted && token.current === restoringToken) setError(errorMessage(error));
    } finally {
      if (!signal?.aborted) setChecking(false);
    }
  }, [panel, request, clear]);

  useEffect(() => {
    const controller = new AbortController();
    void restore(controller.signal);
    return () => controller.abort();
  }, [restore]);

  async function authenticate(path: '/auth/login' | '/auth/register', body: Record<string, string>, remember = true) {
    const result = await api<Credentials>(path, {
      method: 'POST',
      body: path === '/auth/login' ? { ...body, panel } : body,
    });
    if (typeof result?.token !== 'string' || !result.token.trim()) {
      throw new Error('The API returned an invalid session.');
    }
    if (!canAccess(result.user, panel)) {
      throw new Error('This account cannot access this panel.');
    }
    (remember ? localStorage : sessionStorage).setItem(key, result.token);
    (remember ? sessionStorage : localStorage).removeItem(key);
    token.current = result.token;
    setError('');
    setUser(result.user);
  }

  async function logout() {
    setLoggingOut(true);
    setError('');
    try {
      await request('/auth/logout', { method: 'POST' });
      clear();
    } catch (error) {
      if (token.current) setError(errorMessage(error));
    } finally {
      setLoggingOut(false);
    }
  }

  return {
    user,
    checking,
    error,
    expired: error === expiredMessage,
    loggingOut,
    request,
    restore,
    authenticate,
    logout,
    canRetry: Boolean(token.current && !user),
  };
}

export type Session = ReturnType<typeof useSession>;
