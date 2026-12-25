import { LogIn, LogOut, MessageCircle, Settings2, UserCheck } from 'lucide-react';
import { BRAND, PolicyKey } from '../data/visaData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  onPlanClick: () => void;
  onOpenPolicy: (policy: PolicyKey) => void;
  onOpenAuth: (mode: 'customer' | 'admin') => void;
  onOpenMyTrips: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
  inquiryCount: number;
}

const SOCIAL_CHANNELS = ['Instagram', 'Facebook', 'LinkedIn', 'YouTube'];

const POLICY_LINKS: { key: PolicyKey; label: string }[] = [
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms & Conditions' },
  { key: 'cancellation', label: 'Cancellation & Refund Policy' },
  { key: 'disclaimer', label: 'Disclaimer' },
  { key: 'faqs', label: 'FAQs' },
];

export function Footer({
  isAuthenticated,
  isAdmin,
  onPlanClick,
  onOpenPolicy,
  onOpenAuth,
  onOpenMyTrips,
  onOpenAdmin,
  onLogout,
  inquiryCount,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0B192C] py-16 text-white">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-2 text-xs font-medium text-[#E5C158]">{BRAND.tagline}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Travel Agency & Visa Consultancy in Delhi offering visa assistance, domestic &
              international holiday packages, flight ticketing, Rail Europe, airport transfers, and
              travel insurance under one roof.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPlanClick}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#C89B3C] px-5 py-2 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#E5C158]"
              >
                Plan Trip
              </button>
              <a
                href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                  'Hello Dreamy Destination! I would like travel assistance.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 text-sm font-medium text-white/85 transition-colors hover:text-[#E5C158]"
              >
                <MessageCircle className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                WhatsApp Support
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <p className="text-xs font-semibold text-[#E5C158]">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <a href="#services" className="transition-colors hover:text-white">
                  Services
                </a>
              </li>
              <li>
                <a href="#packages" className="transition-colors hover:text-white">
                  Tour Packages
                </a>
              </li>
              <li>
                <a href="#visas" className="transition-colors hover:text-white">
                  Visa Destinations
                </a>
              </li>
              <li>
                <a href="#track" className="transition-colors hover:text-white">
                  Track Status
                </a>
              </li>
              <li>
                <a href="#contact" className="transition-colors hover:text-white">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Policies & FAQs */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#E5C158]">Policies & Help</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {POLICY_LINKS.map((link) => (
                <li key={link.key}>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy(link.key)}
                    className="text-left transition-colors hover:text-[#E5C158]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#E5C158]">Delhi Desk</p>
            <p className="mt-4 text-xs leading-relaxed text-white/75">{BRAND.address}</p>
            <a
              href={BRAND.phoneHref}
              className="mt-2 block font-mono text-xs tabular-nums text-white transition-colors hover:text-[#E5C158]"
            >
              {BRAND.phoneDisplay}
            </a>
            <a
              href={`mailto:${BRAND.email}`}
              className="mt-1 block break-all text-xs text-white/75 transition-colors hover:text-white"
            >
              {BRAND.email}
            </a>

            <div className="mt-5 border-t border-white/15 pt-4">
              <p className="text-[11px] font-medium text-white/60">
                Social handles (coming soon)
              </p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/75">
                {SOCIAL_CHANNELS.map((channel) => (
                  <span key={channel}>{channel}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>© 2026 {BRAND.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('customer')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 transition-colors hover:text-[#E5C158]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                  Customer Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('admin')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 transition-colors hover:text-[#E5C158]"
                >
                  <Settings2 className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                  Admin Login
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenMyTrips}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 transition-colors hover:text-[#E5C158]"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                  My Trips
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C158] transition-colors hover:text-white"
                  >
                    <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Admin Panel ({inquiryCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 transition-colors hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log Out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
