import { createContext } from 'react';
import type { AuthCredentials, AuthUser } from '../../types/auth.types';

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  authActionLoading: boolean;
  error: string | null;
  clearError: () => void;
  register: (credentials: AuthCredentials, displayName?: string) => Promise<boolean>;
  login: (credentials: AuthCredentials) => Promise<boolean>;
  loginGoogle: () => Promise<boolean>;
  logoutUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
