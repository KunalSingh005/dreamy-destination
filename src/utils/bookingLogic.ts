import {
  CountryVisa,
  CustomerInquiry,
  DOORSTEP_PICKUP_FEE_INR,
  GST_RATE,
  PackageCategory,
  ProcessingSpeed,
  RegionFilter,
  SPEED_CONFIG,
  TimelineEvent,
  TourPackage,
  VisaBooking,
  VisaOption,
} from '../data/visaData';

export interface QuoteInput {
  option: VisaOption;
  speed: ProcessingSpeed;
  travelers: number;
  doorstepPickup: boolean;
}

export interface QuoteBreakdown {
  travelers: number;
  embassyFeeTotal: number;
  serviceFeeTotal: number;
  speedSurchargeTotal: number;
  doorstepPickupFee: number;
  taxableSubtotal: number;
  gstAmount: number;
  grandTotal: number;
}

export interface BookingFormValues {
  travelerName: string;
  email: string;
  phone: string;
  passportNumber: string;
  travelDate: string;
  returnDate?: string;
  notes: string;
}

export interface InquiryFormValues {
  name: string;
  email: string;
  phone: string;
  service: string;
  origin?: string;
  destination?: string;
  travelDate?: string;
  endDate?: string;
  budget?: string;
  travelers?: number;
  message: string;
}

export interface TripPrefill {
  origin?: string;
  startDate?: string;
  endDate?: string;
  budget?: string;
}

export interface BudgetPreset {
  value: string;
  label: string;
  approxPerPersonINR?: number;
}

export const BUDGET_PRESETS: BudgetPreset[] = [
  { value: '', label: 'Flexible / Suggest best' },
  { value: 'Under ₹15,000 / person', label: 'Under ₹15,000 / person', approxPerPersonINR: 15000 },
  { value: '₹15,000 – ₹30,000 / person', label: '₹15,000 – ₹30,000 / person', approxPerPersonINR: 25000 },
  { value: '₹30,000 – ₹50,000 / person', label: '₹30,000 – ₹50,000 / person', approxPerPersonINR: 40000 },
  { value: '₹50,000 – ₹1,00,000 / person', label: '₹50,000 – ₹1,00,000 / person', approxPerPersonINR: 75000 },
  { value: '₹1,00,000 – ₹2,00,000 / person', label: '₹1,00,000 – ₹2,00,000 / person', approxPerPersonINR: 150000 },
  { value: '₹2,00,000+ / person (Luxury)', label: '₹2,00,000+ / person (Luxury)', approxPerPersonINR: 200000 },
  { value: 'custom', label: 'Custom budget (enter ₹)' },
];

export function isRouteService(service: string): boolean {
  return (
    service === 'Tour Packages' ||
    service === 'Flight Tickets' ||
    service === 'Rail Europe' ||
    service === 'Transfers'
  );
}

const EUROPEAN_LOCATION_KEYWORDS = [
  'europe',
  'european',
  'schengen',
  'eurail',
  'switzerland',
  'swiss',
  'france',
  'french',
  'italy',
  'italian',
  'germany',
  'german',
  'united kingdom',
  'britain',
  'england',
  'scotland',
  'wales',
  'spain',
  'spanish',
  'portugal',
  'netherlands',
  'holland',
  'dutch',
  'belgium',
  'austria',
  'czech',
  'czechia',
  'hungary',
  'poland',
  'greece',
  'norway',
  'sweden',
  'denmark',
  'finland',
  'iceland',
  'ireland',
  'croatia',
  'slovenia',
  'slovakia',
  'romania',
  'bulgaria',
  'estonia',
  'latvia',
  'lithuania',
  'luxembourg',
  'malta',
  'cyprus',
  'monaco',
  'liechtenstein',
  'andorra',
  'vatican',
  'san marino',
  'paris',
  'london',
  'zurich',
  'geneva',
  'interlaken',
  'lucerne',
  'zermatt',
  'bern',
  'basel',
  'rome',
  'venice',
  'milan',
  'florence',
  'naples',
  'berlin',
  'munich',
  'frankfurt',
  'hamburg',
  'cologne',
  'amsterdam',
  'brussels',
  'bruges',
  'vienna',
  'salzburg',
  'prague',
  'budapest',
  'warsaw',
  'krakow',
  'madrid',
  'barcelona',
  'seville',
  'lisbon',
  'porto',
  'athens',
  'santorini',
  'oslo',
  'stockholm',
  'copenhagen',
  'helsinki',
  'dublin',
  'edinburgh',
  'manchester',
  'nice',
  'lyon',
  'marseille',
  'st pancras',
  'gare du nord',
];

const EUROPEAN_LOCATION_CODES = new Set([
  'uk',
  'gb',
  'eu',
  'fr',
  'de',
  'it',
  'ch',
  'es',
  'pt',
  'nl',
  'be',
  'at',
  'cz',
  'hu',
  'pl',
  'gr',
  'no',
  'se',
  'dk',
  'fi',
  'ie',
  'cdg',
  'ory',
  'lhr',
  'lgw',
  'stn',
  'zrh',
  'gva',
  'fco',
  'vce',
  'mxp',
  'flr',
  'ber',
  'muc',
  'fra',
  'ams',
  'bru',
  'vie',
  'prg',
  'bud',
  'mad',
  'bcn',
  'lis',
  'ath',
  'dub',
  'edi',
  'man',
]);

/**
 * Returns true when a free-text destination/origin matches a European/UK rail region,
 * country, city, station, or common airport code.
 */
export function isEuropeanDestination(label: string): boolean {
  const normalized = (label || '').trim().toLowerCase();
  if (!normalized) return false;
  if (EUROPEAN_LOCATION_KEYWORDS.some((kw) => normalized.includes(kw))) {
    return true;
  }
  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
  return tokens.some((tok) => EUROPEAN_LOCATION_CODES.has(tok));
}

/**
 * Clears incompatible service-specific origin/destination values when switching
 * between services (for example, Dubai from Visa flow -> Rail Europe).
 */
export function resolveServiceSwitchDestination(
  nextService: string,
  currentDest: string,
  currentOrigin: string
): { destination: string; origin: string; clearedIncompatible: boolean } {
  if (nextService !== 'Rail Europe') {
    return {
      destination: currentDest,
      origin: currentOrigin,
      clearedIncompatible: false,
    };
  }
  const destTrimmed = (currentDest || '').trim();
  const originTrimmed = (currentOrigin || '').trim();
  const keepDest = !destTrimmed || isEuropeanDestination(destTrimmed);
  const keepOrigin = !originTrimmed || isEuropeanDestination(originTrimmed);
  return {
    destination: keepDest ? currentDest : '',
    origin: keepOrigin ? currentOrigin : '',
    clearedIncompatible: !keepDest || !keepOrigin,
  };
}

/**
 * Formats trip start/end ISO dates within Firestore's 40-char travelDate limit.
 */
export function formatTravelDateRange(startDate?: string, endDate?: string): string {
  const start = (startDate ?? '').trim();
  const end = (endDate ?? '').trim();
  if (start && end) return `${start} → ${end}`.slice(0, 40);
  if (start) return start.slice(0, 40);
  if (end) return `Return: ${end}`.slice(0, 40);
  return 'Flexible';
}

export function resolveBudgetEstimate(
  budgetChoice: string,
  customBudgetRaw: string,
  travelers: number
): { label: string; estimatedINR?: number } {
  const safePax = Math.max(1, Math.min(50, Math.floor(travelers || 1)));
  if (budgetChoice === 'custom') {
    const cleaned = Number((customBudgetRaw || '').replace(/[^\d]/g, ''));
    if (cleaned > 0) {
      const cappedTotal = Math.min(50000000, Math.round(cleaned * safePax));
      return {
        label: `${formatINR(cleaned)} / person (${formatINR(cappedTotal)} total)`,
        estimatedINR: cappedTotal,
      };
    }
    return { label: '' };
  }
  const preset = BUDGET_PRESETS.find((p) => p.value === budgetChoice);
  if (!preset || !preset.value) return { label: '' };
  return {
    label: preset.label,
    estimatedINR: preset.approxPerPersonINR
      ? Math.min(50000000, preset.approxPerPersonINR * safePax)
      : undefined,
  };
}

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Computes transparent itemized visa fee breakdown.
 * GST (18%) applies strictly to agency service charges, speed surcharges,
 * and optional doorstep courier fees — never to government embassy fees.
 */
export function calculateBookingQuote(input: QuoteInput): QuoteBreakdown {
  const travelers = Math.max(1, Math.min(12, Math.floor(input.travelers || 1)));
  const speedConfig = SPEED_CONFIG[input.speed];

  const embassyFeeTotal = input.option.embassyFeeINR * travelers;
  const serviceFeeTotal = input.option.serviceFeeINR * travelers;
  const speedSurchargeTotal = speedConfig.surchargePerTravelerINR * travelers;
  const doorstepPickupFee = input.doorstepPickup ? DOORSTEP_PICKUP_FEE_INR : 0;

  const taxableSubtotal = serviceFeeTotal + speedSurchargeTotal + doorstepPickupFee;
  const gstAmount = Math.round(taxableSubtotal * GST_RATE);
  const grandTotal = embassyFeeTotal + taxableSubtotal + gstAmount;

  return {
    travelers,
    embassyFeeTotal,
    serviceFeeTotal,
    speedSurchargeTotal,
    doorstepPickupFee,
    taxableSubtotal,
    gstAmount,
    grandTotal,
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

const DUMMY_PHONE_SEQUENCES = new Set([
  '0123456789',
  '1234567890',
  '9876543210',
  '0987654321',
  '1234512345',
  '1212121212',
  '0101010101',
]);

/**
 * Validates Indian & international phone/WhatsApp numbers while rejecting
 * non-phone characters, invalid lengths, repeated digits, and dummy sequences.
 */
export function validatePhoneNumber(raw: string): string | undefined {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return 'Enter a valid 10–15 digit phone or WhatsApp number.';
  }
  if (!/^[+()\d\s-]+$/.test(trimmed)) {
    return 'Enter digits only (spaces, +, -, and parentheses are allowed).';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid 10–15 digit phone or WhatsApp number.';
  }
  if (/^0{6,}/.test(digits)) {
    return 'Enter a real phone or WhatsApp number (all-zero or placeholder values are not valid).';
  }
  const core10 = digits.slice(-10);
  if (/^(\d)\1+$/.test(digits) || /^(\d)\1{9}$/.test(core10)) {
    return 'Enter a real phone number (repeated digits like 0000000000 are not accepted).';
  }
  if (DUMMY_PHONE_SEQUENCES.has(core10) || DUMMY_PHONE_SEQUENCES.has(digits)) {
    return 'Enter a real phone number (sequential placeholder numbers are not accepted).';
  }
  return undefined;
}

export function validateBookingForm(
  values: BookingFormValues,
  todayISO: string = new Date().toISOString().slice(0, 10)
): ValidationErrors<BookingFormValues> {
  const errors: ValidationErrors<BookingFormValues> = {};

  if (!values.travelerName.trim() || values.travelerName.trim().length < 2) {
    errors.travelerName = 'Enter the lead traveler full name as printed on passport.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Enter a valid email address for visa and tracking updates.';
  }

  const phoneError = validatePhoneNumber(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  const cleanedPassport = values.passportNumber.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,12}$/.test(cleanedPassport)) {
    errors.passportNumber = 'Enter a valid passport number (6–12 letters or digits).';
  }

  if (!values.travelDate) {
    errors.travelDate = 'Select an intended departure date.';
  } else if (values.travelDate < todayISO) {
    errors.travelDate = 'Departure date cannot be in the past.';
  }

  if (values.returnDate && values.travelDate && values.returnDate < values.travelDate) {
    errors.returnDate = 'Return date cannot be before departure date.';
  }

  return errors;
}

export function validateInquiryForm(values: InquiryFormValues): ValidationErrors<InquiryFormValues> {
  const errors: ValidationErrors<InquiryFormValues> = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneError = validatePhoneNumber(values.phone);
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (values.travelDate && values.endDate && values.endDate < values.travelDate) {
    errors.endDate = 'Return date cannot be earlier than start date.';
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Share a brief note about your travel requirements (min. 10 characters).';
  }

  return errors;
}

export function generateTrackingId(
  existingIds: string[],
  prefix: 'DD' | 'INQ' = 'DD',
  seedNumber?: number
): string {
  const existingSet = new Set(existingIds.map((id) => id.trim().toUpperCase()));
  let attempt = seedNumber ?? (prefix === 'INQ' ? 210 + Math.floor(Math.random() * 780) : 1200 + Math.floor(Math.random() * 8600));
  let candidate = `${prefix}-2026-${attempt}`;
  while (existingSet.has(candidate)) {
    attempt += 1;
    candidate = `${prefix}-2026-${attempt}`;
  }
  return candidate;
}

export function filterCountries(
  countries: CountryVisa[],
  query: string,
  region: RegionFilter
): CountryVisa[] {
  const normalizedQuery = query.trim().toLowerCase();
  return countries.filter((country) => {
    const matchesRegion = region === 'All' || country.region === region;
    if (!matchesRegion) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      country.name.toLowerCase().includes(normalizedQuery) ||
      country.capital.toLowerCase().includes(normalizedQuery) ||
      country.code.toLowerCase().includes(normalizedQuery) ||
      country.summary.toLowerCase().includes(normalizedQuery) ||
      country.processingMode.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function filterPackages(packages: TourPackage[], category: PackageCategory): TourPackage[] {
  if (category === 'All') {
    return packages;
  }
  return packages.filter((pkg) => pkg.category === category);
}

export function computeChecklistProgress(
  country: CountryVisa,
  checkedIds: string[]
): { completedRequired: number; totalRequired: number; percent: number; ready: boolean } {
  const requiredItems = country.checklist.filter((item) => item.required);
  const checkedSet = new Set(checkedIds);
  const completedRequired = requiredItems.filter((item) => checkedSet.has(item.id)).length;
  const totalRequired = requiredItems.length;
  const percent = totalRequired === 0 ? 100 : Math.round((completedRequired / totalRequired) * 100);
  return {
    completedRequired,
    totalRequired,
    percent,
    ready: completedRequired === totalRequired && totalRequired > 0,
  };
}

export function lookupApplication(
  bookings: VisaBooking[],
  rawTrackingId: string
): VisaBooking | undefined {
  const normalized = rawTrackingId.trim().toUpperCase();
  if (!normalized) {
    return undefined;
  }
  return bookings.find((b) => b.trackingId.trim().toUpperCase() === normalized);
}

export function buildNewBookingRecord(params: {
  trackingId: string;
  country: CountryVisa;
  option: VisaOption;
  speed: ProcessingSpeed;
  travelers: number;
  doorstepPickup: boolean;
  form: BookingFormValues;
  now?: Date;
}): VisaBooking {
  const now = params.now ?? new Date();
  const quote = calculateBookingQuote({
    option: params.option,
    speed: params.speed,
    travelers: params.travelers,
    doorstepPickup: params.doorstepPickup,
  });

  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const expectedDays = params.speed === 'urgent' ? 1 : params.speed === 'express' ? 2 : 5;
  const dispatchDate = new Date(now.getTime() + expectedDays * 24 * 60 * 60 * 1000);
  const expectedDispatch = `Est. ${dispatchDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}`;

  const timeline: TimelineEvent[] = [
    {
      stage: 'Documents Received',
      dateLabel: `${dateStr} · ${timeStr} IST`,
      note: `Visa inquiry logged for ${quote.travelers} traveler${quote.travelers > 1 ? 's' : ''} (${params.option.label}).`,
      completed: true,
      current: true,
    },
    {
      stage: 'Verification & Filing',
      dateLabel: 'Next step',
      note: 'Dreamy Destination consultant will review documents and confirm slots.',
      completed: false,
      current: false,
    },
    {
      stage: 'Under Embassy Review',
      dateLabel: 'Pending',
      note: `${params.country.name} immigration / consulate screening stage.`,
      completed: false,
      current: false,
    },
    {
      stage: 'Approved & Dispatched',
      dateLabel: 'Pending',
      note: params.doorstepPickup
        ? 'Insured return courier to your Delhi address.'
        : 'Digital PDF e-visa & email/WhatsApp dispatch upon clearance.',
      completed: false,
      current: false,
    },
  ];

  return {
    trackingId: params.trackingId,
    createdAt: now.toISOString(),
    countryId: params.country.id,
    countryName: params.country.name,
    visaOptionId: params.option.id,
    visaLabel: params.option.label,
    speed: params.speed,
    travelers: quote.travelers,
    doorstepPickup: params.doorstepPickup,
    travelerName: params.form.travelerName.trim(),
    email: params.form.email.trim(),
    phone: params.form.phone.trim(),
    passportNumber: params.form.passportNumber.trim().toUpperCase(),
    travelDate: params.form.travelDate,
    notes: params.form.notes.trim(),
    totalINR: quote.grandTotal,
    status: 'Documents Received',
    expectedDispatch,
    officeAssigned: 'Sawda Colony Desk, Delhi',
    timeline,
  };
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function inquiriesToCsv(inquiries: CustomerInquiry[]): string {
  const header = [
    'ID',
    'Date',
    'Service',
    'Destination',
    'Customer Name',
    'Email',
    'Phone',
    'Travel Date',
    'Travelers',
    'Estimated INR',
    'Status',
    'Details',
  ];
  const rows = inquiries.map((inq) => [
    inq.id,
    inq.createdAt.slice(0, 10),
    inq.serviceType,
    inq.destination,
    inq.customerName,
    inq.email,
    inq.phone,
    inq.travelDate,
    inq.travelers,
    inq.estimatedINR ?? '',
    inq.status,
    inq.details,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
