import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  BRAND,
  COUNTRIES,
  CustomerInquiry,
  DOORSTEP_PICKUP_FEE_INR,
  ProcessingSpeed,
  ServiceType,
  SPEED_CONFIG,
  TourPackage,
  VisaBooking,
} from '../data/visaData';
import {
  BookingFormValues,
  BUDGET_PRESETS,
  buildNewBookingRecord,
  calculateBookingQuote,
  formatINR,
  formatTravelDateRange,
  generateTrackingId,
  InquiryFormValues,
  isRouteService,
  resolveBudgetEstimate,
  resolveServiceSwitchDestination,
  TripPrefill,
  validateBookingForm,
  validateInquiryForm,
  ValidationErrors,
} from '../utils/bookingLogic';
import { LocationAutocomplete } from './LocationAutocomplete';

export interface InquiryModalProps {
  open: boolean;
  isAuthenticated: boolean;
  userEmail?: string | null;
  userName?: string | null;
  initialService: ServiceType;
  initialCountryId: string;
  initialDestinationLabel?: string | null;
  initialPackage: TourPackage | null;
  initialPrefill?: TripPrefill | null;
  existingBookingIds: string[];
  onClose: () => void;
  onRequestSignIn: (reason: string) => void;
  onConfirmBooking: (booking: VisaBooking) => Promise<void>;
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
  onTrackCreatedId: (trackingId: string) => void;
}

const MODAL_SERVICES: ServiceType[] = [
  'Visa Consultancy',
  'Tour Packages',
  'Flight Tickets',
  'Rail Europe',
  'Transfers',
  'Travel Insurance',
];

const VISA_STEPS = ['Route & Type', 'Speed', 'Traveler', 'Confirm'];

export function InquiryModal({
  open,
  isAuthenticated,
  userEmail,
  userName,
  initialService,
  initialCountryId,
  initialDestinationLabel,
  initialPackage,
  initialPrefill,
  existingBookingIds,
  onClose,
  onRequestSignIn,
  onConfirmBooking,
  onCreateInquiry,
  onTrackCreatedId,
}: InquiryModalProps) {
  const [serviceType, setServiceType] = useState<ServiceType>(initialService);
  const [submitting, setSubmitting] = useState(false);

  // Visa 4-step wizard state
  const [step, setStep] = useState(0);
  const [countryId, setCountryId] = useState(initialCountryId);
  const [optionId, setOptionId] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [speed, setSpeed] = useState<ProcessingSpeed>('standard');
  const [doorstepPickup, setDoorstepPickup] = useState(false);
  const [visaForm, setVisaForm] = useState<BookingFormValues>({
    travelerName: '',
    email: '',
    phone: '',
    passportNumber: '',
    travelDate: '',
    returnDate: '',
    notes: '',
  });
  const [visaErrors, setVisaErrors] = useState<ValidationErrors<BookingFormValues>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<VisaBooking | null>(null);

  // Non-visa service inquiry form state
  const [inqOrigin, setInqOrigin] = useState('');
  const [inqDestination, setInqDestination] = useState('');
  const [inqTripMeta, setInqTripMeta] = useState('');
  const [inqDate, setInqDate] = useState('');
  const [inqEndDate, setInqEndDate] = useState('');
  const [inqBudget, setInqBudget] = useState('');
  const [inqCustomBudget, setInqCustomBudget] = useState('');
  const [inqTravelers, setInqTravelers] = useState(2);
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqNotes, setInqNotes] = useState('');
  const [packageAutoMeta, setPackageAutoMeta] = useState('');
  const [packageAutoNotes, setPackageAutoNotes] = useState('');
  const [clearedDestinationNotice, setClearedDestinationNotice] = useState(false);
  const [inqErrors, setInqErrors] = useState<ValidationErrors<InquiryFormValues>>({});
  const [confirmedInquiry, setConfirmedInquiry] = useState<CustomerInquiry | null>(null);

  // Reset modal state whenever opened
  useEffect(() => {
    if (!open) return;
    setServiceType(initialService === 'General Inquiry' ? 'Visa Consultancy' : initialService);
    setConfirmedBooking(null);
    setConfirmedInquiry(null);
    setVisaErrors({});
    setInqErrors({});
    setClearedDestinationNotice(false);
    setStep(0);

    const matchedCountry =
      COUNTRIES.find((c) => c.id === initialCountryId) ?? COUNTRIES[0];
    setCountryId(matchedCountry.id);
    setOptionId(matchedCountry.options[0].id);
    setTravelers(1);
    setSpeed('standard');
    setDoorstepPickup(false);

    setInqDate(initialPrefill?.startDate ?? '');
    setInqEndDate(initialPrefill?.endDate ?? '');
    setInqBudget(initialPrefill?.budget ?? '');
    setInqCustomBudget('');
    setVisaForm((prev) => ({
      ...prev,
      travelDate: initialPrefill?.startDate ?? prev.travelDate,
      returnDate: initialPrefill?.endDate ?? '',
    }));

    if (initialPackage) {
      const autoMeta = `${initialPackage.title} (${initialPackage.duration})`;
      const autoNotes = `Interested in "${initialPackage.title}" starting at ${formatINR(
        initialPackage.priceINR
      )} per person.`;
      setServiceType('Tour Packages');
      setInqOrigin(initialPrefill?.origin ?? '');
      setInqDestination(initialPackage.destination);
      setInqTripMeta(autoMeta);
      setInqNotes(autoNotes);
      setPackageAutoMeta(autoMeta);
      setPackageAutoNotes(autoNotes);
    } else {
      setInqOrigin(initialPrefill?.origin ?? '');
      setInqDestination(initialDestinationLabel?.trim() || matchedCountry.name);
      setInqTripMeta('');
      setInqNotes('');
      setPackageAutoMeta('');
      setPackageAutoNotes('');
    }
    if (userName) {
      setInqName((prev) => prev || userName);
      setVisaForm((prev) => ({ ...prev, travelerName: prev.travelerName || userName }));
    }
    if (userEmail) {
      setInqEmail((prev) => prev || userEmail);
      setVisaForm((prev) => ({ ...prev, email: prev.email || userEmail }));
    }
  }, [open, initialService, initialCountryId, initialDestinationLabel, initialPackage, initialPrefill, userEmail, userName]);

  // Lock background scroll & Escape close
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

  const selectedCountry = useMemo(
    () => COUNTRIES.find((c) => c.id === countryId) ?? COUNTRIES[0],
    [countryId]
  );

  const selectedOption = useMemo(
    () =>
      selectedCountry.options.find((o) => o.id === optionId) ?? selectedCountry.options[0],
    [selectedCountry, optionId]
  );

  // Sync valid speed when changing visa option
  useEffect(() => {
    if (speed === 'urgent' && !selectedOption.urgentAvailable) {
      setSpeed(selectedOption.expressAvailable ? 'express' : 'standard');
    } else if (speed === 'express' && !selectedOption.expressAvailable) {
      setSpeed('standard');
    }
  }, [selectedOption, speed]);

  const quote = useMemo(
    () =>
      calculateBookingQuote({
        option: selectedOption,
        speed,
        travelers,
        doorstepPickup,
      }),
    [selectedOption, speed, travelers, doorstepPickup]
  );

  const handleCountryChange = (nextId: string) => {
    const prevCountry = COUNTRIES.find((c) => c.id === countryId);
    setCountryId(nextId);
    const nextCountry = COUNTRIES.find((c) => c.id === nextId) ?? COUNTRIES[0];
    setOptionId(nextCountry.options[0].id);
    const currentDest = inqDestination.trim().toLowerCase();
    const matchesKnownVisaCountry =
      !currentDest ||
      (prevCountry && currentDest === prevCountry.name.toLowerCase()) ||
      COUNTRIES.some((c) => c.name.toLowerCase() === currentDest);
    if (matchesKnownVisaCountry) {
      setInqDestination(nextCountry.name);
    }
    setClearedDestinationNotice(false);
  };

  const handleVisaNext = () => {
    if (step === 2) {
      const nextErrors = validateBookingForm(visaForm);
      setVisaErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleVisaConfirm = async () => {
    const nextErrors = validateBookingForm(visaForm);
    setVisaErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStep(2);
      return;
    }
    if (!isAuthenticated) {
      onRequestSignIn(
        'Please sign in with Google to submit your visa request and track updates in My Trips.'
      );
      return;
    }
    const trackingId = generateTrackingId(existingBookingIds, 'DD');
    const visaNotesWithReturn = [
      visaForm.returnDate ? `Return date: ${visaForm.returnDate}` : '',
      visaForm.notes.trim(),
    ]
      .filter(Boolean)
      .join(' · ');
    const booking = buildNewBookingRecord({
      trackingId,
      country: selectedCountry,
      option: selectedOption,
      speed,
      travelers,
      doorstepPickup,
      form: { ...visaForm, notes: visaNotesWithReturn },
    });
    setSubmitting(true);
    try {
      await onConfirmBooking(booking);
      setConfirmedBooking(booking);
    } finally {
      setSubmitting(false);
    }
  };

  const budgetEstimate = useMemo(
    () => resolveBudgetEstimate(inqBudget, inqCustomBudget, inqTravelers),
    [inqBudget, inqCustomBudget, inqTravelers]
  );

  const showBudget = serviceType !== 'Flight Tickets';

  const handleServiceInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const showOrigin = isRouteService(serviceType);
    const routePrefix =
      showOrigin && (inqOrigin.trim() || inqDestination.trim())
        ? `Route: ${inqOrigin.trim() || 'TBD'} → ${inqDestination.trim() || 'TBD'}`
        : '';
    const budgetPrefix =
      showBudget && budgetEstimate.label ? `Budget: ${budgetEstimate.label}` : '';
    const messageCombined = [
      routePrefix,
      budgetPrefix,
      inqTripMeta.trim(),
      inqNotes.trim(),
    ]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 1000);
    const validation = validateInquiryForm({
      name: inqName,
      email: inqEmail,
      phone: inqPhone,
      service: serviceType,
      origin: inqOrigin,
      destination: inqDestination,
      travelDate: inqDate,
      endDate: inqEndDate,
      budget: showBudget ? inqBudget : undefined,
      travelers: inqTravelers,
      message: messageCombined,
    });
    setInqErrors(validation);
    if (Object.keys(validation).length > 0) return;

    if (!isAuthenticated) {
      onRequestSignIn(
        'Please sign in with Google to send your inquiry and view replies in My Trips.'
      );
      return;
    }

    const packageEstimate =
      initialPackage && serviceType === 'Tour Packages'
        ? Math.min(50000000, initialPackage.priceINR * Math.max(1, inqTravelers))
        : undefined;
    const estimatedINR = showBudget
      ? budgetEstimate.estimatedINR ?? packageEstimate
      : undefined;
    const formattedDateRange = formatTravelDateRange(inqDate, inqEndDate);

    setSubmitting(true);
    try {
      const created = await onCreateInquiry({
        serviceType,
        destination: inqDestination.trim() || 'To be finalized',
        customerName: inqName.trim(),
        email: inqEmail.trim(),
        phone: inqPhone.trim(),
        travelDate: formattedDateRange,
        travelers: Math.max(1, inqTravelers),
        details: messageCombined,
        estimatedINR,
      });
      if (created) {
        setConfirmedInquiry(created);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getServiceMetaPlaceholder = (svc: ServiceType): { label: string; placeholder: string } => {
    switch (svc) {
      case 'Flight Tickets':
        return {
          label: 'Sector & trip type',
          placeholder: 'e.g. DEL → DXB Round-Trip, Economy, flexible dates',
        };
      case 'Rail Europe':
        return {
          label: 'Rail pass or route',
          placeholder: 'e.g. Eurail Global Pass or Paris → Zurich → Milan',
        };
      case 'Transfers':
        return {
          label: 'Pickup & drop details',
          placeholder: 'e.g. IGI Airport T3 pickup to South Delhi / Chauffeur sedan',
        };
      case 'Travel Insurance':
        return {
          label: 'Coverage plan',
          placeholder: 'e.g. Schengen €30,000+ / Family / Student / Multi-Trip',
        };
      default:
        return {
          label: 'Preferred package or hotel tier',
          placeholder: 'e.g. 5 Nights Honeymoon, 4-Star resort + transfers',
        };
    }
  };

  const metaField = getServiceMetaPlaceholder(serviceType);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B192C]/55"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl will-change-transform"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E7EF] px-6 py-5">
              <div>
                <p className="text-xs font-semibold text-[#A67B1F]">
                  {BRAND.name} · Personalized Desk
                </p>
                <h2
                  id="inquiry-modal-title"
                  className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B192C]"
                >
                  {confirmedBooking
                    ? 'Visa file registered'
                    : confirmedInquiry
                    ? 'Inquiry received'
                    : 'Plan your journey'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F4F8] hover:text-[#0B192C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Service Selector Tabs (only before confirmation) */}
            {!confirmedBooking && !confirmedInquiry && (
              <div className="border-b border-[#E2E7EF] bg-[#F8F9FB] px-6 py-2.5">
                <div
                  role="tablist"
                  aria-label="Select travel service"
                  className="flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5"
                >
                  {MODAL_SERVICES.map((svc) => {
                    const active = svc === serviceType;
                    return (
                      <button
                        key={svc}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          const resolved = resolveServiceSwitchDestination(
                            svc,
                            inqDestination,
                            inqOrigin
                          );
                          setServiceType(svc);
                          setVisaErrors({});
                          setInqErrors({});
                          if (resolved.clearedIncompatible) {
                            setInqDestination(resolved.destination);
                            setInqOrigin(resolved.origin);
                            setClearedDestinationNotice(true);
                          } else {
                            setClearedDestinationNotice(false);
                          }
                          if (svc !== 'Tour Packages') {
                            if (packageAutoMeta && inqTripMeta === packageAutoMeta) {
                              setInqTripMeta('');
                            }
                            if (packageAutoNotes && inqNotes === packageAutoNotes) {
                              setInqNotes('');
                            }
                          } else if (initialPackage && !inqTripMeta) {
                            setInqTripMeta(packageAutoMeta);
                            if (!inqNotes) setInqNotes(packageAutoNotes);
                          }
                        }}
                        className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-[#0B192C] text-[#E5C158]'
                            : 'text-[#475569] hover:bg-white hover:text-[#0B192C]'
                        }`}
                      >
                        {svc}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {confirmedBooking ? (
                <div className="space-y-6" data-testid="modal-visa-confirmation">
                  <div className="rounded-lg border border-[#C89B3C]/50 bg-[#F8F9FB] p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#0B192C]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#A67B1F]">
                          {confirmedBooking.trackingId}
                        </p>
                        <p className="mt-1 font-display text-xl font-medium text-[#0B192C]">
                          {confirmedBooking.countryName} — {confirmedBooking.visaLabel}
                        </p>
                        <p className="mt-1.5 text-sm text-[#475569]">
                          Logged for {confirmedBooking.travelerName} ({confirmedBooking.travelers}{' '}
                          {confirmedBooking.travelers === 1 ? 'traveler' : 'travelers'}). Our Sawda
                          Colony desk will contact {confirmedBooking.phone} to complete payment &
                          documents.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E7EF] pt-4 text-xs text-[#475569]">
                      <span>{confirmedBooking.expectedDispatch}</span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#0B192C]">
                        Est. Total: {formatINR(confirmedBooking.totalINR)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        const id = confirmedBooking.trackingId;
                        onClose();
                        onTrackCreatedId(id);
                      }}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#142B47]"
                    >
                      Track Reference
                      <ArrowRight className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                    </button>
                    <a
                      href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                        `Hello Dreamy Destination! Visa Ref ${confirmedBooking.trackingId} for ${confirmedBooking.countryName} (${confirmedBooking.visaLabel}), ${confirmedBooking.travelers} traveler(s), est. ${formatINR(
                          confirmedBooking.totalINR
                        )}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md border border-[#C89B3C] px-5 py-2.5 text-sm font-semibold text-[#0B192C] hover:bg-[#FBF6E8]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                      Send on WhatsApp
                    </a>
                  </div>
                </div>
              ) : confirmedInquiry ? (
                <div className="space-y-6" data-testid="modal-inquiry-confirmation">
                  <div className="rounded-lg border border-[#C89B3C]/50 bg-[#F8F9FB] p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#0B192C]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#A67B1F]">
                          {confirmedInquiry.id}
                        </p>
                        <p className="mt-1 font-display text-xl font-medium text-[#0B192C]">
                          {confirmedInquiry.serviceType} — {confirmedInquiry.destination}
                        </p>
                        <p className="mt-1.5 text-sm text-[#475569]">
                          Thank you, {confirmedInquiry.customerName}. Your inquiry is saved in our
                          customer desk. Our advisor will reach out to {confirmedInquiry.phone}{' '}
                          shortly with confirmed pricing.
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EF] pt-4 text-xs">
                      <span className="text-[#475569]">
                        Dates: <strong className="font-medium text-[#0B192C]">{confirmedInquiry.travelDate}</strong> ·{' '}
                        {confirmedInquiry.travelers} traveler{confirmedInquiry.travelers > 1 ? 's' : ''}
                      </span>
                      {confirmedInquiry.estimatedINR ? (
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#0B192C]">
                          Est. {formatINR(confirmedInquiry.estimatedINR)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <a
                      href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                        `Hello Dreamy Destination! Ref ${confirmedInquiry.id}: ${confirmedInquiry.serviceType} for ${confirmedInquiry.destination} (${confirmedInquiry.travelers} traveler(s), date: ${confirmedInquiry.travelDate}). ${confirmedInquiry.details}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0B192C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#142B47]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                      Continue on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#CBD5E1] px-6 py-2.5 text-sm font-medium text-[#0B192C] hover:bg-[#F1F4F8]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : serviceType === 'Visa Consultancy' ? (
                /* 4-Step Visa Quote & Registration Wizard */
                <div>
                  <ol className="mb-6 flex items-center justify-between gap-2 border-b border-[#EEF1F6] pb-4">
                    {VISA_STEPS.map((label, idx) => {
                      const done = idx < step;
                      const current = idx === step;
                      return (
                        <li
                          key={label}
                          className="flex flex-1 items-center gap-2 text-xs font-medium"
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] tabular-nums ${
                              done
                                ? 'bg-[#C89B3C] text-[#0B192C]'
                                : current
                                ? 'bg-[#0B192C] text-[#E5C158]'
                                : 'bg-[#EEF1F6] text-[#64748B]'
                            }`}
                          >
                            {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                          </span>
                          <span
                            className={`hidden sm:inline ${
                              current || done ? 'text-[#0B192C]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>

                  {step === 0 && (
                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="visa-country"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Destination country
                        </label>
                        <div className="relative">
                          <select
                            id="visa-country"
                            value={countryId}
                            onChange={(e) => handleCountryChange(e.target.value)}
                            className="h-11 w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-3.5 pr-9 text-sm font-medium text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          >
                            {COUNTRIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({c.processingMode})
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-medium text-[#475569]">Select visa category</p>
                        <div className="space-y-2.5">
                          {selectedCountry.options.map((opt) => {
                            const selected = opt.id === selectedOption.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setOptionId(opt.id)}
                                className={`flex w-full items-start justify-between gap-4 rounded-lg border p-4 text-left transition-colors ${
                                  selected
                                    ? 'border-[#0B192C] bg-[#F8F9FB]'
                                    : 'border-[#E2E7EF] hover:border-[#C89B3C]'
                                }`}
                              >
                                <div>
                                  <p className="text-sm font-semibold text-[#0B192C]">{opt.label}</p>
                                  <p className="mt-0.5 text-xs text-[#64748B]">
                                    {opt.entryType} · Stay {opt.stayDuration} · {opt.standardDays}
                                  </p>
                                </div>
                                <p className="font-mono text-sm font-semibold tabular-nums text-[#0B192C] whitespace-nowrap shrink-0">
                                  {formatINR(opt.embassyFeeINR + opt.serviceFeeINR)}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-[#0B192C]">Number of travelers</p>
                          <p className="text-xs text-[#64748B]">Maximum 12 applicants per file</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                            aria-label="Decrease travelers"
                            className="h-9 w-9 rounded-md border border-[#CBD5E1] bg-white font-mono text-base text-[#0B192C] hover:border-[#0B192C]"
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums text-[#0B192C]">
                            {travelers}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTravelers((t) => Math.min(12, t + 1))}
                            aria-label="Increase travelers"
                            className="h-9 w-9 rounded-md border border-[#CBD5E1] bg-white font-mono text-base text-[#0B192C] hover:border-[#0B192C]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <p className="mb-2 text-xs font-medium text-[#475569]">
                          Choose processing priority
                        </p>
                        <div className="space-y-2.5">
                          {(['standard', 'express', 'urgent'] as ProcessingSpeed[]).map((spd) => {
                            const cfg = SPEED_CONFIG[spd];
                            const disabled =
                              (spd === 'express' && !selectedOption.expressAvailable) ||
                              (spd === 'urgent' && !selectedOption.urgentAvailable);
                            const selected = speed === spd;
                            return (
                              <button
                                key={spd}
                                type="button"
                                disabled={disabled}
                                onClick={() => setSpeed(spd)}
                                className={`flex w-full items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors ${
                                  disabled
                                    ? 'cursor-not-allowed border-[#EEF1F6] bg-[#F8F9FB] opacity-50'
                                    : selected
                                    ? 'border-[#0B192C] bg-[#F8F9FB]'
                                    : 'border-[#E2E7EF] hover:border-[#C89B3C]'
                                }`}
                              >
                                <div>
                                  <p className="text-sm font-semibold text-[#0B192C]">
                                    {cfg.label}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#64748B]">
                                    {disabled ? 'Unavailable for this embassy lane' : cfg.subtitle}
                                  </p>
                                </div>
                                <p className="font-mono text-xs font-semibold tabular-nums text-[#A67B1F] whitespace-nowrap shrink-0">
                                  {cfg.surchargePerTravelerINR === 0
                                    ? 'Included'
                                    : `+${formatINR(cfg.surchargePerTravelerINR)}/pax`}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-[#E2E7EF] p-4">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={doorstepPickup}
                            onChange={(e) => setDoorstepPickup(e.target.checked)}
                            className="mt-1 h-4 w-4 accent-[#0B192C]"
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#0B192C]">
                              Delhi doorstep document pickup & return
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              Tamper-evident courier across Delhi NCR for original passports
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#0B192C] whitespace-nowrap shrink-0">
                          +{formatINR(DOORSTEP_PICKUP_FEE_INR)}
                        </span>
                      </label>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="visa-name"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Lead traveler full name (as on passport)
                        </label>
                        <input
                          id="visa-name"
                          type="text"
                          value={visaForm.travelerName}
                          onChange={(e) => {
                            setVisaForm((f) => ({ ...f, travelerName: e.target.value }));
                            if (visaErrors.travelerName)
                              setVisaErrors((err) => ({ ...err, travelerName: undefined }));
                          }}
                          className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          placeholder="e.g. Rohan Malhotra"
                        />
                        {visaErrors.travelerName && (
                          <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                            {visaErrors.travelerName}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="visa-email"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            Email address
                          </label>
                          <input
                            id="visa-email"
                            type="email"
                            value={visaForm.email}
                            onChange={(e) => {
                              setVisaForm((f) => ({ ...f, email: e.target.value }));
                              if (visaErrors.email)
                                setVisaErrors((err) => ({ ...err, email: undefined }));
                            }}
                            className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                            placeholder="you@email.com"
                          />
                          {visaErrors.email && (
                            <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                              {visaErrors.email}
                            </p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="visa-phone"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            Phone / WhatsApp
                          </label>
                          <input
                            id="visa-phone"
                            type="tel"
                            value={visaForm.phone}
                            onChange={(e) => {
                              setVisaForm((f) => ({ ...f, phone: e.target.value }));
                              if (visaErrors.phone)
                                setVisaErrors((err) => ({ ...err, phone: undefined }));
                            }}
                            className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                            placeholder="+91 98XXX XXXXX"
                          />
                          {visaErrors.phone && (
                            <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                              {visaErrors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="visa-passport"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Passport number
                        </label>
                        <input
                          id="visa-passport"
                          type="text"
                          value={visaForm.passportNumber}
                          onChange={(e) => {
                            setVisaForm((f) => ({ ...f, passportNumber: e.target.value }));
                            if (visaErrors.passportNumber)
                              setVisaErrors((err) => ({ ...err, passportNumber: undefined }));
                          }}
                          className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 font-mono text-sm uppercase text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          placeholder="Z1234567"
                        />
                        {visaErrors.passportNumber && (
                          <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                            {visaErrors.passportNumber}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="visa-date"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            Departure date
                          </label>
                          <input
                            id="visa-date"
                            type="date"
                            value={visaForm.travelDate}
                            onChange={(e) => {
                              const next = e.target.value;
                              setVisaForm((f) => ({
                                ...f,
                                travelDate: next,
                                returnDate: f.returnDate && next && next > f.returnDate ? next : f.returnDate,
                              }));
                              if (visaErrors.travelDate)
                                setVisaErrors((err) => ({ ...err, travelDate: undefined }));
                            }}
                            className="h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                          {visaErrors.travelDate && (
                            <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                              {visaErrors.travelDate}
                            </p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="visa-return-date"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            Return date (optional)
                          </label>
                          <input
                            id="visa-return-date"
                            type="date"
                            min={visaForm.travelDate || undefined}
                            value={visaForm.returnDate ?? ''}
                            onChange={(e) => {
                              setVisaForm((f) => ({ ...f, returnDate: e.target.value }));
                              if (visaErrors.returnDate)
                                setVisaErrors((err) => ({ ...err, returnDate: undefined }));
                            }}
                            className="h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          />
                          {visaErrors.returnDate && (
                            <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                              {visaErrors.returnDate}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="visa-notes"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Notes (optional)
                        </label>
                        <textarea
                          id="visa-notes"
                          rows={2}
                          value={visaForm.notes}
                          onChange={(e) => setVisaForm((f) => ({ ...f, notes: e.target.value }))}
                          className="w-full rounded-md border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                          placeholder="Previous visa refusal, group travel, or urgent flight..."
                        />
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-5">
                      <div className="rounded-lg border border-[#E2E7EF] bg-[#F8F9FB] p-5">
                        <p className="text-xs font-semibold text-[#A67B1F]">
                          Indicative Cost Breakdown
                        </p>
                        <p className="mt-1 font-display text-lg font-medium text-[#0B192C]">
                          {selectedCountry.name} — {selectedOption.label}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {visaForm.travelerName} · {quote.travelers}{' '}
                          {quote.travelers === 1 ? 'traveler' : 'travelers'} ·{' '}
                          {SPEED_CONFIG[speed].label}
                        </p>

                        <dl className="mt-4 space-y-2 border-t border-[#E2E7EF] pt-4 text-sm">
                          <div className="flex justify-between">
                            <dt className="text-[#475569]">Embassy / gov fees (GST exempt)</dt>
                            <dd className="font-mono tabular-nums text-[#0B192C]">
                              {formatINR(quote.embassyFeeTotal)}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-[#475569]">Consultancy & filing fee</dt>
                            <dd className="font-mono tabular-nums text-[#0B192C]">
                              {formatINR(quote.serviceFeeTotal)}
                            </dd>
                          </div>
                          {quote.speedSurchargeTotal > 0 && (
                            <div className="flex justify-between">
                              <dt className="text-[#475569]">Priority speed surcharge</dt>
                              <dd className="font-mono tabular-nums text-[#0B192C]">
                                {formatINR(quote.speedSurchargeTotal)}
                              </dd>
                            </div>
                          )}
                          {quote.doorstepPickupFee > 0 && (
                            <div className="flex justify-between">
                              <dt className="text-[#475569]">Doorstep document pickup</dt>
                              <dd className="font-mono tabular-nums text-[#0B192C]">
                                {formatINR(quote.doorstepPickupFee)}
                              </dd>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <dt className="text-[#475569]">GST (18% on service fees)</dt>
                            <dd className="font-mono tabular-nums text-[#0B192C]">
                              {formatINR(quote.gstAmount)}
                            </dd>
                          </div>
                          <div className="flex justify-between border-t border-[#CBD5E1] pt-3 text-base font-semibold text-[#0B192C]">
                            <dt>Estimated Total</dt>
                            <dd className="font-mono tabular-nums">
                              {formatINR(quote.grandTotal)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                      <p className="text-xs leading-relaxed text-[#64748B]">
                        No online payment is charged now. Submitting logs your reference ID so our
                        Delhi desk can review documents and confirm final embassy fees.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Dedicated Inquiry Form for Tours, Flights, Rail Europe, Transfers & Insurance */
                <form
                  id="service-inquiry-form"
                  onSubmit={handleServiceInquirySubmit}
                  noValidate
                  className="space-y-4"
                >
                  {initialPackage && serviceType === 'Tour Packages' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C89B3C]/45 bg-[#FBF6E8]/60 px-4 py-3 text-xs">
                      <span className="font-medium text-[#0B192C]">
                        Selected package: {initialPackage.title} ({initialPackage.duration})
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#A67B1F]">
                        {formatINR(initialPackage.priceINR)} / person
                      </span>
                    </div>
                  )}

                  {isRouteService(serviceType) ? (
                    <div className="space-y-2">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="modal-origin"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            {serviceType === 'Flight Tickets'
                              ? 'From (City / Airport)'
                              : serviceType === 'Rail Europe'
                              ? 'From (Station / City)'
                              : serviceType === 'Transfers'
                              ? 'Pickup Location (City / Area)'
                              : 'Leaving From (City / Airport)'}
                          </label>
                          <LocationAutocomplete
                            id="modal-origin"
                            value={inqOrigin}
                            onChange={(val) => {
                              setInqOrigin(val);
                              if (clearedDestinationNotice) setClearedDestinationNotice(false);
                            }}
                            placeholder={
                              serviceType === 'Rail Europe'
                                ? 'Paris, London, Zurich...'
                                : serviceType === 'Transfers'
                                ? 'IGI Airport T3, Sawda Colony...'
                                : 'DEL, BOM, Punjab, Gurugram...'
                            }
                            ariaLabel="Search origin city, area or airport"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="modal-dest"
                            className="mb-1.5 block text-xs font-medium text-[#475569]"
                          >
                            {serviceType === 'Flight Tickets'
                              ? 'To (City / Airport)'
                              : serviceType === 'Rail Europe'
                              ? 'To (Station / City)'
                              : serviceType === 'Transfers'
                              ? 'Drop Location (City / Area)'
                              : 'Going To (Destination)'}
                          </label>
                          <LocationAutocomplete
                            id="modal-dest"
                            value={inqDestination}
                            onChange={(val) => {
                              setInqDestination(val);
                              if (clearedDestinationNotice) setClearedDestinationNotice(false);
                            }}
                            placeholder={
                              serviceType === 'Rail Europe'
                                ? 'Zurich, Milan, Interlaken...'
                                : serviceType === 'Transfers'
                                ? 'South Delhi, Noida, Gurugram...'
                                : 'DEL, PUN, Goa, Kerala, Dubai...'
                            }
                            ariaLabel="Search domestic or international destination"
                          />
                        </div>
                      </div>
                      {clearedDestinationNotice && serviceType === 'Rail Europe' && (
                        <p
                          role="status"
                          className="text-xs font-medium text-[#A67B1F]"
                        >
                          Cleared non-European location for Rail Europe. Please choose European cities or stations.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="modal-dest"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Destination (India or Abroad)
                      </label>
                      <LocationAutocomplete
                        id="modal-dest"
                        value={inqDestination}
                        onChange={setInqDestination}
                        placeholder="Europe, Dubai, USA, UK, Singapore..."
                        ariaLabel="Search domestic or international destination"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="modal-date"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {serviceType === 'Flight Tickets' || serviceType === 'Rail Europe'
                          ? 'Departure Date'
                          : serviceType === 'Transfers'
                          ? 'Pickup Date'
                          : serviceType === 'Travel Insurance'
                          ? 'Coverage Start'
                          : 'Trip Start Date'}
                      </label>
                      <input
                        id="modal-date"
                        type="date"
                        value={inqDate}
                        onChange={(e) => {
                          const next = e.target.value;
                          setInqDate(next);
                          if (inqEndDate && next && next > inqEndDate) {
                            setInqEndDate(next);
                          }
                          if (inqErrors.endDate)
                            setInqErrors((err) => ({ ...err, endDate: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-end-date"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {serviceType === 'Transfers'
                          ? 'Return Date (optional)'
                          : serviceType === 'Travel Insurance'
                          ? 'Coverage End'
                          : 'Return / End Date'}
                      </label>
                      <input
                        id="modal-end-date"
                        type="date"
                        min={inqDate || undefined}
                        value={inqEndDate}
                        onChange={(e) => {
                          setInqEndDate(e.target.value);
                          if (inqErrors.endDate)
                            setInqErrors((err) => ({ ...err, endDate: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                      {inqErrors.endDate && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {inqErrors.endDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-meta"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      {metaField.label}
                    </label>
                    <input
                      id="modal-meta"
                      type="text"
                      value={inqTripMeta}
                      onChange={(e) => setInqTripMeta(e.target.value)}
                      className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      placeholder={metaField.placeholder}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className={!showBudget ? 'sm:col-span-2' : ''}>
                      <label
                        htmlFor="modal-pax"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Travelers
                      </label>
                      <input
                        id="modal-pax"
                        type="number"
                        min={1}
                        max={50}
                        value={inqTravelers}
                        onChange={(e) => setInqTravelers(Math.max(1, Number(e.target.value) || 1))}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 font-mono text-sm tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    {showBudget && (
                      <div>
                        <label
                          htmlFor="modal-budget"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Estimated Budget (per person)
                        </label>
                        <div className="relative">
                          <select
                            id="modal-budget"
                            value={inqBudget}
                            onChange={(e) => {
                              setInqBudget(e.target.value);
                              if (e.target.value !== 'custom') setInqCustomBudget('');
                            }}
                            className="h-11 w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-3.5 pr-9 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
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
                    )}
                  </div>

                  {showBudget && inqBudget === 'custom' && (
                    <div>
                      <label
                        htmlFor="modal-custom-budget"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Custom Budget per Person (₹)
                      </label>
                      <input
                        id="modal-custom-budget"
                        type="number"
                        min={1000}
                        step={500}
                        value={inqCustomBudget}
                        onChange={(e) => setInqCustomBudget(e.target.value)}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 font-mono text-sm tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="e.g. 45000"
                      />
                      {budgetEstimate.estimatedINR ? (
                        <p className="mt-1 text-xs font-medium text-[#A67B1F]">
                          Approx. total for {Math.max(1, inqTravelers)} traveler
                          {inqTravelers > 1 ? 's' : ''}: {formatINR(budgetEstimate.estimatedINR)}
                        </p>
                      ) : null}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="modal-name"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Full name
                      </label>
                      <input
                        id="modal-name"
                        type="text"
                        value={inqName}
                        onChange={(e) => {
                          setInqName(e.target.value);
                          if (inqErrors.name) setInqErrors((err) => ({ ...err, name: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="Your name"
                      />
                      {inqErrors.name && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {inqErrors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="modal-phone"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="modal-phone"
                        type="tel"
                        value={inqPhone}
                        onChange={(e) => {
                          setInqPhone(e.target.value);
                          if (inqErrors.phone)
                            setInqErrors((err) => ({ ...err, phone: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="+91 98XXX XXXXX"
                      />
                      {inqErrors.phone && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {inqErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-email"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      Email address
                    </label>
                    <input
                      id="modal-email"
                      type="email"
                      value={inqEmail}
                      onChange={(e) => {
                        setInqEmail(e.target.value);
                        if (inqErrors.email) setInqErrors((err) => ({ ...err, email: undefined }));
                      }}
                      className="h-11 w-full rounded-md border border-[#CBD5E1] px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      placeholder="you@email.com"
                    />
                    {inqErrors.email && (
                      <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                        {inqErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-notes"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      Requirements & notes
                    </label>
                    <textarea
                      id="modal-notes"
                      rows={3}
                      value={inqNotes}
                      onChange={(e) => {
                        setInqNotes(e.target.value);
                        if (inqErrors.message)
                          setInqErrors((err) => ({ ...err, message: undefined }));
                      }}
                      className="w-full rounded-md border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      placeholder="Share your budget, hotel preference, baggage needs, or special requests..."
                    />
                    {inqErrors.message && (
                      <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                        {inqErrors.message}
                      </p>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Footer Controls */}
            {!confirmedBooking && !confirmedInquiry && (
              <div className="flex items-center justify-between gap-4 border-t border-[#E2E7EF] bg-[#F8F9FB] px-6 py-4">
                {serviceType === 'Visa Consultancy' ? (
                  <>
                    <div>
                      <p className="text-[11px] text-[#64748B]">Est. total incl. GST on fees</p>
                      <p className="font-mono text-base font-semibold tabular-nums text-[#0B192C]">
                        {formatINR(quote.grandTotal)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {step > 0 && (
                        <button
                          type="button"
                          onClick={() => setStep((s) => s - 1)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0B192C] hover:bg-[#F1F4F8]"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          Back
                        </button>
                      )}
                      {step < 3 ? (
                        <button
                          type="button"
                          onClick={handleVisaNext}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[#0B192C] px-5 py-2 text-sm font-medium text-white hover:bg-[#142B47]"
                        >
                          Continue
                          <ArrowRight className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleVisaConfirm}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[#C89B3C] px-5 py-2 text-sm font-semibold text-[#0B192C] hover:bg-[#E5C158] disabled:opacity-60"
                        >
                          {submitting
                            ? 'Saving…'
                            : isAuthenticated
                            ? 'Confirm Inquiry'
                            : 'Sign In & Confirm'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-[#64748B]">
                      {isAuthenticated
                        ? 'Linked privately to your account & sent to our Delhi desk.'
                        : 'Sign in with Google when submitting to track your inquiry.'}
                    </p>
                    <button
                      type="submit"
                      form="service-inquiry-form"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0B192C] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#142B47] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Submitting…'
                        : isAuthenticated
                        ? 'Submit Inquiry'
                        : 'Sign In & Submit'}
                      <ArrowRight className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
