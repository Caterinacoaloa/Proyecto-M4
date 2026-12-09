import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from '../features/auth/authContextState';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}
