import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase, LogIn, LogOut, Menu, SlidersHorizontal, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { formatUserInitials } from '../utils/authRoles';

interface NavbarProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userName?: string | null;
  userEmail?: string | null;
  onPlanClick: () => void;
  onOpenAuth: (mode: 'customer' | 'admin') => void;
  onOpenMyTrips: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
  newInquiryCount?: number;
}

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#packages', label: 'Packages' },
  { href: '#tools', label: 'Smart Tools' },
  { href: '#visas', label: 'Visas' },
  { href: '#track', label: 'Track' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({
  isAuthenticated,
  isAdmin,
  userName,
  userEmail,
  onPlanClick,
  onOpenAuth,
  onOpenMyTrips,
  onOpenAdmin,
  onLogout,
  newInquiryCount = 0,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolledRef = useRef(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 36,
    restDelta: 0.001,
  });

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const next = window.scrollY > 16;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sync);
      }
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const initials = formatUserInitials(userName, userEmail);

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white transition-shadow duration-200 will-change-transform ${
        scrolled
          ? 'border-b border-[#DDE3EC] shadow-[0_1px_12px_rgba(11,25,44,0.06)]'
          : 'border-b border-[#EEF1F6]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-5 px-5 sm:px-8">
        <a href="#top" aria-label="Dreamy Destination home" className="shrink-0">
          <BrandLogo variant="light" />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-[#475569] lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B192C]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 bg-[#C89B3C] transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {!isAuthenticated ? (
            <button
              type="button"
              onClick={() => onOpenAuth('customer')}
              className="hidden items-center gap-1.5 rounded-md border border-[#E2E7EF] px-3.5 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:border-[#C89B3C] hover:text-[#A67B1F] md:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          ) : (
            <>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  aria-label="Open Admin Panel"
                  className="hidden items-center gap-1.5 rounded-md border border-[#C89B3C]/60 bg-[#FBF6E9] px-3 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:border-[#C89B3C] md:inline-flex"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#A67B1F]" aria-hidden="true" />
                  <span>Admin</span>
                  {newInquiryCount > 0 && (
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#A67B1F]">
                      ({newInquiryCount})
                    </span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenMyTrips}
                  className="hidden items-center gap-1.5 rounded-md border border-[#E2E7EF] px-3 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:border-[#C89B3C] hover:text-[#A67B1F] md:inline-flex"
                >
                  <Briefcase className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
                  <span>My Trips</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenMyTrips}
                aria-label="Open account details"
                title={userEmail || 'My account'}
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#E2E7EF] bg-[#F8F9FB] font-mono text-[11px] font-semibold text-[#0B192C] transition-colors hover:border-[#C89B3C] md:inline-flex"
              >
                {initials}
              </button>

              <button
                type="button"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
                className="hidden items-center gap-1 rounded-md border border-[#E2E7EF] px-2.5 py-2 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 transition-colors hover:border-[#CBD5E1] hover:text-[#0B192C] md:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">Log Out</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onPlanClick}
            className="hidden items-center justify-center rounded-md bg-[#0B192C] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-transform duration-150 hover:bg-[#142B47] active:scale-[0.98] md:inline-flex"
          >
            Plan Trip
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-panel"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#0B192C] transition-colors hover:border-[#C89B3C] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden min-[380px]:inline">{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[#E2E7EF] bg-white px-5 pb-6 pt-4 shadow-lg lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-[#F1F4F8] text-base font-medium text-[#0B192C] transition-colors hover:text-[#A67B1F]"
                >
                  {link.label}
                </a>
              ))}

              {!isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth('customer');
                    }}
                    className="flex min-h-[44px] items-center gap-2 border-b border-[#F1F4F8] text-left text-base font-medium text-[#0B192C] hover:text-[#A67B1F]"
                  >
                    <LogIn className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                    Customer Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth('admin');
                    }}
                    className="flex min-h-[44px] items-center gap-2 border-b border-[#F1F4F8] text-left text-base font-medium text-[#475569] hover:text-[#0B192C]"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                    Admin Login
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMyTrips();
                    }}
                    className="flex min-h-[44px] items-center gap-2 border-b border-[#F1F4F8] text-left text-base font-medium text-[#0B192C] hover:text-[#A67B1F]"
                  >
                    <Briefcase className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                    My Trips
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAdmin();
                      }}
                      className="flex min-h-[44px] items-center justify-between border-b border-[#F1F4F8] text-left text-base font-medium text-[#0B192C] hover:text-[#A67B1F]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                        Admin Panel
                      </span>
                      {newInquiryCount > 0 && (
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#A67B1F]">
                          {newInquiryCount} new
                        </span>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="flex min-h-[44px] items-center gap-2 border-b border-[#F1F4F8] text-left text-base font-medium text-[#475569] hover:text-[#0B192C]"
                  >
                    <LogOut className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                    Log Out ({userEmail || 'account'})
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onPlanClick();
                }}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#0B192C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#142B47]"
              >
                Plan Trip
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.span
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#C89B3C] via-[#E5C158] to-[#A67B1F]"
      />
    </header>
  );
}

