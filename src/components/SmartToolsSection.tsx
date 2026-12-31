import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BRAND, CustomerInquiry, ServiceType, TourPackage } from '../data/visaData';
import { formatINR } from '../utils/bookingLogic';
import { buildWhatsAppHref } from '../utils/whatsappReply';
import {
  PRICE_MATCH_PLATFORMS,
  PRICE_MATCH_SERVICES,
  PROPOSAL_ADDONS,
  PriceMatchPlatform,
  PriceMatchService,
  ProposalAddonId,
  SplitMode,
  TripProposalConfig,
  buildPriceMatchInquiryDetails,
  buildPriceMatchWhatsAppMessage,
  buildProposalShareUrl,
  buildProposalWhatsAppMessage,
  calculateTripProposal,
} from '../utils/smartTools';
import { LocationAutocomplete } from './LocationAutocomplete';
import { EditorialReveal } from './EditorialReveal';

interface SmartToolsSectionProps {
  packages: TourPackage[];
  isAuthenticated: boolean;
  userName?: string | null;
  userEmail?: string | null;
  onRequestSignIn: (reason: string) => void;
  onCreateInquiry: (payload: {
    serviceType: ServiceType;
    destination: string;
    customerName: string;
    email: string;
    phone: string;
    travelDate: string;
    travelers: number;
    details: string;
    estimatedINR?: number;
  }) => Promise<CustomerInquiry | null>;
  onOpenProposal: (config: TripProposalConfig) => void;
  onNotify: (message: string) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SmartToolsSection({
  packages,
  isAuthenticated,
  userName,
  userEmail,
  onRequestSignIn,
  onCreateInquiry,
  onOpenProposal,
  onNotify,
}: SmartToolsSectionProps) {
  const [activeTab, setActiveTab] = useState<'beat-price' | 'quote-split'>('beat-price');

  // --- Beat My Online Price state ---
  const [platform, setPlatform] = useState<PriceMatchPlatform>('MakeMyTrip');
  const [pmService, setPmService] = useState<PriceMatchService>('Flight Tickets');
  const [pmDest, setPmDest] = useState('Dubai, UAE');
  const [pmDate, setPmDate] = useState('');
  const [pmTravelers, setPmTravelers] = useState(2);
  const [pmOnlinePrice, setPmOnlinePrice] = useState('48000');
  const [pmNotes, setPmNotes] = useState('');
  const [pmPhone, setPmPhone] = useState('');
  const [pmSubmitting, setPmSubmitting] = useState(false);
  const [pmError, setPmError] = useState<string | null>(null);
  const [pmSavedId, setPmSavedId] = useState<string | null>(null);

  const onlinePriceNum = Math.max(0, Math.round(Number(pmOnlinePrice) || 0));
  const safeTravelers = Math.max(1, Math.min(20, Math.round(pmTravelers || 1)));
  const onlinePerPerson = Math.round(onlinePriceNum / safeTravelers);

  const pmDraft = useMemo(
    () => ({
      platform,
      service: pmService,
      destination: pmDest,
      travelDate: pmDate,
      travelers: safeTravelers,
      onlinePriceINR: onlinePriceNum,
      notes: pmNotes,
    }),
    [platform, pmService, pmDest, pmDate, safeTravelers, onlinePriceNum, pmNotes]
  );

  const pmWhatsAppHref = useMemo(
    () => buildWhatsAppHref(BRAND.whatsappNumber, buildPriceMatchWhatsAppMessage(pmDraft)),
    [pmDraft]
  );

  async function handleSavePriceMatch() {
    setPmError(null);
    setPmSavedId(null);

    if (!pmDest.trim()) {
      setPmError('Please enter a route or destination.');
      return;
    }
    if (onlinePriceNum < 1000) {
      setPmError('Enter the online total price you saw (at least ₹1,000).');
      return;
    }
    if (!isAuthenticated) {
      onRequestSignIn('Sign in with Google to save your price-match challenge in My Trips.');
      return;
    }
    const cleanPhone = pmPhone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setPmError('Enter a valid 10–15 digit WhatsApp/phone number so our desk can reply.');
      return;
    }

    setPmSubmitting(true);
    try {
      const mappedService: ServiceType =
        pmService === 'Flight Tickets'
          ? 'Flight Tickets'
          : pmService === 'Tour Packages'
          ? 'Tour Packages'
          : 'General Inquiry';

      const saved = await onCreateInquiry({
        serviceType: mappedService,
        destination: pmDest.trim(),
        customerName: userName || userEmail?.split('@')[0] || 'Traveler',
        email: userEmail || BRAND.email,
        phone: cleanPhone,
        travelDate: pmDate || 'Flexible',
        travelers: safeTravelers,
        details: buildPriceMatchInquiryDetails(pmDraft),
        estimatedINR: onlinePriceNum,
      });
      if (saved) {
        setPmSavedId(saved.id);
      }
    } catch {
      setPmError('Could not save your request. Please try WhatsApp directly.');
    } finally {
      setPmSubmitting(false);
    }
  }

  // --- Group Cost Split & Shareable Quote state ---
  const defaultPkgId = packages[0]?.id ?? 'custom';
  const [proposal, setProposal] = useState<TripProposalConfig>({
    packageId: defaultPkgId,
    customTitle: 'Custom Holiday Quote',
    customDestination: 'Dubai, UAE',
    customBaseINR: 45000,
    adults: 4,
    children: 0,
    rooms: 2,
    splitMode: 'person',
    addons: ['visa'],
  });
  const [linkCopied, setLinkCopied] = useState(false);

  const breakdown = useMemo(
    () => calculateTripProposal(proposal, packages),
    [proposal, packages]
  );

  const shareUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return origin ? buildProposalShareUrl(origin, proposal) : '';
  }, [proposal]);

  const quoteWaHref = useMemo(
    () =>
      buildWhatsAppHref(
        BRAND.whatsappNumber,
        buildProposalWhatsAppMessage(proposal, breakdown, shareUrl || undefined)
      ),
    [proposal, breakdown, shareUrl]
  );

  function toggleAddon(id: ProposalAddonId) {
    setProposal((prev) => ({
      ...prev,
      addons: prev.addons.includes(id)
        ? prev.addons.filter((a) => a !== id)
        : [...prev.addons, id],
    }));
  }

  function updateAdults(delta: number) {
    setProposal((prev) => {
      const nextAdults = Math.max(1, Math.min(16, prev.adults + delta));
      const minRooms = Math.max(1, Math.ceil(nextAdults / 3));
      const recommended = Math.max(minRooms, Math.ceil(nextAdults / 2));
      return {
        ...prev,
        adults: nextAdults,
        rooms: prev.rooms < minRooms ? minRooms : Math.min(8, Math.max(prev.rooms, recommended)),
      };
    });
  }

  async function handleCopyShareLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      onNotify('Shareable trip quote link copied.');
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      onOpenProposal(proposal);
    }
  }

  return (
    <section
      id="tools"
      className="relative scroll-mt-16 overflow-hidden bg-[#0B192C] py-20 text-white lg:py-24"
    >
      <div
        aria-hidden="true"
        className="luxury-grid-navy pointer-events-none absolute inset-0 opacity-60"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <EditorialReveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-[#E5C158]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
              <span>B2B Desk Advantage · Smart Travel Tools</span>
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.025em] text-white">
              Compare online fares &amp; share live group quotes.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Backed by our direct B2B flight and hotel desk — challenge any online fare before
              booking, or build a shareable group estimate with payment milestones.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Smart travel tools"
            className="flex flex-nowrap items-center gap-1 self-start rounded-md border border-white/15 bg-white/5 p-1 lg:self-end"
          >
            {(
              [
                { id: 'beat-price', label: 'Beat Online Price' },
                { id: 'quote-split', label: 'Group Split & Quote Link' },
              ] as const
            ).map((tabItem) => {
              const active = activeTab === tabItem.id;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tabItem.id)}
                  className={`relative min-h-[40px] rounded px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#0B192C]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tools-active-tab"
                      transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                      className="absolute inset-0 rounded bg-[#E5C158]"
                    />
                  )}
                  <span className="relative z-10">{tabItem.label}</span>
                </button>
              );
            })}
          </div>
        </EditorialReveal>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0.45, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: SMOOTH_EASE }}
          className="mt-10"
        >
          {activeTab === 'beat-price' ? (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Clean input panel */}
              <div className="rounded-lg bg-white p-6 text-[#0B192C] sm:p-7 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E7EF] pb-4">
                  <h3 className="font-display text-xl font-medium tracking-tight">
                    Saw a lower price online? Challenge it.
                  </h3>
                  <span className="text-xs text-[#64748B]">Checked manually via B2B desk</span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-[#475569]">Where did you see it?</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PRICE_MATCH_PLATFORMS.map((p) => {
                        const active = platform === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPlatform(p)}
                            className={`min-h-[36px] rounded-md border px-3 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                                : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#475569] hover:border-[#C89B3C] hover:text-[#0B192C]'
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pm-service"
                      className="block text-xs font-semibold text-[#475569]"
                    >
                      Booking Type
                    </label>
                    <select
                      id="pm-service"
                      value={pmService}
                      onChange={(e) => setPmService(e.target.value as PriceMatchService)}
                      className="mt-1.5 h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    >
                      {PRICE_MATCH_SERVICES.map((svc) => (
                        <option key={svc} value={svc}>
                          {svc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="pm-price" className="block text-xs font-semibold text-[#475569]">
                      Total Online Price Seen (₹)
                    </label>
                    <input
                      id="pm-price"
                      type="number"
                      min={1000}
                      step={100}
                      value={pmOnlinePrice}
                      onChange={(e) => setPmOnlinePrice(e.target.value)}
                      placeholder="48000"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm font-semibold tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="pm-dest" className="block text-xs font-semibold text-[#475569]">
                      Route, Hotel Name, or Destination
                    </label>
                    <LocationAutocomplete
                      id="pm-dest"
                      value={pmDest}
                      onChange={setPmDest}
                      placeholder="e.g. DEL to DXB, or Grand Bella Pattaya"
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <label htmlFor="pm-date" className="block text-xs font-semibold text-[#475569]">
                      Travel / Check-In Date
                    </label>
                    <input
                      id="pm-date"
                      type="date"
                      value={pmDate}
                      onChange={(e) => setPmDate(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pm-travelers"
                      className="block text-xs font-semibold text-[#475569]"
                    >
                      Travelers
                    </label>
                    <div className="mt-1.5 flex h-11 items-center justify-between rounded-md border border-[#CBD5E1] px-2">
                      <button
                        type="button"
                        aria-label="Decrease travelers"
                        onClick={() => setPmTravelers((n) => Math.max(1, n - 1))}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#0B192C] hover:bg-[#F1F4F8]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span
                        id="pm-travelers"
                        className="font-sans text-sm font-semibold tabular-nums text-[#0B192C]"
                      >
                        {safeTravelers} {safeTravelers === 1 ? 'traveler' : 'travelers'}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase travelers"
                        onClick={() => setPmTravelers((n) => Math.min(20, n + 1))}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#0B192C] hover:bg-[#F1F4F8]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pm-phone" className="block text-xs font-semibold text-[#475569]">
                      WhatsApp Number (for saving inquiry)
                    </label>
                    <input
                      id="pm-phone"
                      type="tel"
                      value={pmPhone}
                      onChange={(e) => setPmPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="pm-notes" className="block text-xs font-semibold text-[#475569]">
                      Airline / Room / Meal Details (optional)
                    </label>
                    <input
                      id="pm-notes"
                      type="text"
                      value={pmNotes}
                      onChange={(e) => setPmNotes(e.target.value)}
                      placeholder="e.g. Non-stop, breakfast included"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>
                </div>

                {pmError && (
                  <p className="mt-3 text-xs font-medium text-[#B91C1C]" role="alert">
                    {pmError}
                  </p>
                )}
                {pmSavedId && (
                  <p
                    className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#15803D]"
                    role="status"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Saved as inquiry {pmSavedId} — our desk will reply shortly.
                  </p>
                )}
              </div>

              {/* Right: Live Price-Match Brief directly on Navy */}
              <div className="flex flex-col justify-between border-t border-[#C89B3C]/50 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <p className="text-xs font-medium text-[#E5C158]">
                    {platform} · {pmService}
                  </p>
                  <p className="mt-2 font-sans text-4xl font-semibold tracking-tight tabular-nums text-white">
                    {formatINR(onlinePriceNum)}
                  </p>
                  <p className="mt-1 text-xs text-white/70 tabular-nums">
                    Online total seen · {formatINR(onlinePerPerson)} per traveler ({safeTravelers}{' '}
                    pax)
                  </p>

                  <div className="mt-6 border-t border-white/15 pt-5">
                    <p className="text-xs font-semibold text-white">
                      What our Delhi B2B desk checks for you
                    </p>
                    <ul className="mt-3 space-y-2.5 text-sm text-white/80">
                      {[
                        'Wholesale net flight & hotel fare comparison',
                        'Free cancellation & flexible date-change options',
                        'Checked baggage, seat & breakfast inclusions',
                        'Valid GST invoice & human WhatsApp support',
                      ].map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <ShieldCheck
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C158]"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <a
                    href={pmWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E5C158] px-6 py-3 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#F0CF70]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Challenge Price on WhatsApp
                  </a>
                  <button
                    type="button"
                    disabled={pmSubmitting}
                    onClick={() => void handleSavePriceMatch()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-white/25 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#E5C158] hover:text-[#E5C158] disabled:opacity-50"
                  >
                    <span>
                      {pmSubmitting ? 'Saving Request...' : 'Save Challenge to My Trips'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <p className="text-[11px] leading-relaxed text-white/55">
                    Prices vary by seat inventory and check-in dates. No automated claim — our desk
                    verifies real-time B2B availability before confirming.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left: Group Split & Proposal Controls */}
              <div className="rounded-lg bg-white p-6 text-[#0B192C] sm:p-7 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E7EF] pb-4">
                  <h3 className="font-display text-xl font-medium tracking-tight">
                    Build a shareable group quote
                  </h3>
                  <span className="text-xs text-[#64748B]">Updates live &amp; creates a web link</span>
                </div>

                <div className="mt-5 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-[#475569]">Select Base Trip</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {packages.map((pkg) => {
                        const active = proposal.packageId === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setProposal((prev) => ({ ...prev, packageId: pkg.id }))}
                            className={`flex min-h-[56px] flex-col items-start justify-center rounded-md border px-3 py-2 text-left transition-colors ${
                              active
                                ? 'border-[#0B192C] bg-[#0B192C] text-white'
                                : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#0B192C] hover:border-[#C89B3C]'
                            }`}
                          >
                            <span className="line-clamp-1 text-xs font-semibold">
                              {pkg.destination}
                            </span>
                            <span
                              className={`mt-0.5 text-[11px] tabular-nums ${
                                active ? 'text-[#E5C158]' : 'text-[#64748B]'
                              }`}
                            >
                              {formatINR(pkg.priceINR)} / adult
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setProposal((prev) => ({ ...prev, packageId: 'custom' }))}
                        className={`flex min-h-[56px] flex-col items-start justify-center rounded-md border px-3 py-2 text-left transition-colors ${
                          proposal.packageId === 'custom'
                            ? 'border-[#0B192C] bg-[#0B192C] text-white'
                            : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#0B192C] hover:border-[#C89B3C]'
                        }`}
                      >
                        <span className="text-xs font-semibold">Custom B2B Trip</span>
                        <span
                          className={`mt-0.5 text-[11px] ${
                            proposal.packageId === 'custom' ? 'text-[#E5C158]' : 'text-[#64748B]'
                          }`}
                        >
                          Enter your own base fare
                        </span>
                      </button>
                    </div>
                  </div>

                  {proposal.packageId === 'custom' && (
                    <div className="grid gap-3 border-t border-[#F1F4F8] pt-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="qs-custom-dest"
                          className="block text-xs font-semibold text-[#475569]"
                        >
                          Custom Destination
                        </label>
                        <input
                          id="qs-custom-dest"
                          type="text"
                          value={proposal.customDestination ?? ''}
                          onChange={(e) =>
                            setProposal((prev) => ({ ...prev, customDestination: e.target.value }))
                          }
                          placeholder="e.g. Bali, Singapore"
                          className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="qs-custom-base"
                          className="block text-xs font-semibold text-[#475569]"
                        >
                          Base Fare / Adult (₹)
                        </label>
                        <input
                          id="qs-custom-base"
                          type="number"
                          min={1000}
                          step={500}
                          value={proposal.customBaseINR ?? 45000}
                          onChange={(e) =>
                            setProposal((prev) => ({
                              ...prev,
                              customBaseINR: Number(e.target.value) || 45000,
                            }))
                          }
                          className="mt-1 h-10 w-full rounded-md border border-[#CBD5E1] px-3 text-sm font-semibold tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-semibold text-[#475569]">Adults</p>
                      <div className="mt-1.5 flex h-10 items-center justify-between rounded-md border border-[#CBD5E1] px-1.5">
                        <button
                          type="button"
                          aria-label="Decrease adults"
                          onClick={() => updateAdults(-1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-sans text-sm font-semibold tabular-nums">
                          {proposal.adults}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase adults"
                          onClick={() => updateAdults(1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#475569]">Children (est. 70%)</p>
                      <div className="mt-1.5 flex h-10 items-center justify-between rounded-md border border-[#CBD5E1] px-1.5">
                        <button
                          type="button"
                          aria-label="Decrease children"
                          onClick={() =>
                            setProposal((prev) => ({
                              ...prev,
                              children: Math.max(0, prev.children - 1),
                            }))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-sans text-sm font-semibold tabular-nums">
                          {proposal.children}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase children"
                          onClick={() =>
                            setProposal((prev) => ({
                              ...prev,
                              children: Math.min(10, prev.children + 1),
                            }))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#475569]">Rooms</p>
                      <div className="mt-1.5 flex h-10 items-center justify-between rounded-md border border-[#CBD5E1] px-1.5">
                        <button
                          type="button"
                          aria-label="Decrease rooms"
                          onClick={() =>
                            setProposal((prev) => ({
                              ...prev,
                              rooms: Math.max(
                                Math.max(1, Math.ceil(prev.adults / 3)),
                                prev.rooms - 1
                              ),
                            }))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-sans text-sm font-semibold tabular-nums">
                          {proposal.rooms}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase rooms"
                          onClick={() =>
                            setProposal((prev) => ({
                              ...prev,
                              rooms: Math.min(8, prev.rooms + 1),
                            }))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-[#F1F4F8]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#475569]">Split Cost By</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'person', label: 'Per Person' },
                          { id: 'couple', label: 'Per Couple' },
                          { id: 'room', label: 'Per Room' },
                        ] as { id: SplitMode; label: string }[]
                      ).map((mode) => {
                        const active = proposal.splitMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() =>
                              setProposal((prev) => ({ ...prev, splitMode: mode.id }))
                            }
                            className={`min-h-[38px] rounded-md border px-3 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                                : 'border-[#E2E7EF] bg-[#F8F9FB] text-[#475569] hover:border-[#C89B3C]'
                            }`}
                          >
                            {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-[#475569]">
                        Optional Add-ons (indicative estimate)
                      </p>
                      <span className="text-[11px] text-[#64748B]">
                        Final rate confirmed in desk quote
                      </span>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {PROPOSAL_ADDONS.map((addon) => {
                        const selected = proposal.addons.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            aria-pressed={selected}
                            className={`flex items-start justify-between gap-2 rounded-md border px-3 py-2.5 text-left transition-colors ${
                              selected
                                ? 'border-[#C89B3C] bg-[#FBF6E9]'
                                : 'border-[#E2E7EF] bg-white hover:border-[#CBD5E1]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0B192C]">{addon.label}</p>
                              <p className="mt-0.5 text-[11px] text-[#64748B]">
                                {addon.description}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-semibold tabular-nums text-[#A67B1F]">
                              +{formatINR(addon.estimateINR)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Live Share & Milestone Breakdown */}
              <div className="flex flex-col justify-between border-t border-[#C89B3C]/50 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#E5C158]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {breakdown.destination} · {breakdown.totalTravelers} travelers ·{' '}
                      {proposal.rooms} {proposal.rooms === 1 ? 'room' : 'rooms'}
                    </span>
                  </p>
                  <p className="mt-2 font-sans text-4xl font-semibold tracking-tight tabular-nums text-white">
                    {formatINR(breakdown.perShareINR)}
                  </p>
                  <p className="mt-1 text-xs text-white/75 tabular-nums">
                    {breakdown.shareLabel} · Group total {formatINR(breakdown.groupTotalINR)} (excl.
                    GST)
                  </p>

                  <div className="mt-6 border-t border-white/15 pt-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-white">
                        4-Step Payment Milestone Plan
                      </p>
                      <span className="text-[11px] text-white/60">Zero hidden charges</span>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {breakdown.milestones.map((m) => (
                        <div key={m.label} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-white/85">
                              {m.label} <span className="text-white/50">({m.percent}%)</span>
                            </span>
                            <span className="font-sans font-semibold tabular-nums text-[#E5C158]">
                              {formatINR(m.amountINR)}
                            </span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              style={{ width: `${m.percent}%` }}
                              className="h-full rounded-full bg-[#C89B3C]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink()}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E5C158] px-5 py-3 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#F0CF70]"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Link Copied — Paste on WhatsApp
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy Shareable Quote Link
                      </>
                    )}
                  </button>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => onOpenProposal(proposal)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#E5C158] hover:text-[#E5C158]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Preview Proposal
                    </button>
                    <a
                      href={quoteWaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#E5C158] hover:text-[#E5C158]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                      Lock on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
