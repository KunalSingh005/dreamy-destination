import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LogOut, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../data/visaData';

export type AuthModalMode = 'customer' | 'admin';

interface AuthModalProps {
  open: boolean;
  initialMode: AuthModalMode;
  reason?: string | null;
  onClose: () => void;
  onSuccess: (role: 'admin' | 'customer', mode: AuthModalMode) => void;
  onOpenMyTrips: () => void;
}

export function AuthModal({
  open,
  initialMode,
  reason,
  onClose,
  onSuccess,
  onOpenMyTrips,
}: AuthModalProps) {
  const { user, isAdmin, signingIn, authError, clearAuthError, loginWithGoogle, logout } = useAuth();
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [notAdminNotice, setNotAdminNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setNotAdminNotice(false);
    clearAuthError();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, initialMode, clearAuthError, onClose]);

  const handleGoogleSignIn = async () => {
    setNotAdminNotice(false);
    const result = await loginWithGoogle();
    if (!result) return;
    if (mode === 'admin' && result.role !== 'admin') {
      setNotAdminNotice(true);
      return;
    }
    onSuccess(result.role, mode);
    onClose();
  };

  const handleSwitchAccount = async () => {
    setNotAdminNotice(false);
    await logout();
  };

  const signedInAsNonAdminInAdminMode = Boolean(
    open && mode === 'admin' && user && !isAdmin
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B192C]/60"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-[#E2E7EF] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 bg-[#0B192C] px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold text-[#E5C158]">{BRAND.name}</p>
                <h2
                  id="auth-modal-title"
                  className="mt-1 font-display text-2xl font-medium tracking-tight text-white"
                >
                  {mode === 'admin' ? 'Admin Desk Login' : 'Customer Sign In'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 border-b border-[#E2E7EF] bg-[#F8F9FB]">
              <button
                type="button"
                onClick={() => {
                  setMode('customer');
                  setNotAdminNotice(false);
                  clearAuthError();
                }}
                className={`relative flex min-h-[46px] items-center justify-center gap-2 text-sm font-medium transition-colors ${
                  mode === 'customer'
                    ? 'bg-white text-[#0B192C]'
                    : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                <UserCheck className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                Customer
                {mode === 'customer' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('admin');
                  clearAuthError();
                }}
                className={`relative flex min-h-[46px] items-center justify-center gap-2 text-sm font-medium transition-colors ${
                  mode === 'admin'
                    ? 'bg-white text-[#0B192C]'
                    : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                Admin Staff
                {mode === 'admin' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {reason && mode === 'customer' && (
                <div className="mb-4 rounded-md border border-[#C89B3C]/45 bg-[#FBF6E9] px-3.5 py-2.5 text-xs leading-relaxed text-[#0B192C]">
                  {reason}
                </div>
              )}

              {signedInAsNonAdminInAdminMode || notAdminNotice ? (
                <div className="space-y-4">
                  <div
                    role="alert"
                    className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
                  >
                    <p className="font-semibold">Admin access required</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#7F1D1D]">
                      You are currently signed in as{' '}
                      <span className="font-mono font-semibold">{user?.email}</span> (Customer
                      account). Only authorized Dreamy Destination admin accounts can open the Admin
                      Panel.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMyTrips();
                      }}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#0B192C] px-4 text-sm font-medium text-white hover:bg-[#142B47]"
                    >
                      Open My Trips
                      <ArrowRight className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSwitchAccount}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0B192C] hover:border-[#C89B3C]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Switch Account
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    {mode === 'admin'
                      ? 'Sign in with your authorized Dreamy Destination Google account to view all customer inquiries, manage tour package prices, and update live visa tracking stages.'
                      : 'Sign in with Google to submit inquiries, save your destination document checklists, and view only your own inquiries and visa updates inside My Trips.'}
                  </p>

                  {mode === 'admin' && (
                    <div className="mt-4 rounded-md border border-[#E2E7EF] bg-[#F8F9FB] px-3.5 py-2.5 text-xs text-[#475569]">
                      <p className="font-medium text-[#0B192C]">Role-based access active</p>
                      <p className="mt-0.5 leading-relaxed">
                        Customers can never see or access the Admin Panel. Only verified admin
                        emails or added staff accounts are granted access.
                      </p>
                    </div>
                  )}

                  {authError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#0B192C] transition-colors hover:border-[#0B192C] hover:bg-[#F8F9FB] disabled:opacity-60"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>
                      {signingIn
                        ? 'Signing in…'
                        : mode === 'admin'
                        ? 'Continue as Admin with Google'
                        : 'Continue with Google'}
                    </span>
                  </button>

                  <p className="mt-4 text-center text-[11px] text-[#64748B]">
                    Your email stays private and is linked strictly to your own inquiries and visa
                    tracking files.
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
