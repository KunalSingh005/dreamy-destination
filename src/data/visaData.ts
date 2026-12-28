export const BRAND = {
  name: 'Dreamy Destination',
  tagline: 'Your Dream Journey Begins Here!',
  founder: 'Joginder Thakur',
  phoneDisplay: '+91 93150 93163',
  phoneHref: 'tel:+919315093163',
  whatsappNumber: '919315093163',
  email: 'destinationdreamyy@gmail.com',
  address: 'B-1010, Block B, Sawda Colony, Delhi – 110081, India.',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Sawda+Colony+Delhi+110081+India',
};

export type RegionFilter = 'All' | 'Europe & UK' | 'Middle East & Asia' | 'Americas & Pacific';

export type PackageCategory = 'All' | 'International' | 'Honeymoon' | 'Family & Group' | 'Domestic';

export type ServiceType =
  | 'Visa Consultancy'
  | 'Tour Packages'
  | 'Flight Tickets'
  | 'Rail Europe'
  | 'Transfers'
  | 'Travel Insurance'
  | 'General Inquiry';

export type ProcessingSpeed = 'standard' | 'express' | 'urgent';

export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Confirmed';

export type VisaApplicationStatus =
  | 'Documents Received'
  | 'Verification & Filing'
  | 'Under Embassy Review'
  | 'Approved & Dispatched';

export interface ChecklistItem {
  id: string;
  label: string;
  category: 'Identity' | 'Financial' | 'Travel' | 'Supporting';
  required: boolean;
  hint: string;
}

export interface VisaOption {
  id: string;
  label: string;
  entryType: 'Single Entry' | 'Multiple Entry';
  stayDuration: string;
  validity: string;
  embassyFeeINR: number;
  serviceFeeINR: number;
  standardDays: string;
  expressAvailable: boolean;
  urgentAvailable: boolean;
}

export interface CountryVisa {
  id: string;
  code: string;
  name: string;
  capital: string;
  region: Exclude<RegionFilter, 'All'>;
  summary: string;
  image?: string;
  popular: boolean;
  fastestTurnaround: string;
  processingMode: 'E-Visa' | 'Sticker Visa' | 'E-Visa / Sticker' | 'Visa on Arrival';
  options: VisaOption[];
  checklist: ChecklistItem[];
}

export interface ServicePillar {
  id: string;
  serviceType: ServiceType;
  index: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  description: string;
  turnaround: string;
  startingLabel: string;
  startingPriceINR: number;
  ctaLabel: string;
  defaultDestinationId: string;
  subServices: string[];
  image: string;
  imageAlt: string;
}

export interface TourPackage {
  id: string;
  title: string;
  destination: string;
  category: Exclude<PackageCategory, 'All'>;
  duration: string;
  priceINR: number;
  priceNote: string;
  highlights: string[];
  image?: string;
  accentCode: string;
  featured: boolean;
}

export interface TimelineEvent {
  stage: VisaApplicationStatus;
  dateLabel: string;
  note: string;
  completed: boolean;
  current: boolean;
}

export interface CustomerInquiry {
  id: string;
  ownerUid?: string;
  createdAt: string;
  serviceType: ServiceType;
  destination: string;
  customerName: string;
  email: string;
  phone: string;
  travelDate: string;
  travelers: number;
  details: string;
  estimatedINR?: number;
  status: InquiryStatus;
}

export interface VisaBooking {
  trackingId: string;
  ownerUid?: string;
  createdAt: string;
  countryId: string;
  countryName: string;
  visaOptionId: string;
  visaLabel: string;
  speed: ProcessingSpeed;
  travelers: number;
  doorstepPickup: boolean;
  travelerName: string;
  email: string;
  phone: string;
  passportNumber: string;
  travelDate: string;
  notes: string;
  totalINR: number;
  status: VisaApplicationStatus;
  expectedDispatch: string;
  officeAssigned: string;
  timeline: TimelineEvent[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  outcome: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type PolicyKey = 'privacy' | 'terms' | 'cancellation' | 'disclaimer' | 'faqs';

export const HERO_IMAGE = '/src/assets/images/hero_diplomatic_terminal_1797916347166.jpg';
export const DESK_IMAGE = '/src/assets/images/service_visa_desk_1797916348720.jpg';
export const OFFICE_IMAGE = '/src/assets/images/office_delhi_lounge_1797916351853.jpg';
export const DUBAI_IMAGE = '/src/assets/images/dest_dubai_skyline_1797916349837.jpg';
export const ASIA_IMAGE = '/src/assets/images/dest_vietnam_halong_1797916350554.jpg';
export const EUROPE_IMAGE = '/src/assets/images/dest_europe_paris_1797916351582.jpg';
export const SINGAPORE_IMAGE = '/src/assets/images/pkg_singapore_twilight_1798118260051.jpg';
export const JAPAN_IMAGE = '/src/assets/images/pkg_japan_kyoto_1798118261838.jpg';
export const KASHMIR_IMAGE = '/src/assets/images/pkg_kashmir_dal_1798118263278.jpg';
export const GOA_IMAGE = '/src/assets/images/pkg_goa_beach_1798444360665.jpg';
export const KERALA_IMAGE = '/src/assets/images/pkg_kerala_backwaters_1798444360236.jpg';
export const RAJASTHAN_IMAGE = '/src/assets/images/pkg_rajasthan_palace_1798444360275.jpg';
export const SWISS_IMAGE = '/src/assets/images/dest_swiss_alps_1798118263454.jpg';
export const MALDIVES_IMAGE = '/src/assets/images/dest_maldives_villas_1798118263829.jpg';
export const LONDON_IMAGE = '/src/assets/images/dest_london_westminster_1798118262775.jpg';
export const THAILAND_IMAGE = '/src/assets/images/pkg_thailand_bangkok_1798448384683.jpg';

export const SPEED_CONFIG: Record<
  ProcessingSpeed,
  { label: string; subtitle: string; surchargePerTravelerINR: number }
> = {
  standard: {
    label: 'Standard Desk',
    subtitle: 'Normal embassy queue',
    surchargePerTravelerINR: 0,
  },
  express: {
    label: 'Express Priority',
    subtitle: 'Priority file audit & fast lodging',
    surchargePerTravelerINR: 1850,
  },
  urgent: {
    label: 'Urgent 24h Desk',
    subtitle: 'Same-day review & priority lane',
    surchargePerTravelerINR: 3900,
  },
};

export const DOORSTEP_PICKUP_FEE_INR = 650;
export const GST_RATE = 0.18;

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'visa-consultancy',
    serviceType: 'Visa Consultancy',
    index: '01',
    tabLabel: 'Visa Consultancy',
    title: 'Complete visa guidance from checklist review to stamped approval',
    subtitle: 'Tourist · Business · Family Visit · Student · Transit',
    description:
      'Skip form errors and confusing embassy portals. Our Delhi consultancy handles documentation audits, application form filling, cover letters, appointment booking, and end-to-end follow-up for 14+ global destinations.',
    turnaround: '2–15 working days',
    startingLabel: 'Desk fee from',
    startingPriceINR: 1500,
    ctaLabel: 'Enquire for Visa Assistance',
    defaultDestinationId: 'switzerland',
    subServices: [
      'Tourist Visa',
      'Business Visa',
      'Visit Visa',
      'Family Visit Visa',
      'Student Visa',
      'Transit Visa',
      'Visa Documentation',
      'Visa Application Form Filling',
      'Appointment Assistance',
    ],
    image: DESK_IMAGE,
    imageAlt: 'Navy leather passport folio and brass fountain pen on consultation desk',
  },
  {
    id: 'tour-packages',
    serviceType: 'Tour Packages',
    index: '02',
    tabLabel: 'Tour Packages',
    title: 'Handpicked domestic & international holidays tailored to you',
    subtitle: 'Honeymoon · Family · Group · Customized · Luxury',
    description:
      'From romantic Maldives overwater escapes and Switzerland-Paris rail tours to curated Kerala, Kashmir, and Goa getaways, every itinerary includes trusted hotels, guided sightseeing, and transparent per-person pricing.',
    turnaround: 'Instant quote within 2 hrs',
    startingLabel: 'Packages from',
    startingPriceINR: 18999,
    ctaLabel: 'Request Tour Package Quote',
    defaultDestinationId: 'dubai',
    subServices: [
      'Domestic Tour Packages',
      'International Tour Packages',
      'Honeymoon Packages',
      'Family Holidays',
      'Group Tours',
      'Customized Packages',
      'Weekend Getaways',
      'Luxury Holidays',
    ],
    image: ASIA_IMAGE,
    imageAlt: 'Golden sunrise over tranquil emerald waters and limestone islands',
  },
  {
    id: 'flight-tickets',
    serviceType: 'Flight Tickets',
    index: '03',
    tabLabel: 'Flight Tickets',
    title: 'Competitive domestic, international & corporate airfare ticketing',
    subtitle: 'One-Way · Round-Trip · Group · Corporate Desks',
    description:
      'Get curated flight routings with flexible baggage and date-change options, hold-fare assistance for visa dossiers, group fare negotiations, and dedicated corporate ticketing support.',
    turnaround: 'Same-day fare confirmation',
    startingLabel: 'Service fee from',
    startingPriceINR: 499,
    ctaLabel: 'Enquire for Flight Tickets',
    defaultDestinationId: 'dubai',
    subServices: [
      'Domestic Flights',
      'International Flights',
      'One-Way Tickets',
      'Round-Trip Tickets',
      'Group Bookings',
      'Corporate Bookings',
    ],
    image: HERO_IMAGE,
    imageAlt: 'International airport lounge overlooking aircraft at sunrise',
  },
  {
    id: 'rail-europe',
    serviceType: 'Rail Europe',
    index: '04',
    tabLabel: 'Rail Europe',
    title: 'Seamless Eurail passes & high-speed European rail reservations',
    subtitle: 'TGV · Eurostar · Swiss Travel Pass · Intercity',
    description:
      'Glide between Paris, Zurich, Milan, Munich, and Amsterdam city centers without airport transfers. We book official Eurail passes, seat reservations, and scenic panoramic trains like the Glacier Express.',
    turnaround: 'Same-day e-ticket issue',
    startingLabel: 'Passes from',
    startingPriceINR: 14500,
    ctaLabel: 'Enquire for Rail Europe',
    defaultDestinationId: 'europe',
    subServices: [
      'Europe Train Tickets',
      'Eurail Pass',
      'Intercity Train Reservations',
      'International Rail Travel',
    ],
    image: SWISS_IMAGE,
    imageAlt: 'Crimson panoramic train crossing stone arch viaduct in the Swiss Alps',
  },
  {
    id: 'transfers',
    serviceType: 'Transfers',
    index: '05',
    tabLabel: 'Transfers',
    title: 'Reliable airport pickups, chauffeur cars & intercity mobility',
    subtitle: 'Private Cabs · Chauffeur Fleet · Group Coaches',
    description:
      'Arrive stress-free with flight-tracked airport pickups, English-speaking chauffeurs, comfortable intercity sedans, and spacious tempo travellers or coaches for family and corporate groups.',
    turnaround: 'Instant booking confirmation',
    startingLabel: 'Transfers from',
    startingPriceINR: 1800,
    ctaLabel: 'Book Airport or City Transfer',
    defaultDestinationId: 'dubai',
    subServices: [
      'Airport Pickup & Drop',
      'Private Cab Transfers',
      'Intercity Transfers',
      'Chauffeur-Driven Cars',
      'Group Transportation',
    ],
    image: DUBAI_IMAGE,
    imageAlt: 'Downtown Dubai skyline glowing at twilight above calm water',
  },
  {
    id: 'travel-insurance',
    serviceType: 'Travel Insurance',
    index: '06',
    tabLabel: 'Travel Insurance',
    title: 'Embassy-compliant medical, Schengen & multi-trip travel cover',
    subtitle: 'Schengen €30,000+ · Student · Family · Annual Multi-Trip',
    description:
      'Protect your trip against medical emergencies, flight delays, and baggage loss. We issue embassy-approved certificates in minutes, including mandatory Schengen €30,000 coverage and student university waivers.',
    turnaround: 'Policy issued in 30 mins',
    startingLabel: 'Plans from',
    startingPriceINR: 699,
    ctaLabel: 'Get Travel Insurance Quote',
    defaultDestinationId: 'europe',
    subServices: [
      'Domestic Travel Insurance',
      'International Travel Insurance',
      'Schengen Insurance',
      'Student Insurance',
      'Family Travel Insurance',
      'Multi-Trip Insurance',
    ],
    image: OFFICE_IMAGE,
    imageAlt: 'Dreamy Destination private consultation desk in Delhi',
  },
];

export const INITIAL_PACKAGES: TourPackage[] = [
  {
    id: 'pkg-dubai-luxury',
    title: 'Dubai Bur Dubai 5N/6D Tour Package',
    destination: 'Dubai · Bur Dubai',
    category: 'International',
    duration: '6 Days / 5 Nights',
    priceINR: 44850,
    priceNote: 'AED 1,950 / person · double sharing (excl. GST)',
    highlights: [
      'CITYMAX Bur Dubai (3★ · Daily Breakfast)',
      'Falcon Dhow Cruise, City Tour & Burj Khalifa',
      'Desert Safari BBQ, Miracle Garden & Global Village',
    ],
    image: DUBAI_IMAGE,
    accentCode: 'DXB',
    featured: true,
  },
  {
    id: 'pkg-thailand-pattaya-bangkok',
    title: 'Thailand Holiday Package – Pattaya & Bangkok',
    destination: 'Pattaya (3N) · Bangkok (3N)',
    category: 'International',
    duration: '7 Days / 6 Nights',
    priceINR: 78754,
    priceNote: 'per person · flights + hotels + tours',
    highlights: [
      'IndiGo Flights (DEL–BKK) · 6E 1347 / 6E 1305',
      '4★ Grand Bella Pattaya & Ramada D’MA Bangkok',
      'Alcazar, Coral Island, Cruise & Safari World',
    ],
    image: THAILAND_IMAGE,
    accentCode: 'BKK',
    featured: true,
  },
  {
    id: 'pkg-swiss-paris',
    title: 'Paris & Swiss Alps Rail Escape',
    destination: 'Switzerland & France',
    category: 'Honeymoon',
    duration: '8 Days / 7 Nights',
    priceINR: 138500,
    priceNote: 'per person · Eurail + stays',
    highlights: ['TGV Paris–Zurich Rail Pass', 'Mt. Titlis & Interlaken Tour', 'Seine River Cruise'],
    image: EUROPE_IMAGE,
    accentCode: 'EUR',
    featured: true,
  },
  {
    id: 'pkg-asia-honeymoon',
    title: 'Emerald Islands Honeymoon',
    destination: 'Bali & Maldives',
    category: 'Honeymoon',
    duration: '6 Days / 5 Nights',
    priceINR: 74999,
    priceNote: 'per person · resort + transfers',
    highlights: ['Private Airport Transfers', 'Sunset Island Cruise', 'Candlelight Dinner Included'],
    image: MALDIVES_IMAGE,
    accentCode: 'MLD',
    featured: true,
  },
  {
    id: 'pkg-singapore-thailand',
    title: 'Singapore & Thailand Family Trio',
    destination: 'Singapore & Thailand',
    category: 'Family & Group',
    duration: '7 Days / 6 Nights',
    priceINR: 64500,
    priceNote: 'per person · guided tours',
    highlights: ['Universal Studios Passes', 'Coral Island Speedboat', 'Daily Breakfast & Transfers'],
    image: SINGAPORE_IMAGE,
    accentCode: 'SIN',
    featured: false,
  },
  {
    id: 'pkg-japan-explorer',
    title: 'Tokyo, Kyoto & Osaka Heritage',
    destination: 'Japan',
    category: 'International',
    duration: '7 Days / 6 Nights',
    priceINR: 149000,
    priceNote: 'per person · rail + hotels',
    highlights: ['Shinkansen Bullet Train', 'Mount Fuji Day Excursion', 'Visa Documentation Support'],
    image: JAPAN_IMAGE,
    accentCode: 'JPN',
    featured: false,
  },
  {
    id: 'pkg-kashmir-domestic',
    title: 'Kashmir Valley Family Getaway',
    destination: 'Srinagar · Gulmarg · Pahalgam',
    category: 'Domestic',
    duration: '5 Days / 4 Nights',
    priceINR: 18999,
    priceNote: 'per person · houseboat + cab',
    highlights: ['Dal Lake Houseboat Stay', 'Private Chauffeur Sedan', 'Shikara Ride & Sightseeing'],
    image: KASHMIR_IMAGE,
    accentCode: 'SXR',
    featured: false,
  },
  {
    id: 'pkg-goa-domestic',
    title: 'Goa Beach & Heritage 4N/5D',
    destination: 'North & South Goa · Panjim',
    category: 'Domestic',
    duration: '5 Days / 4 Nights',
    priceINR: 16499,
    priceNote: 'per person · resort + transfers',
    highlights: [
      '4★ Beach Resort (Daily Breakfast)',
      'North & South Goa Private Sightseeing',
      'Mandovi Sunset Cruise & Airport Transfers',
    ],
    image: GOA_IMAGE,
    accentCode: 'GOI',
    featured: true,
  },
  {
    id: 'pkg-kerala-domestic',
    title: 'Kerala Backwaters & Hills 5N/6D',
    destination: 'Munnar · Thekkady · Alleppey',
    category: 'Domestic',
    duration: '6 Days / 5 Nights',
    priceINR: 22500,
    priceNote: 'per person · houseboat + cab',
    highlights: [
      'Munnar Tea Hills & Eravikulam Tour',
      'Private Alleppey Deluxe Houseboat',
      'Chauffeur Cab from Kochi Airport (COK)',
    ],
    image: KERALA_IMAGE,
    accentCode: 'COK',
    featured: false,
  },
  {
    id: 'pkg-rajasthan-domestic',
    title: 'Royal Rajasthan Heritage 5N/6D',
    destination: 'Jaipur · Jodhpur · Udaipur',
    category: 'Domestic',
    duration: '6 Days / 5 Nights',
    priceINR: 24999,
    priceNote: 'per person · palaces + cab',
    highlights: [
      '4★ Heritage Hotels (Daily Breakfast)',
      'Amer Fort, Mehrangarh & Lake Pichola',
      'Private Chauffeur Vehicle Throughout',
    ],
    image: RAJASTHAN_IMAGE,
    accentCode: 'JAI',
    featured: false,
  },
];

const SCHENGEN_CHECKLIST: ChecklistItem[] = [
  {
    id: 'sc-1',
    label: 'Original passport valid 3+ months beyond departure',
    category: 'Identity',
    required: true,
    hint: 'Issued within the last 10 years with at least 2 blank pages.',
  },
  {
    id: 'sc-2',
    label: 'Two biometric photographs (35×45 mm, white matte)',
    category: 'Identity',
    required: true,
    hint: '80% face coverage, taken within the last 3 months.',
  },
  {
    id: 'sc-3',
    label: 'Stamped 6-month bank statement & 3-year ITR',
    category: 'Financial',
    required: true,
    hint: 'Bank seal and signature required on the final page.',
  },
  {
    id: 'sc-4',
    label: 'Confirmed hotel vouchers & flight itinerary',
    category: 'Travel',
    required: true,
    hint: 'Our team prepares embassy-compliant cover letter and routing.',
  },
  {
    id: 'sc-5',
    label: 'Schengen travel insurance (€30,000 minimum cover)',
    category: 'Supporting',
    required: true,
    hint: 'We issue compliant certificates in 30 minutes.',
  },
  {
    id: 'sc-6',
    label: 'Employment NOC / leave letter or business GST proof',
    category: 'Supporting',
    required: true,
    hint: 'Include 3 months salary slips if salaried.',
  },
];

export const COUNTRIES: CountryVisa[] = [
  {
    id: 'dubai',
    code: 'AE',
    name: 'Dubai',
    capital: 'Dubai · Abu Dhabi',
    region: 'Middle East & Asia',
    summary: '30-day & 60-day tourist, family visit, and multiple-entry UAE e-visas.',
    image: DUBAI_IMAGE,
    popular: true,
    fastestTurnaround: '24–48 hrs',
    processingMode: 'E-Visa',
    options: [
      {
        id: 'ae-30-single',
        label: '30-Day Tourist E-Visa',
        entryType: 'Single Entry',
        stayDuration: '30 Days',
        validity: '60 Days',
        embassyFeeINR: 5600,
        serviceFeeINR: 1200,
        standardDays: '2–3 working days',
        expressAvailable: true,
        urgentAvailable: true,
      },
      {
        id: 'ae-60-multi',
        label: '60-Day Multiple Entry',
        entryType: 'Multiple Entry',
        stayDuration: '60 Days',
        validity: '60 Days',
        embassyFeeINR: 14200,
        serviceFeeINR: 1850,
        standardDays: '3–4 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'ae-1',
        label: 'Passport front & back color scan (6+ months validity)',
        category: 'Identity',
        required: true,
        hint: 'High-resolution scan without flash glare.',
      },
      {
        id: 'ae-2',
        label: 'Recent white-background digital photo',
        category: 'Identity',
        required: true,
        hint: 'Clear face lighting, neutral expression.',
      },
      {
        id: 'ae-3',
        label: 'Confirmed return flight ticket & hotel voucher',
        category: 'Travel',
        required: true,
        hint: 'Or Emirates ID copy if staying with family.',
      },
      {
        id: 'ae-4',
        label: 'PAN card & last 3 months bank statement (if required)',
        category: 'Financial',
        required: false,
        hint: 'Helpful for solo travelers under 30.',
      },
    ],
  },
  {
    id: 'europe',
    code: 'EU',
    name: 'Europe',
    capital: '29 Schengen States',
    region: 'Europe & UK',
    summary: 'Complete multi-country Schengen tourist, business & Rail Europe dossiers.',
    image: EUROPE_IMAGE,
    popular: true,
    fastestTurnaround: '10–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'eu-tourist-c',
        label: 'Schengen Tourist (Type C)',
        entryType: 'Single Entry',
        stayDuration: 'Up to 90 Days',
        validity: '180 Days',
        embassyFeeINR: 8200,
        serviceFeeINR: 3400,
        standardDays: '10–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
      {
        id: 'eu-business-multi',
        label: 'Business Multiple Entry',
        entryType: 'Multiple Entry',
        stayDuration: 'Up to 90 Days',
        validity: '1 Year',
        embassyFeeINR: 8200,
        serviceFeeINR: 4200,
        standardDays: '10–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: SCHENGEN_CHECKLIST,
  },
  {
    id: 'singapore',
    code: 'SG',
    name: 'Singapore',
    capital: 'Singapore',
    region: 'Middle East & Asia',
    summary: 'Fast Form 14A tourist & business e-visa filing with Arrival Card guidance.',
    image: SINGAPORE_IMAGE,
    popular: true,
    fastestTurnaround: '3–5 days',
    processingMode: 'E-Visa / Sticker',
    options: [
      {
        id: 'sg-tourist',
        label: 'Singapore Tourist e-Visa',
        entryType: 'Multiple Entry',
        stayDuration: '30 Days',
        validity: 'Up to 2 Years',
        embassyFeeINR: 1900,
        serviceFeeINR: 1650,
        standardDays: '3–5 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'sg-1',
        label: 'Original valid passport (6+ months validity)',
        category: 'Identity',
        required: true,
        hint: 'At least 2 blank pages.',
      },
      {
        id: 'sg-2',
        label: 'Two matte photographs (35×45 mm, white background)',
        category: 'Identity',
        required: true,
        hint: '80% face proportion.',
      },
      {
        id: 'sg-3',
        label: 'Signed Form 14A & 3-month updated bank statement',
        category: 'Financial',
        required: true,
        hint: 'We pre-fill Form 14A for your signature.',
      },
      {
        id: 'sg-4',
        label: 'Confirmed return flight & hotel booking',
        category: 'Travel',
        required: true,
        hint: 'Matching passport name.',
      },
    ],
  },
  {
    id: 'switzerland',
    code: 'CH',
    name: 'Switzerland',
    capital: 'Zurich · Geneva · Interlaken',
    region: 'Europe & UK',
    summary: 'Swiss Schengen tourist & honeymoon visa assistance with VFS slot booking.',
    popular: false,
    image: SWISS_IMAGE,
    fastestTurnaround: '10–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'ch-tourist',
        label: 'Swiss Schengen Tourist',
        entryType: 'Single Entry',
        stayDuration: 'Up to 90 Days',
        validity: '180 Days',
        embassyFeeINR: 8200,
        serviceFeeINR: 3400,
        standardDays: '10–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: SCHENGEN_CHECKLIST.map((item, i) => ({ ...item, id: `ch-${i + 1}` })),
  },
  {
    id: 'france',
    code: 'FR',
    name: 'France',
    capital: 'Paris · Nice · Lyon',
    region: 'Europe & UK',
    summary: 'France-Visas form preparation, TLS/VFS appointment booking & cover letters.',
    popular: false,
    fastestTurnaround: '10–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'fr-tourist',
        label: 'France Short-Stay Tourist',
        entryType: 'Single Entry',
        stayDuration: 'Up to 90 Days',
        validity: '180 Days',
        embassyFeeINR: 8200,
        serviceFeeINR: 3400,
        standardDays: '10–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: SCHENGEN_CHECKLIST.map((item, i) => ({ ...item, id: `fr-${i + 1}` })),
  },
  {
    id: 'italy',
    code: 'IT',
    name: 'Italy',
    capital: 'Rome · Venice · Milan',
    region: 'Europe & UK',
    summary: 'Italy Schengen documentation, hotel confirmation & appointment assistance.',
    popular: false,
    fastestTurnaround: '12–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'it-tourist',
        label: 'Italy Schengen Tourist',
        entryType: 'Single Entry',
        stayDuration: 'Up to 90 Days',
        validity: '180 Days',
        embassyFeeINR: 8200,
        serviceFeeINR: 3400,
        standardDays: '12–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: SCHENGEN_CHECKLIST.map((item, i) => ({ ...item, id: `it-${i + 1}` })),
  },
  {
    id: 'germany',
    code: 'DE',
    name: 'Germany',
    capital: 'Berlin · Munich · Frankfurt',
    region: 'Europe & UK',
    summary: 'VIDEX form filling for business, trade fair, family visit & tourist visas.',
    popular: false,
    fastestTurnaround: '10–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'de-tourist',
        label: 'Germany Tourist / Business',
        entryType: 'Single Entry',
        stayDuration: 'Up to 90 Days',
        validity: '180 Days',
        embassyFeeINR: 8200,
        serviceFeeINR: 3500,
        standardDays: '10–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: SCHENGEN_CHECKLIST.map((item, i) => ({ ...item, id: `de-${i + 1}` })),
  },
  {
    id: 'uk',
    code: 'GB',
    name: 'UK',
    capital: 'London · Edinburgh · Manchester',
    region: 'Europe & UK',
    summary: 'Standard Visitor, student & family visit applications with VFS support.',
    popular: true,
    image: LONDON_IMAGE,
    fastestTurnaround: '7–15 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'gb-6m',
        label: '6-Month Standard Visitor',
        entryType: 'Multiple Entry',
        stayDuration: 'Up to 180 Days',
        validity: '6 Months',
        embassyFeeINR: 12900,
        serviceFeeINR: 3800,
        standardDays: '12–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
      {
        id: 'gb-2y',
        label: '2-Year Visitor Visa',
        entryType: 'Multiple Entry',
        stayDuration: 'Up to 180 Days',
        validity: '2 Years',
        embassyFeeINR: 47200,
        serviceFeeINR: 4900,
        standardDays: '12–15 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'gb-1',
        label: 'Original passport & previous expired passports',
        category: 'Identity',
        required: true,
        hint: 'Shows travel history to strengthen application.',
      },
      {
        id: 'gb-2',
        label: '6-month bank statement & FD / asset summary',
        category: 'Financial',
        required: true,
        hint: 'Clear source of funds matching trip budget.',
      },
      {
        id: 'gb-3',
        label: 'Income Tax Returns (last 3 years)',
        category: 'Financial',
        required: true,
        hint: 'Portal acknowledgement PDFs.',
      },
      {
        id: 'gb-4',
        label: 'Employer NOC or business registration proof',
        category: 'Supporting',
        required: true,
        hint: 'Role, tenure & approved leave dates.',
      },
    ],
  },
  {
    id: 'usa',
    code: 'US',
    name: 'USA',
    capital: 'New York · San Francisco · Miami',
    region: 'Americas & Pacific',
    summary: 'B1/B2 tourist & business DS-160 filing, fee payment & interview prep.',
    popular: false,
    fastestTurnaround: 'Appointment based',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'us-b1b2',
        label: 'B1/B2 Visitor (10-Year)',
        entryType: 'Multiple Entry',
        stayDuration: 'Up to 180 Days',
        validity: '10 Years',
        embassyFeeINR: 15600,
        serviceFeeINR: 4500,
        standardDays: 'Varies by consulate slot',
        expressAvailable: false,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'us-1',
        label: 'Valid passport (6+ months beyond intended stay)',
        category: 'Identity',
        required: true,
        hint: 'Bring all old passports to interview.',
      },
      {
        id: 'us-2',
        label: 'DS-160 confirmation page & appointment letter',
        category: 'Supporting',
        required: true,
        hint: 'Prepared completely by our visa specialist.',
      },
      {
        id: 'us-3',
        label: 'Financial proofs, ITRs & employment letter',
        category: 'Financial',
        required: true,
        hint: 'Demonstrates strong home ties.',
      },
    ],
  },
  {
    id: 'australia',
    code: 'AU',
    name: 'Australia',
    capital: 'Sydney · Melbourne · Perth',
    region: 'Americas & Pacific',
    summary: 'Subclass 600 Visitor online ImmiAccount submission & biometric scheduling.',
    popular: false,
    fastestTurnaround: '12–20 days',
    processingMode: 'E-Visa',
    options: [
      {
        id: 'au-600',
        label: 'Visitor Visa (Subclass 600)',
        entryType: 'Multiple Entry',
        stayDuration: 'Up to 90 Days',
        validity: '1–3 Years',
        embassyFeeINR: 10900,
        serviceFeeINR: 3900,
        standardDays: '12–20 working days',
        expressAvailable: false,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'au-1',
        label: 'Color scan of all stamped passport pages',
        category: 'Identity',
        required: true,
        hint: 'Full passport PDF scan.',
      },
      {
        id: 'au-2',
        label: '6-month bank statement, ITR & salary slips',
        category: 'Financial',
        required: true,
        hint: 'Include property/FD proofs if available.',
      },
      {
        id: 'au-3',
        label: 'Purpose-of-visit cover letter & itinerary',
        category: 'Travel',
        required: true,
        hint: 'Drafted by our consultancy team.',
      },
    ],
  },
  {
    id: 'thailand',
    code: 'TH',
    name: 'Thailand',
    capital: 'Bangkok · Phuket · Krabi',
    region: 'Middle East & Asia',
    summary: 'Digital Arrival Card assistance, sticker visas & curated island itineraries.',
    popular: false,
    image: ASIA_IMAGE,
    fastestTurnaround: '24–72 hrs',
    processingMode: 'E-Visa / Sticker',
    options: [
      {
        id: 'th-tourist',
        label: 'Thailand Tourist Entry Support',
        entryType: 'Single Entry',
        stayDuration: '60 Days',
        validity: '90 Days',
        embassyFeeINR: 2800,
        serviceFeeINR: 1200,
        standardDays: '2–3 working days',
        expressAvailable: true,
        urgentAvailable: true,
      },
    ],
    checklist: [
      {
        id: 'th-1',
        label: 'Passport bio-data page scan (6+ months validity)',
        category: 'Identity',
        required: true,
        hint: 'Clear color scan.',
      },
      {
        id: 'th-2',
        label: 'Confirmed return ticket & hotel confirmation',
        category: 'Travel',
        required: true,
        hint: 'Required for border arrival.',
      },
      {
        id: 'th-3',
        label: 'Proof of funds / forex card copy',
        category: 'Financial',
        required: false,
        hint: 'Recommended for smooth immigration check.',
      },
    ],
  },
  {
    id: 'maldives',
    code: 'MV',
    name: 'Maldives',
    capital: 'Malé · North Atoll',
    region: 'Middle East & Asia',
    summary: 'IMUGA Traveller Declaration filing plus luxury overwater villa resort packages.',
    popular: false,
    image: MALDIVES_IMAGE,
    fastestTurnaround: 'Same day',
    processingMode: 'Visa on Arrival',
    options: [
      {
        id: 'mv-imuga',
        label: 'IMUGA Arrival & Resort File',
        entryType: 'Single Entry',
        stayDuration: '30 Days',
        validity: '30 Days',
        embassyFeeINR: 0,
        serviceFeeINR: 1500,
        standardDays: 'Same day filing',
        expressAvailable: false,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'mv-1',
        label: 'Machine-readable passport (6+ months validity)',
        category: 'Identity',
        required: true,
        hint: 'Required for free 30-day visa on arrival.',
      },
      {
        id: 'mv-2',
        label: 'Confirmed resort voucher & return flight',
        category: 'Travel',
        required: true,
        hint: 'Mandatory for IMUGA QR generation.',
      },
    ],
  },
  {
    id: 'bali',
    code: 'ID',
    name: 'Bali',
    capital: 'Ubud · Seminyak · Nusa Dua',
    region: 'Middle East & Asia',
    summary: 'Indonesia e-VOA filing, customs declaration & private villa honeymoon tours.',
    popular: false,
    fastestTurnaround: '24 hrs',
    processingMode: 'E-Visa',
    options: [
      {
        id: 'id-evoa',
        label: 'Bali e-VOA (30 Days)',
        entryType: 'Single Entry',
        stayDuration: '30 Days',
        validity: '90 Days',
        embassyFeeINR: 2850,
        serviceFeeINR: 950,
        standardDays: '1–2 working days',
        expressAvailable: true,
        urgentAvailable: true,
      },
    ],
    checklist: [
      {
        id: 'id-1',
        label: 'Passport bio page scan (6+ months validity)',
        category: 'Identity',
        required: true,
        hint: 'JPEG/PDF without cropped corners.',
      },
      {
        id: 'id-2',
        label: 'Recent color passport photograph',
        category: 'Identity',
        required: true,
        hint: 'White background recommended.',
      },
      {
        id: 'id-3',
        label: 'Return ticket & Bali hotel address',
        category: 'Travel',
        required: true,
        hint: 'Used for electronic customs & tourist levy.',
      },
    ],
  },
  {
    id: 'japan',
    code: 'JP',
    name: 'Japan',
    capital: 'Tokyo · Kyoto · Osaka',
    region: 'Middle East & Asia',
    summary: 'Short-stay tourist & business VFS dossiers with day-by-day Japan itineraries.',
    popular: false,
    image: JAPAN_IMAGE,
    fastestTurnaround: '7–10 days',
    processingMode: 'Sticker Visa',
    options: [
      {
        id: 'jp-tourist',
        label: 'Japan Short-Stay Tourist',
        entryType: 'Single Entry',
        stayDuration: '15–30 Days',
        validity: '90 Days',
        embassyFeeINR: 500,
        serviceFeeINR: 2950,
        standardDays: '7–10 working days',
        expressAvailable: true,
        urgentAvailable: false,
      },
    ],
    checklist: [
      {
        id: 'jp-1',
        label: 'Original valid passport & 2×2 inch white photos',
        category: 'Identity',
        required: true,
        hint: 'Strictly 45×45 mm format.',
      },
      {
        id: 'jp-2',
        label: 'Last 3 years ITR & 6-month bank statement',
        category: 'Financial',
        required: true,
        hint: 'Must show consistent balance.',
      },
      {
        id: 'jp-3',
        label: 'Day-wise schedule of stay & hotel confirmations',
        category: 'Travel',
        required: true,
        hint: 'We format the official Japan schedule template.',
      },
    ],
  },
];

export const INITIAL_BOOKINGS: VisaBooking[] = [
  {
    trackingId: 'DD-2026-1042',
    createdAt: '2026-12-18T09:15:00Z',
    countryId: 'dubai',
    countryName: 'Dubai',
    visaOptionId: 'ae-30-single',
    visaLabel: '30-Day Tourist E-Visa',
    speed: 'express',
    travelers: 2,
    doorstepPickup: false,
    travelerName: 'Rohan Malhotra',
    email: 'r.malhotra@example.com',
    phone: '+91 98110 44210',
    passportNumber: 'Z4821930',
    travelDate: '2027-01-08',
    notes: 'Family New Year holiday in Dubai Marina.',
    totalINR: 20426,
    status: 'Approved & Dispatched',
    expectedDispatch: 'Issued 19 Dec 2026',
    officeAssigned: 'Sawda Colony Desk, Delhi',
    timeline: [
      {
        stage: 'Documents Received',
        dateLabel: '18 Dec · 09:15 IST',
        note: 'Passport scans & photographs verified for 2 travelers.',
        completed: true,
        current: false,
      },
      {
        stage: 'Verification & Filing',
        dateLabel: '18 Dec · 11:30 IST',
        note: 'Filed via Dreamy Destination express UAE portal.',
        completed: true,
        current: false,
      },
      {
        stage: 'Under Embassy Review',
        dateLabel: '18 Dec · 17:45 IST',
        note: 'Immigration screening cleared.',
        completed: true,
        current: false,
      },
      {
        stage: 'Approved & Dispatched',
        dateLabel: '19 Dec · 09:10 IST',
        note: 'Approved PDF e-visas sent via email & WhatsApp.',
        completed: true,
        current: true,
      },
    ],
  },
  {
    trackingId: 'DD-2026-1089',
    createdAt: '2026-12-19T14:30:00Z',
    countryId: 'switzerland',
    countryName: 'Switzerland',
    visaOptionId: 'ch-tourist',
    visaLabel: 'Swiss Schengen Tourist',
    speed: 'standard',
    travelers: 2,
    doorstepPickup: true,
    travelerName: 'Ananya Deshmukh',
    email: 'ananya.d@example.com',
    phone: '+91 98204 71982',
    passportNumber: 'N7193842',
    travelDate: '2027-02-14',
    notes: 'Paired with Paris–Zurich Eurail Pass inquiry.',
    totalINR: 25197,
    status: 'Under Embassy Review',
    expectedDispatch: 'Est. 05 Jan 2027',
    officeAssigned: 'Sawda Colony Desk, Delhi',
    timeline: [
      {
        stage: 'Documents Received',
        dateLabel: '19 Dec · 14:30 IST',
        note: 'Dossier collected and bank statements checked.',
        completed: true,
        current: false,
      },
      {
        stage: 'Verification & Filing',
        dateLabel: '20 Dec · 10:20 IST',
        note: 'Cover letter, Schengen insurance & VFS slot completed.',
        completed: true,
        current: false,
      },
      {
        stage: 'Under Embassy Review',
        dateLabel: '21 Dec · 09:40 IST',
        note: 'Submitted at Embassy of Switzerland, New Delhi.',
        completed: false,
        current: true,
      },
      {
        stage: 'Approved & Dispatched',
        dateLabel: 'Pending',
        note: 'Insured return courier after decision.',
        completed: false,
        current: false,
      },
    ],
  },
];

export const INITIAL_INQUIRIES: CustomerInquiry[] = [
  {
    id: 'INQ-2026-201',
    createdAt: '2026-12-20T11:20:00Z',
    serviceType: 'Tour Packages',
    destination: 'Switzerland & France',
    customerName: 'Neha & Kabir Verma',
    email: 'neha.verma@example.com',
    phone: '+91 98112 34098',
    travelDate: '2027-03-10',
    travelers: 2,
    details: 'Looking for 8-day honeymoon itinerary including Paris & Interlaken Eurail.',
    estimatedINR: 277000,
    status: 'Quoted',
  },
  {
    id: 'INQ-2026-204',
    createdAt: '2026-12-21T09:05:00Z',
    serviceType: 'Flight Tickets',
    destination: 'Dubai',
    customerName: 'Sandeep Gupta',
    email: 'sandeep.g@example.com',
    phone: '+91 98990 12345',
    travelDate: '2027-01-22',
    travelers: 4,
    details: 'Round-trip DEL to DXB family fares with extra check-in baggage.',
    status: 'New',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Dreamy Destination handled our entire Switzerland & Paris honeymoon—Schengen visas, Eurail passes, hotels, and airport transfers—without a single missed connection.',
    author: 'Priya & Aarav Kapoor',
    role: 'Honeymoon Travelers',
    organization: 'Rohini, Delhi',
    outcome: 'Schengen approved in 9 working days',
  },
  {
    id: 't2',
    quote:
      'We booked family flight tickets, Dubai visas, and private desert transfers together over WhatsApp. Transparent pricing and genuinely responsive personal guidance.',
    author: 'Rajesh Sharma',
    role: 'Business Owner',
    organization: 'Pitampura, New Delhi',
    outcome: '4 Dubai visas cleared in 36 hours',
  },
  {
    id: 't3',
    quote:
      'Joginder ji reviewed my parents’ UK tourist file line by line and arranged embassy-compliant insurance on the spot. Both visas arrived smoothly.',
    author: 'Meera Kulkarni',
    role: 'Senior Architect',
    organization: 'Gurugram, Haryana',
    outcome: '6-month UK visitor visas approved',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'f1',
    question: 'Do you assist with visa form filling and appointment booking?',
    answer:
      'Yes. Our Visa Consultancy desk handles complete documentation checklists, online form filling (DS-160, Schengen, UK, Form 14A, Australia ImmiAccount), cover letters, and embassy/VFS appointment scheduling.',
  },
  {
    id: 'f2',
    question: 'Can I customize a honeymoon or family tour package?',
    answer:
      'Absolutely. Every package shown can be customized for travel dates, hotel category, private chauffeur transfers, flights, and optional Rail Europe upgrades.',
  },
  {
    id: 'f3',
    question: 'How do payments and bookings work right now?',
    answer:
      'Right now our website focuses on personalized inquiries and instant cost estimates. Once you submit a request or message us on WhatsApp (+91 93150 93163), our Delhi desk shares a confirmed quote and flexible payment instructions.',
  },
  {
    id: 'f4',
    question: 'Is Schengen-compliant travel insurance available?',
    answer:
      'Yes. We issue embassy-approved €30,000+ Schengen policies, student insurance, family coverage, and annual multi-trip plans typically within 30 minutes.',
  },
];

export const POLICY_CONTENT: Record<PolicyKey, { title: string; updated: string; paragraphs: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    paragraphs: [
      'Dreamy Destination respects your privacy and collects only the contact, travel, and documentation details required to prepare visa consultations, holiday quotes, flight tickets, transfers, and travel insurance.',
      'Your personal information is never sold or shared with unrelated third-party marketers. Data is shared strictly with authorized airlines, hotels, embassies, visa application centers, and insurance underwriters as needed to fulfill your inquiry.',
      'To request removal or correction of your contact records, write to destinationdreamyy@gmail.com or call +91 93150 93163.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Last updated: December 2026',
    paragraphs: [
      'All quotes provided through the website or WhatsApp desk are subject to seat availability, currency fluctuation, and embassy or airline fare rules at the time of final confirmation.',
      'Travelers are responsible for ensuring passports carry at least 6 months validity from the date of return and sufficient blank pages for visa stamps.',
      'Visa approval timelines and final decisions rest solely with the respective embassy, consulate, or immigration authority. Dreamy Destination provides expert preparation and facilitation services.',
    ],
  },
  cancellation: {
    title: 'Cancellation & Refund Policy',
    updated: 'Last updated: December 2026',
    paragraphs: [
      'Government visa fees, VFS biometric fees, and courier charges paid to external authorities are strictly non-refundable once submitted, regardless of application outcome.',
      'Tour package, flight ticket, Rail Europe, and hotel cancellations follow the respective supplier and airline tariff rules communicated in your written quote before confirmation.',
      'Eligible refunds are processed to the original payment method within 7–14 working days after supplier clearance.',
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    updated: 'Last updated: December 2026',
    paragraphs: [
      'Destination summaries, starting package prices, processing timelines, and document checklists on this website are provided for general guidance and may be updated by embassies or travel suppliers without prior notice.',
      'Displayed prices are indicative starting rates in Indian Rupees (INR). Exact payable totals are confirmed individually in writing prior to booking.',
      'Dreamy Destination is an independent travel agency and visa consultancy based in Delhi, India, and is not affiliated with any foreign government embassy.',
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    updated: 'Updated December 2026',
    paragraphs: [],
  },
};
