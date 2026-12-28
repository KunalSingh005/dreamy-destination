import { BRAND, TourPackage } from '../data/visaData';
import { PackageDetailInfo } from '../data/packageDetails';

export interface NormalizedPackageDisplay {
  title: string;
  destination: string;
  durationLabel: string;
  highlights: string[];
}

const LEGACY_DUBAI_TITLE = 'Dubai Skyline & Desert Retreat';

export function normalizePackageDisplay(
  pkg: TourPackage,
  detail?: PackageDetailInfo | null
): NormalizedPackageDisplay {
  const isLegacyDubai = pkg.id === 'pkg-dubai-luxury' && pkg.title === LEGACY_DUBAI_TITLE;

  return {
    title: isLegacyDubai ? 'Dubai Bur Dubai 5N/6D Tour Package' : pkg.title,
    destination: isLegacyDubai ? 'Dubai · Bur Dubai' : pkg.destination,
    durationLabel: detail?.durationLabel || pkg.duration,
    highlights: isLegacyDubai
      ? [
          'CITYMAX Bur Dubai (3★ · Daily Breakfast)',
          'Falcon Dhow Cruise, City Tour & Burj Khalifa',
          'Desert Safari BBQ, Miracle Garden & Global Village',
        ]
      : pkg.highlights,
  };
}

export function buildPackageWhatsAppMessage(
  pkg: TourPackage,
  detail: PackageDetailInfo
): string {
  const normalized = normalizePackageDisplay(pkg, detail);
  const divider = '━━━━━━━━━━━━━━━━━━━━';

  const priceLines =
    detail.pricePerPersonAED && detail.totalGroupAED
      ? [
          `• *AED ${detail.pricePerPersonAED.toLocaleString('en-IN')} / person*`,
          `• Total (${detail.paxCount} Adults): *AED ${detail.totalGroupAED.toLocaleString('en-IN')}*`,
          `_${detail.taxNote}_`,
        ]
      : [`• *₹${pkg.priceINR.toLocaleString('en-IN')} / person* _(${pkg.priceNote})_`];

  const dayLines = detail.days.map(
    (day) => `• *Day ${day.dayNumber}* (${day.dateLabel.replace(/,?\s*20\d{2}$/, '')}): ${day.dayTitle}`
  );

  const keyInclusions = detail.inclusions
    .slice(0, 6)
    .map((item) => `✓ ${item}`);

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
    `👥 *Travelers:* ${detail.paxLabel}`,
    '',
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
    `⚠️ *Note:* Excludes flights, UAE visa, GST & Tourism Dirham (payable directly at hotel check-in).`,
    divider,
    `📞 *24/7 Dubai Helpline:* ${detail.helplineUAE}`,
    `🏢 *Delhi Desk:* ${BRAND.phoneDisplay} · ${BRAND.email}`,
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
