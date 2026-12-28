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

  'pkg-swiss-paris': {
    packageId: 'pkg-swiss-paris',
    refCode: 'DD-QT-2026-5217',
    travelWindow: 'Customizable · Best Apr – Oct',
    paxLabel: '2 Adults (Couple)',
    paxCount: 2,
    durationLabel: '7 Nights / 8 Days',
    hotelName: '4-Star Central Paris & Interlaken Hotels',
    hotelStars: '4 Star',
    hotelLocation: 'Paris, France & Swiss Alps',
    stayNightsLabel: '7 Nights (3N Paris · 4N Interlaken / Lucerne)',
    mealPlan: 'Daily Breakfast (BB)',
    roomConfig: '1 Superior Double Room (2 Pax)',
    checkInOut: 'Check-in 15:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'City Tourist Tax',
    tourismDirhamNote: 'Approx. EUR 4–8 / person / night payable directly at hotel check-out (Paris & Switzerland).',
    pricePerPersonINR: 138500,
    totalGroupINR: 277000,
    taxNote: 'Double sharing · Eurail + stays · Excl. flights, visa & GST',
    footerNote: 'Peak summer rail seats & Alpine hotels subject to availability at confirmation.',
    returnNote:
      'High-speed TGV Lyria Paris–Zurich seat reservations are issued prior to departure. Guests must arrive at Gare de Lyon at least 30 minutes before boarding.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Europe On-Tour Support Desk',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Paris & Seine Evening Cruise',
        dateLabel: 'Day 01',
        subtitle: 'Airport Transfer & Illuminated Landmarks',
        summary:
          'Arrive at Paris Charles de Gaulle (CDG) and transfer privately to your centrally located 4-star hotel. After check-in, glide past the illuminated Eiffel Tower, Notre-Dame, and Louvre on a romantic Seine River evening cruise.',
        services: [
          {
            service: 'CDG Airport → Paris Hotel',
            detail: 'Private Sedan with English-speaking driver · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Bateaux Parisiens Seine Cruise',
            detail: '1-Hour Scenic Evening Cruise · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Paris City Tour & Eiffel Tower 2nd Level',
        dateLabel: 'Day 02',
        subtitle: 'Classic Boulevards & Skyline Views',
        summary:
          'Discover the romance of Paris on a guided city tour covering iconic boulevards and historic landmarks, followed by reserved entry to the Eiffel Tower 2nd Level for panoramic city vistas.',
        stops: [
          { name: 'Champs-Élysées', type: 'Drive-through' },
          { name: 'Arc de Triomphe', type: 'Photo stop' },
          { name: 'Louvre Pyramid', type: 'Photo stop' },
          { name: 'Eiffel Tower 2nd Lvl', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Paris Highlights City Tour',
            detail: 'Half-Day Guided Sightseeing · 2 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Tour',
          },
          {
            service: 'Eiffel Tower 2nd Level Ticket',
            detail: 'Timed-Entry Pass · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Disneyland Paris or Versailles (At Leisure)',
        dateLabel: 'Day 03',
        subtitle: 'Flexible Romantic Day',
        summary:
          'Enjoy breakfast at the hotel followed by a relaxed day exploring Montmartre cafes, boutique shopping along Rue Saint-Honoré, or optional excursions to Disneyland Paris / Palace of Versailles.',
        note: 'Optional Disneyland 1-Day/1-Park passes or Louvre skip-the-line tickets can be added on request.',
        services: [
          {
            service: 'Free Day — Paris Exploration',
            detail: 'Optional upgrades quoted separately · 2 Adults',
            mode: 'Leisure',
            modeLabel: 'At Leisure',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'TGV Lyria Paris to Zurich & Transfer to Interlaken',
        dateLabel: 'Day 04',
        subtitle: 'High-Speed Rail into the Alps',
        summary:
          'Board the high-speed TGV Lyria from Paris Gare de Lyon to Switzerland, then continue via scenic Swiss Federal Railways to Interlaken nestled between Lake Thun and Lake Brienz. Check in and stroll along Höheweg.',
        services: [
          {
            service: 'TGV Lyria Paris → Zurich / Basel',
            detail: '2nd Class Reserved Seats · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Rail Included',
          },
          {
            service: 'Swiss Rail Pass (Interlaken)',
            detail: 'Panoramic transfer via Swiss Travel Pass · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Pass Included',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Interlaken & Optional Jungfraujoch — Top of Europe',
        dateLabel: 'Day 05',
        subtitle: 'Alpine Glaciers & Lakeside Villages',
        summary:
          'Take in crisp Alpine air and turquoise lakes at your own pace, or upgrade to the iconic Eiger Express gondola & cogwheel train to Jungfraujoch (3,454 m) for snow-covered peaks and the Ice Palace.',
        note: 'Carry warm layers, sunglasses, and comfortable walking shoes for high-altitude snow excursions.',
        services: [
          {
            service: 'Interlaken / Grindelwald Leisure',
            detail: 'Discounted mountain cableway via Swiss Pass · 2 Adults',
            mode: 'Leisure',
            modeLabel: 'At Leisure',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Mt. Titlis Rotair Gondola & Lucerne Tour',
        dateLabel: 'Day 06',
        subtitle: 'Snow Peaks, Cliff Walk & Chapel Bridge',
        summary:
          'Travel to Engelberg and ascend Mt. Titlis aboard the rotating Rotair cable car. Experience the Titlis Cliff Walk suspension bridge and Glacier Cave before exploring medieval Lucerne.',
        stops: [
          { name: 'Mt. Titlis Rotair', type: 'Guided visit' },
          { name: 'Cliff Walk Bridge', type: 'Photo stop' },
          { name: 'Chapel Bridge', type: 'Photo stop' },
          { name: 'Lion Monument', type: 'Photo stop' },
        ],
        services: [
          {
            service: 'Mt. Titlis Cable Car Excursion',
            detail: 'Round-trip Rotair Gondola Ticket · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
          {
            service: 'Lucerne Old Town Orientation',
            detail: 'Self-guided lakeside walk via Swiss Pass · 2 Adults',
            mode: 'Leisure',
            modeLabel: 'At Leisure',
          },
        ],
      },
      {
        dayNumber: 7,
        dayTitle: 'Lake Lucerne Cruise & Golden Pass Scenic Route',
        dateLabel: 'Day 07',
        subtitle: 'Scenic Lakes & Farewell Swiss Evening',
        summary:
          'Enjoy a serene steamer cruise on Lake Lucerne surrounded by Alpine peaks (included with your Swiss Travel Pass), followed by chocolate shopping and a relaxing final evening.',
        services: [
          {
            service: 'Lake Lucerne Panoramic Cruise',
            detail: 'Included with active Swiss Travel Pass · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Pass Included',
          },
        ],
      },
      {
        dayNumber: 8,
        dayTitle: 'Hotel Check-Out & Departure to Zurich Airport',
        dateLabel: 'Day 08',
        subtitle: 'Seamless Rail Airport Connection',
        summary:
          'After breakfast and check-out (11:00 hrs), travel effortlessly to Zurich Airport (ZRH) using your Swiss Travel Pass for your onward flight home with unforgettable European memories.',
        services: [
          {
            service: 'Hotel → Zurich Airport (ZRH)',
            detail: 'Swiss Federal Railways direct connection · 2 Adults',
            mode: 'Private',
            modeLabel: 'Rail Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '3 nights in central 4★ Paris hotel with daily breakfast',
      '4 nights in 4★ Interlaken / Lucerne hotel with daily breakfast',
      'Private arrival transfer from Paris CDG airport',
      'TGV Lyria Paris–Switzerland reserved rail tickets',
      'Swiss Travel Pass (Consecutive 4-Day Pass · 2nd Class)',
      'Seine River evening sightseeing cruise (Paris)',
      'Paris Highlights city tour & Eiffel Tower 2nd Level entry',
      'Mt. Titlis rotating Rotair cable car excursion tickets',
      'Lake Lucerne panoramic boat cruise access (via Swiss Pass)',
      'Schengen visa checklist & Rail Europe e-ticket support',
    ],
    exclusions: [
      'International return airfare (available on request)',
      'Schengen visa fees, VFS charges & mandatory €30,000 insurance',
      'GST and TCS as applicable under Indian tax rules',
      'Hotel city tourist taxes (payable directly at check-out)',
      'Optional Jungfraujoch excursion & Disneyland Paris passes',
      'Lunches, dinners, porterage & personal expenses',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Rail Europe & Luggage Tips',
        bullets: [
          'Arrive 30 minutes prior to TGV Lyria departures; carry printed or digital QR e-tickets.',
          'Keep luggage manageable (1 large suitcase + 1 cabin bag per person) for quick platform boarding.',
          'Validate your Swiss Travel Pass start date carefully before boarding.',
        ],
      },
      {
        title: 'Hotel & City Tax Rules',
        bullets: [
          'Standard European check-in is 15:00 hrs and check-out is 11:00 hrs.',
          'City tourist taxes (approx. EUR 4–8/person/night) are payable locally at hotel reception.',
          'Keep a valid physical passport ready for mandatory hotel police registration.',
        ],
      },
      {
        title: 'Weather & Alpine Packing',
        bullets: [
          'Even in summer, Mt. Titlis & Jungfraujoch stay near 0°C — pack thermal/fleece layers.',
          'UV-protective sunglasses and waterproof walking shoes are recommended for snow decks.',
        ],
      },
      {
        title: 'Schengen Compliance & Safety',
        bullets: [
          'Carry passport copies, travel insurance certificate, and return flight tickets at all times.',
          'Keep valuables secure in crowded Paris metro stations and tourist squares.',
        ],
      },
    ],
  },

  'pkg-asia-honeymoon': {
    packageId: 'pkg-asia-honeymoon',
    refCode: 'DD-QT-2026-5218',
    travelWindow: 'Customizable · Best Nov – Apr',
    paxLabel: '2 Adults (Couple)',
    paxCount: 2,
    durationLabel: '5 Nights / 6 Days',
    hotelName: 'Bali Pool Villa & Maldives Overwater Resort',
    hotelStars: '4–5 Star',
    hotelLocation: 'Ubud, Bali & North Malé Atoll',
    stayNightsLabel: '5 Nights (2N Bali Pool Villa · 3N Maldives Beach/Water Villa)',
    mealPlan: 'Daily Breakfast + Select Dinners',
    roomConfig: '1 Honeymoon Villa Suite (2 Pax)',
    checkInOut: 'Check-in 14:00 hrs · Check-out 12:00 hrs',
    localTaxLabel: 'Green Tax & Levy',
    tourismDirhamNote: 'Bali Tourist Levy (IDR 150,000/pax) & Maldives Green Tax payable per regulations if not pre-paid.',
    pricePerPersonINR: 74999,
    totalGroupINR: 149998,
    taxNote: 'Double sharing · Resort + transfers · Excl. flights & GST',
    footerNote: 'Honeymoon bed decoration & perks require marriage certificate within 6–12 months (resort policy).',
    returnNote:
      'Combined speedboats & flight timings between Bali (DPS) and Malé (MLE) are matched closely. Please share final flight PNRs 7 days before travel.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Island Honeymoon Support Desk',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Bali & Private Ubud Villa Check-In',
        dateLabel: 'Day 01',
        subtitle: 'Warm Welcome & Floral Villa Setup',
        summary:
          'Meet your private chauffeur at Ngurah Rai Airport (DPS) and transfer straight to your lush Ubud private pool villa with romantic floral welcome setup and relaxing evening at leisure.',
        services: [
          {
            service: 'DPS Airport → Ubud Villa',
            detail: 'Private AC SUV · Flower garland welcome · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Ubud Rice Terraces, Swing & Balinese Spa',
        dateLabel: 'Day 02',
        subtitle: 'Emerald Jungles & Couple Wellness',
        summary:
          'Explore Tegalalang Rice Terraces, Tirta Empul temple, and enjoy an iconic jungle swing photo session. Unwind back in Ubud with a rejuvenating 60-minute traditional Balinese couple massage.',
        stops: [
          { name: 'Tegalalang Terrace', type: 'Photo stop' },
          { name: 'Jungle Couple Swing', type: 'Guided visit' },
          { name: 'Tirta Empul Temple', type: 'Guided visit' },
          { name: 'Ubud Art Market', type: 'Drive-through' },
        ],
        services: [
          {
            service: 'Private Ubud Highlights Tour',
            detail: '8-Hour Chauffeur Car · Entry included · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
          {
            service: '60-Min Balinese Couple Spa',
            detail: 'Aromatherapy massage & floral bath · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Fly to Maldives & Speedboat to Resort Island',
        dateLabel: 'Day 03',
        subtitle: 'Turquoise Lagoon Arrival',
        summary:
          'Check out from Bali and fly onward to Velana International Airport (MLE), Maldives. Board a scenic return speedboat straight to your resort island for lagoon views and sunset relaxation.',
        services: [
          {
            service: 'Bali Hotel → DPS Airport',
            detail: 'Private departure transfer · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'MLE Airport → Island Resort',
            detail: 'Shared Luxury Speedboat Transfer · 2 Adults',
            mode: 'Private',
            modeLabel: 'Boat Transfer',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Sunset Island Cruise & Romantic Candlelight Dinner',
        dateLabel: 'Day 04',
        subtitle: 'Dolphin Waters & Beachfront Dining',
        summary:
          'Spend the morning snorkeling or unwinding by the infinity pool. In the late afternoon, sail aboard a traditional dhoni for a sunset cruise before enjoying a private beach candlelight dinner under the stars.',
        services: [
          {
            service: 'Maldives Sunset Dhoni Cruise',
            detail: 'Light refreshments included · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
          {
            service: 'Private Beach Candlelight Dinner',
            detail: '3-Course curated couple setup · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Dining Included',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Leisure Island Day & Optional Water Sports',
        dateLabel: 'Day 05',
        subtitle: 'Kayaking, Coral Reefs & Hammocks',
        summary:
          'Wake up to turquoise waves with a complimentary floating breakfast (resort permitting) and spend a blissfully slow day kayaking, paddleboarding, or booking an optional reef snorkeling trip.',
        note: 'Non-motorized water sports (kayaks/stand-up paddle) are typically included at participating resorts.',
        services: [
          {
            service: 'Island Resort Leisure Day',
            detail: 'Beach, infinity pool & house-reef access · 2 Adults',
            mode: 'Leisure',
            modeLabel: 'At Leisure',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Resort Check-Out & Speedboat to MLE Airport',
        dateLabel: 'Day 06',
        subtitle: 'Departure with Island Memories',
        summary:
          'After breakfast and check-out (12:00 hrs), transfer back to Velana International Airport (MLE) by speedboat timed seamlessly with your departure flight to India.',
        services: [
          {
            service: 'Island Resort → MLE Airport',
            detail: 'Scheduled return speedboat · 2 Adults',
            mode: 'Private',
            modeLabel: 'Boat Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '2 nights in Ubud Private Pool Villa with daily breakfast',
      '3 nights in Maldives Beach / Overwater Villa with breakfast',
      'Private return airport transfers in Bali (AC SUV)',
      'Return shared speedboat transfers in Maldives (MLE)',
      'Full-day private Ubud tour (Rice Terraces, Swing & Temple)',
      '60-minute Balinese couple spa treatment',
      'Sunset island dhoni cruise in Maldives',
      'Romantic beachside candlelight dinner for two',
      'Bali e-VOA & Maldives IMUGA QR filing guidance',
    ],
    exclusions: [
      'International & inter-island airfare (DPS–MLE available on request)',
      'Indonesia e-VOA fee & tourist levy (payable as applicable)',
      'GST, TCS & personal travel insurance',
      'Seaplane upgrade (available in place of speedboat)',
      'Additional meals, beverages, diving & personal expenses',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Arrival Declarations (IMUGA & e-VOA)',
        bullets: [
          'Maldives requires the free IMUGA Traveller Declaration QR completed within 96 hrs prior to arrival.',
          'Bali e-VOA & customs QR declaration are submitted online before departure to skip queues.',
        ],
      },
      {
        title: 'Speedboat & Luggage Guidance',
        bullets: [
          'Keep passport and light essentials in a small waterproof cabin bag during speedboat transfers.',
          'Speedboat transfers operate based on combined flight arrivals and weather conditions.',
        ],
      },
      {
        title: 'Temple & Island Dress Code',
        bullets: [
          'Bali temples require a sarong & sash covering knees and shoulders (usually loaned at entry).',
          'Pack reef-safe sunscreen, swimwear, light linens, and comfortable sandals.',
        ],
      },
      {
        title: 'Honeymoon Perks Eligibility',
        bullets: [
          'Complimentary floral bed setup / cake usually requires a wedding certificate dated within 6–12 months.',
          'Inform our desk at booking time so we register perks directly with both resorts.',
        ],
      },
    ],
  },

  'pkg-singapore-thailand': {
    packageId: 'pkg-singapore-thailand',
    refCode: 'DD-QT-2026-5219',
    travelWindow: 'Customizable · Year-Round',
    paxLabel: '4 Adults (Family)',
    paxCount: 4,
    durationLabel: '6 Nights / 7 Days',
    hotelName: '4-Star Singapore & Bangkok / Pattaya Hotels',
    hotelStars: '4 Star',
    hotelLocation: 'Singapore, Pattaya & Bangkok',
    stayNightsLabel: '6 Nights (3N Singapore · 2N Pattaya · 1N Bangkok)',
    mealPlan: 'Daily Breakfast (BB)',
    roomConfig: '2 Standard Double Rooms (4 Pax)',
    checkInOut: 'Check-in 14:00 hrs · Check-out 12:00 hrs',
    localTaxLabel: 'Arrival & Visa Note',
    tourismDirhamNote: 'Singapore SG Arrival Card (free) & Thailand Digital Arrival Card must be filed within 3 days before entry.',
    pricePerPersonINR: 64500,
    totalGroupINR: 258000,
    taxNote: 'Double sharing · Guided tours + stays · Excl. flights & GST',
    footerNote: 'Peak school-holiday dates & Universal Studios express passes subject to availability.',
    returnNote:
      'Inter-city transfers between Bangkok Suvarnabhumi (BKK) and Pattaya take approx. 2 hours. Keep light snacks and water handy for families with children.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Asia Family Tour Support Desk',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Singapore & Gardens by the Bay / Night Safari',
        dateLabel: 'Day 01',
        subtitle: 'Airport Transfer & Evening Glow',
        summary:
          'Arrive at Changi Airport and transfer privately to your Singapore hotel. In the evening, witness the futuristic Supertree Grove or enjoy the world-famous Night Safari tram ride (SIC).',
        services: [
          {
            service: 'SIN Airport → Singapore Hotel',
            detail: 'Private 1–7 Seater Transfer · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Night Safari with Tram Ride',
            detail: 'Standard Entry + SIC Transfer · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Singapore City Tour & Sentosa Island Afternoon',
        dateLabel: 'Day 02',
        subtitle: 'Merlion, Marina Bay & Cable Car Views',
        summary:
          'Cover Singapore’s cultural districts and gleaming skyline on a half-day guided city tour, followed by Sentosa Island via cable car with Madame Tussauds or Wings of Time evening show.',
        stops: [
          { name: 'Merlion Park', type: 'Photo stop' },
          { name: 'Marina Bay Sands', type: 'Drive-through' },
          { name: 'Chinatown / Thian Hock', type: 'Photo stop' },
          { name: 'Little India', type: 'Drive-through' },
        ],
        services: [
          {
            service: 'Singapore City Tour (3.5 Hours)',
            detail: 'SIC Guided Tour · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Tour',
          },
          {
            service: 'Sentosa Cable Car + Wings of Time',
            detail: 'Combo Tickets + Transfers · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Universal Studios Singapore (Full Day)',
        dateLabel: 'Day 03',
        subtitle: 'Movie Thrills & Family Rides',
        summary:
          'Spend a thrilling full day at Universal Studios Singapore on Sentosa Island — explore Transformers 3D, Revenge of the Mummy, Jurassic Park Rapids, and live stunt shows for all ages.',
        note: 'Express Pass upgrades can be pre-booked to skip queues during weekends and holidays.',
        services: [
          {
            service: 'Universal Studios Singapore Passes',
            detail: '1-Day Full Access + Return Transfers · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Fly Singapore to Bangkok & Drive to Pattaya',
        dateLabel: 'Day 04',
        subtitle: 'Coastal Drive & Evening Cabaret',
        summary:
          'Check out and fly to Bangkok (BKK/DMK), then enjoy a smooth private drive straight to Pattaya. Check in and optionally unwind at the beach promenade or enjoy the iconic Alcazar Cabaret show.',
        services: [
          {
            service: 'Hotel → SIN Airport Departure',
            detail: 'Private 1–7 Seater Transfer · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Bangkok Airport → Pattaya Hotel',
            detail: 'Private Family Van · ~2 hrs · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Coral Island (Koh Larn) Speedboat & Lunch',
        dateLabel: 'Day 05',
        subtitle: 'Crystal Waters & Beach Fun',
        summary:
          'Zip across the Gulf of Thailand by speedboat to Coral Island (Koh Larn) for clear turquoise swimming, optional parasailing or sea walking, and a hearty Thai/Indian buffet lunch on shore.',
        services: [
          {
            service: 'Coral Island Speedboat Excursion',
            detail: 'SIC Boat + Indian/Thai Buffet Lunch · 4 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Tour + Lunch',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Drive Pattaya to Bangkok & Golden Buddha Temple Tour',
        dateLabel: 'Day 06',
        subtitle: 'Sacred Landmarks & City Shopping',
        summary:
          'Return to Bangkok visiting the gleaming Golden Buddha (Wat Traimit) and Marble Temple (Wat Benchamabophit) en route. Spend the evening shopping at Indra Square, Platinum Mall, or MBK Center.',
        services: [
          {
            service: 'Pattaya → Bangkok + Temple Tour',
            detail: 'Private Van + En-route 2 Temples · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 7,
        dayTitle: 'Bangkok Check-Out & Airport Departure',
        dateLabel: 'Day 07',
        subtitle: 'Private Airport Transfer',
        summary:
          'Enjoy a leisurely breakfast and last-minute souvenir shopping before your private family van transfer to Bangkok airport (BKK/DMK) for your return flight home.',
        services: [
          {
            service: 'Bangkok Hotel → Airport (BKK/DMK)',
            detail: 'Private Family Van · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '3 nights in 4★ Singapore hotel with daily breakfast',
      '2 nights in 4★ Pattaya + 1 night in 4★ Bangkok with breakfast',
      'All airport & inter-city private transfers (1–7 seater)',
      'Singapore City Tour & Sentosa Cable Car + Wings of Time',
      'Night Safari with tram ride & Universal Studios Singapore',
      'Coral Island (Koh Larn) speedboat tour with buffet lunch',
      'Bangkok Golden Buddha & Marble Temple sightseeing',
      'Singapore Form 14A & Thailand Arrival Card assistance',
    ],
    exclusions: [
      'International & SIN–BKK airfare (available on request)',
      'Singapore e-Visa fees, Thailand fees & travel insurance',
      'GST and applicable government taxes',
      'Coral Island water sports (parasailing, banana boat, sea walk)',
      'Optional Alcazar show, Safari World & personal expenses',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Digital Arrival Cards & Forex',
        bullets: [
          'Submit Singapore SG Arrival Card & Thailand Digital Arrival Card 72 hrs prior to entry.',
          'Carry small SGD and THB cash alongside a multi-currency forex card for street markets.',
        ],
      },
      {
        title: 'Theme Park & Speedboat Tips',
        bullets: [
          'Wear light breathable clothing and sneakers for Universal Studios Singapore.',
          'Carry swimwear, extra clothes, and dry towels for Coral Island speedboat day.',
        ],
      },
      {
        title: 'Thailand Temple Dress Code',
        bullets: [
          'Shoulders and knees must be fully covered when entering Bangkok Buddhist temples.',
          'Remove footwear before stepping inside sacred prayer halls.',
        ],
      },
      {
        title: 'Family Pickup Punctuality',
        bullets: [
          'SIC coaches wait up to 10 mins in hotel lobbies; private vans wait 25–30 mins.',
          'Singapore strictly enforces local cleanliness rules (no chewing gum / littering fines).',
        ],
      },
    ],
  },

  'pkg-japan-explorer': {
    packageId: 'pkg-japan-explorer',
    refCode: 'DD-QT-2026-5220',
    travelWindow: 'Customizable · Cherry Blossom / Autumn',
    paxLabel: '2 Adults',
    paxCount: 2,
    durationLabel: '6 Nights / 7 Days',
    hotelName: '4-Star Tokyo Shinjuku & Kyoto/Osaka Hotels',
    hotelStars: '4 Star',
    hotelLocation: 'Tokyo, Kyoto & Osaka, Japan',
    stayNightsLabel: '6 Nights (3N Tokyo · 3N Kyoto / Osaka)',
    mealPlan: 'Daily Breakfast (BB)',
    roomConfig: '1 Twin / Double Room (2 Pax)',
    checkInOut: 'Check-in 15:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'Accommodation Tax',
    tourismDirhamNote: 'Kyoto / Tokyo city accommodation tax (JPY 200–500 / person / night) payable directly at hotel.',
    pricePerPersonINR: 149000,
    totalGroupINR: 298000,
    taxNote: 'Double sharing · Rail + hotels · Excl. flights, visa & GST',
    footerNote: 'Sakura (Mar–Apr) & autumn foliage (Nov) dates fill quickly — book 8–12 weeks in advance.',
    returnNote:
      'Large suitcases (>160 cm total dimensions) require oversized baggage seat reservations on the Tokaido Shinkansen — our desk handles forwarding (Takkyubin) advice.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Japan Tour Support Desk',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Tokyo (HND/NRT) & Shinjuku Evening',
        dateLabel: 'Day 01',
        subtitle: 'Seamless Airport Welcome',
        summary:
          'Arrive in Tokyo and transfer smoothly to your centrally located 4-star hotel in Shinjuku/Ginza. Settle in and explore neon-lit lanes, ramen bars, or quiet convenience stores nearby.',
        services: [
          {
            service: 'Tokyo Airport (HND/NRT) → Hotel',
            detail: 'Shared Airport Limousine / Private Sedan · 2 Adults',
            mode: 'Private',
            modeLabel: 'Airport Transfer',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Tokyo Heritage & Modern Landmarks Tour',
        dateLabel: 'Day 02',
        subtitle: 'Asakusa, Shibuya & Imperial Palace',
        summary:
          'Discover the blend of Edo tradition and futuristic Tokyo — stroll Nakamise shopping street to Senso-ji Temple, photograph the Imperial Palace plaza, and experience Shibuya Crossing.',
        stops: [
          { name: 'Senso-ji Temple', type: 'Guided visit' },
          { name: 'Imperial Palace Plaza', type: 'Photo stop' },
          { name: 'Meiji Jingu Shrine', type: 'Photo stop' },
          { name: 'Shibuya Crossing', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Tokyo Full-Day Guided City Tour',
            detail: 'SIC Coach with English Guide · 2 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Tour',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Mount Fuji 5th Station & Hakone Lake Cruise',
        dateLabel: 'Day 03',
        subtitle: 'Volcanic Peaks & Ropeway Views',
        summary:
          'Journey to iconic Mount Fuji (5th Station, weather permitting), glide across Lake Ashi on a sightseeing boat, and ride the Hakone Ropeway above dramatic sulfur vents in Owakudani.',
        note: 'Mt. Fuji visibility is clearest early morning; layers are advised even in spring/autumn.',
        services: [
          {
            service: 'Mt. Fuji & Hakone Day Excursion',
            detail: 'Coach + Lake Ashi Cruise + Ropeway · 2 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Excursion',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Shinkansen Bullet Train to Kyoto & Gion Walk',
        dateLabel: 'Day 04',
        subtitle: '300 km/h Rail Experience',
        summary:
          'Ride the world-famous Tokaido Shinkansen bullet train from Tokyo to Kyoto (~2 hrs 15 mins). Check into your hotel and wander lantern-lit wooden teahouses in historic Gion at dusk.',
        services: [
          {
            service: 'Nozomi / Hikari Shinkansen Ticket',
            detail: 'Tokyo → Kyoto Reserved Seat · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Bullet Train',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Kyoto Golden Pavilion, Bamboo Grove & Torii Gates',
        dateLabel: 'Day 05',
        subtitle: 'Timeless Shrines & Zen Gardens',
        summary:
          'Visit Kyoto’s most celebrated landmarks: Kinkaku-ji (Golden Pavilion), the towering emerald stalks of Arashiyama Bamboo Grove, and thousands of vermilion gates at Fushimi Inari Taisha.',
        stops: [
          { name: 'Kinkaku-ji Pavilion', type: 'Guided visit' },
          { name: 'Arashiyama Bamboo', type: 'Photo stop' },
          { name: 'Fushimi Inari Gates', type: 'Guided visit' },
          { name: 'Kiyomizu-dera Area', type: 'Drive-through' },
        ],
        services: [
          {
            service: 'Kyoto Full-Day Heritage Tour',
            detail: 'Guided Coach + Temple Entries · 2 Adults',
            mode: 'SIC',
            modeLabel: 'SIC Tour',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Osaka Castle & Dotonbori Food Street',
        dateLabel: 'Day 06',
        subtitle: 'Samurai History & Street Food',
        summary:
          'Take a quick 30-minute train hop to Osaka to admire Osaka Castle Park, browse Shinsaibashi arcades, and soak in the dazzling neon lights and flavors of Dotonbori Canal.',
        services: [
          {
            service: 'Osaka Day Excursion (Self-Guided)',
            detail: 'JR Rapid Line + Castle Grounds · 2 Adults',
            mode: 'Entry',
            modeLabel: 'Pass Included',
          },
        ],
      },
      {
        dayNumber: 7,
        dayTitle: 'Hotel Check-Out & Kansai Airport Departure',
        dateLabel: 'Day 07',
        subtitle: 'Direct Airport Transfer',
        summary:
          'After breakfast and check-out (11:00 hrs), transfer to Kansai International Airport (KIX) by airport shuttle/Haruka Express for your flight home.',
        services: [
          {
            service: 'Hotel → KIX Airport Transfer',
            detail: 'Airport Limousine / Haruka Express · 2 Adults',
            mode: 'Private',
            modeLabel: 'Airport Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '3 nights in 4★ Tokyo hotel with daily breakfast',
      '3 nights in 4★ Kyoto / Osaka hotel with daily breakfast',
      'Return airport transfers (Tokyo arrival + Kansai departure)',
      'Tokaido Shinkansen Bullet Train ticket (Tokyo → Kyoto)',
      'Full-day guided Tokyo city tour & Mt. Fuji / Hakone excursion',
      'Full-day Kyoto Heritage tour (Golden Pavilion, Arashiyama, Inari)',
      'Official Japan tourist visa schedule & dossier formatting',
    ],
    exclusions: [
      'International return airfare (available on request)',
      'Japan tourist visa fee, VFS fee & travel insurance',
      'GST, TCS & hotel accommodation tax (JPY 200–500/night)',
      'Lunches, dinners, IC Suica/Pasmo local subway top-ups',
      'Optional teamLab Planets, Nara Park & luggage forwarding fees',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Shinkansen & Luggage Etiquette',
        bullets: [
          'Keep phone calls silent inside trains and line up neatly at marked platform doors.',
          'For extra-large suitcases, ask hotel reception to ship bags overnight via Takkyubin (~JPY 2,500).',
        ],
      },
      {
        title: 'Payments & Connectivity',
        bullets: [
          'Load a Suica/Pasmo transit card for effortless subways, buses, and convenience stores.',
          'Carry moderate JPY cash — smaller temples and local ramen shops remain cash-only.',
        ],
      },
      {
        title: 'Temple & Cultural Etiquette',
        bullets: [
          'Bow gently at shrine gates, speak quietly, and follow no-photography signs indoors.',
          'Tipping is not practiced in Japan; polite appreciation (“Arigatou gozaimasu”) is warmly welcomed.',
        ],
      },
      {
        title: 'Visa Schedule & Timing',
        bullets: [
          'Japanese tours depart strictly on time; arrive 10 minutes before coach pickup.',
          'Our Delhi desk prepares the exact embassy-format day-by-day stay schedule for visa filing.',
        ],
      },
    ],
  },

  'pkg-kashmir-domestic': {
    packageId: 'pkg-kashmir-domestic',
    refCode: 'DD-QT-2026-5221',
    travelWindow: 'Customizable · Best Mar – Nov (Snow Dec – Feb)',
    paxLabel: '4 Adults (Family)',
    paxCount: 4,
    durationLabel: '4 Nights / 5 Days',
    hotelName: 'Dal Lake Houseboat & 4-Star Kashmir Hotels',
    hotelStars: '4 Star',
    hotelLocation: 'Srinagar · Gulmarg · Pahalgam',
    stayNightsLabel: '4 Nights (1N Houseboat · 2N Srinagar · 1N Pahalgam)',
    mealPlan: 'Breakfast & Dinner (MAP)',
    roomConfig: '2 Deluxe Rooms + 2 Houseboat Rooms (4 Pax)',
    checkInOut: 'Check-in 13:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'Local Union Cabs',
    tourismDirhamNote: 'Pahalgam Aru/Betaab Valley & Gulmarg Gondola require local union cabs / online tickets (details below).',
    pricePerPersonINR: 18999,
    totalGroupINR: 75996,
    taxNote: 'Double sharing · MAP meals + private cab · Excl. flights & GST',
    footerNote: 'Gondola Phase 1 & 2 tickets are released online and should be pre-booked early.',
    returnNote:
      'Outside vehicles are not permitted for internal sightseeing in Pahalgam (Aru, Betaab & Chandanwari) or Sonamarg zero-point — guests use approved local union cabs directly.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Kashmir Family Tour Helpline',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Srinagar, Shikara Ride & Houseboat Stay',
        dateLabel: 'Day 01',
        subtitle: 'Golden Sunset on Dal Lake',
        summary:
          'Arrive at Srinagar Airport (SXR) and meet your dedicated private driver. Check in to a handcrafted cedarwood Dal Lake Houseboat, then glide across tranquil lotus waters on a 1-hour private Shikara ride at sunset.',
        services: [
          {
            service: 'SXR Airport → Dal Lake Ghat',
            detail: 'Private Innova / Sedan Chauffeur · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Dal Lake Private Shikara Ride',
            detail: '1-Hour Sunset Boat Ride · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Srinagar Mughal Gardens & Shankaracharya Temple',
        dateLabel: 'Day 02',
        subtitle: 'Terraced Gardens & Heritage Craft',
        summary:
          'Check into your Srinagar hotel and spend a serene day exploring terraced Persian gardens, historic hilltop views over Dal Lake, and authentic Pashmina & saffron boutiques.',
        stops: [
          { name: 'Nishat Bagh', type: 'Guided visit' },
          { name: 'Shalimar Bagh', type: 'Guided visit' },
          { name: 'Chashme Shahi', type: 'Photo stop' },
          { name: 'Shankaracharya Hill', type: 'Photo stop' },
        ],
        services: [
          {
            service: 'Full-Day Srinagar Sightseeing',
            detail: 'Private Chauffeur Vehicle · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Gulmarg Meadow Day Excursion & Gondola',
        dateLabel: 'Day 03',
        subtitle: 'Snow Peaks & Alpine Cable Car',
        summary:
          'Drive past pine forests and Tangmarg to Gulmarg — the Meadow of Flowers. Enjoy optional rides on the world-famous Gulmarg Gondola (Phase 1 Kongdoori & Phase 2 Apharwat), returning to Srinagar by evening.',
        note: 'Book Gondola tickets well ahead on the official J&K portal; carry warm jackets & gloves year-round.',
        services: [
          {
            service: 'Srinagar ↔ Gulmarg Day Trip',
            detail: 'Private Chauffeur Vehicle (~2 hrs each way) · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Srinagar to Pahalgam via Pampore Saffron Fields',
        dateLabel: 'Day 04',
        subtitle: 'Lidder River Valleys & Pine Trails',
        summary:
          'Drive to scenic Pahalgam stopping at golden saffron fields in Pampore and Awantipora ruins. Enjoy riverside strolls along the Lidder River or opt for local union cabs to Betaab & Aru Valleys.',
        services: [
          {
            service: 'Srinagar → Pahalgam Scenic Drive',
            detail: 'Private Vehicle · En-route photo stops · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Pahalgam Morning & Return to Srinagar Airport',
        dateLabel: 'Day 05',
        subtitle: 'Safe Departure Transfer',
        summary:
          'Wake up to misty pine-clad hills and breakfast at your hotel before driving directly to Srinagar Airport (SXR) with buffer time for security checks (allow 2.5–3 hrs pre-flight).',
        services: [
          {
            service: 'Pahalgam → Srinagar Airport (SXR)',
            detail: 'Private Chauffeur Vehicle · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '1 night in Deluxe Dal Lake Houseboat (MAP — Breakfast & Dinner)',
      '2 nights in 4★ Srinagar Hotel (MAP — Breakfast & Dinner)',
      '1 night in 4★ Pahalgam Resort (MAP — Breakfast & Dinner)',
      'Private chauffeur-driven vehicle for entire tour & airport transfers',
      'Complimentary 1-hour private Shikara ride on Dal Lake',
      'Srinagar Mughal Gardens sightseeing & Gulmarg day excursion',
      'Driver allowances, tolls, parking & fuel charges included',
    ],
    exclusions: [
      'Return flight tickets to Srinagar (available on request)',
      '5% GST and personal travel insurance',
      'Gulmarg Gondola Phase 1/2 tickets & snow gear/pony rides',
      'Pahalgam local union cabs (Betaab Valley, Aru & Chandanwari)',
      'Garden entry tickets, lunches, heater charges & personal tips',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Network & SIM Connectivity',
        bullets: [
          'Only postpaid SIM cards (Airtel / Jio / BSNL) work in Jammu & Kashmir; prepaid SIMs do not.',
          'Carry moderate cash for ponies, shikara add-ons, and union taxis.',
        ],
      },
      {
        title: 'Airport Security Buffer',
        bullets: [
          'Srinagar Airport has additional security screening — reach at least 2.5–3 hrs before departure.',
          'Power banks & loose batteries must stay in cabin baggage only.',
        ],
      },
      {
        title: 'Packing & Winter Tips',
        bullets: [
          'Even in May–June, Gulmarg and Pahalgam evenings turn cool — pack a light fleece or shawl.',
          'In winter (Dec–Feb), carry heavy woollens, waterproof boots, and thermal innerwear.',
        ],
      },
      {
        title: 'Local Union Taxi Rules',
        bullets: [
          'Fixed-rate local union cabs are mandatory inside Pahalgam (Betaab/Aru) and Sonamarg glacier routes.',
          'Always verify rates at the official taxi stand counter before boarding.',
        ],
      },
    ],
  },

  'pkg-goa-domestic': {
    packageId: 'pkg-goa-domestic',
    refCode: 'DD-QT-2026-5222',
    travelWindow: 'Customizable · Best Oct – Mar',
    paxLabel: '4 Adults (Family / Friends)',
    paxCount: 4,
    durationLabel: '4 Nights / 5 Days',
    hotelName: '4-Star Boutique Beach Resort (North Goa)',
    hotelStars: '4 Star',
    hotelLocation: 'North & South Goa, India',
    stayNightsLabel: '4 Nights (Calangute / Candolim / Baga)',
    mealPlan: 'Bed & Breakfast (BB)',
    roomConfig: '2 Deluxe Pool-View Rooms (4 Pax)',
    checkInOut: 'Check-in 14:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'Water Sports & Taxes',
    tourismDirhamNote: 'Optional scuba, parasailing & jet-ski packages at Baga / Calangute payable directly at certified counters.',
    pricePerPersonINR: 16499,
    totalGroupINR: 65996,
    taxNote: 'Double sharing · BB meals + private cab · Excl. flights & GST',
    footerNote: 'Dec 20 – Jan 05 New Year peak dates carry dynamic hotel supplements.',
    returnNote:
      'Both Dabolim (GOI) and Mopa (GOX) airport transfers are supported. Please confirm your flight arrival airport while locking the quotation.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Goa Domestic Tour Helpline',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Goa & Resort Leisure',
        dateLabel: 'Day 01',
        subtitle: 'Coastal Welcome & Beach Sunset',
        summary:
          'Arrive at Goa Airport (GOI / GOX) and meet your private chauffeur. Check in to your 4-star beach resort near Candolim/Calangute, unwind by the pool, and stroll along the Arabian Sea shoreline at sunset.',
        services: [
          {
            service: 'Goa Airport (GOI/GOX) → Hotel Transfer',
            detail: 'Private AC Innova / Sedan · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'North Goa Forts, Beaches & Cafés',
        dateLabel: 'Day 02',
        subtitle: 'Aguada, Chapora, Baga & Anjuna',
        summary:
          'Explore North Goa’s classic coastal landmarks from Fort Aguada lighthouse to Chapora Fort vistas, lively Calangute and Baga sands, and sunset cafés around Anjuna and Vagator.',
        stops: [
          { name: 'Fort Aguada', type: 'Guided visit' },
          { name: 'Sinquerim & Candolim', type: 'Photo stop' },
          { name: 'Calangute & Baga Beach', type: 'Guided visit' },
          { name: 'Chapora Fort & Vagator', type: 'Photo stop' },
        ],
        services: [
          {
            service: 'Full-Day North Goa Sightseeing',
            detail: 'Private AC Vehicle (8 hrs / 80 km) · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'South Goa Heritage & Mandovi Sunset Cruise',
        dateLabel: 'Day 03',
        subtitle: 'Old Goa Churches, Panjim & River Cruise',
        summary:
          'Visit UNESCO-listed Basilica of Bom Jesus and Se Cathedral, wander the colourful Latin Quarter of Fontainhas in Panjim, relax at Miramar/Colva Beach, and close the evening with a scenic Mandovi River sunset cruise.',
        stops: [
          { name: 'Basilica of Bom Jesus', type: 'Guided visit' },
          { name: 'Se Cathedral', type: 'Photo stop' },
          { name: 'Fontainhas Latin Quarter', type: 'Guided visit' },
          { name: 'Miramar Beach', type: 'Photo stop' },
        ],
        services: [
          {
            service: 'Full-Day South Goa & Old Goa Tour',
            detail: 'Private AC Vehicle · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
          {
            service: 'Mandovi River Sunset Cruise',
            detail: '1-Hour Evening Boat Cruise with Music · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Free Day at Leisure (Optional Island / Watersports)',
        dateLabel: 'Day 04',
        subtitle: 'Your Pace by the Sea',
        summary:
          'Enjoy breakfast and a relaxed day for boutique shopping, beach clubs, spice-plantation lunch, or an optional Grande Island snorkelling & dolphin-spotting excursion.',
        note: 'Dudhsagar Falls Jeep Safari & Grande Island trips can be added at wholesale rates.',
        services: [
          {
            service: 'Free Day — Optional Add-Ons',
            detail: 'Resort Leisure · 4 Adults',
            mode: 'Leisure',
            modeLabel: 'Free Day',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Check-Out & Goa Airport Departure',
        dateLabel: 'Day 05',
        subtitle: 'Safe Return Journey',
        summary:
          'Check out by 11:00 hrs after breakfast and enjoy a smooth private transfer to Dabolim (GOI) or Mopa (GOX) Airport in time for your onward flight home.',
        services: [
          {
            service: 'Hotel → Goa Airport (GOI/GOX)',
            detail: 'Private AC Chauffeur Vehicle · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '4 nights in 4★ North Goa Boutique Beach Resort with daily breakfast',
      'Return private AC airport transfers (Dabolim GOI or Mopa GOX)',
      'Full-day North Goa beaches & forts sightseeing in private vehicle',
      'Full-day South Goa heritage, Panjim & Fontainhas tour',
      'Mandovi River 1-hour evening sunset cruise tickets',
      'Driver allowances, tolls, parking & fuel charges included',
    ],
    exclusions: [
      'Return domestic flight / train tickets to Goa (available on request)',
      '5% GST and personal travel insurance',
      'Lunches, dinners, beach club entries & alcoholic beverages',
      'Water sports, scuba diving, Grande Island or Dudhsagar jeep fees',
      'Early check-in, late check-out & personal shopping expenses',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Airports (GOI vs GOX)',
        bullets: [
          'Mopa (GOX) is ~50–65 mins from Calangute/Baga; Dabolim (GOI) is ~60–75 mins.',
          'Share your exact flight PNR so your driver tracks arrival delays automatically.',
        ],
      },
      {
        title: 'Beach & Heritage Dress Code',
        bullets: [
          'Modest clothing covering shoulders and knees is required inside Old Goa churches and temples.',
          'Carry reef-safe sunscreen, sunglasses, and comfortable walking sandals for forts.',
        ],
      },
      {
        title: 'Peak Season & Check-In',
        bullets: [
          'Standard resort check-in is 14:00 hrs and check-out is 11:00 hrs; valid Govt. photo ID required for all adults.',
          'New Year & long-weekend dates often include mandatory gala dinner supplements.',
        ],
      },
      {
        title: 'Watersports & Scooter Safety',
        bullets: [
          'Always book water sports through licensed, life-jacket-certified beach operators.',
          'Carry a valid driving licence and wear helmets if renting a two-wheeler.',
        ],
      },
    ],
  },

  'pkg-kerala-domestic': {
    packageId: 'pkg-kerala-domestic',
    refCode: 'DD-QT-2026-5223',
    travelWindow: 'Customizable · Best Sep – Mar (Green Monsoons Jun – Aug)',
    paxLabel: '2 Adults (Couple / Family)',
    paxCount: 2,
    durationLabel: '5 Nights / 6 Days',
    hotelName: '4-Star Hill Resorts & Deluxe Alleppey Houseboat',
    hotelStars: '4 Star',
    hotelLocation: 'Munnar · Thekkady · Alleppey, Kerala',
    stayNightsLabel: '5 Nights (2N Munnar · 1N Thekkady · 1N Houseboat · 1N Kochi)',
    mealPlan: 'Breakfast (BB) · All Meals on Houseboat (AP)',
    roomConfig: '1 Deluxe Valley/Lake Room + 1 Private Houseboat (2 Pax)',
    checkInOut: 'Hotel Check-in 13:00 hrs · Houseboat 12:00 – 09:00 hrs',
    localTaxLabel: 'Park & Boating Fees',
    tourismDirhamNote: 'Eravikulam National Park & Periyar Lake boat tickets are issued on official forest department slots.',
    pricePerPersonINR: 22500,
    totalGroupINR: 45000,
    taxNote: 'Double sharing · Private AC cab + houseboat · Excl. flights & GST',
    footerNote: 'Private houseboat includes freshly cooked Kerala lunch, evening tea, dinner & breakfast.',
    returnNote:
      'Pickup & drop at Kochi International Airport (COK). Custom extensions to Kovalam, Varkala, or Wayanad available on request.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Kerala Tour Helpline',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Kochi & Scenic Drive to Munnar',
        dateLabel: 'Day 01',
        subtitle: 'Misty Waterfalls & Tea Hills',
        summary:
          'Welcome at Kochi Airport (COK) by your private chauffeur and drive uphill to Munnar (~4 hrs), stopping at Cheeyappara & Valara Waterfalls and emerald spice plantations. Check in to your hillside resort for a quiet evening.',
        services: [
          {
            service: 'COK Airport → Munnar Hill Resort',
            detail: 'Private AC Sedan · En-route waterfalls · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Munnar Tea Gardens, Lakes & Viewpoints',
        dateLabel: 'Day 02',
        subtitle: 'Eravikulam, Mattupetty & Tea Museum',
        summary:
          'Spend a crisp mountain day exploring sweeping tea estates, Mattupetty Dam, Echo Point, Kundala Lake, and the Tata Tea Museum, plus Eravikulam National Park (home to the Nilgiri Tahr).',
        stops: [
          { name: 'Eravikulam National Park', type: 'Guided visit' },
          { name: 'Mattupetty Dam', type: 'Photo stop' },
          { name: 'Echo Point & Kundala Lake', type: 'Photo stop' },
          { name: 'Munnar Tea Museum', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Full-Day Munnar Sightseeing',
            detail: 'Private AC Chauffeur Sedan · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Munnar to Thekkady (Periyar Spice Hills)',
        dateLabel: 'Day 03',
        subtitle: 'Spice Plantations & Wildlife Sanctuary',
        summary:
          'Descend scenic Cardamom Hills to Thekkady (~3.5 hrs). Tour an aromatic spice garden, enjoy an optional Periyar Lake wildlife cruise, and catch an authentic evening Kathakali or Kalaripayattu performance.',
        services: [
          {
            service: 'Munnar → Thekkady Transfer & Spice Tour',
            detail: 'Private AC Vehicle · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Thekkady to Alleppey Private Houseboat',
        dateLabel: 'Day 04',
        subtitle: 'Lagoon Cruise & All-Meals Stay',
        summary:
          'Drive to Alleppey (~4 hrs) and board your private carved teakwood deluxe houseboat at noon. Glide past swaying coconut palms, emerald paddy fields, and quiet backwater villages with freshly prepared Kerala meals on board.',
        note: 'AC runs 21:00–06:00 hrs in deluxe houseboats (24-hr AC upgrade available on request).',
        services: [
          {
            service: 'Thekkady → Alleppey Boat Jetty',
            detail: 'Private AC Vehicle · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
          {
            service: 'Private Deluxe Houseboat Overnight',
            detail: 'Lunch, Tea/Snacks, Dinner & Breakfast · 2 Adults',
            mode: 'Entry',
            modeLabel: 'All Meals',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Alleppey to Fort Kochi Heritage',
        dateLabel: 'Day 05',
        subtitle: 'Chinese Fishing Nets & Old Harbour',
        summary:
          'Disembark after breakfast by 09:00 hrs and drive to Kochi (~1.5 hrs). Discover Fort Kochi’s colonial lanes, St. Francis Church, Dutch Palace, Jew Town antique shops, and iconic sunset Chinese Fishing Nets.',
        stops: [
          { name: 'Chinese Fishing Nets', type: 'Photo stop' },
          { name: 'Fort Kochi & St. Francis Church', type: 'Guided visit' },
          { name: 'Jew Town & Dutch Palace', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Alleppey → Kochi Transfer & City Tour',
            detail: 'Private AC Vehicle · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Kochi Shopping & Airport Departure',
        dateLabel: 'Day 06',
        subtitle: 'Safe Return Transfer',
        summary:
          'Enjoy breakfast at your Kochi hotel, pick up Kerala coffee, banana chips, or Kasavu textiles if time permits, and transfer comfortably to Kochi Airport (COK) for your flight home.',
        services: [
          {
            service: 'Kochi Hotel → COK Airport Transfer',
            detail: 'Private AC Sedan · 2 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '2 nights in 4★ Munnar Hill Resort with daily breakfast',
      '1 night in 4★ Thekkady Resort with daily breakfast',
      '1 night in Private Deluxe Alleppey Houseboat (All Meals — AP)',
      '1 night in 4★ Kochi Hotel with daily breakfast',
      'Private AC chauffeur sedan for entire tour & COK airport transfers',
      'All driver allowances, tolls, parking, fuel & hill permits',
    ],
    exclusions: [
      'Return flights or train tickets to Kochi (available on request)',
      '5% GST and personal travel insurance',
      'Eravikulam National Park, Periyar boating & Kathakali show tickets',
      'Lunches & dinners at land hotels (included only on houseboat)',
      'Ayurvedic spa therapies, tips & personal expenses',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Houseboat Guidelines',
        bullets: [
          'Boats anchor around 17:30 hrs per Kerala irrigation rules and resume cruising after morning breakfast.',
          'Deluxe category includes bedroom AC from 21:00 to 06:00 hrs; Premium/Luxury offers full-time AC.',
        ],
      },
      {
        title: 'Eravikulam & Periyar Slots',
        bullets: [
          'Eravikulam National Park remains closed during Feb–Mar calving season; we swap with Tea Garden viewpoints.',
          'Carry light rain jackets even in clear months as mountain mist changes quickly.',
        ],
      },
      {
        title: 'Hill Driving Comfort',
        bullets: [
          'Munnar–Thekkady curves are scenic yet winding; keep motion-sickness tablets handy if sensitive.',
          'Vehicle AC may be paused briefly on steep uphill bends per standard hill-driving practice.',
        ],
      },
      {
        title: 'Packing & Local Etiquette',
        bullets: [
          'Carry comfortable walking shoes for spice gardens and modest attire for temple visits.',
          'Original Aadhaar / Passport ID is required for every guest at hotel and houseboat check-in.',
        ],
      },
    ],
  },

  'pkg-rajasthan-domestic': {
    packageId: 'pkg-rajasthan-domestic',
    refCode: 'DD-QT-2026-5224',
    travelWindow: 'Customizable · Best Oct – Mar',
    paxLabel: '4 Adults (Family / Group)',
    paxCount: 4,
    durationLabel: '5 Nights / 6 Days',
    hotelName: '4-Star Royal Heritage Hotels (Jaipur, Jodhpur, Udaipur)',
    hotelStars: '4 Star',
    hotelLocation: 'Jaipur · Jodhpur · Udaipur, Rajasthan',
    stayNightsLabel: '5 Nights (2N Jaipur · 1N Jodhpur · 2N Udaipur)',
    mealPlan: 'Bed & Breakfast (BB)',
    roomConfig: '2 Heritage Deluxe Rooms (4 Pax)',
    checkInOut: 'Check-in 14:00 hrs · Check-out 11:00 hrs',
    localTaxLabel: 'Monument Tickets',
    tourismDirhamNote: 'Fort, palace & Lake Pichola boat tickets payable directly or pre-booked as a curated add-on.',
    pricePerPersonINR: 24999,
    totalGroupINR: 99996,
    taxNote: 'Double sharing · 4★ heritage stays + private cab · Excl. flights & GST',
    footerNote: 'Custom upgrades available with Jaisalmer Desert Camp or Ranthambore Tiger Safari.',
    returnNote:
      'Starts in Jaipur (JAI) and concludes in Udaipur (UDR) — Delhi NCR round-trip Innova/Tempo Traveller option also available.',
    helplineUAE: '+91 93150 93163',
    helplineLabel: '24/7 Rajasthan Heritage Helpline',
    helplineButtonLabel: 'Call Support Desk',
    days: [
      {
        dayNumber: 1,
        dayTitle: 'Arrival in Jaipur & Evening Bazaar Walk',
        dateLabel: 'Day 01',
        subtitle: 'Welcome to the Pink City',
        summary:
          'Arrive in Jaipur (airport/railway station) and check into your heritage hotel. In the evening, soak in royal courtyard ambience at Albert Hall Museum or enjoy an optional traditional Rajasthani dinner at Chokhi Dhani.',
        services: [
          {
            service: 'Jaipur Arrival Transfer',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 2,
        dayTitle: 'Jaipur Forts, Palaces & Pink City Tour',
        dateLabel: 'Day 02',
        subtitle: 'Amer Fort, Hawa Mahal & City Palace',
        summary:
          'Explore the majestic hill citadel of Amer Fort, photograph Jal Mahal glowing on Man Sagar Lake, visit the royal City Palace, Jantar Mantar astronomical observatory, and the iconic pink facade of Hawa Mahal.',
        stops: [
          { name: 'Amer Fort', type: 'Guided visit' },
          { name: 'Jal Mahal', type: 'Photo stop' },
          { name: 'Hawa Mahal', type: 'Photo stop' },
          { name: 'City Palace & Jantar Mantar', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Full-Day Jaipur Heritage Tour',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
        ],
      },
      {
        dayNumber: 3,
        dayTitle: 'Jaipur to Jodhpur (The Blue City)',
        dateLabel: 'Day 03',
        subtitle: 'Mehrangarh Fort & Jaswant Thada',
        summary:
          'Enjoy a scenic highway drive to Jodhpur (~5.5 hrs). Ascend the dramatic hilltop battlements of Mehrangarh Fort overlooking cobalt-blue lanes, visit marble cenotaphs at Jaswant Thada, and browse spices around Clock Tower Market.',
        services: [
          {
            service: 'Jaipur → Jodhpur Drive & Fort Visit',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 4,
        dayTitle: 'Jodhpur to Udaipur via Ranakpur',
        dateLabel: 'Day 04',
        subtitle: 'Marble Temples & City of Lakes',
        summary:
          'Travel through the Aravalli hills toward Udaipur (~5 hrs), pausing at the intricately carved 15th-century Ranakpur Jain Temple. Check in to your lakeside heritage property and relax by the shimmering water.',
        services: [
          {
            service: 'Jodhpur → Udaipur via Ranakpur',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
      {
        dayNumber: 5,
        dayTitle: 'Udaipur Palaces & Lake Pichola Sunset Boat',
        dateLabel: 'Day 05',
        subtitle: 'City Palace, Saheliyon-ki-Bari & Boat Ride',
        summary:
          'Tour Udaipur’s grand City Palace complex, Jagdish Temple, and lotus gardens of Saheliyon-ki-Bari. Cap off the day with a serene twilight boat ride on Lake Pichola framing Lake Palace and Jag Mandir.',
        stops: [
          { name: 'Udaipur City Palace', type: 'Guided visit' },
          { name: 'Jagdish Temple', type: 'Photo stop' },
          { name: 'Saheliyon-ki-Bari', type: 'Guided visit' },
          { name: 'Lake Pichola Boat Ride', type: 'Guided visit' },
        ],
        services: [
          {
            service: 'Full-Day Udaipur City Tour',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Tour',
          },
          {
            service: 'Lake Pichola Sunset Boat Ride',
            detail: 'Shared Heritage Boat Pass · 4 Adults',
            mode: 'Entry',
            modeLabel: 'Entry Included',
          },
        ],
      },
      {
        dayNumber: 6,
        dayTitle: 'Udaipur Leisure & Departure Transfer',
        dateLabel: 'Day 06',
        subtitle: 'Royal Farewell',
        summary:
          'Enjoy a relaxed breakfast overlooking the Aravalli skyline before your private drop-off at Udaipur Airport (UDR) or railway station with unforgettable memories of royal Rajasthan.',
        services: [
          {
            service: 'Udaipur Hotel → UDR Airport / Station',
            detail: 'Private AC Innova / SUV · 4 Adults',
            mode: 'Private',
            modeLabel: 'Private Transfer',
          },
        ],
      },
    ],
    inclusions: [
      '2 nights in 4★ Jaipur Heritage Hotel with daily breakfast',
      '1 night in 4★ Jodhpur Heritage Hotel with daily breakfast',
      '2 nights in 4★ Udaipur Heritage Hotel with daily breakfast',
      'Private AC Innova / SUV for all intercity drives & sightseeing',
      'Lake Pichola sunset shared boat ride pass in Udaipur',
      'Driver allowances, highway tolls, state taxes & parking charges',
    ],
    exclusions: [
      'Return flights or train tickets (Delhi NCR cab upgrade available)',
      '5% GST and personal travel insurance',
      'Monument entry fees, Amer Fort jeep/elephant ride & camera fees',
      'Chokhi Dhani dinner, lunches & personal heritage experiences',
      'Government-licensed tour guide fees & personal tips',
    ],
    terms: STANDARD_BOOKING_TERMS,
    guestGuides: [
      {
        title: 'Best Weather & Packing',
        bullets: [
          'Days from Nov–Feb are pleasant for forts; mornings & evenings get crisp — pack a light jacket or shawl.',
          'Carry hats, sunscreen, and cushioned walking shoes for cobbled palace courtyards.',
        ],
      },
      {
        title: 'Ranakpur Temple Protocol',
        bullets: [
          'Visitor entry opens after noon (12:00–17:00 hrs); leather items like belts/wallets must stay outside.',
          'Modest clothing covering shoulders and knees is required inside all temples.',
        ],
      },
      {
        title: 'Shopping & Guides',
        bullets: [
          'Always hire government-licensed guides at fort ticket counters for authentic history.',
          'Compare block-printed textiles, silver jewellery, and handicrafts calmly before purchase.',
        ],
      },
      {
        title: 'Highway Buffers',
        bullets: [
          'Plan departures by 09:00 hrs on Jaipur–Jodhpur and Jodhpur–Udaipur legs to reach before dusk.',
          'Keep original Govt. photo ID handy for all hotel and heritage property check-ins.',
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
