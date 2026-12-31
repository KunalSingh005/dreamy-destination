import { BRAND, CountryVisa, TourPackage } from '../data/visaData';
import { computeChecklistProgress } from './bookingLogic';

type ChecklistProgress = ReturnType<typeof computeChecklistProgress>;

export type PriceMatchPlatform =
  | 'MakeMyTrip'
  | 'Goibibo'
  | 'Booking.com'
  | 'Agoda'
  | 'Airline Direct'
  | 'Other';

export type PriceMatchService = 'Flight Tickets' | 'Tour Packages' | 'Hotel Stay';

export interface PriceMatchDraft {
  platform: PriceMatchPlatform;
  service: PriceMatchService;
  destination: string;
  travelDate: string;
  travelers: number;
  onlinePriceINR: number;
  notes?: string;
}

export const PRICE_MATCH_PLATFORMS: readonly PriceMatchPlatform[] = [
  'MakeMyTrip',
  'Goibibo',
  'Booking.com',
  'Agoda',
  'Airline Direct',
  'Other',
];

export const PRICE_MATCH_SERVICES: readonly PriceMatchService[] = [
  'Flight Tickets',
  'Tour Packages',
  'Hotel Stay',
];

export function buildPriceMatchWhatsAppMessage(draft: PriceMatchDraft): string {
  const travelers = Math.max(1, Math.min(20, Math.round(draft.travelers || 1)));
  const totalOnline = Math.max(0, Math.round(draft.onlinePriceINR || 0));
  const perPerson = Math.round(totalOnline / travelers);
  const dest = draft.destination.trim() || 'To be shared';
  const dateLabel = draft.travelDate.trim() || 'Flexible';

  const lines = [
    `*${BRAND.name.toUpperCase()} — BEAT MY ONLINE PRICE*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `Platform Seen: *${draft.platform}*`,
    `Service: *${draft.service}*`,
    `Route / Destination: *${dest}*`,
    `Travel Date: *${dateLabel}*`,
    `Travelers: *${travelers}*`,
    `Online Total Seen: *₹${totalOnline.toLocaleString('en-IN')}* (~₹${perPerson.toLocaleString('en-IN')} / person)`,
    ...(draft.notes?.trim() ? [`Notes: ${draft.notes.trim()}`] : []),
    `━━━━━━━━━━━━━━━━━━━━`,
    `Please check your wholesale B2B fare and share your best price + refundable/baggage options.`,
  ];

  return lines.join('\n');
}

export function buildPriceMatchInquiryDetails(draft: PriceMatchDraft): string {
  const travelers = Math.max(1, Math.min(20, Math.round(draft.travelers || 1)));
  const totalOnline = Math.max(0, Math.round(draft.onlinePriceINR || 0));
  const base = `Beat My Price (${draft.platform} · ${draft.service}) — Online total ₹${totalOnline.toLocaleString('en-IN')} for ${travelers} pax.`;
  return draft.notes?.trim() ? `${base} ${draft.notes.trim()}` : base;
}

// ---------------------------------------------------------------------------
// Interactive Shareable Trip Quote & Group Cost Splitter
// ---------------------------------------------------------------------------

export type SplitMode = 'person' | 'couple' | 'room';

export type ProposalAddonId = 'visa' | 'insurance' | 'transfers' | 'hotel_upgrade';

export interface ProposalAddon {
  id: ProposalAddonId;
  label: string;
  description: string;
  billing: 'per_adult' | 'per_traveler' | 'per_group';
  estimateINR: number;
}

export const PROPOSAL_ADDONS: readonly ProposalAddon[] = [
  {
    id: 'visa',
    label: 'Visa Assistance',
    description: 'Filing, audit & embassy support',
    billing: 'per_adult',
    estimateINR: 7500,
  },
  {
    id: 'insurance',
    label: 'Travel Insurance',
    description: 'Medical & baggage cover (est.)',
    billing: 'per_traveler',
    estimateINR: 1200,
  },
  {
    id: 'transfers',
    label: 'Private Airport Transfers',
    description: 'Both-way sedan/van (est.)',
    billing: 'per_group',
    estimateINR: 3500,
  },
  {
    id: 'hotel_upgrade',
    label: '4★ / 5★ Stay Upgrade',
    description: 'Higher tier room category (est.)',
    billing: 'per_adult',
    estimateINR: 9500,
  },
];

export const CHILD_BASE_RATIO = 0.7;

export interface TripProposalConfig {
  packageId: string; // TourPackage.id or 'custom'
  customTitle?: string;
  customDestination?: string;
  customBaseINR?: number;
  adults: number;
  children: number;
  rooms: number;
  splitMode: SplitMode;
  addons: ProposalAddonId[];
}

export interface PaymentMilestone {
  label: string;
  percent: number;
  amountINR: number;
  timing: string;
}

export interface TripProposalBreakdown {
  title: string;
  destination: string;
  duration: string;
  totalTravelers: number;
  baseAdultsINR: number;
  baseChildrenINR: number;
  addonsINR: number;
  groupTotalINR: number;
  shareCount: number;
  shareLabel: string;
  perShareINR: number;
  milestones: PaymentMilestone[];
  selectedAddons: ProposalAddon[];
}

const VALID_ADDON_IDS = new Set<ProposalAddonId>(PROPOSAL_ADDONS.map((a) => a.id));

export function clampProposalConfig(raw: Partial<TripProposalConfig>): TripProposalConfig {
  const adults = Math.max(1, Math.min(16, Math.round(Number(raw.adults) || 2)));
  const children = Math.max(0, Math.min(10, Math.round(Number(raw.children) || 0)));
  const minRooms = Math.max(1, Math.ceil(adults / 3));
  const parsedRooms = raw.rooms !== undefined ? Number(raw.rooms) : NaN;
  const requestedRooms = Number.isFinite(parsedRooms)
    ? Math.round(parsedRooms)
    : Math.ceil(adults / 2);
  const rooms = Math.max(minRooms, Math.min(8, requestedRooms));
  const splitMode: SplitMode =
    raw.splitMode === 'couple' || raw.splitMode === 'room' ? raw.splitMode : 'person';
  const addons = Array.isArray(raw.addons)
    ? Array.from(new Set(raw.addons.filter((id): id is ProposalAddonId => VALID_ADDON_IDS.has(id))))
    : [];
  const packageId = typeof raw.packageId === 'string' && raw.packageId.trim() ? raw.packageId.trim() : 'custom';
  const customBaseINR =
    typeof raw.customBaseINR === 'number' && Number.isFinite(raw.customBaseINR)
      ? Math.max(1000, Math.min(500000, Math.round(raw.customBaseINR)))
      : 45000;

  return {
    packageId,
    customTitle: typeof raw.customTitle === 'string' ? raw.customTitle.trim().slice(0, 80) : undefined,
    customDestination:
      typeof raw.customDestination === 'string'
        ? raw.customDestination.trim().slice(0, 80)
        : undefined,
    customBaseINR,
    adults,
    children,
    rooms,
    splitMode,
    addons,
  };
}

export function calculateTripProposal(
  configInput: TripProposalConfig,
  packages: TourPackage[]
): TripProposalBreakdown {
  const config = clampProposalConfig(configInput);
  const matchedPkg = packages.find((p) => p.id === config.packageId) ?? null;

  const basePerAdult = matchedPkg ? matchedPkg.priceINR : (config.customBaseINR ?? 45000);
  const title = matchedPkg
    ? matchedPkg.title
    : config.customTitle || 'Custom B2B Holiday Quote';
  const destination = matchedPkg
    ? matchedPkg.destination
    : config.customDestination || 'Flexible Destination';
  const duration = matchedPkg ? matchedPkg.duration : 'Custom Duration';

  const totalTravelers = config.adults + config.children;
  const baseAdultsINR = Math.round(basePerAdult * config.adults);
  const baseChildrenINR = Math.round(basePerAdult * CHILD_BASE_RATIO * config.children);

  const selectedAddons = PROPOSAL_ADDONS.filter((a) => config.addons.includes(a.id));
  const addonsINR = selectedAddons.reduce((sum, addon) => {
    if (addon.billing === 'per_adult') return sum + addon.estimateINR * config.adults;
    if (addon.billing === 'per_traveler') return sum + addon.estimateINR * totalTravelers;
    return sum + addon.estimateINR;
  }, 0);

  const groupTotalINR = baseAdultsINR + baseChildrenINR + addonsINR;

  let shareCount = totalTravelers;
  let shareLabel = 'Per Person';
  if (config.splitMode === 'couple') {
    shareCount = Math.max(1, Math.ceil(config.adults / 2));
    shareLabel = shareCount === 1 ? 'Couple Total' : 'Per Couple';
  } else if (config.splitMode === 'room') {
    shareCount = Math.max(1, config.rooms);
    shareLabel = shareCount === 1 ? 'Room Total' : 'Per Room';
  }

  const perShareINR = Math.round(groupTotalINR / Math.max(1, shareCount));

  const m1 = Math.round(groupTotalINR * 0.25);
  const m2 = Math.round(groupTotalINR * 0.35);
  const m3 = Math.round(groupTotalINR * 0.25);
  const m4 = Math.max(0, groupTotalINR - m1 - m2 - m3);

  const milestones: PaymentMilestone[] = [
    { label: 'Booking Token', percent: 25, amountINR: m1, timing: 'To lock rates & seats' },
    { label: 'Flight Issuance', percent: 35, amountINR: m2, timing: 'Upon PNR confirmation' },
    { label: 'Hotel Vouchers', percent: 25, amountINR: m3, timing: '21 days before travel' },
    { label: 'Final Balance', percent: 15, amountINR: m4, timing: '7 days before departure' },
  ];

  return {
    title,
    destination,
    duration,
    totalTravelers,
    baseAdultsINR,
    baseChildrenINR,
    addonsINR,
    groupTotalINR,
    shareCount,
    shareLabel,
    perShareINR,
    milestones,
    selectedAddons,
  };
}

export function encodeProposalToQueryParam(configInput: TripProposalConfig): string {
  const c = clampProposalConfig(configInput);
  const params = new URLSearchParams();
  params.set('p', c.packageId);
  params.set('a', String(c.adults));
  params.set('c', String(c.children));
  params.set('r', String(c.rooms));
  params.set('s', c.splitMode);
  if (c.addons.length > 0) params.set('x', c.addons.join(','));
  if (c.packageId === 'custom') {
    if (c.customDestination) params.set('d', c.customDestination);
    if (c.customTitle) params.set('t', c.customTitle);
    if (c.customBaseINR) params.set('b', String(c.customBaseINR));
  }
  return params.toString();
}

export function decodeProposalFromSearch(search: string): TripProposalConfig | null {
  if (!search) return null;
  const outer = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawToken = outer.get('quote');
  if (!rawToken) return null;

  try {
    const inner = new URLSearchParams(rawToken);
    const packageId = inner.get('p');
    if (!packageId) return null;
    const addonsRaw = inner.get('x');
    const splitRaw = inner.get('s');
    return clampProposalConfig({
      packageId,
      adults: Number(inner.get('a') ?? 2),
      children: Number(inner.get('c') ?? 0),
      rooms: Number(inner.get('r') ?? 1),
      splitMode:
        splitRaw === 'couple' || splitRaw === 'room' || splitRaw === 'person' ? splitRaw : 'person',
      addons: addonsRaw
        ? (addonsRaw.split(',').filter(Boolean) as ProposalAddonId[])
        : [],
      customDestination: inner.get('d') ?? undefined,
      customTitle: inner.get('t') ?? undefined,
      customBaseINR: inner.get('b') ? Number(inner.get('b')) : undefined,
    });
  } catch {
    return null;
  }
}

export function buildProposalShareUrl(origin: string, config: TripProposalConfig): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const encoded = encodeProposalToQueryParam(config);
  return `${cleanOrigin}/?quote=${encodeURIComponent(encoded)}`;
}

export function buildProposalWhatsAppMessage(
  config: TripProposalConfig,
  breakdown: TripProposalBreakdown,
  shareUrl?: string
): string {
  const addonText =
    breakdown.selectedAddons.length > 0
      ? breakdown.selectedAddons.map((a) => `• ${a.label}`).join('\n')
      : '• Base package only';

  const lines = [
    `*${BRAND.name.toUpperCase()} — TRIP PROPOSAL LOCK REQUEST*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `Trip: *${breakdown.title}*`,
    `Destination: *${breakdown.destination}* (${breakdown.duration})`,
    `Travelers: *${config.adults} ${config.adults === 1 ? 'Adult' : 'Adults'}${config.children > 0 ? `, ${config.children} ${config.children === 1 ? 'Child' : 'Children'}` : ''}* · *${config.rooms} Room${config.rooms === 1 ? '' : 's'}*`,
    '',
    `*Add-ons Selected:*`,
    addonText,
    '',
    `Estimated Group Total: *₹${breakdown.groupTotalINR.toLocaleString('en-IN')}*`,
    `${breakdown.shareLabel}: *₹${breakdown.perShareINR.toLocaleString('en-IN')}*`,
    ...(shareUrl ? ['', `Live Quote Link: ${shareUrl}`] : []),
    `━━━━━━━━━━━━━━━━━━━━`,
    `Please confirm exact live B2B availability and final pricing (excl./incl. GST as applicable).`,
  ];
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Visa File Readiness Score (0–100%)
// ---------------------------------------------------------------------------

export interface VisaProfileSignal {
  id: 'passport6m' | 'bankItr' | 'travelHistory' | 'employmentProof' | 'returnPlan';
  label: string;
  hint: string;
}

export const VISA_PROFILE_SIGNALS: readonly VisaProfileSignal[] = [
  {
    id: 'passport6m',
    label: 'Passport valid 6+ months beyond return date',
    hint: 'With at least 2 blank pages',
  },
  {
    id: 'bankItr',
    label: '3–6 months stable bank statement & recent ITR',
    hint: 'Consistent balance without sudden large deposits',
  },
  {
    id: 'travelHistory',
    label: 'Prior international travel history',
    hint: 'Previous visas or entry stamps help establish ties',
  },
  {
    id: 'employmentProof',
    label: 'Employment NOC / Business registration proof',
    hint: 'Clear proof of income & reason to return',
  },
  {
    id: 'returnPlan',
    label: 'Confirmed return plan or host/sponsor letter',
    hint: 'Clear itinerary & accommodation details',
  },
];

export type VisaReadinessBand = 'Needs Preparation' | 'Almost Ready' | 'Strong File';

export interface VisaReadinessResult {
  score: number; // 0..100
  docScore: number; // 0..60
  profileScore: number; // 0..40
  band: VisaReadinessBand;
  missingGaps: string[];
}

export function computeVisaReadinessScore(
  country: CountryVisa,
  docProgress: ChecklistProgress,
  checkedItemIds: string[],
  profileSignalIds: string[]
): VisaReadinessResult {
  const validSignalSet = new Set<string>(VISA_PROFILE_SIGNALS.map((s) => s.id));
  const selectedSignals = new Set(profileSignalIds.filter((id) => validSignalSet.has(id)));

  // 60% weight from real country mandatory checklist progress
  const docScore = Math.round((docProgress.percent / 100) * 60);
  // 40% weight from the 5 profile checks (8 pts each)
  const profileScore = Math.min(40, selectedSignals.size * 8);
  const score = Math.max(0, Math.min(100, docScore + profileScore));

  let band: VisaReadinessBand = 'Needs Preparation';
  if (score >= 80) band = 'Strong File';
  else if (score >= 50) band = 'Almost Ready';

  const checkedDocSet = new Set(checkedItemIds);
  const missingDocs = country.checklist
    .filter((item) => item.required && !checkedDocSet.has(item.id))
    .map((item) => item.label);
  const missingSignals = VISA_PROFILE_SIGNALS.filter((sig) => !selectedSignals.has(sig.id)).map(
    (sig) => sig.label
  );

  const missingGaps = [...missingDocs.slice(0, 2), ...missingSignals.slice(0, 2)].slice(0, 3);

  return {
    score,
    docScore,
    profileScore,
    band,
    missingGaps,
  };
}

export function buildVisaReadinessWhatsAppMessage(
  country: CountryVisa,
  readiness: VisaReadinessResult
): string {
  const gapsBlock =
    readiness.missingGaps.length > 0
      ? readiness.missingGaps.map((g) => `• ${g}`).join('\n')
      : '• All key documents and profile checks ready';

  return [
    `*${BRAND.name.toUpperCase()} — VISA FILE REVIEW REQUEST*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `Country: *${country.name}* (${country.processingMode})`,
    `Self-Check Readiness Score: *${readiness.score}/100* (${readiness.band})`,
    '',
    `*Key Items to Verify:*`,
    gapsBlock,
    `━━━━━━━━━━━━━━━━━━━━`,
    `Please review my ${country.name} visa file and guide me on the next steps.`,
  ].join('\n');
}
