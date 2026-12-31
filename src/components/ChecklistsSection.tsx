import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, FileCheck2, MessageCircle, X } from 'lucide-react';
import { BRAND, COUNTRIES, CountryVisa, RegionFilter } from '../data/visaData';
import { computeChecklistProgress, filterCountries, formatINR } from '../utils/bookingLogic';
import {
  VISA_PROFILE_SIGNALS,
  buildVisaReadinessWhatsAppMessage,
  computeVisaReadinessScore,
} from '../utils/smartTools';
import { buildWhatsAppHref } from '../utils/whatsappReply';
import { LocationAutocomplete } from './LocationAutocomplete';
import { SafeImage } from './SafeImage';
import { EditorialReveal } from './EditorialReveal';

const SIGNAL_STORAGE_KEY = 'dd_visa_profile_signals_v1';

function loadProfileSignals(): Record<string, string[]> {
  try {
    const raw = window.localStorage.getItem(SIGNAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

interface ChecklistsSectionProps {
  checklistState: Record<string, string[]>;
  onToggleChecklistItem: (countryId: string, itemId: string) => void;
  onStartVisaBooking: (countryId: string) => void;
}

const REGIONS: RegionFilter[] = ['All', 'Europe & UK', 'Middle East & Asia', 'Americas & Pacific'];
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DESTINATION_PLATE_META: Record<string, { coords: string; gradient: string }> = {
  france: {
    coords: '48.86°N · 2.35°E',
    gradient: 'from-[#0B192C] via-[#132945] to-[#0D1E34]',
  },
  italy: {
    coords: '41.90°N · 12.50°E',
    gradient: 'from-[#0E1E33] via-[#16304F] to-[#0B192C]',
  },
  germany: {
    coords: '52.52°N · 13.41°E',
    gradient: 'from-[#091525] via-[#142B47] to-[#11243B]',
  },
  usa: {
    coords: '40.71°N · 74.01°W',
    gradient: 'from-[#0B192C] via-[#172F4D] to-[#0A1727]',
  },
  australia: {
    coords: '33.87°S · 151.21°E',
    gradient: 'from-[#0C1D30] via-[#12314C] to-[#0B192C]',
  },
  bali: {
    coords: '8.34°S · 115.09°E',
    gradient: 'from-[#0B1C2E] via-[#143448] to-[#0B192C]',
  },
};

export function ChecklistsSection({
  checklistState,
  onToggleChecklistItem,
  onStartVisaBooking,
}: ChecklistsSectionProps) {
  const [region, setRegion] = useState<RegionFilter>('All');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [activeCountry, setActiveCountry] = useState<CountryVisa | null>(null);
  const [profileSignals, setProfileSignals] = useState<Record<string, string[]>>(() =>
    typeof window !== 'undefined' ? loadProfileSignals() : {}
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SIGNAL_STORAGE_KEY, JSON.stringify(profileSignals));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [profileSignals]);

  function toggleProfileSignal(countryId: string, signalId: string) {
    setProfileSignals((prev) => {
      const current = prev[countryId] ?? [];
      const next = current.includes(signalId)
        ? current.filter((id) => id !== signalId)
        : [...current, signalId];
      return { ...prev, [countryId]: next };
    });
  }

  const filtered = useMemo(
    () => filterCountries(COUNTRIES, deferredQuery, region),
    [deferredQuery, region]
  );

  // Lock background scroll cleanly while checklist drawer is open
  useEffect(() => {
    if (!activeCountry) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCountry(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeCountry]);

  const activeChecked = activeCountry ? checklistState[activeCountry.id] ?? [] : [];
  const activeSignals = activeCountry ? profileSignals[activeCountry.id] ?? [] : [];
  const activeProgress = activeCountry
    ? computeChecklistProgress(activeCountry, activeChecked)
    : null;
  const activeReadiness =
    activeCountry && activeProgress
      ? computeVisaReadinessScore(activeCountry, activeProgress, activeChecked, activeSignals)
      : null;
  const activeReviewHref =
    activeCountry && activeReadiness
      ? buildWhatsAppHref(
          BRAND.whatsappNumber,
          buildVisaReadinessWhatsAppMessage(activeCountry, activeReadiness)
        )
      : '#';

  return (
    <section id="visas" className="scroll-mt-16 bg-[#F8F9FB] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <EditorialReveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md shrink-0">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
              <span>14 Global Destinations & Visa Checklists</span>
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.55rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0B192C]">
              Country-wise visa guides & checklists.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
            <div className="relative z-20 sm:w-56">
              <label htmlFor="checklist-search" className="sr-only">
                Search country visa checklist
              </label>
              <LocationAutocomplete
                id="checklist-search"
                value={query}
                onChange={setQuery}
                onSelect={(loc) => {
                  const matched = COUNTRIES.find((c) => c.id === loc.countryVisaId);
                  setRegion('All');
                  setQuery(matched ? matched.name : loc.label);
                }}
                placeholder="Country, city or code..."
                ariaLabel="Search country visa checklist"
                visaOnly
                variant="search"
                limit={8}
              />
            </div>

            <div
              role="group"
              aria-label="Filter destinations by region"
              className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-md border border-[#E2E7EF] bg-white p-1"
            >
              {REGIONS.map((item) => {
                const isActive = item === region;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRegion(item)}
                    className={`relative min-h-[36px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-[#475569] hover:text-[#0B192C]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="region-active-tab"
                        transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                        className="absolute inset-0 rounded bg-[#0B192C]"
                      />
                    )}
                    <span className="relative z-10">{item}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </EditorialReveal>

        {filtered.length === 0 ? (
          <div className="mt-12 rounded-lg border border-[#E2E7EF] bg-white px-6 py-16 text-center">
            <p className="font-display text-xl text-[#0B192C]">No destinations match “{query}”</p>
            <p className="mt-2 text-sm text-[#475569]">
              Try Switzerland, France, Dubai, USA, UK, Australia, Singapore, Maldives, Bali, or Japan.
              For India domestic trips (Goa, Kashmir, Kerala, Rajasthan), no visa is required.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegion('All');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0B192C] hover:bg-[#F1F4F8]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <motion.div
            key={region}
            initial={{ opacity: 0.45, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: SMOOTH_EASE }}
            className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filtered.map((country) => {
              const checkedCount = (checklistState[country.id] ?? []).length;
              const progress = computeChecklistProgress(
                country,
                checklistState[country.id] ?? []
              );
              const startingFee = Math.min(
                ...country.options.map((o) => o.embassyFeeINR + o.serviceFeeINR)
              );

              return (
                <article
                  key={country.id}
                  className="card-elevate-hover group relative flex flex-col overflow-hidden rounded-lg border border-[#E2E7EF] bg-white transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#C89B3C]"
                >
                  {country.image ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0B192C]">
                      <SafeImage
                        src={country.image}
                        alt={`${country.name} destination`}
                        fallbackTitle={country.name}
                        className="h-full w-full transform-gpu object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B192C]/78 via-[#0B192C]/10 to-transparent"
                      />
                      <p className="absolute bottom-2.5 left-4 font-mono text-xs font-medium text-[#E5C158]">
                        {country.code} · {country.processingMode}
                      </p>
                    </div>
                  ) : (
                    <div
                      className={`relative flex aspect-[16/10] flex-col justify-between overflow-hidden bg-[#0B192C] bg-gradient-to-br p-4 text-white ${
                        DESTINATION_PLATE_META[country.id]?.gradient ??
                        'from-[#0B192C] via-[#142B47] to-[#0B192C]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="luxury-grid-navy pointer-events-none absolute inset-0"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2.5 rounded-[3px] border border-[#E5C158]/24"
                      />
                      <div className="relative flex items-start justify-between gap-2">
                        <p className="font-mono text-[10px] text-[#E5C158] whitespace-nowrap">
                          {country.region}
                        </p>
                      </div>
                      <div className="relative flex items-end justify-between gap-2">
                        <div>
                          <p className="font-display text-3xl font-medium leading-none tracking-tight text-white">
                            {country.code}
                          </p>
                          <p className="mt-1 text-[11px] text-white/80">{country.processingMode}</p>
                        </div>
                        <div className="min-w-0 text-right">
                          <p className="whitespace-nowrap font-mono text-[9.5px] tabular-nums text-[#E5C158]/80">
                            {DESTINATION_PLATE_META[country.id]?.coords ?? ''}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-white/75">
                            {country.capital}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-lg font-medium tracking-tight text-[#0B192C]">
                        {country.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {country.fastestTurnaround} · From{' '}
                        <span className="font-sans font-semibold tabular-nums text-[#0B192C]">
                          {formatINR(startingFee)}
                        </span>
                      </p>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                        {country.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#F1F4F8] pt-3">
                      <button
                        type="button"
                        onClick={() => setActiveCountry(country)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#0B192C] transition-colors hover:text-[#A67B1F]"
                      >
                        <FileCheck2 className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
                        {checkedCount > 0 ? `Checklist (${progress.percent}%)` : 'Checklist'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onStartVisaBooking(country.id)}
                        aria-label={`Apply or enquire for ${country.name} visa`}
                        className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#A67B1F] transition-colors hover:text-[#0B192C]"
                      >
                        Enquire
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Interactive Document Checklist Drawer (no backdrop-blur for 60/120fps slide) */}
      <AnimatePresence>
        {activeCountry && activeProgress && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checklist-drawer-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setActiveCountry(null)}
              className="fixed inset-0 bg-[#0B192C]/55"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: SMOOTH_EASE }}
              className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl will-change-transform"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E7EF] px-6 py-5">
                <div>
                  <p className="text-xs font-medium text-[#A67B1F]">
                    {activeCountry.region} · {activeCountry.processingMode}
                  </p>
                  <h3
                    id="checklist-drawer-title"
                    className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B192C]"
                  >
                    {activeCountry.name} Visa Checklist
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCountry(null)}
                  aria-label="Close checklist drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F4F8] hover:text-[#0B192C]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                {activeReadiness && (
                  <div className="rounded-lg bg-[#0B192C] p-4 text-white">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium text-[#E5C158]">
                          Visa File Readiness Score
                        </p>
                        <p className="mt-0.5 font-display text-xl font-medium text-white">
                          {activeReadiness.band}
                        </p>
                      </div>
                      <p className="font-sans text-3xl font-semibold leading-none tabular-nums text-[#E5C158]">
                        {activeReadiness.score}
                        <span className="text-sm font-normal text-white/60">/100</span>
                      </p>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        style={{ width: `${activeReadiness.score}%` }}
                        className="h-full rounded-full bg-[#E5C158] transition-[width] duration-200 ease-out"
                      />
                    </div>
                    <p className="mt-2.5 text-[11px] tabular-nums text-white/75">
                      Docs {activeReadiness.docScore}/60 ({activeProgress.completedRequired}/
                      {activeProgress.totalRequired} mandatory) · Profile{' '}
                      {activeReadiness.profileScore}/40
                    </p>
                    {activeReadiness.missingGaps.length > 0 && (
                      <div className="mt-3 border-t border-white/15 pt-2.5">
                        <p className="text-[11px] font-semibold text-white/90">
                          Top gaps to strengthen:
                        </p>
                        <ul className="mt-1 space-y-0.5 text-[11px] text-white/75">
                          {activeReadiness.missingGaps.map((gap) => (
                            <li key={gap}>· {gap}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="mt-2.5 text-[10px] leading-snug text-white/50">
                      Self-check guidance only. Final visa decisions rest solely with the embassy or
                      consulate.
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#0B192C]">
                    1. Quick Profile Check (+8 pts each)
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {VISA_PROFILE_SIGNALS.map((sig) => {
                      const active = activeSignals.includes(sig.id);
                      return (
                        <label
                          key={sig.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 transition-colors ${
                            active
                              ? 'border-[#C89B3C] bg-[#FBF6E9]'
                              : 'border-[#E2E7EF] bg-[#F8F9FB] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => toggleProfileSignal(activeCountry.id, sig.id)}
                              className="peer sr-only"
                            />
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                active
                                  ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                                  : 'border-[#94A3B8] bg-white'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" aria-hidden="true" />}
                            </span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#0B192C]">{sig.label}</p>
                            <p className="text-[11px] text-[#64748B]">{sig.hint}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 border-t border-[#E2E7EF] pt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0B192C]">
                      2. Country Document Checklist (60 pts)
                    </p>
                    <p className="font-sans text-xs font-semibold tabular-nums text-[#A67B1F]">
                      {activeProgress.percent}% ready
                    </p>
                  </div>
                  <ul className="mt-2 divide-y divide-[#F1F4F8]">
                    {activeCountry.checklist.map((item) => {
                      const checked = activeChecked.includes(item.id);
                      return (
                        <li key={item.id} className="py-3.5">
                          <label className="flex cursor-pointer items-start gap-3.5">
                            <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggleChecklistItem(activeCountry.id, item.id)}
                                className="peer sr-only"
                              />
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                                  checked
                                    ? 'border-[#0B192C] bg-[#0B192C] text-[#E5C158]'
                                    : 'border-[#94A3B8] bg-white'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              </span>
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-medium leading-snug ${
                                  checked ? 'text-[#64748B] line-through' : 'text-[#0B192C]'
                                }`}
                              >
                                {item.label}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                                {item.category} · {item.required ? 'Mandatory' : 'Optional'} —{' '}
                                {item.hint}
                              </p>
                            </div>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[#E2E7EF] bg-[#F8F9FB] px-6 py-4">
                <a
                  href={activeReviewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#C89B3C] bg-[#FBF6E9] px-5 py-2 text-xs font-semibold text-[#0B192C] transition-colors hover:bg-[#F5E9C8]"
                >
                  <MessageCircle className="h-4 w-4 text-[#A67B1F]" aria-hidden="true" />
                  Get Free Desk Review on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = activeCountry.id;
                    setActiveCountry(null);
                    onStartVisaBooking(targetId);
                  }}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#0B192C] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#142B47]"
                >
                  Start {activeCountry.name} Visa Inquiry
                  <ArrowRight className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
