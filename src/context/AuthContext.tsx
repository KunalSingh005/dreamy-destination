import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase';
import { isAdminEmail, isPackageOwnerEmail, resolveUserRole } from '../utils/authRoles';
import { checkAdminDocument, upsertUserProfile } from '../utils/firestoreService';

export interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  role: 'admin' | 'customer' | 'guest';
  isAdmin: boolean;
  canEditPackages: boolean;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<{ user: User; role: 'admin' | 'customer' } | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<'admin' | 'customer' | 'guest'>('guest');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const hydrateRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setRole('guest');
      return 'guest' as const;
    }

    const emailIsAdmin = isAdminEmail(currentUser.email, currentUser.emailVerified);
    let inAdminsCollection = false;
    if (!emailIsAdmin && currentUser.emailVerified) {
      inAdminsCollection = await checkAdminDocument(currentUser.uid);
    }

    const nextRole = resolveUserRole({
      email: currentUser.email,
      emailVerified: currentUser.emailVerified,
      inAdminsCollection,
    });
    setRole(nextRole);
    return nextRole;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      void (async () => {
        try {
          if (currentUser) {
            await upsertUserProfile(currentUser).catch(() => {
              // Non-fatal if profile sync is interrupted transiently
            });
          }
          await hydrateRole(currentUser);
        } finally {
          setAuthReady(true);
        }
      })();
    });
    return unsubscribe;
  }, [hydrateRole]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loginWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedInUser = credential.user;
      if (signedInUser.emailVerified) {
        await upsertUserProfile(signedInUser).catch(() => {
          // Non-fatal during initial popup resolution
        });
      }
      const nextRole = await hydrateRole(signedInUser);
      const resolvedRole: 'admin' | 'customer' = nextRole === 'admin' ? 'admin' : 'customer';
      setUser(signedInUser);
      return { user: signedInUser, role: resolvedRole };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not yet authorized for Google Sign-In in Firebase Console.');
      } else {
        setAuthError('Could not complete Google Sign-In. Please try again.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [hydrateRole]);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setUser(null);
    setRole('guest');
  }, []);

  const canEditPackages =
    role === 'admin' && isPackageOwnerEmail(user?.email, Boolean(user?.emailVerified));

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      role,
      isAdmin: role === 'admin',
      canEditPackages,
      signingIn,
      authError,
      clearAuthError,
      loginWithGoogle,
      logout,
    }),
    [user, authReady, role, canEditPackages, signingIn, authError, clearAuthError, loginWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
