import { BRAND, TourPackage } from '../data/visaData';
import { PackageDetailInfo } from '../data/packageDetails';

export interface NormalizedPackageDisplay {
  title: string;
  destination: string;
  durationLabel: string;
  highlights: string[];
  priceINR: number;
  priceNote: string;
}

const LEGACY_DUBAI_TITLE = 'Dubai Skyline & Desert Retreat';
const LEGACY_THAILAND_TITLE = 'Thailand Pattaya & Bangkok 6N/7D';
const DEFAULT_DUBAI_PRICE_INR = 44850;
const DEFAULT_DUBAI_DURATION = '6 Days / 5 Nights';
const DEFAULT_THAILAND_DURATION = '7 Days / 6 Nights';

export function normalizePackageDisplay(
  pkg: TourPackage,
  detail?: PackageDetailInfo | null
): NormalizedPackageDisplay {
  const isLegacyDubai = pkg.id === 'pkg-dubai-luxury' && pkg.title === LEGACY_DUBAI_TITLE;
  const isLegacyThailand =
    pkg.id === 'pkg-thailand-pattaya-bangkok' &&
    (pkg.title === LEGACY_THAILAND_TITLE || pkg.priceINR === 29754);

  const usesDefaultDuration =
    (pkg.id === 'pkg-dubai-luxury' && pkg.duration === DEFAULT_DUBAI_DURATION) ||
    (pkg.id === 'pkg-thailand-pattaya-bangkok' && pkg.duration === DEFAULT_THAILAND_DURATION);

  const durationLabel =
    usesDefaultDuration && detail?.durationLabel ? detail.durationLabel : pkg.duration;

  if (isLegacyThailand) {
    return {
      title: 'Thailand Holiday Package – Pattaya & Bangkok',
      destination: 'Pattaya (3N) · Bangkok (3N)',
      durationLabel,
      highlights: [
        'IndiGo Flights (DEL–BKK) · 6E 1347 / 6E 1305',
        '4★ Grand Bella Pattaya & Ramada D’MA Bangkok',
        'Alcazar, Coral Island, Cruise & Safari World',
      ],
      priceINR: detail?.pricePerPersonINR ?? 78754,
      priceNote: 'per person · flights + hotels + tours',
    };
  }

  return {
    title: isLegacyDubai ? 'Dubai Bur Dubai 5N/6D Tour Package' : pkg.title,
    destination: isLegacyDubai ? 'Dubai · Bur Dubai' : pkg.destination,
    durationLabel,
    highlights: isLegacyDubai
      ? [
          'CITYMAX Bur Dubai (3★ · Daily Breakfast)',
          'Falcon Dhow Cruise, City Tour & Burj Khalifa',
          'Desert Safari BBQ, Miracle Garden & Global Village',
        ]
      : pkg.highlights,
    priceINR: pkg.priceINR,
    priceNote: pkg.priceNote,
  };
}

export interface PackageCardPriceLabel {
  priceLabel: string;
  priceNote: string;
}

/**
 * Returns the live price label shown on package cards and inside the Admin Panel.
 * Shows the official AED quote only while Dubai still has its default INR seed value
 * so any price edit made in the Admin Panel updates the live site immediately.
 */
export function getPackageCardPriceLabel(
  pkg: TourPackage,
  detail?: PackageDetailInfo | null
): PackageCardPriceLabel {
  const normalized = normalizePackageDisplay(pkg, detail);
  const useDefaultAed =
    pkg.id === 'pkg-dubai-luxury' &&
    Boolean(detail?.pricePerPersonAED) &&
    normalized.priceINR === DEFAULT_DUBAI_PRICE_INR;

  if (useDefaultAed && detail?.pricePerPersonAED) {
    return {
      priceLabel: `AED ${detail.pricePerPersonAED.toLocaleString('en-IN')}`,
      priceNote: `per person · ${detail.paxLabel} (excl. GST)`,
    };
  }

  return {
    priceLabel: `₹${Math.round(normalized.priceINR).toLocaleString('en-IN')}`,
    priceNote: normalized.priceNote,
  };
}

export interface PackagePricingDisplay {
  currency: 'AED' | 'INR';
  perPersonLabel: string;
  totalLabel: string;
  groupTotalText: string;
  isAed: boolean;
}

export function getPackagePricingDisplay(
  pkg: TourPackage,
  detail: PackageDetailInfo
): PackagePricingDisplay {
  const isUnmodifiedDubai =
    pkg.id !== 'pkg-dubai-luxury' || pkg.priceINR === DEFAULT_DUBAI_PRICE_INR;
  if (isUnmodifiedDubai && detail.pricePerPersonAED && detail.totalGroupAED) {
    return {
      currency: 'AED',
      perPersonLabel: `AED ${detail.pricePerPersonAED.toLocaleString('en-IN')}`,
      totalLabel: `AED ${detail.totalGroupAED.toLocaleString('en-IN')}`,
      groupTotalText: `Total for ${detail.paxCount} Adults: AED ${detail.totalGroupAED.toLocaleString('en-IN')} (excl. GST)`,
      isAed: true,
    };
  }

  const perPerson =
    pkg.priceINR > 0 ? pkg.priceINR : (detail.pricePerPersonINR ?? pkg.priceINR);
  const totalGroup =
    pkg.priceINR === detail.pricePerPersonINR && detail.totalGroupINR
      ? detail.totalGroupINR
      : perPerson * Math.max(1, detail.paxCount || 1);
  const hasFlights = Boolean(detail.flights && detail.flights.length > 0);
  return {
    currency: 'INR',
    perPersonLabel: `₹${perPerson.toLocaleString('en-IN')}`,
    totalLabel: `₹${totalGroup.toLocaleString('en-IN')}`,
    groupTotalText: hasFlights
      ? `Total Package Price (${detail.paxCount} Adults): ₹${totalGroup.toLocaleString('en-IN')}/-`
      : `Total for ${detail.paxCount} Adults: ₹${totalGroup.toLocaleString('en-IN')} (excl. GST)`,
    isAed: false,
  };
}

export function buildPackageWhatsAppMessage(
  pkg: TourPackage,
  detail: PackageDetailInfo
): string {
  const normalized = normalizePackageDisplay(pkg, detail);
  const pricing = getPackagePricingDisplay(pkg, detail);
  const divider = '━━━━━━━━━━━━━━━━━━━━';
  const hasFlights = Boolean(detail.flights && detail.flights.length > 0);

  const flightLines = hasFlights
    ? [
        `✈️ *FLIGHT DETAILS – ${detail.flights![0].airline.toUpperCase()}*`,
        ...detail.flights!.flatMap((f) => [
          `*${f.label}*`,
          `📅 ${f.dateLabel} · Flight *${f.flightNumber}*`,
          `🛫 ${f.fromLabel} → 🛬 ${f.toLabel}`,
        ]),
        '',
      ]
    : [];

  const priceLines = [
    ...(hasFlights ? [`_Flights + Hotels + Sightseeing + Transfers_`] : []),
    `• *${pricing.perPersonLabel} / person*`,
    ...(detail.paxCount > 1
      ? [`• Total (${detail.paxCount} Adults): *${pricing.totalLabel}/-*`]
      : []),
    `_${detail.taxNote}_`,
  ];

  const dayLines = detail.days.map((day) => {
    const shortDate = day.dateLabel.replace(/,?\s*20\d{2}$/, '');
    return `• *Day ${day.dayNumber}* (${shortDate}): ${day.dayTitle}`;
  });

  const keyInclusions = detail.inclusions.slice(0, 6).map((item) => `✓ ${item}`);
  const helplineLabel = detail.helplineLabel || '24/7 On-Tour Helpline';
  const exclusionsNote = pricing.isAed
    ? 'Excludes flights, UAE visa, GST & Tourism Dirham (payable directly at hotel check-in).'
    : hasFlights
      ? 'Hotels are Non-Refundable · Quote valid 24 hrs · Water sports excluded · Flight timings subject to airline changes.'
      : 'Excludes flights, visa/permits (if applicable), GST & local taxes.';

  const showSeparateDelhiDesk = detail.helplineUAE.replace(/\s+/g, '') !== BRAND.phoneDisplay.replace(/\s+/g, '');

  const lines = [
    `✨ *${BRAND.name.toUpperCase()}*`,
    `_${BRAND.tagline}_`,
    divider,
    `*${normalized.title}*`,
    `Ref: *${detail.refCode}*`,
    '',
    `📍 *Destination:* ${detail.hotelLocation}`,
    `📅 *Travel Dates:* ${detail.travelWindow}`,
    `🌙 *Duration:* ${detail.durationLabel}`,
    `👥 *Guests:* ${detail.paxLabel}`,
    '',
    ...flightLines,
    `🏨 *Hotel & Stay*`,
    `${detail.hotelName} (${detail.hotelStars})`,
    `${detail.mealPlan} · ${detail.roomConfig}`,
    `_${detail.checkInOut}_`,
    '',
    `💰 *Package Quotation*`,
    ...priceLines,
    '',
    `🗓 *Day-Wise Highlights*`,
    ...dayLines,
    '',
    `✅ *Key Inclusions*`,
    ...keyInclusions,
    ...(detail.inclusions.length > 6
      ? [`_+ ${detail.inclusions.length - 6} more inclusions (detailed in full PDF quotation)_`]
      : []),
    '',
    `⚠️ *Note:* ${exclusionsNote}`,
    divider,
    `📞 *${helplineLabel}:* ${detail.helplineUAE}`,
    ...(showSeparateDelhiDesk ? [`🏢 *Delhi Desk:* ${BRAND.phoneDisplay} · ${BRAND.email}`] : [`📧 *Email:* ${BRAND.email}`]),
    '',
    `Please confirm availability & booking procedure for *${detail.refCode}*! _(PDF quotation brochure ready on request.)_`,
  ];

  return lines.join('\n');
}

export function buildPackagePdfFilename(pkg: TourPackage, detail: PackageDetailInfo): string {
  const normalized = normalizePackageDisplay(pkg, detail);
  const slug = normalized.destination
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  const safeRef = detail.refCode.replace(/[^a-zA-Z0-9-]+/g, '-');
  return `Dreamy-Destination-${slug || 'Package'}-${safeRef}.pdf`;
}

/**
 * Built-in jsPDF Helvetica/Times fonts use WinAnsi encoding.
 * Replace characters outside WinAnsi so the PDF never renders garbled glyphs.
 */
export function sanitizePdfText(input: string): string {
  return (input || '')
    .replace(/★/g, ' Star')
    .replace(/☆/g, ' Star')
    .replace(/→/g, ' to ')
    .replace(/↔/g, ' - ')
    .replace(/✓|✔/g, '')
    .replace(/✗|✕|×/g, 'x')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF\u2022]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
