import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  BRAND,
  CustomerInquiry,
  OFFICE_IMAGE,
  ServiceType,
  TESTIMONIALS,
} from '../data/visaData';
import {
  BUDGET_PRESETS,
  formatINR,
  formatTravelDateRange,
  InquiryFormValues,
  isRouteService,
  resolveBudgetEstimate,
  resolveServiceSwitchDestination,
  validateInquiryForm,
  ValidationErrors,
} from '../utils/bookingLogic';
import { LocationAutocomplete } from './LocationAutocomplete';
import { SafeImage } from './SafeImage';
import { EditorialReveal } from './EditorialReveal';

interface OfficesAndTrustSectionProps {
  isAuthenticated: boolean;
  userEmail?: string | null;
  userName?: string | null;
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
}

const SERVICE_OPTIONS: ServiceType[] = [
  'Visa Consultancy',
  'Tour Packages',
  'Flight Tickets',
  'Rail Europe',
  'Transfers',
  'Travel Insurance',
  'General Inquiry',
];

function getContactRouteLabels(service: string): { from: string; to: string; fromPh: string; toPh: string } {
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
        to: 'Going To (Destination)',
        fromPh: 'DEL, Mumbai, Punjab...',
        toPh: 'Goa, Kashmir, Dubai...',
      };
  }
}

export function OfficesAndTrustSection({
  isAuthenticated,
  userEmail,
  userName,
  onRequestSignIn,
  onCreateInquiry,
}: OfficesAndTrustSectionProps) {
  const [form, setForm] = useState<InquiryFormValues>({
    name: '',
    email: '',
    phone: '',
    service: 'Tour Packages',
    origin: '',
    destination: '',
    travelDate: '',
    endDate: '',
    budget: '',
    travelers: 2,
    message: '',
  });
  const [customBudget, setCustomBudget] = useState('');
  const [errors, setErrors] = useState<ValidationErrors<InquiryFormValues>>({});
  const [submittedRecord, setSubmittedRecord] = useState<CustomerInquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!userEmail && !userName) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || userName || '',
      email: prev.email || userEmail || '',
    }));
  }, [userEmail, userName]);

  const showRoute = isRouteService(form.service);
  const showBudget =
    form.service === 'Tour Packages' ||
    form.service === 'Rail Europe' ||
    form.service === 'General Inquiry';
  const routeLabels = getContactRouteLabels(form.service);
  const budgetPreview = resolveBudgetEstimate(
    form.budget ?? '',
    customBudget,
    form.travelers ?? 1
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateInquiryForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!isAuthenticated) {
      onRequestSignIn(
        'Please sign in with Google to submit your inquiry and track updates in My Trips.'
      );
      return;
    }

    const formattedDates = formatTravelDateRange(form.travelDate, form.endDate);
    const routeLine =
      showRoute && (form.origin?.trim() || form.destination?.trim())
        ? `Route: ${form.origin?.trim() || 'TBD'} → ${form.destination?.trim() || 'TBD'}`
        : '';
    const budgetLine =
      showBudget && budgetPreview.label ? `Budget: ${budgetPreview.label}` : '';
    const combinedDetails = [routeLine, budgetLine, form.message.trim()]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 1000);

    setSubmitting(true);
    try {
      const created = await onCreateInquiry({
        serviceType: form.service as ServiceType,
        destination: form.destination?.trim() || 'To be discussed',
        customerName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        travelDate: formattedDates,
        travelers: Math.max(1, form.travelers ?? 1),
        details: combinedDetails,
        estimatedINR: showBudget ? budgetPreview.estimatedINR : undefined,
      });
      if (created) {
        setSubmittedRecord(created);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Customer Reviews Band */}
      <section className="border-t border-[#E2E7EF] bg-[#F8F9FB] py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <EditorialReveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F]">
                <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
                <span>Customer Reviews</span>
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,2.8vw,2.5rem)] font-medium leading-[1.14] tracking-[-0.025em] text-[#0B192C]">
                Trusted by families, couples & corporate travelers.
              </h2>
            </div>
            <p className="text-sm text-[#475569]">
              Verified journeys planned from our Delhi desk
            </p>
          </EditorialReveal>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((t, index) => (
              <EditorialReveal key={t.id} delay={index * 0.06} className="h-full">
                <blockquote className="card-elevate-hover flex h-full flex-col justify-between rounded-lg border border-[#E2E7EF] bg-white p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#C89B3C]/70">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-mono text-xs font-medium text-[#A67B1F]">{t.outcome}</p>
                      <span
                        aria-hidden="true"
                        className="font-display text-3xl leading-none text-[#C89B3C]/55"
                      >
                        “
                      </span>
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#0B192C]">{t.quote}</p>
                  </div>
                  <footer className="mt-6 border-t border-[#EEF1F6] pt-4">
                    <p className="text-sm font-semibold text-[#0B192C]">{t.author}</p>
                    <p className="text-xs text-[#64748B]">
                      {t.role} · {t.organization}
                    </p>
                  </footer>
                </blockquote>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us, Delhi Office, Google Maps Card & Online Inquiry Form */}
      <section id="contact" className="scroll-mt-16 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left column: Office photo + Delhi Contact Details + Map Location Card */}
            <EditorialReveal className="lg:col-span-6">
              <p className="flex items-center gap-2.5 text-sm font-semibold text-[#A67B1F]">
                <span aria-hidden="true" className="h-[1px] w-6 bg-[#C89B3C]" />
                <span>Contact Us</span>
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0B192C]">
                Visit or call our Delhi travel desk.
              </h2>

              <div className="mt-7 overflow-hidden rounded-lg bg-[#0B192C]">
                <SafeImage
                  src={OFFICE_IMAGE}
                  alt="Dreamy Destination consultation desk in Sawda Colony, Delhi"
                  fallbackTitle="Dreamy Destination Delhi Desk"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div className="border-t border-[#E2E7EF] pt-5">
                  <p className="text-xs font-semibold text-[#A67B1F]">Official Office</p>
                  <h3 className="mt-1 font-display text-lg font-medium text-[#0B192C]">
                    {BRAND.name}
                  </h3>
                  <p className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-[#475569]">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B3C]"
                      aria-hidden="true"
                    />
                    <span>{BRAND.address}</span>
                  </p>
                  <p className="mt-2 text-xs text-[#64748B]">Lead Advisor: {BRAND.founder}</p>
                </div>

                <div className="border-t border-[#E2E7EF] pt-5">
                  <p className="text-xs font-semibold text-[#A67B1F]">Direct Desk</p>
                  <div className="mt-2.5 space-y-2.5 text-sm">
                    <a
                      href={BRAND.phoneHref}
                      className="flex items-center gap-2 font-mono text-sm font-medium text-[#0B192C] transition-colors hover:text-[#A67B1F]"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#C89B3C]" aria-hidden="true" />
                      <span>{BRAND.phoneDisplay}</span>
                    </a>
                    <a
                      href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                        'Hello Dreamy Destination! I would like travel assistance.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-[#475569] transition-colors hover:text-[#0B192C]"
                    >
                      <MessageCircle
                        className="h-4 w-4 shrink-0 text-[#C89B3C]"
                        aria-hidden="true"
                      />
                      <span>WhatsApp Business</span>
                    </a>
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="flex items-center gap-2 break-all text-xs text-[#475569] transition-colors hover:text-[#0B192C]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#C89B3C]" aria-hidden="true" />
                      <span>{BRAND.email}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Clean Google Maps Area Search Panel with Architectural Street Grid */}
              <div className="luxury-grid-navy relative mt-7 flex flex-col justify-between gap-4 overflow-hidden rounded-lg border border-[#1E3A5F] bg-[#0B192C] p-5 text-white sm:flex-row sm:items-center">
                <div className="relative flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E5C158]" aria-hidden="true" />
                  <div>
                    <p className="font-display text-base font-medium text-white">
                      Google Maps · Sawda Colony, Delhi (Area Search)
                    </p>
                    <p className="mt-0.5 text-xs text-white/75">
                      PIN 110081 · Opens locality search, not an exact building pin (call for doorstep directions)
                    </p>
                  </div>
                </div>
                <a
                  href={BRAND.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Search Sawda Colony, Delhi 110081 locality on Google Maps"
                  className="relative inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#C89B3C] px-4 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C158]"
                >
                  Search Area
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </EditorialReveal>

            {/* Right column: Online Inquiry Form wired to Inquiry Management Desk */}
            <EditorialReveal
              delay={0.08}
              className="card-elevate-luxury relative z-10 overflow-visible rounded-lg border border-[#E2E7EF] bg-white p-6 sm:p-8 lg:col-span-6"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-lg bg-gradient-to-r from-[#C89B3C] via-[#E5C158] to-transparent"
              />
              <h3 className="font-display text-2xl font-medium tracking-tight text-[#0B192C]">
                Send an online inquiry
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Ask about visas, holiday packages, airfare, Rail Europe, airport transfers, or
                travel insurance. Every inquiry is saved straight to our customer desk.
              </p>

              {submittedRecord ? (
                <div
                  className="mt-7 rounded-md border border-[#C89B3C]/50 bg-white p-6"
                  data-testid="contact-inquiry-success"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#0B192C]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-semibold text-[#A67B1F]">
                        {submittedRecord.id}
                      </p>
                      <p className="mt-1 font-display text-lg font-medium text-[#0B192C]">
                        Inquiry received
                      </p>
                      <p className="mt-1 text-sm text-[#475569]">
                        Thank you, {submittedRecord.customerName}. Our team will contact you at{' '}
                        {submittedRecord.phone} regarding {submittedRecord.serviceType}.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <a
                          href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                            `Hello Dreamy Destination! Ref ${submittedRecord.id}: ${submittedRecord.serviceType} (${submittedRecord.destination}, dates: ${submittedRecord.travelDate}) for ${submittedRecord.travelers} traveler(s). ${submittedRecord.details}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0B192C] px-4 py-2 text-xs font-medium text-white hover:bg-[#142B47]"
                        >
                          <MessageCircle
                            className="h-3.5 w-3.5 text-[#E5C158]"
                            aria-hidden="true"
                          />
                          Send on WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmittedRecord(null);
                            setCustomBudget('');
                            setForm({
                              name: '',
                              email: '',
                              phone: '',
                              service: 'Tour Packages',
                              origin: '',
                              destination: '',
                              travelDate: '',
                              endDate: '',
                              budget: '',
                              travelers: 2,
                              message: '',
                            });
                          }}
                          className="text-xs font-semibold text-[#A67B1F] hover:text-[#0B192C]"
                        >
                          Submit another inquiry
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inq-name"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Full name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, name: e.target.value }));
                          if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="Your full name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inq-phone"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, phone: e.target.value }));
                          if (errors.phone) setErrors((err) => ({ ...err, phone: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="+91 98XXX XXXXX"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inq-email"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Email address
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, email: e.target.value }));
                          if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="you@email.com"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inq-service"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Service needed
                      </label>
                      <div className="relative">
                        <select
                          id="inq-service"
                          value={form.service}
                          onChange={(e) => {
                            const nextService = e.target.value;
                            setForm((f) => {
                              const resolved = resolveServiceSwitchDestination(
                                nextService,
                                f.destination ?? '',
                                f.origin ?? ''
                              );
                              return {
                                ...f,
                                service: nextService,
                                destination: resolved.destination,
                                origin: resolved.origin,
                              };
                            });
                          }}
                          className="h-11 w-full appearance-none rounded-md border border-[#CBD5E1] bg-white pl-3.5 pr-9 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        >
                          {SERVICE_OPTIONS.map((svc) => (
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
                  </div>

                  {showRoute ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="inq-origin"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          {routeLabels.from}
                        </label>
                        <LocationAutocomplete
                          id="inq-origin"
                          value={form.origin ?? ''}
                          onChange={(val) => setForm((f) => ({ ...f, origin: val }))}
                          placeholder={routeLabels.fromPh}
                          ariaLabel={`Search ${routeLabels.from.toLowerCase()}`}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="inq-destination"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          {routeLabels.to}
                        </label>
                        <LocationAutocomplete
                          id="inq-destination"
                          value={form.destination ?? ''}
                          onChange={(val) => setForm((f) => ({ ...f, destination: val }))}
                          placeholder={routeLabels.toPh}
                          ariaLabel={`Search ${routeLabels.to.toLowerCase()}`}
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="inq-destination"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Destination (India or Abroad)
                      </label>
                      <LocationAutocomplete
                        id="inq-destination"
                        value={form.destination ?? ''}
                        onChange={(val) => setForm((f) => ({ ...f, destination: val }))}
                        placeholder="DEL, PUN, Goa, Kerala, Dubai..."
                        ariaLabel="Search domestic or international destination"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inq-date"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {form.service === 'Flight Tickets' || form.service === 'Rail Europe'
                          ? 'Departure date'
                          : form.service === 'Transfers'
                          ? 'Pickup date'
                          : form.service === 'Travel Insurance'
                          ? 'Coverage start'
                          : 'Start date'}
                      </label>
                      <input
                        id="inq-date"
                        type="date"
                        value={form.travelDate ?? ''}
                        onChange={(e) => {
                          const next = e.target.value;
                          setForm((f) => ({
                            ...f,
                            travelDate: next,
                            endDate: f.endDate && next && next > f.endDate ? next : f.endDate,
                          }));
                          if (errors.endDate) setErrors((err) => ({ ...err, endDate: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inq-end-date"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        {form.service === 'Transfers'
                          ? 'Return date (optional)'
                          : form.service === 'Travel Insurance'
                          ? 'Coverage end'
                          : 'Return / End date'}
                      </label>
                      <input
                        id="inq-end-date"
                        type="date"
                        min={form.travelDate || undefined}
                        value={form.endDate ?? ''}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, endDate: e.target.value }));
                          if (errors.endDate) setErrors((err) => ({ ...err, endDate: undefined }));
                        }}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                      {errors.endDate && (
                        <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                          {errors.endDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className={!showBudget ? 'sm:col-span-2' : ''}>
                      <label
                        htmlFor="inq-travelers"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Travelers
                      </label>
                      <input
                        id="inq-travelers"
                        type="number"
                        min={1}
                        max={50}
                        value={form.travelers ?? 1}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            travelers: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 font-mono text-sm tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      />
                    </div>
                    {showBudget && (
                      <div>
                        <label
                          htmlFor="inq-budget"
                          className="mb-1.5 block text-xs font-medium text-[#475569]"
                        >
                          Estimated budget (per person)
                        </label>
                        <div className="relative">
                          <select
                            id="inq-budget"
                            value={form.budget ?? ''}
                            onChange={(e) => {
                              const next = e.target.value;
                              setForm((f) => ({ ...f, budget: next }));
                              if (next !== 'custom') setCustomBudget('');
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

                  {showBudget && form.budget === 'custom' && (
                    <div>
                      <label
                        htmlFor="inq-custom-budget"
                        className="mb-1.5 block text-xs font-medium text-[#475569]"
                      >
                        Custom budget per person (₹)
                      </label>
                      <input
                        id="inq-custom-budget"
                        type="number"
                        min={1000}
                        step={500}
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                        className="h-11 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 font-mono text-sm tabular-nums text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                        placeholder="e.g. 35000"
                      />
                      {budgetPreview.estimatedINR ? (
                        <p className="mt-1 text-xs font-medium text-[#A67B1F]">
                          Approx. total for {Math.max(1, form.travelers ?? 1)} traveler
                          {(form.travelers ?? 1) > 1 ? 's' : ''}:{' '}
                          {formatINR(budgetPreview.estimatedINR)}
                        </p>
                      ) : null}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="inq-message"
                      className="mb-1.5 block text-xs font-medium text-[#475569]"
                    >
                      Travel requirements
                    </label>
                    <textarea
                      id="inq-message"
                      rows={3}
                      value={form.message}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, message: e.target.value }));
                        if (errors.message) setErrors((err) => ({ ...err, message: undefined }));
                      }}
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B192C] focus:border-[#0B192C] focus:outline-none"
                      placeholder="Number of travelers, hotel preference, visa type, or flight sector..."
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#0B192C] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#142B47] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Submitting…'
                        : isAuthenticated
                        ? 'Submit Inquiry'
                        : 'Sign In & Submit Inquiry'}
                    </button>

                    <a
                      href={`https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
                        'Hello Dreamy Destination! I have a travel inquiry.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 text-sm font-medium text-[#0B192C] transition-colors hover:text-[#A67B1F]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </form>
              )}
            </EditorialReveal>
          </div>
        </div>
      </section>
    </>
  );
}
