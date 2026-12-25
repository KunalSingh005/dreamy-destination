import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Clock, Search } from 'lucide-react';
import { BRAND, SPEED_CONFIG, VisaBooking } from '../data/visaData';
import { formatINR, lookupApplication } from '../utils/bookingLogic';
import type { PublicTrackingRecord } from '../utils/authRoles';
import { EditorialReveal } from './EditorialReveal';

interface TrackerSectionProps {
  bookings: VisaBooking[];
  sampleBookings: VisaBooking[];
  highlightedTrackingId: string | null;
  onLookupRemote?: (trackingId: string) => Promise<PublicTrackingRecord | null>;
}

export function TrackerSection({
  bookings,
  sampleBookings,
  highlightedTrackingId,
  onLookupRemote,
}: TrackerSectionProps) {
  const defaultId = bookings[0]?.trackingId || sampleBookings[0]?.trackingId || 'DD-2026-1042';
  const [inputId, setInputId] = useState<string>(defaultId);
  const [searchedId, setSearchedId] = useState<string>(defaultId);
  const [remoteResult, setRemoteResult] = useState<PublicTrackingRecord | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (highlightedTrackingId) {
      setInputId(highlightedTrackingId);
      setSearchedId(highlightedTrackingId);
      setRemoteResult(null);
    }
  }, [highlightedTrackingId]);

  const localResult =
    lookupApplication(bookings, searchedId) || lookupApplication(sampleBookings, searchedId);

  const isSampleMatch = Boolean(
    !lookupApplication(bookings, searchedId) && lookupApplication(sampleBookings, searchedId)
  );

  const displayResult: (VisaBooking | PublicTrackingRecord) | undefined =
    localResult || (remoteResult?.trackingId.toUpperCase() === searchedId.toUpperCase() ? remoteResult : undefined);

  const hasPrivateDetails = (record: VisaBooking | PublicTrackingRecord): record is VisaBooking =>
    'passportNumber' in record;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputId.trim().toUpperCase();
    setSearchedId(cleaned);
    setRemoteResult(null);

    if (!cleaned) return;
    if (lookupApplication(bookings, cleaned) || lookupApplication(sampleBookings, cleaned)) {
      return;
    }
    if (onLookupRemote) {
      setSearching(true);
      try {
        const fetched = await onLookupRemote(cleaned);
        setRemoteResult(fetched);
      } catch {
        setRemoteResult(null);
      } finally {
        setSearching(false);
      }
    }
  };

  const quickIds = Array.from(
    new Set([
      ...bookings.slice(0, 2).map((b) => b.trackingId),
      ...sampleBookings.slice(0, 2).map((b) => b.trackingId),
    ])
  ).slice(0, 3);

  return (
    <section id="track" className="scroll-mt-16 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Search form & quick references */}
          <EditorialReveal className="lg:col-span-5">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
              <span>Application Tracking</span>
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0B192C]">
              Track your visa file stage by stage.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#475569]">
              Enter your {BRAND.name} reference ID (for example{' '}
              <span className="font-mono text-[#0B192C]">DD-2026-1042</span>) to check verification
              status, embassy submission stage, and expected dispatch.
            </p>

            <form onSubmit={handleSubmit} className="mt-8" aria-label="Track visa application">
              <label
                htmlFor="tracking-id-input"
                className="mb-1.5 block text-xs font-medium text-[#475569]"
              >
                Tracking reference ID
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                    aria-hidden="true"
                  />
                  <input
                    id="tracking-id-input"
                    type="text"
                    value={inputId}
                    onChange={(e) => setInputId(e.target.value)}
                    placeholder="e.g. DD-2026-1042"
                    className="h-12 w-full rounded-md border border-[#CBD5E1] bg-[#F8F9FB] pl-10 pr-4 font-mono text-sm uppercase tracking-wide text-[#0B192C] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#94A3B8] transition-colors focus:border-[#0B192C] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="inline-flex h-12 items-center justify-center rounded-md bg-[#0B192C] px-6 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#142B47] disabled:opacity-60"
                >
                  {searching ? 'Checking…' : 'Check Status'}
                </button>
              </div>
            </form>

            <div className="mt-6">
              <p className="text-xs text-[#64748B]">Recent references:</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {quickIds.map((id) => {
                  const isSelected = searchedId.toUpperCase() === id.toUpperCase();
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setInputId(id);
                        setSearchedId(id);
                        setRemoteResult(null);
                      }}
                      className={`min-h-[36px] rounded-md border px-3 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                        isSelected
                          ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                          : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#0B192C] hover:border-[#C89B3C]'
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>
          </EditorialReveal>

          {/* Right column: Milestone Timeline Result */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {searching ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-10 text-center"
                >
                  <Clock className="h-7 w-7 animate-pulse text-[#C89B3C]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-[#475569]">Checking status for {searchedId}…</p>
                </motion.div>
              ) : !searchedId ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-10 text-center"
                >
                  <Clock className="h-7 w-7 text-[#64748B]" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl text-[#0B192C]">
                    Enter a tracking reference
                  </p>
                  <p className="mt-1 max-w-sm text-sm text-[#475569]">
                    Use the ID provided at inquiry confirmation or choose one of the sample
                    references on the left.
                  </p>
                </motion.div>
              ) : !displayResult ? (
                <motion.div
                  key="not-found"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2]/60 p-10 text-center"
                >
                  <AlertCircle className="h-7 w-7 text-[#B91C1C]" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl text-[#0B192C]">
                    No file found for “{searchedId.toUpperCase()}”
                  </p>
                  <p className="mt-1.5 max-w-sm text-sm text-[#475569]">
                    Check the DD-2026 reference format from your confirmation, or call{' '}
                    {BRAND.phoneDisplay} for immediate assistance.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={displayResult.trackingId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="card-elevate-luxury relative overflow-hidden rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-6 sm:p-8"
                  data-testid="tracker-result-card"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C89B3C] via-[#E5C158] to-transparent"
                  />
                  {/* Summary header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-[#E2E7EF] pb-6 sm:flex-row sm:items-start">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#A67B1F]">
                        {displayResult.trackingId} · {displayResult.officeAssigned}
                        {isSampleMatch ? ' · Sample preview' : ''}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-medium tracking-tight text-[#0B192C]">
                        {displayResult.countryName} — {displayResult.visaLabel}
                      </h3>
                      <p className="mt-1 text-sm text-[#475569]">
                        {hasPrivateDetails(displayResult)
                          ? `${displayResult.travelerName} · `
                          : ''}
                        {displayResult.travelers}{' '}
                        {displayResult.travelers === 1 ? 'traveler' : 'travelers'} ·{' '}
                        {SPEED_CONFIG[displayResult.speed].label}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs text-[#64748B]">Current status</p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0B192C]">
                        {displayResult.status}
                      </p>
                      <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
                        {displayResult.expectedDispatch}
                      </p>
                    </div>
                  </div>

                  {/* 4-Stage vertical timeline */}
                  <ol className="mt-6 space-y-5">
                    {displayResult.timeline.map((event, idx) => (
                      <li key={event.stage} className="relative flex items-start gap-4">
                        {idx < displayResult.timeline.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[11px] top-6 h-full w-[1.5px] ${
                              event.completed ? 'bg-[#C89B3C]' : 'bg-[#CBD5E1]'
                            }`}
                          />
                        )}
                        <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
                          {event.completed ? (
                            <CheckCircle2
                              className="h-5 w-5 text-[#0B192C]"
                              aria-hidden="true"
                            />
                          ) : event.current ? (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C89B3C] bg-[#C89B3C]/15">
                              <span className="h-2 w-2 rounded-full bg-[#C89B3C]" />
                            </span>
                          ) : (
                            <span className="h-3 w-3 rounded-full border-2 border-[#CBD5E1] bg-white" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1 pb-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p
                              className={`text-sm font-semibold ${
                                event.completed || event.current
                                  ? 'text-[#0B192C]'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {event.stage}
                            </p>
                            <p className="font-mono text-xs tabular-nums text-[#64748B]">
                              {event.dateLabel}
                            </p>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                            {event.note}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E7EF] pt-4 text-xs text-[#475569]">
                    {hasPrivateDetails(displayResult) ? (
                      <>
                        <span>
                          Passport ref:{' '}
                          <span className="font-mono font-medium text-[#0B192C]">
                            {displayResult.passportNumber}
                          </span>{' '}
                          · Departure:{' '}
                          <span className="font-mono font-medium text-[#0B192C]">
                            {displayResult.travelDate}
                          </span>
                        </span>
                        <span className="font-sans font-semibold tabular-nums text-[#0B192C]">
                          Total quoted: {formatINR(displayResult.totalINR)}
                        </span>
                      </>
                    ) : (
                      <span>
                        Public status view · Sign in to <strong>My Trips</strong> to view full
                        passport & quote details.
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

