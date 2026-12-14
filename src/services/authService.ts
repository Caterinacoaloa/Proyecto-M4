import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import type { AuthCredentials, AuthUser } from '../types/auth.types';
import { auth, googleProvider } from './firebase';

function requireAuth(): Auth {
  if (!auth) {
    throw new Error('Firebase Authentication no está configurado. Completá tu archivo .env.');
  }
  return auth;
}

function mapFirebaseUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
  };
}

export async function registerWithEmail(
  credentials: AuthCredentials,
  displayName?: string,
): Promise<AuthUser> {
  const result = await createUserWithEmailAndPassword(
    requireAuth(),
    credentials.email.trim(),
    credentials.password,
  );

  if (displayName && displayName.trim()) {
    await updateProfile(result.user, { displayName: displayName.trim() });
  }

  return mapFirebaseUser(result.user);
}

export async function loginWithEmail(credentials: AuthCredentials): Promise<AuthUser> {
  const result = await signInWithEmailAndPassword(
    requireAuth(),
    credentials.email.trim(),
    credentials.password,
  );
  return mapFirebaseUser(result.user);
}

export async function loginWithGoogle(): Promise<AuthUser> {
  const result = await signInWithPopup(requireAuth(), googleProvider);
  return mapFirebaseUser(result.user);
}

export async function logout(): Promise<void> {
  await signOut(requireAuth());
}

export async function getCurrentUserIdToken(): Promise<string | null> {
  const currentUser = requireAuth().currentUser;
  return currentUser ? currentUser.getIdToken() : null;
}

/**
 * Patrón Observer: escucha cambios de sesión en Firebase Auth (login, logout, recarga).
 * Devuelve una función para cancelar la suscripción al desmontar.
 */
export function subscribeToAuthChanges(
  callback: (user: AuthUser | null) => void,
): Unsubscribe {
  if (!auth) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, (firebaseUser) => {
    callback(firebaseUser ? mapFirebaseUser(firebaseUser) : null);
  });
}
