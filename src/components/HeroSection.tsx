import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import { BRAND, HERO_IMAGE, ServiceType } from '../data/visaData';
import { TravelLocation } from '../data/locations';
import {
  BUDGET_PRESETS,
  formatTravelDateRange,
  isRouteService,
  resolveServiceSwitchDestination,
  TripPrefill,
} from '../utils/bookingLogic';
import { findLocationByLabelOrId } from '../utils/locationSearch';
import { LocationAutocomplete } from './LocationAutocomplete';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onStartInquiry: (
    service: ServiceType,
    destinationId: string,
    customDestination?: string,
    prefill?: TripPrefill
  ) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HERO_SERVICES: ServiceType[] = [
  'Visa Consultancy',
  'Tour Packages',
  'Flight Tickets',
  'Rail Europe',
  'Transfers',
  'Travel Insurance',
];

function getHeroRouteLabels(service: ServiceType): { from: string; to: string; fromPh: string; toPh: string } {
  switch (service) {
    case 'Flight Tickets':
      return {
        from: 'From (City / Airport)',
        to: 'To (City / Airport)',
        fromPh: 'DEL, BOM, BLR...',
        toPh: 'DXB, GOI, LHR...',
      };
    case 'Rail Europe':
      return {
        from: 'From (Station / City)',
        to: 'To (Station / City)',
        fromPh: 'Paris, London...',
        toPh: 'Zurich, Milan...',
      };
    case 'Transfers':
      return {
        from: 'Pickup Location',
        to: 'Drop Location',
        fromPh: 'IGI Airport, Delhi...',
        toPh: 'Sawda Colony, Noida...',
      };
    default:
      return {
        from: 'Leaving From',
        to: 'Going To',
        fromPh: 'DEL, Mumbai, Punjab...',
        toPh: 'Goa, Kashmir, Dubai...',
      };
  }
}

export function HeroSection({ onStartInquiry }: HeroSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceType>('Tour Packages');
  const [originInput, setOriginInput] = useState<string>('');
  const [destInput, setDestInput] = useState<string>('Dubai, UAE');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [budget, setBudget] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<TravelLocation | null>(
    () => findLocationByLabelOrId('dubai') ?? null
  );
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '9%']);

  const showRoute = isRouteService(selectedService);
  const showBudget =
    selectedService === 'Tour Packages' ||
    selectedService === 'Rail Europe';
  const routeLabels = getHeroRouteLabels(selectedService);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = destInput.trim();
    const matched = selectedLocation?.label.toLowerCase() === trimmed.toLowerCase()
      ? selectedLocation
      : findLocationByLabelOrId(trimmed);
    const destId = matched?.countryVisaId ?? 'dubai';
    const isDomestic = matched?.scope === 'Domestic' || (!matched && trimmed.length > 0);
    const effectiveService =
      selectedService === 'Visa Consultancy' && isDomestic && !matched?.countryVisaId
        ? 'Tour Packages'
        : selectedService;
    onStartInquiry(effectiveService, destId, trimmed || matched?.label, {
      origin: originInput.trim() || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      budget: showBudget && budget ? budget : undefined,
    });
  };

  const whatsappText = [
    `Hello Dreamy Destination! I am interested in ${selectedService}`,
    showRoute && originInput.trim()
      ? `from ${originInput.trim()} to ${destInput.trim() || 'TBD'}`
      : destInput.trim()
      ? `for ${destInput.trim()}`
      : '',
    startDate || endDate ? `(Dates: ${formatTravelDateRange(startDate, endDate)})` : '',
    showBudget && budget && budget !== 'custom' ? `(Budget: ${budget})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-x-clip bg-white pt-6 pb-12 lg:pt-8 lg:pb-16"
    >
      <div
        aria-hidden="true"
        className="luxury-dots-light pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6 lg:py-3">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: SMOOTH_EASE }}
                className="flex items-center gap-3 text-sm font-semibold text-[#A67B1F]"
              >
                <span aria-hidden="true" className="h-[1px] w-7 bg-[#C89B3C]" />
                <span>{BRAND.tagline}</span>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.04, ease: SMOOTH_EASE }}
                className="mt-4 font-display text-[clamp(2.25rem,3.85vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#0B192C]"
              >
                Visas, holidays, flights, and rail journeys under one trusted roof.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.08, ease: SMOOTH_EASE }}
                className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#475569]"
              >
                From Delhi across India & worldwide—Kashmir, Goa, Kerala, Rajasthan, Europe,
                Dubai, Maldives, Bali, and Japan—we plan domestic & international holidays, visas,
                flights, transfers, and travel insurance.
              </motion.p>
            </div>

            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: SMOOTH_EASE }}
              className="card-elevate-luxury relative z-20 mt-7 overflow-visible rounded-lg border border-[#E2E7EF] bg-white p-5 sm:p-6"
              aria-label="Quick travel inquiry starter"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-lg bg-gradient-to-r from-[#C89B3C] via-[#E5C158] to-transparent"
              />
              <div className="space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className={!showBudget && showRoute ? 'sm:col-span-2' : ''}>
                    <label
                      htmlFor="hero-service"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      What do you need?
                    </label>
                    <div className="relative">
                      <select
                        id="hero-service"
                        value={selectedService}
                        onChange={(e) => {
                          const nextService = e.target.value as ServiceType;
                          const resolved = resolveServiceSwitchDestination(
                            nextService,
                            destInput,
                            originInput
                          );
                          setSelectedService(nextService);
                          if (resolved.clearedIncompatible) {
                            setDestInput(resolved.destination);
                            setOriginInput(resolved.origin);
                            if (!resolved.destination) {
                              setSelectedLocation(null);
                            }
                          }
                        }}
                        className="h-11 w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-3.5 pr-9 text-sm font-medium text-[#0B192C] transition-colors hover:border-[#C89B3C] focus:border-[#0B192C] focus:outline-none"
                      >
                        {HERO_SERVICES.map((svc) => (
                          <option key={svc} value={svc}>
                            {svc}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {showBudget ? (
                    <div>
                      <label
                        htmlFor="hero-budget"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Budget / person
                      </label>
                      <div className="relative">
                        <select
                          id="hero-budget"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          className="h-11 w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-3.5 pr-9 text-sm font-medium text-[#0B192C] transition-colors hover:border-[#C89B3C] focus:border-[#0B192C] focus:outline-none"
                        >
                          {BUDGET_PRESETS.map((preset) => (
                            <option key={preset.value || 'flex'} value={preset.value}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  ) : !showRoute ? (
                    <div>
                      <label
                        htmlFor="hero-dest"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Destination (India or Abroad)
                      </label>
                      <LocationAutocomplete
                        id="hero-dest"
                        value={destInput}
                        onChange={(nextVal) => {
                          setDestInput(nextVal);
                          setSelectedLocation(null);
                        }}
                        onSelect={(loc) => {
                          setSelectedLocation(loc);
                          setDestInput(loc.label);
                        }}
                        placeholder="DEL, PUN, Goa, Dubai..."
                        ariaLabel="Search domestic or international destination"
                        visaOnly={selectedService === 'Visa Consultancy'}
                      />
                    </div>
                  ) : null}
                </div>

                {showRoute && (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="hero-origin"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {routeLabels.from}
                      </label>
                      <LocationAutocomplete
                        id="hero-origin"
                        value={originInput}
                        onChange={setOriginInput}
                        placeholder={routeLabels.fromPh}
                        ariaLabel={`Search ${routeLabels.from.toLowerCase()}`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="hero-dest"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {routeLabels.to}
                      </label>
                      <LocationAutocomplete
                        id="hero-dest"
                        value={destInput}
                        onChange={(nextVal) => {
                          setDestInput(nextVal);
                          setSelectedLocation(null);
                        }}
                        onSelect={(loc) => {
                          setSelectedLocation(loc);
                          setDestInput(loc.label);
                        }}
                        placeholder={routeLabels.toPh}
                        ariaLabel={`Search ${routeLabels.to.toLowerCase()}`}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="hero-start-date"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      Start Date
                    </label>
                    <input
                      id="hero-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setStartDate(next);
                        if (endDate && next && next > endDate) {
                          setEndDate(next);
                        }
                      }}
                      className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] transition-colors hover:border-[#C89B3C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hero-end-date"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      Return Date
                    </label>
                    <input
                      id="hero-end-date"
                      type="date"
                      min={startDate || undefined}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] transition-colors hover:border-[#C89B3C] focus:border-[#0B192C] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#0B192C] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-[background-color,transform] duration-150 hover:bg-[#142B47] active:scale-[0.98]"
                >
                  <span>Get Free Quote</span>
                  <ArrowRight
                    className="h-4 w-4 text-[#E5C158] transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                <a
                  href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                    `${whatsappText}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-sm font-medium text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:text-[#A67B1F]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                  WhatsApp {BRAND.phoneDisplay}
                </a>
              </div>
            </motion.form>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: SMOOTH_EASE }}
            className="group relative min-h-[340px] overflow-hidden rounded-lg bg-[#0B192C] shadow-[0_24px_60px_-28px_rgba(11,25,44,0.38)] lg:col-span-6 lg:min-h-[490px]"
          >
            <motion.div
              style={{ y: imageY }}
              className="absolute inset-0 -top-6 -bottom-6 transform-gpu"
            >
              <SafeImage
                src={HERO_IMAGE}
                alt="International first-class airport lounge overlooking aircraft at golden sunrise"
                fallbackTitle="Dreamy Destination"
                priority
                className="h-full w-full transform-gpu object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/14 to-[#0B192C]/10"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-[4px] border border-[#E5C158]/22"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
              <div className="flex flex-col gap-2 border-t border-[#E5C158]/45 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                <div>
                  <p className="text-xs font-medium text-[#E5C158]">
                    Delhi · Domestic & Global Travel Desk
                  </p>
                  <p className="mt-0.5 font-display text-[15px] font-medium leading-snug tracking-tight text-white sm:text-base">
                    Kashmir · Goa · Kerala · Rajasthan
                    <span className="block text-white/90">Dubai · Europe · Maldives · Japan</span>
                  </p>
                </div>
                <p className="font-mono text-[11px] tabular-nums text-white/85 whitespace-nowrap shrink-0">
                  28.6139° N · 77.2090° E
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14, ease: SMOOTH_EASE }}
          className="mt-8 grid grid-cols-2 gap-y-6 border-t border-b border-[#E2E7EF] py-6 lg:mt-10 lg:grid-cols-4 lg:gap-x-8"
        >
          <div>
            <p className="font-display text-3xl font-medium tracking-tight text-[#0B192C] tabular-nums">
              6 services
            </p>
            <p className="mt-1 text-sm text-[#475569]">Domestic & global tours, visas, flights & cabs</p>
          </div>
          <div className="lg:border-l lg:border-[#E2E7EF] lg:pl-8">
            <p className="font-display text-3xl font-medium tracking-tight text-[#0B192C] tabular-nums">
              India + 14
            </p>
            <p className="mt-1 text-sm text-[#475569]">All-India circuits & worldwide visa desks</p>
          </div>
          <div className="lg:border-l lg:border-[#E2E7EF] lg:pl-8">
            <p className="font-display text-3xl font-medium tracking-tight text-[#0B192C] tabular-nums">
              End-to-end
            </p>
            <p className="mt-1 text-sm text-[#475569]">Form filling, checklists & slot booking</p>
          </div>
          <div className="lg:border-l lg:border-[#E2E7EF] lg:pl-8">
            <a
              href="#journey"
              className="group block focus:outline-none"
            >
              <p className="inline-flex items-center gap-1.5 font-display text-3xl font-medium tracking-tight text-[#0B192C] transition-colors group-hover:text-[#A67B1F]">
                <span>3D Voyage</span>
                <ArrowRight
                  className="h-5 w-5 rotate-90 text-[#C89B3C] transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </p>
              <p className="mt-1 text-sm text-[#475569]">Scroll the live route from Delhi</p>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
