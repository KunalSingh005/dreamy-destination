import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, MessageCircle, Plus, Search, ShieldCheck, User, X } from 'lucide-react';
import { BRAND, CustomerInquiry, VisaBooking } from '../data/visaData';
import { formatINR } from '../utils/bookingLogic';
import { formatUserInitials } from '../utils/authRoles';

interface MyTripsDrawerProps {
  open: boolean;
  userEmail: string;
  userName: string;
  photoURL?: string | null;
  isAdmin: boolean;
  inquiries: CustomerInquiry[];
  bookings: VisaBooking[];
  loading: boolean;
  onClose: () => void;
  onLogout: () => void;
  onNewInquiry: () => void;
  onTrackId: (trackingId: string) => void;
  onOpenAdmin: () => void;
}

export function MyTripsDrawer({
  open,
  userEmail,
  userName,
  photoURL,
  isAdmin,
  inquiries,
  bookings,
  loading,
  onClose,
  onLogout,
  onNewInquiry,
  onTrackId,
  onOpenAdmin,
}: MyTripsDrawerProps) {
  const [tab, setTab] = useState<'inquiries' | 'visas'>('inquiries');

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  const initials = formatUserInitials(userName, userEmail);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="my-trips-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B192C]/55"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl will-change-transform"
          >
            {/* Header with user identity & Log Out */}
            <div className="bg-[#0B192C] px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={userName}
                      className="h-11 w-11 shrink-0 rounded-full border border-[#E5C158]/60 object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5C158]/60 bg-[#142B47] font-mono text-sm font-semibold text-[#E5C158]">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2
                        id="my-trips-title"
                        className="truncate font-display text-xl font-medium tracking-tight text-white"
                      >
                        {userName}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded border border-[#E5C158]/40 px-1.5 py-0.5 text-[10px] font-semibold text-[#E5C158] shrink-0">
                        {isAdmin ? (
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <User className="h-3 w-3" aria-hidden="true" />
                        )}
                        {isAdmin ? 'Admin' : 'Customer'}
                      </span>
                    </div>
                    <p className="truncate text-xs text-white/70">{userEmail}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close My Trips"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNewInquiry();
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#C89B3C] px-3.5 text-xs font-semibold text-[#0B192C] hover:bg-[#E5C158]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    New Inquiry
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E5C158]/60 px-3.5 text-xs font-semibold text-[#E5C158] hover:bg-white/10"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Admin Panel
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/25 px-3 text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log Out
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-6 border-b border-[#E2E7EF] bg-white px-6">
              <button
                type="button"
                onClick={() => setTab('inquiries')}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === 'inquiries' ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                My Inquiries ({inquiries.length})
                {tab === 'inquiries' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('visas')}
                className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === 'visas' ? 'text-[#0B192C]' : 'text-[#64748B] hover:text-[#0B192C]'
                }`}
              >
                My Visa Files ({bookings.length})
                {tab === 'visas' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C89B3C]" />
                )}
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {loading ? (
                <div className="space-y-3 py-4">
                  <div className="h-24 animate-pulse rounded-lg bg-[#F1F4F8]" />
                  <div className="h-24 animate-pulse rounded-lg bg-[#F1F4F8]" />
                </div>
              ) : tab === 'inquiries' ? (
                inquiries.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F9FB] px-6 py-12 text-center">
                    <p className="font-display text-lg font-medium text-[#0B192C]">
                      No inquiries yet
                    </p>
                    <p className="mt-1.5 text-sm text-[#64748B]">
                      Submit a visa, package, flight, or insurance request and track every update
                      right here.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNewInquiry();
                      }}
                      className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-md bg-[#0B192C] px-4 text-xs font-semibold text-white hover:bg-[#142B47]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                      Plan Your First Trip
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-[#A67B1F]">
                              {inq.id} · {inq.serviceType}
                            </p>
                            <h3 className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                              {inq.destination}
                            </h3>
                          </div>
                          <span className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0B192C] shrink-0">
                            {inq.status}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">{inq.details}</p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EF] pt-2.5 text-[11px] text-[#64748B]">
                          <span>
                            Travel: {inq.travelDate} · {inq.travelers} pax
                          </span>
                          <a
                            href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                              `Hello Dreamy Destination! Following up on my inquiry ${inq.id} (${inq.serviceType} — ${inq.destination}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#0B192C] hover:text-[#A67B1F]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
                            Follow up
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                )
              ) : bookings.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F9FB] px-6 py-12 text-center">
                  <p className="font-display text-lg font-medium text-[#0B192C]">
                    No visa files linked yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    When you submit a visa request, your live tracking timeline and passport
                    reference appear privately here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((file) => (
                    <article
                      key={file.trackingId}
                      className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-[#A67B1F]">
                            {file.trackingId} · {file.countryName}
                          </p>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                            {file.visaLabel}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#64748B]">
                            Passport {file.passportNumber} · {file.travelers} pax · Dept{' '}
                            {file.travelDate}
                          </p>
                        </div>
                        <span className="rounded bg-[#0B192C] px-2 py-0.5 text-[11px] font-medium text-[#E5C158] shrink-0">
                          {file.status}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EF] pt-2.5 text-xs">
                        <span className="font-sans font-semibold tabular-nums text-[#0B192C]">
                          {formatINR(file.totalINR)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onTrackId(file.trackingId);
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-[#0B192C] hover:text-[#A67B1F]"
                        >
                          <Search className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
                          View Timeline
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
