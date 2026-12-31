import type {
  TimelineEvent,
  TourPackage,
  VisaApplicationStatus,
  VisaBooking,
} from '../data/visaData';

/**
 * Authoritative bootstrap admin email allowlist — mirrored verbatim in firestore.rules.
 */
export const ADMIN_EMAILS: readonly string[] = [
  'kunalhlc10@gmail.com',
  'destinationdreamyy@gmail.com',
];

/**
 * Owner email allowed to add, edit, delete, or sync live tour packages.
 * Other admins keep read-only access to Tour Packages — mirrored verbatim in firestore.rules.
 */
export const PACKAGE_OWNER_EMAILS: readonly string[] = [
  'kunalhlc10@gmail.com',
];

/**
 * Regex patterns & volumetric limits mirrored verbatim from firebase-blueprint.json & firestore.rules.
 */
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSPORT_REGEX = /^[A-Z0-9]{6,20}$/;

export const FIELD_LIMITS = {
  id: 128,
  docId: 60,
  pkgId: 80,
  displayName: 100,
  email: 120,
  phone: 25,
  destination: 120,
  details: 1000,
  travelDate: 40,
  title: 140,
  duration: 60,
  priceNote: 120,
  highlightItem: 80,
  highlightsMax: 12,
  accentCode: 10,
  url: 500,
  countryId: 40,
  countryName: 80,
  visaOptionId: 60,
  visaLabel: 120,
  expectedDispatch: 80,
  officeAssigned: 80,
  timelineDateLabel: 60,
  timelineNote: 240,
  checklistMax: 30,
  checklistItem: 60,
} as const;

export function isAdminEmail(email: string | null | undefined, emailVerified: boolean): boolean {
  if (!email || !emailVerified) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function isPackageOwnerEmail(
  email: string | null | undefined,
  emailVerified: boolean
): boolean {
  if (!email || !emailVerified) return false;
  return PACKAGE_OWNER_EMAILS.includes(email.trim().toLowerCase());
}

export function resolveUserRole(params: {
  email?: string | null;
  emailVerified?: boolean;
  inAdminsCollection?: boolean;
}): 'admin' | 'customer' {
  if (!params.emailVerified) return 'customer';
  if (params.inAdminsCollection) return 'admin';
  return isAdminEmail(params.email, true) ? 'admin' : 'customer';
}

export function isValidFirestoreId(id: string, maxLen: number = FIELD_LIMITS.id): boolean {
  return id.length >= 1 && id.length <= maxLen && ID_REGEX.test(id);
}

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeHighlights(items: string[]): string[] {
  const cleaned = items
    .map((h) => clampText(h, FIELD_LIMITS.highlightItem))
    .filter((h) => h.length > 0)
    .slice(0, FIELD_LIMITS.highlightsMax);
  return cleaned.length > 0 ? cleaned : ['Handpicked Hotels', 'Guided Sightseeing'];
}

export function sanitizeTimeline(timeline: TimelineEvent[]): TimelineEvent[] {
  const defaultStages: VisaApplicationStatus[] = [
    'Documents Received',
    'Verification & Filing',
    'Under Embassy Review',
    'Approved & Dispatched',
  ];
  return defaultStages.map((stage, idx) => {
    const existing = timeline[idx];
    return {
      stage: existing?.stage ?? stage,
      dateLabel: clampText(existing?.dateLabel || 'Pending', FIELD_LIMITS.timelineDateLabel) || 'Pending',
      note: clampText(existing?.note || stage, FIELD_LIMITS.timelineNote) || stage,
      completed: Boolean(existing?.completed),
      current: Boolean(existing?.current),
    };
  });
}

export interface PublicTrackingRecord {
  trackingId: string;
  countryId: string;
  countryName: string;
  visaLabel: string;
  speed: VisaBooking['speed'];
  travelers: number;
  status: VisaApplicationStatus;
  expectedDispatch: string;
  officeAssigned: string;
  timeline: TimelineEvent[];
}

/**
 * Strips all PII (travelerName, email, phone, passportNumber, notes, ownerUid)
 * before storing in /trackingPublic/{trackingId}.
 */
export function buildPublicTrackingSnapshot(booking: VisaBooking): PublicTrackingRecord {
  return {
    trackingId: clampText(booking.trackingId, FIELD_LIMITS.docId),
    countryId: clampText(booking.countryId, FIELD_LIMITS.countryId),
    countryName: clampText(booking.countryName, FIELD_LIMITS.countryName),
    visaLabel: clampText(booking.visaLabel, FIELD_LIMITS.visaLabel),
    speed: booking.speed,
    travelers: Math.max(1, Math.min(12, Math.round(booking.travelers || 1))),
    status: booking.status,
    expectedDispatch: clampText(booking.expectedDispatch, FIELD_LIMITS.expectedDispatch),
    officeAssigned: clampText(booking.officeAssigned, FIELD_LIMITS.officeAssigned),
    timeline: sanitizeTimeline(booking.timeline),
  };
}

export function sanitizePackagePayload(pkg: TourPackage): Omit<TourPackage, 'image'> & { image?: string } {
  const base: Omit<TourPackage, 'image'> & { image?: string } = {
    id: clampText(pkg.id, FIELD_LIMITS.pkgId),
    title: clampText(pkg.title, FIELD_LIMITS.title),
    destination: clampText(pkg.destination, FIELD_LIMITS.destination),
    category: pkg.category,
    duration: clampText(pkg.duration, FIELD_LIMITS.duration),
    priceINR: Math.max(1, Math.min(10000000, Math.round(pkg.priceINR))),
    priceNote: clampText(pkg.priceNote, FIELD_LIMITS.priceNote),
    highlights: sanitizeHighlights(pkg.highlights),
    accentCode: clampText(pkg.accentCode.toUpperCase(), FIELD_LIMITS.accentCode) || 'TRP',
    featured: Boolean(pkg.featured),
  };
  if (pkg.image && pkg.image.trim().length > 0) {
    base.image = clampText(pkg.image, FIELD_LIMITS.url);
  }
  return base;
}

export function formatUserInitials(name: string | null | undefined, email: string | null | undefined): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
