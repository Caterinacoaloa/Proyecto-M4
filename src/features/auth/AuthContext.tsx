import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
  subscribeToAuthChanges,
} from '../../services/authService';
import type { AuthCredentials, AuthUser } from '../../types/auth.types';
import { getAuthErrorMessage } from '../../utils/authErrors';
import { AuthContext, type AuthContextValue } from './authContextState';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  // Inicia en true hasta que Firebase resuelva si existe una sesión persistida
  const [loading, setLoading] = useState(true);
  const [authActionLoading, setAuthActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const runAuthAction = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    setError(null);
    setAuthActionLoading(true);
    try {
      await action();
      return true;
    } catch (err) {
      setError(getAuthErrorMessage(err));
      return false;
    } finally {
      setAuthActionLoading(false);
    }
  }, []);

  const register = useCallback(
    (credentials: AuthCredentials, displayName?: string) =>
      runAuthAction(() => registerWithEmail(credentials, displayName)),
    [runAuthAction],
  );

  const login = useCallback(
    (credentials: AuthCredentials) => runAuthAction(() => loginWithEmail(credentials)),
    [runAuthAction],
  );

  const loginGoogle = useCallback(
    () => runAuthAction(() => loginWithGoogle()),
    [runAuthAction],
  );

  const logoutUser = useCallback(async () => {
    setError(null);
    try {
      await logout();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authActionLoading,
      error,
      clearError,
      register,
      login,
      loginGoogle,
      logoutUser,
    }),
    [user, loading, authActionLoading, error, clearError, register, login, loginGoogle, logoutUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
