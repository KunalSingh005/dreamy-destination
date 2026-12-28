import {
  BRAND,
  COUNTRIES,
  CountryVisa,
  CustomerInquiry,
  SERVICE_PILLARS,
  TourPackage,
} from '../data/visaData';
import { formatINR } from './bookingLogic';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import { normalizePackageDisplay } from './packageQuote';

export type ReplyLanguage = 'en' | 'hinglish';

const HINGLISH_KEYWORDS = new Set([
  'bhai',
  'bhaiya',
  'ji',
  'chahiye',
  'chaiye',
  'cahiye',
  'kya',
  'hai',
  'hain',
  'kitna',
  'kitni',
  'kitne',
  'batao',
  'bataiye',
  'btao',
  'jana',
  'jaana',
  'jaane',
  'kaise',
  'mujhe',
  'muje',
  'mujhko',
  'mera',
  'meri',
  'mere',
  'hum',
  'hume',
  'humara',
  'paise',
  'paisa',
  'kharcha',
  'karna',
  'karwana',
  'krna',
  'krwana',
  'karwa',
  'lagega',
  'lagenge',
  'lagta',
  'mein',
  'mai',
  'bhi',
  'nahi',
  'nhi',
  'hoga',
  'hogi',
  'honge',
  'kab',
  'din',
  'doston',
  'dost',
  'parivar',
  'saath',
  'sath',
  'kagaz',
  'jarurat',
  'zarurat',
  'mil',
  'milega',
  'sakta',
  'sakte',
  'dedo',
  'kardo',
  'bhejo',
  'bhej',
  'raha',
  'rahe',
  'wala',
  'wali',
  'liye',
  'kuch',
  'thoda',
  'achha',
  'accha',
  'sasta',
  'saste',
  'waala',
]);

const COUNTRY_ALIASES: Record<string, string[]> = {
  dubai: ['dubai', 'uae', 'abu dhabi', 'sharjah', 'dxb', 'emirates'],
  europe: ['europe', 'schengen', 'eu', 'euro', 'paris zurich', 'eurail'],
  singapore: ['singapore', 'sin', 'sentosa'],
  switzerland: ['switzerland', 'swiss', 'zurich', 'geneva', 'interlaken', 'lucerne', 'titlis'],
  france: ['france', 'paris', 'nice', 'lyon'],
  italy: ['italy', 'rome', 'venice', 'milan', 'florence'],
  germany: ['germany', 'berlin', 'munich', 'frankfurt'],
  uk: ['uk', 'united kingdom', 'london', 'england', 'scotland', 'edinburgh', 'manchester', 'gb'],
  usa: ['usa', 'us', 'united states', 'america', 'new york', 'miami', 'san francisco', 'la', 'los angeles'],
  australia: ['australia', 'sydney', 'melbourne', 'perth', 'aus'],
  thailand: ['thailand', 'bangkok', 'phuket', 'krabi', 'pattaya', 'bkk'],
  maldives: ['maldives', 'male', 'malé', 'atoll', 'overwater'],
  bali: ['bali', 'indonesia', 'ubud', 'seminyak', 'nusa dua'],
  japan: ['japan', 'tokyo', 'kyoto', 'osaka', 'fuji'],
};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'tour',
  'package',
  'packages',
  'trip',
  'holiday',
  'getaway',
  'family',
  'luxury',
  'retreat',
  'escape',
  'days',
  'nights',
]);

export function formatWhatsAppNumber(phone: string): string {
  const digits = (phone || '').replace(/[^\d]/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const waNumber = formatWhatsAppNumber(phone);
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export function detectInquiryLanguage(text: string): ReplyLanguage {
  const lower = (text || '').toLowerCase();
  if (!lower.trim()) return 'en';

  // Devanagari script automatically signals Hindi / Hinglish reply preference
  if (/[\u0900-\u097F]/.test(lower)) return 'hinglish';

  const tokens = lower.split(/[^a-z0-9]+/).filter(Boolean);
  let hits = 0;
  for (const token of tokens) {
    if (HINGLISH_KEYWORDS.has(token)) {
      hits += 1;
      if (hits >= 2) return 'hinglish';
    }
  }

  // Strong single-word Hinglish markers
  if (
    tokens.some((t) =>
      [
        'chahiye',
        'chaiye',
        'cahiye',
        'batao',
        'bataiye',
        'karwana',
        'krwana',
        'kharcha',
        'kitna',
        'kitne',
        'lagega',
        'mujhe',
        'muje',
        'kya',
        'nahi',
        'nhi',
      ].includes(t)
    )
  ) {
    return 'hinglish';
  }

  return 'en';
}

function includesTerm(haystack: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(haystack);
}

export function matchCountryForInquiry(inq: CustomerInquiry): CountryVisa | null {
  const primary = `${inq.destination || ''}`.toLowerCase();
  const secondary = `${inq.details || ''}`.toLowerCase();

  // Pass 1: match specific countries first (prefer explicit destination over generic Europe)
  const ordered = [...COUNTRIES].sort((a, b) => {
    if (a.id === 'europe') return 1;
    if (b.id === 'europe') return -1;
    return 0;
  });

  for (const country of ordered) {
    const aliases = COUNTRY_ALIASES[country.id] ?? [country.name.toLowerCase()];
    if (aliases.some((alias) => includesTerm(primary, alias))) {
      return country;
    }
  }

  for (const country of ordered) {
    const aliases = COUNTRY_ALIASES[country.id] ?? [country.name.toLowerCase()];
    if (aliases.some((alias) => includesTerm(secondary, alias))) {
      return country;
    }
  }

  return null;
}

export function matchPackageForInquiry(
  inq: CustomerInquiry,
  packages: TourPackage[]
): TourPackage | null {
  if (!packages.length) return null;
  const text = `${inq.destination || ''} ${inq.details || ''}`.toLowerCase();
  const dest = (inq.destination || '').toLowerCase();

  let bestPkg: TourPackage | null = null;
  let bestScore = 0;

  for (const pkg of packages) {
    let score = 0;
    const pkgDest = pkg.destination.toLowerCase();
    const pkgTitle = pkg.title.toLowerCase();

    if (dest && (pkgDest.includes(dest) || dest.includes(pkgDest))) {
      score += 10;
    }

    const keywords = `${pkgDest} ${pkgTitle}`
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

    for (const kw of new Set(keywords)) {
      if (includesTerm(dest, kw)) score += 4;
      else if (includesTerm(text, kw)) score += 2;
    }

    if (inq.details.toLowerCase().includes('honeymoon') && pkg.category === 'Honeymoon') {
      score += 2;
    }
    if (inq.details.toLowerCase().includes('family') && pkg.category === 'Family & Group') {
      score += 2;
    }

    if (score > bestScore) {
      bestScore = score;
      bestPkg = pkg;
    }
  }

  return bestScore >= 2 ? bestPkg : null;
}

function summarizeVisaAnswer(
  country: CountryVisa,
  inq: CustomerInquiry,
  lang: ReplyLanguage
): string[] {
  const lowestOption = [...country.options].sort(
    (a, b) => a.embassyFeeINR + a.serviceFeeINR - (b.embassyFeeINR + b.serviceFeeINR)
  )[0];
  const baseTotal = lowestOption ? lowestOption.embassyFeeINR + lowestOption.serviceFeeINR : 0;
  const topDocs = country.checklist
    .slice(0, 4)
    .map((item) => `• ${item.label}`);

  const wantsUrgent = /urgent|express|fast|jaldi|early/i.test(inq.details || '');

  if (lang === 'hinglish') {
    const lines = [
      `*${country.name} Visa Details (${country.processingMode}):*`,
      `• Recommended: ${lowestOption.label} (${lowestOption.stayDuration}, ${lowestOption.entryType})`,
      `• Starting Fee: *${formatINR(baseTotal)} / person* (Embassy ${formatINR(
        lowestOption.embassyFeeINR
      )} + Desk ${formatINR(lowestOption.serviceFeeINR)})`,
      `• Processing Time: *${country.fastestTurnaround}*${
        wantsUrgent && (lowestOption.expressAvailable || lowestOption.urgentAvailable)
          ? ' (Express/Priority option available hai)'
          : ''
      }`,
      '',
      '*Basic Documents chahiye:*',
      ...topDocs,
      '',
      'Start karne ke liye bas passport front/back photo aur white-background photo yahin WhatsApp par bhej dijiye — hum file audit karke aage ka process shuru kar denge.',
    ];
    return lines;
  }

  return [
    `*${country.name} Visa Overview (${country.processingMode}):*`,
    `• Recommended Option: ${lowestOption.label} (${lowestOption.stayDuration}, ${lowestOption.entryType})`,
    `• Starting Fee: *${formatINR(baseTotal)} / person* (Embassy ${formatINR(
      lowestOption.embassyFeeINR
    )} + Service ${formatINR(lowestOption.serviceFeeINR)})`,
    `• Processing Time: *${country.fastestTurnaround}*${
      wantsUrgent && (lowestOption.expressAvailable || lowestOption.urgentAvailable)
        ? ' (Express priority filing is available)'
        : ''
    }`,
    '',
    '*Key Documents Required:*',
    ...topDocs,
    '',
    'To get started, simply share clear scans of the passport front/back and a recent photo here on WhatsApp — our desk will verify everything and begin filing.',
  ];
}

function summarizePackageAnswer(
  pkg: TourPackage,
  inq: CustomerInquiry,
  lang: ReplyLanguage
): string[] {
  const detail = PACKAGE_DETAILS[pkg.id];
  const normalized = normalizePackageDisplay(pkg, detail);
  const pax = Math.max(1, inq.travelers || 1);
  const approxTotal = pkg.priceINR * pax;
  const highlights = normalized.highlights.slice(0, 3).map((h) => `• ${h}`);
  const useAed = Boolean(detail?.pricePerPersonAED) && pkg.priceINR === 44850;
  const priceLine = useAed
    ? `AED ${detail!.pricePerPersonAED!.toLocaleString('en-IN')} / person (${detail!.taxNote})`
    : `${formatINR(pkg.priceINR)} / person (${pkg.priceNote})`;
  const totalLine = useAed
    ? `AED ${(detail!.pricePerPersonAED! * pax).toLocaleString('en-IN')} (excl. GST)`
    : formatINR(approxTotal);

  if (lang === 'hinglish') {
    return [
      `*Recommended Package — ${normalized.title}:*`,
      `• Duration: ${normalized.durationLabel}`,
      `• Starting Price: *${priceLine}*`,
      ...(pax > 1 ? [`• Approx. for ${pax} travelers: *${totalLine}*`] : []),
      '',
      '*Highlights:*',
      ...highlights,
      '',
      'Aap apna hotel preference (3★/4★/5★) aur departure city bata dijiye — hum exact day-wise itinerary aur best quote turant bhej dete hain.',
    ];
  }

  return [
    `*Recommended Package — ${normalized.title}:*`,
    `• Duration: ${normalized.durationLabel}`,
    `• Starting Price: *${priceLine}*`,
    ...(pax > 1 ? [`• Approx. for ${pax} travelers: *${totalLine}*`] : []),
    '',
    '*Highlights:*',
    ...highlights,
    '',
    'Please share your preferred hotel category (3★/4★/5★) and departure city so we can send a customized day-wise itinerary and final quote.',
  ];
}

function summarizeServiceAnswer(inq: CustomerInquiry, lang: ReplyLanguage): string[] {
  const pillar = SERVICE_PILLARS.find((p) => p.serviceType === inq.serviceType);
  const matchedCountry = matchCountryForInquiry(inq);

  switch (inq.serviceType) {
    case 'Flight Tickets': {
      const fee = pillar ? formatINR(pillar.startingPriceINR) : '₹499';
      if (lang === 'hinglish') {
        return [
          `*Flight Ticket Assistance (${inq.destination}):*`,
          `• Hum lowest available fares, baggage rules aur flexible date-change options check kar dete hain (desk service fee ${fee} se start).`,
          '• Best rate nikalne ke liye kindly confirm karein:',
          '  1. Departure & Return city',
          '  2. Exact travel dates (±1–2 din flexible?)',
          '  3. Check-in baggage requirement & adults/kids count',
        ];
      }
      return [
        `*Flight Ticket Assistance (${inq.destination}):*`,
        `• We check lowest available fares, baggage allowances, and flexible change options (desk service fee from ${fee}).`,
        '• To share exact live fares, please confirm:',
        '  1. Departure & return city',
        '  2. Travel dates (mention if flexible by ±1–2 days)',
        '  3. Check-in baggage preference & number of adults/children',
      ];
    }

    case 'Rail Europe': {
      const fee = pillar ? formatINR(pillar.startingPriceINR) : '₹14,500';
      if (lang === 'hinglish') {
        return [
          '*Rail Europe & Eurail Pass Details:*',
          `• Official Eurail passes, TGV, Eurostar & Swiss Travel Pass ${fee} se available hain.`,
          '• Point-to-point tickets aur Global Pass dono compare karke cheapest option suggest kar denge.',
          '• Bas apni cities list (e.g. Paris → Zurich → Milan) aur travel dates share kar dijiye.',
        ];
      }
      return [
        '*Rail Europe & Eurail Pass Details:*',
        `• Official Eurail passes, TGV, Eurostar, and Swiss Travel Passes start from ${fee}.`,
        '• We compare point-to-point tickets vs. flexible passes to recommend the best value route.',
        '• Please share the cities you plan to cover and your travel dates so we can send options.',
      ];
    }

    case 'Transfers': {
      const fee = pillar ? formatINR(pillar.startingPriceINR) : '₹1,800';
      if (lang === 'hinglish') {
        return [
          '*Private Transfer / Airport Pickup:*',
          `• Flight-tracked private sedan/SUV airport transfers aur sightseeing cabs ${fee} se start hote hain.`,
          '• Exact rate confirm karne ke liye flight arrival time, hotel name aur luggage/passengers count share kar dijiye.',
        ];
      }
      return [
        '*Private Transfer / Airport Pickup:*',
        `• Flight-tracked private sedan, SUV, and group transfers start from ${fee}.`,
        '• Please share your flight arrival/departure time, hotel name, and luggage count for a confirmed quote.',
      ];
    }

    case 'Travel Insurance': {
      const fee = pillar ? formatINR(pillar.startingPriceINR) : '₹699';
      if (lang === 'hinglish') {
        return [
          '*Travel Insurance Coverage:*',
          `• Embassy-compliant insurance plans (including Schengen €30,000+ cover, Student & Family) ${fee} se start hote hain — policy 30 mins mein issue ho jati hai.`,
          '• Final premium bhejne ke liye travelers ki age aur trip start–end date bhej dijiye.',
        ];
      }
      return [
        '*Travel Insurance Coverage:*',
        `• Embassy-compliant policies (including mandatory Schengen €30,000+ cover, student & family plans) start from ${fee} and are issued within 30 minutes.`,
        '• Please share the traveler ages and exact trip start–end dates for the best quote.',
      ];
    }

    case 'Visa Consultancy': {
      if (lang === 'hinglish') {
        return [
          `*Visa Consultancy (${inq.destination || 'Global'}):*`,
          '• Hum complete documentation check, online form filling, cover letter, appointment booking aur filing handle karte hain.',
          '• Please confirm karein kis country ka tourist/business/visit visa chahiye — hum exact fee aur checklist turant bhej denge.',
        ];
      }
      return [
        `*Visa Consultancy (${inq.destination || 'Global'}):*`,
        '• We handle full document audits, online form filling, cover letters, appointment booking, and end-to-end filing.',
        '• Please confirm the destination country and visa type (tourist/business/visit) so we can share exact fees and checklist.',
      ];
    }

    case 'Tour Packages': {
      const basePkg = pillar ? formatINR(pillar.startingPriceINR) : '₹18,999';
      if (lang === 'hinglish') {
        return [
          `*Customized Tour Package (${inq.destination}):*`,
          `• Humare curated domestic & international packages ${basePkg} / person se start hote hain.`,
          '• Exact itinerary bhejne ke liye kindly share karein: hotel category (3★/4★/5★), approx budget per person aur kitne nights ka trip plan hai.',
        ];
      }
      return [
        `*Customized Tour Package (${inq.destination}):*`,
        `• Our curated domestic and international packages start from ${basePkg} / person.`,
        '• To prepare your tailored itinerary, please share your preferred hotel category (3★/4★/5★), trip duration, and approximate budget per person.',
      ];
    }

    default: {
      if (matchedCountry) {
        return summarizeVisaAnswer(matchedCountry, inq, lang);
      }
      if (lang === 'hinglish') {
        return [
          'Aapki requirement note kar li hai — humara Delhi desk aapko complete details aur best quote ke saath guide karne ke liye ready hai.',
          'Kripya apni preferred dates aur koi specific preference ho toh bata dijiye, hum turant options share karte hain.',
        ];
      }
      return [
        'We have noted your requirements and our Delhi desk is ready to assist you with the best options and transparent pricing.',
        'Please let us know if you have any preferred dates, hotel category, or budget so we can tailor our quote.',
      ];
    }
  }
}

export function buildSmartWhatsAppReply(
  inq: CustomerInquiry,
  lang: ReplyLanguage,
  packages: TourPackage[] = []
): string {
  const firstName = (inq.customerName || 'Traveler').trim().split(/\s+/)[0] || 'Traveler';
  const matchedCountry = matchCountryForInquiry(inq);
  const matchedPackage = matchPackageForInquiry(inq, packages);
  const cleanDetails = (inq.details || '').trim();
  const shortDetails =
    cleanDetails.length > 140 ? `${cleanDetails.slice(0, 137).trimEnd()}...` : cleanDetails;
  const travelSummary = [
    inq.travelDate && inq.travelDate !== 'Flexible' ? inq.travelDate : 'Flexible dates',
    `${Math.max(1, inq.travelers || 1)} ${inq.travelers === 1 ? 'traveler' : 'travelers'}`,
  ].join(' · ');

  let answerLines: string[];

  if (inq.serviceType === 'Visa Consultancy' && matchedCountry) {
    answerLines = summarizeVisaAnswer(matchedCountry, inq, lang);
  } else if (inq.serviceType === 'Tour Packages' && matchedPackage) {
    answerLines = summarizePackageAnswer(matchedPackage, inq, lang);
  } else if (inq.serviceType === 'General Inquiry' && matchedPackage) {
    answerLines = summarizePackageAnswer(matchedPackage, inq, lang);
  } else if (inq.serviceType === 'General Inquiry' && matchedCountry) {
    answerLines = summarizeVisaAnswer(matchedCountry, inq, lang);
  } else {
    answerLines = summarizeServiceAnswer(inq, lang);
  }

  const estimateLine =
    inq.estimatedINR && inq.estimatedINR > 0
      ? lang === 'hinglish'
        ? `Estimated Quote (subject to availability): *${formatINR(inq.estimatedINR)}*`
        : `Estimated Quote (subject to availability): *${formatINR(inq.estimatedINR)}*`
      : null;

  const headerLines =
    lang === 'hinglish'
      ? [
          `Namaste ${firstName} ji!`,
          `Main *${BRAND.name}* (${BRAND.founder}) se baat kar raha hoon. Aapki inquiry mil gayi hai.`,
          '',
          `*Ref:* ${inq.id}`,
          `*Service:* ${inq.serviceType}${inq.destination ? ` — ${inq.destination}` : ''}`,
          `*Plan:* ${travelSummary}`,
          ...(shortDetails ? [`*Aapka sawal:* "${shortDetails}"`] : []),
          '',
        ]
      : [
          `Hello ${firstName},`,
          `Greetings from *${BRAND.name}*! We received your inquiry and here are the details you asked for.`,
          '',
          `*Ref:* ${inq.id}`,
          `*Service:* ${inq.serviceType}${inq.destination ? ` — ${inq.destination}` : ''}`,
          `*Plan:* ${travelSummary}`,
          ...(shortDetails ? [`*Your query:* "${shortDetails}"`] : []),
          '',
        ];

  const footerLines = [
    ...(estimateLine ? ['', estimateLine] : []),
    '',
    lang === 'hinglish'
      ? `Koi bhi aur sawal ho toh yahin reply karein ya call karein: *${BRAND.phoneDisplay}*`
      : `Reply here anytime or call us directly at *${BRAND.phoneDisplay}*`,
    `— ${BRAND.name} · Delhi Desk`,
  ];

  return [...headerLines, ...answerLines, ...footerLines].join('\n');
}
