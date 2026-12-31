export interface PackageStop {
  name: string;
  type: 'Drive-through' | 'Photo stop' | 'Guided visit';
}

export interface PackageServiceEntry {
  service: string;
  detail: string;
  mode: 'Private' | 'SIC' | 'Entry' | 'Leisure';
  modeLabel: string;
}

export interface PackageDayPlan {
  dayNumber: number;
  dayTitle: string;
  dateLabel: string;
  subtitle: string;
  summary: string;
  note?: string;
  stops?: PackageStop[];
  services: PackageServiceEntry[];
}

export interface PackageTermItem {
  title: string;
  body: string;
}

export interface PackageGuestGuide {
  title: string;
  bullets: string[];
}

export interface PackageFlightInfo {
  label: string;
  airline: string;
  flightNumber: string;
  dateLabel: string;
  fromLabel: string;
  toLabel: string;
}

export interface PackageDetailInfo {
  packageId: string;
  refCode: string;
  travelWindow: string;
  paxLabel: string;
  paxCount: number;
  durationLabel: string;
  hotelName: string;
  hotelStars: string;
  hotelLocation: string;
  stayNightsLabel: string;
  mealPlan: string;
  roomConfig: string;
  checkInOut: string;
  tourismDirhamNote: string;
  localTaxLabel?: string;
  priceHeaderLabel?: string;
  pricePerPersonAED?: number;
  totalGroupAED?: number;
  pricePerPersonINR?: number;
  totalGroupINR?: number;
  taxNote: string;
  footerNote?: string;
  returnNote?: string;
  flights?: PackageFlightInfo[];
  helplineUAE: string;
  helplineLabel?: string;
  helplineButtonLabel?: string;
  days: PackageDayPlan[];
  inclusions: string[];
  exclusions: string[];
  terms: PackageTermItem[];
  guestGuides: PackageGuestGuide[];
}

const STANDARD_BOOKING_TERMS: PackageTermItem[] = [
  {
    title: '1. Voucher Verification',
    body: 'Clients must verify all booking and voucher details immediately upon receipt and report discrepancies without delay. Issues raised after services are utilized cannot be entertained.',
  },
  {
    title: '2. Supplier Liability',
    body: 'The Company acts solely as a booking facilitator/intermediary and is not liable for hotel, airline, rail, transport, or activity quality, overbooking, or operational schedule changes.',
  },
  {
    title: '3. Cancellation Policy',
    body: 'Cancellations strictly follow each supplier’s local-time timelines and penalties (fully refundable, partially refundable, or non-refundable). Non-refundable bookings cannot be cancelled, amended, or refunded.',
  },
  {
    title: '4. Amendments & Changes',
    body: 'Post-confirmation changes (dates, names, services, itinerary) require supplier approval and may incur additional charges. Non-refundable bookings cannot be amended.',
  },
  {
    title: '5. No-Show Policy',
    body: 'Failure to utilize confirmed services at the scheduled time counts as a no-show and is non-refundable unless confirmed otherwise in writing. Unused services are non-transferable.',
  },
  {
    title: '6. Force Majeure',
    body: 'Not liable for delays, changes, or cancellations caused by natural disasters, weather closures, government restrictions, strikes, or technical/system failures beyond reasonable control.',
  },
  {
    title: '7. Travel Documents & Compliance',
    body: 'Guests are solely responsible for valid passports, visas, permits, and required travel documents. Not liable for visa rejection, entry denial, immigration delays, or deportation.',
  },
  {
    title: '8. Acceptance of Terms',
    body: 'Booking confirmation, voucher issuance/use, or payment release constitutes full binding acceptance. No verbal changes allowed; non-refundable rules strictly apply.',
  },
];

export const PACKAGE_DETAILS: Record<string, PackageDetailInfo> = {
  'pkg-dubai-luxury': {
    packageId: 'pkg-dubai-luxury',
    refCode: 'DD-QT-2026-5216',
    travelWindow: '30 Dec 2026 – 04 Jan 2027',
    paxLabel: '4 Male Adults',
    paxCount: 4,
    durationLabel: '5 Nights / 6 Days',
    hotelName: 'CITYMAX Hotel Bur Dubai',
    hotelStars: '3 Star',
    hotelLocation: 'Bur Dubai, UAE',
    stayNightsLabel: '5 Nights (30 Dec, 31 Dec, 01 Jan, 02 Jan, 03 Jan)',
    mealPlan: 'Bed & Breakfast (BB)',
    roomConfig: '2 Standard Double Rooms (4 Pax)',
    checkInOut: 'Check-in 14:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'Tourism Dirham',
    tourismDirhamNote: 'AED 10 / room / night payable directly at hotel (est. AED 100 total for 2 rooms × 5 nights).',
    pricePerPersonAED: 1950,
    totalGroupAED: 7800,
    taxNote: 'Double sharing · Excluding GST & Tourism Dirham',
    footerNote: 'Peak New Year rates & rooms subject to availability at confirmation.',
    returnNote:
      'Day 3 Dubai Mall includes a one-way private drop so guests can enjoy the Dubai Fountain & shopping at leisure. Return cab or metro can be taken directly or arranged on request.',
    helplineUAE: '+971 52 592 5868',
    helplineLabel: '24/7 Dubai On-Tour Emergency Helpline',
    helplineButtonLabel: 'Call Dubai Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Dubai & Marina Deluxe Dhow Cruise',
        dateLabel: 'Wed, 30 Dec 2026',
        subtitle: 'Airport Transfer & Evening Cruise',
        summary:
          'Welcome & meet-and-greet at Dubai International Airport (DXB) followed by a private transfer to CITYMAX Hotel Bur Dubai (check-in 14:00 hrs). In the evening, enjoy a private two-way transfer (18:30 hrs) to the Marina Deluxe Falcon Dhow Cruise with buffet dinner and panoramic skyline views.',
        services: [
          {
            service: 'DXB Airport Arrival → Hotel',
            detail: 'Bur Dubai / Deira / SZR / Downtown · 1–7 Seater',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Marina Cruise Transfers (Two-Way)',
            detail: '1–7 Seater · Start Time: 18:30 hrs',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Marina Deluxe Dhow Cruise',
            detail: 'Falcon Dhow Cruise with Dinner · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: "Free Day at Leisure (New Year's Eve)",
        dateLabel: 'Thu, 31 Dec 2026',
        subtitle: 'Self-Guided Exploration',
        summary:
          'Enjoy breakfast at the hotel followed by a completely flexible self-guided day across Dubai — malls, beaches, Old Dubai souks, and New Year’s Eve viewpoints at your own pace.',
        note: 'Optional New Year’s Eve gala dinner, yacht, or special cruise passes can be quoted separately.',
        services: [
          {
            service: 'Free Day — Leisure',
            detail: '4 Adults · No scheduled transfers',
            mode: 'Leisure',
            modeLabel: 'At Leisure',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Dubai City Tour, Dubai Mall & Burj Khalifa 124th/125th',
        dateLabel: 'Fri, 01 Jan 2027',
        subtitle: 'Iconic Landmarks & Observation Decks',
        summary:
          'Explore Dubai’s heritage and modern skyline on a 4-hour guided city tour (SIC). Later, travel privately to Dubai Mall and ascend to Levels 124 & 125 of the Burj Khalifa (non-prime hours) for sweeping panoramic views of the skyline, coastline, and desert.',
        stops: [
          { name: 'Deira & Bur Dubai', type: 'Drive-through' },
          { name: 'Dubai Frame', type: 'Photo stop' },
          { name: 'La Mer Beach', type: 'Photo stop' },
          { name: 'Burj Al Arab', type: 'Photo stop' },
          { name: 'Qasr Hotel', type: 'Drive-through' },
          { name: 'Atlantis The Palm', type: 'Photo stop' },
          { name: 'Dubai Marina', type: 'Photo stop' },
          { name: 'Zabeel Palace', type: 'Photo stop' },
        ],
        services: [
          {
            service: 'Dubai City Tour (4 Hours)',
            detail: '4 Adults · Duration: 4 hrs',
            mode: 'SIC',
            modeLabel: 'SIC Transfer Only',
          },
          {
            service: 'Dubai Mall Transfer (One-Way)',
            detail: 'Bur Dubai / Deira / SZR / Downtown · 1–7 Seater',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Burj Khalifa 124th & 125th Floor',
            detail: 'Non-Prime Hours Ticket · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Arabian Desert Safari & BBQ Dinner (Falcon Camp)',
        dateLabel: 'Sat, 02 Jan 2027',
        subtitle: 'Dune Bashing & Cultural Evening',
        summary:
          'Head out into the Arabian desert dunes for thrilling dune bashing followed by cultural performances and a freshly prepared BBQ dinner at Falcon Camp (standard ticket, SIC transfer).',
        note: 'Carry a light jacket or shawl — January desert evenings get pleasantly cool.',
        services: [
          {
            service: 'Desert Safari with BBQ Dinner',
            detail: 'Sharing pickup & drop-off · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Transfer Only',
          },
          {
            service: 'Desert Safari — Falcon Camp',
            detail: 'Standard Ticket · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Miracle Garden & Global Village Combo',
        dateLabel: 'Sun, 03 Jan 2027',
        subtitle: 'Floral Wonders & 90+ Country Carnival',
        summary:
          'Visit Dubai Miracle Garden — spanning 72,000+ sq. m. (780,000 sq. ft.) of towering seasonal flower arches and displays (opened Valentine’s Day 2013) — then continue to Global Village to explore pavilions from 90+ countries, street food, shopping, and live shows.',
        services: [
          {
            service: 'Miracle Garden + Global Village',
            detail: 'Combo sightseeing transfers · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Transfer Only',
          },
          {
            service: 'Miracle Garden + Global Village Entry',
            detail: 'Combo Entry Tickets · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Hotel Check-Out & Departure to DXB Airport',
        dateLabel: 'Mon, 04 Jan 2027',
        subtitle: 'Private Airport Drop',
        summary:
          'After breakfast and check-out (11:00 hrs), enjoy a direct private 1–7 seater transfer from CITYMAX Hotel Bur Dubai to Dubai International Airport (DXB) per your flight departure schedule.',
        services: [
          {
            service: 'Hotel → DXB Airport Departure',
            detail: 'Bur Dubai / Deira / SZR / Downtown · 1–7 Seater',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '5 nights at CITYMAX Hotel Bur Dubai (3★) in 2 Standard Double Rooms',
      'Daily breakfast (BB) at the hotel for all 4 adults',
      'Private return DXB airport transfers (1–7 seater vehicle)',
      'Private two-way Marina Cruise transfers (start 18:30 hrs)',
      'Falcon Dhow Cruise with Dinner (Dubai Marina · 4 adults)',
      '4-hour Dubai City Tour (SIC transfer only)',
      'Private one-way transfer to Dubai Mall',
      'Burj Khalifa Levels 124 & 125 non-prime tickets (4 adults)',
      'Desert Safari with BBQ Dinner at Falcon Camp (standard · SIC)',
      'Miracle Garden + Global Village combo tickets & SIC transfers',
      '24/7 Dubai on-tour helpline (Call / WhatsApp: +971 52 592 5868)',
    ],
    exclusions: [
      'International return airfare (available on request)',
      'UAE tourist visa fees & travel insurance',
      'GST and applicable government taxes',
      'Tourism Dirham fee: AED 10 / room / night (payable at check-in)',
      'New Year’s Eve gala dinner or special 31 Dec event passes',
      'Return transfer from Dubai Mall on Day 3 (1-way drop only)',
      'Lunches & dinners other than Dhow Cruise & Desert Safari BBQ',
      'Personal expenses, tips, laundry, minibar & optional upgrades',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Transfers, Pickup & Timings',
        bullets: [
          'Sharing (SIC) tours: Driver waits a maximum of 10 minutes.',
          'Private transfers: Driver waits a maximum of 25–30 minutes.',
          'Wait in the hotel lobby at confirmed pickup time; contact support immediately if driver is not located.',
          'Pickups/drop-offs may vary by 30–45 mins due to traffic. Itineraries cannot be modified post-arrival.',
        ],
      },
      {
        title: 'Hotel Rules & Tourism Dirham Fee',
        bullets: [
          'Standard check-in: 14:00 hrs · Check-out: 11:00 hrs.',
          'Early check-in, late check-out & smoking preference depend on availability.',
          'Payable directly at check-in (per room/night): 5★ AED 20 · 4★ AED 15 · 3★ AED 10.',
        ],
      },
      {
        title: 'Dress Code Guidelines',
        bullets: [
          'Mosques (Jumeirah) & BAPS Hindu Mandir: Women cover arms, legs & hair; Men wear long trousers & covered shoulders.',
          'Desert Safari: Comfortable loose clothes plus a light jacket/shawl for cooler evenings.',
          'Beaches & Waterparks: Modest swimwear at pool/beach only (Lycra/nylon mandatory at Aquaventure, Lost Chambers & Wild Wadi).',
          'Bars/Clubs: Smart-casual (no beachwear). Burj Al Arab dining requires formal attire.',
        ],
      },
      {
        title: 'Special Venue & Abu Dhabi Notes',
        bullets: [
          'Dubai Dolphinarium: Mandatory AED 5 Creek Park entry fee set by Dubai Municipality (separate from ticket).',
          'Waterparks / Ski Dubai: Locker charges payable directly by guests.',
          'Skydive Dubai: 18+ with original govt. photo ID, waiver, medical declaration if 70+, max weight 90 kg (women) / 100 kg (men).',
          'Sheikh Zayed Grand Mosque: Original passport/ID, strict modest dress, head covering for women, designated photo zones; Friday/holiday timings vary.',
          'Yas Island Hotels: Eligible stays include complimentary theme park tickets collected at reception.',
        ],
      },
    ],
  },

  'pkg-thailand-pattaya-bangkok': {
    packageId: 'pkg-thailand-pattaya-bangkok',
    refCode: 'DD-QT-2026-PBHGF',
    travelWindow: '31 Dec 2026 – 06 Jan 2027',
    paxLabel: '4 Adults · 2 Rooms',
    paxCount: 4,
    durationLabel: '6 Nights / 7 Days',
    hotelName: "Grand Bella Pattaya & Ramada D'MA Bangkok",
    hotelStars: '4 Star',
    hotelLocation: 'Thailand (Pattaya & Bangkok)',
    stayNightsLabel: 'Pattaya 3N (31 Dec–03 Jan) · Bangkok 3N (03 Jan–06 Jan)',
    mealPlan: 'Breakfast Included (BB)',
    roomConfig: '2 Rooms · 4 Adults',
    checkInOut: 'Check-in 14:00 hrs · Check-out 12:00 hrs · Non-Refundable',
    localTaxLabel: 'Hotel Breakdown',
    tourismDirhamNote:
      "Pattaya (3N): Grand Bella Hotel 4★ (Deluxe Room · 2 Rooms, BB) · Bangkok (3N): Ramada D'MA Bangkok 4★ (Superior Room · 2 Rooms, BB).",
    priceHeaderLabel: 'TOTAL PACKAGE COST (FLIGHTS + HOTELS + SIGHTSEEING + TRANSFERS)',
    pricePerPersonINR: 78754,
    totalGroupINR: 315017,
    taxNote: 'Flights + Hotels + Sightseeing + Transfers · 4 Adults sharing 2 Rooms',
    footerNote:
      'Quotation valid for 24 hours only. Hotel bookings are Non-Refundable; flight timings subject to airline schedule changes.',
    flights: [
      {
        label: 'Departure · Delhi to Bangkok',
        airline: 'IndiGo',
        flightNumber: '6E 1347',
        dateLabel: 'Thu, 31 Dec 2026',
        fromLabel: 'Delhi (DEL) · 06:20 AM',
        toLabel: 'Bangkok (BKK) · 12:05 PM',
      },
      {
        label: 'Return · Bangkok to Delhi',
        airline: 'IndiGo',
        flightNumber: '6E 1305',
        dateLabel: 'Wed, 06 Jan 2027',
        fromLabel: 'Bangkok (BKK) · 08:50 PM',
        toLabel: 'Delhi (DEL) · 12:05 AM (Next Day)',
      },
    ],
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Dreamy Destination Travel Desk',
    helplineButtonLabel: 'Call India Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Bangkok, Pattaya Transfer & Alcazar Show',
        dateLabel: 'Thu, 31 Dec 2026',
        subtitle: 'Pattaya · IndiGo 6E 1347 & Evening Cabaret',
        summary:
          'Depart Delhi (DEL) on IndiGo 6E 1347 at 06:20 AM and arrive at Bangkok Suvarnabhumi Airport (BKK) at 12:05 PM. Enjoy a private transfer to Grand Bella Hotel, Pattaya (3 Nights, Deluxe Room, 2 Rooms, Breakfast Included). In the evening, attend the Alcazar Show (Normal Seat).',
        services: [
          {
            service: 'IndiGo 6E 1347 (DEL → BKK)',
            detail: 'Departure 06:20 AM · Arrival 12:05 PM · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Flight Included',
          },
          {
            service: 'Bangkok Suvarnabhumi Airport → Pattaya Hotel',
            detail: 'Private transfer to Grand Bella Hotel · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Alcazar Show (Normal Seat)',
            detail: 'Evening cabaret show with private transfers · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private + Entry',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Coral Island Tour with Lunch',
        dateLabel: 'Fri, 01 Jan 2027',
        subtitle: 'Pattaya · Island Excursion (Water Sports Not Included)',
        summary:
          'After breakfast, set out for a Coral Island tour with lunch included. Relax on pristine beaches and turquoise waters (water sports are not included and can be opted locally).',
        note: 'Water sports at Coral Island are excluded.',
        services: [
          {
            service: 'Coral Island Tour with Lunch',
            detail: 'Sharing boat & tour · Water sports not included · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC + Lunch',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Floating Market Visit with Boat Ride',
        dateLabel: 'Sat, 02 Jan 2027',
        subtitle: 'Pattaya · Culture, Food & Shopping',
        summary:
          'Explore the Pattaya Floating Market with a boat ride through traditional wooden pavilions, local Thai street food, and souvenir stalls.',
        services: [
          {
            service: 'Floating Market Visit with Boat Ride',
            detail: 'Private transfer & boat ride included · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private + Entry',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Transfer to Bangkok & Chao Phraya Princess Dinner Cruise',
        dateLabel: 'Sun, 03 Jan 2027',
        subtitle: 'Bangkok · Intercity Transfer & River Cruise (Indian Food)',
        summary:
          "Transfer privately from Pattaya to Ramada D'MA Bangkok (3 Nights, Superior Room, 2 Rooms, Breakfast Included). In the evening, enjoy the Chao Phraya Princess Dinner Cruise with Indian food and skyline views.",
        services: [
          {
            service: 'Pattaya → Bangkok Hotel Transfer',
            detail: "Private transfer to Ramada D'MA Bangkok · 4 Adults",
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Chao Phraya Princess Dinner Cruise',
            detail: 'With Indian Food · Sharing transfers · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC + Dinner',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Bangkok City Tour — Golden & Marble Buddha & Gems Gallery',
        dateLabel: 'Mon, 04 Jan 2027',
        subtitle: 'Bangkok · Temples & Gems Gallery Visit',
        summary:
          'Experience Bangkok’s iconic cultural landmarks on a guided city tour covering the Golden Buddha, the Marble Buddha, and a visit to the Gems Gallery.',
        stops: [
          { name: 'Golden Buddha', type: 'Guided visit' },
          { name: 'Marble Buddha', type: 'Guided visit' },
          { name: 'Gems Gallery Visit', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Bangkok City Tour & Gems Gallery',
            detail: 'Golden Buddha & Marble Buddha · Sharing transfer · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Sightseeing',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Safari World & Marine Park',
        dateLabel: 'Tue, 05 Jan 2027',
        subtitle: 'Bangkok · Indian Lunch Included',
        summary:
          'Enjoy a full day at Safari World & Marine Park with exciting wildlife enclosures, live marine shows, and Indian lunch included.',
        services: [
          {
            service: 'Safari World & Marine Park',
            detail: 'Indian lunch included · Sharing transfers · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC + Lunch',
          },
        ],
      },
      {
        dayNumber: 7,
        dayTitle: 'Departure — Airport Transfer & Return Flight to Delhi',
        dateLabel: 'Wed, 06 Jan 2027',
        subtitle: 'Bangkok → Delhi · IndiGo 6E 1305',
        summary:
          "Transfer privately from Ramada D'MA Bangkok to Suvarnabhumi Airport (BKK) and board your return IndiGo flight 6E 1305 at 08:50 PM, arriving in Delhi (DEL) at 12:05 AM (Next Day).",
        services: [
          {
            service: 'Bangkok Hotel → Suvarnabhumi Airport (BKK)',
            detail: 'Private departure transfer · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'IndiGo 6E 1305 (BKK → DEL)',
            detail: 'Departure 08:50 PM · Arrival 12:05 AM (Next Day) · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Flight Included',
          },
        ],
      },
    ],
    inclusions: [
      'Return IndiGo flights: 6E 1347 (DEL → BKK) & 6E 1305 (BKK → DEL)',
      '3 nights at Grand Bella Hotel, Pattaya (4★ · Deluxe Room · 2 Rooms · Breakfast)',
      "3 nights at Ramada D'MA Bangkok (4★ · Superior Room · 2 Rooms · Breakfast)",
      'Private transfers: BKK Airport → Pattaya, Pattaya → Bangkok & Bangkok → BKK Airport',
      'Alcazar Show (Normal Seat) in Pattaya',
      'Coral Island Tour with Lunch (excl. water sports)',
      'Floating Market visit with Boat Ride',
      'Chao Phraya Princess Dinner Cruise with Indian Food',
      'Bangkok City Tour (Golden Buddha & Marble Buddha) & Gems Gallery Visit',
      'Safari World & Marine Park with Indian Lunch',
    ],
    exclusions: [
      'Water sports at Coral Island (payable directly at the beach)',
      'Personal expenses, tips, laundry & meals not mentioned',
      'Thailand visa / arrival fees (if applicable for nationality)',
      'Travel insurance, room upgrades & early check-in / late check-out',
      'Any airline baggage add-ons or seat selection charges',
    ],
    terms: [
      {
        title: '1. Non-Refundable Hotels',
        body: 'Hotel bookings at Grand Bella Hotel Pattaya and Ramada D’MA Bangkok are strictly Non-Refundable once confirmed.',
      },
      {
        title: '2. Quote Validity (24 Hours)',
        body: 'This package quotation is valid for 24 hours only; rates are subject to availability of flights and rooms at confirmation.',
      },
      {
        title: '3. Valid Passport Mandatory',
        body: 'A valid passport (recommended minimum 6 months validity from return date) is mandatory for international travel.',
      },
      {
        title: '4. Payment & Cancellation Policy',
        body: 'Standard payment terms and supplier/airline cancellation policies apply. Non-refundable bookings cannot be amended or refunded.',
      },
      {
        title: '5. Coral Island Water Sports',
        body: 'Water sports at Coral Island (parasailing, jet ski, sea walk, etc.) are excluded from the package cost.',
      },
      {
        title: '6. Flight Schedule Changes',
        body: 'IndiGo flight timings (6E 1347 / 6E 1305) are subject to airline schedule changes and operational advisories.',
      },
      {
        title: '7. Voucher Verification',
        body: 'Clients must verify all flight, hotel, and tour voucher details immediately upon receipt and report discrepancies right away.',
      },
      {
        title: '8. Acceptance of Terms',
        body: 'Booking confirmation, voucher issuance, or payment release constitutes full binding acceptance of all terms stated herein.',
      },
    ],
    guestGuides: [
      {
        title: 'Flight Check-In & Baggage',
        bullets: [
          'Arrive at Delhi (DEL) and Bangkok (BKK) airports at least 3 hours prior to IndiGo international departure.',
          'Flight timings (6E 1347: 06:20 AM → 12:05 PM; 6E 1305: 08:50 PM → 12:05 AM next day) are subject to airline changes.',
        ],
      },
      {
        title: 'Passport & Entry Compliance',
        bullets: [
          'Carry a valid original passport with minimum 6 months validity from your return date.',
          'Keep printed hotel vouchers and return flight e-tickets handy for immigration checks.',
        ],
      },
      {
        title: 'Non-Refundable Hotels & Transfers',
        bullets: [
          "Both Grand Bella Hotel Pattaya and Ramada D'MA Bangkok are Non-Refundable once booked.",
          'Be ready in the hotel lobby 10 minutes before scheduled pickups; allow buffer for Bangkok traffic.',
        ],
      },
      {
        title: 'Temples, Cruise & Island Tips',
        bullets: [
          'Dress modestly (covered shoulders & knees) when visiting the Golden Buddha and Marble Buddha temples.',
          'Carry swimwear, sunscreen & spare clothes for Coral Island; water sports are optional and paid locally.',
        ],
      },
    ],
  },
};
