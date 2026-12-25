export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface JourneyDestination extends GeoPoint {
  id: string;
  countryId: string;
  code: string;
  label: string;
  city: string;
  flightHours: string;
}

export interface JourneyStageInfo {
  index: number;
  number: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  targetDestId: string;
}

export const DELHI_HUB: JourneyDestination = {
  id: 'delhi',
  countryId: 'dubai',
  code: 'DEL',
  label: 'New Delhi',
  city: 'Sawda Colony Desk',
  lat: 28.6139,
  lon: 77.209,
  flightHours: 'Origin',
};

export const JOURNEY_DESTINATIONS: JourneyDestination[] = [
  {
    id: 'dubai',
    countryId: 'dubai',
    code: 'DXB',
    label: 'Dubai',
    city: 'UAE · E-Visa 24–48 hrs',
    lat: 25.2048,
    lon: 55.2708,
    flightHours: '3h 45m',
  },
  {
    id: 'europe',
    countryId: 'switzerland',
    code: 'CDG',
    label: 'Paris & Swiss',
    city: 'Schengen · Rail Europe',
    lat: 48.8566,
    lon: 2.3522,
    flightHours: '9h 10m',
  },
  {
    id: 'london',
    countryId: 'uk',
    code: 'LHR',
    label: 'London',
    city: 'UK · Standard Visitor',
    lat: 51.5074,
    lon: -0.1278,
    flightHours: '9h 25m',
  },
  {
    id: 'maldives',
    countryId: 'maldives',
    code: 'MLE',
    label: 'Maldives',
    city: 'IMUGA · Overwater Villas',
    lat: 4.1755,
    lon: 73.5093,
    flightHours: '4h 15m',
  },
  {
    id: 'singapore',
    countryId: 'singapore',
    code: 'SIN',
    label: 'Singapore',
    city: 'Form 14A · 3–5 days',
    lat: 1.3521,
    lon: 103.8198,
    flightHours: '5h 30m',
  },
  {
    id: 'japan',
    countryId: 'japan',
    code: 'TYO',
    label: 'Tokyo & Kyoto',
    city: 'Japan · Sticker Visa',
    lat: 35.6762,
    lon: 139.6503,
    flightHours: '7h 45m',
  },
];

export const JOURNEY_STAGES: JourneyStageInfo[] = [
  {
    index: 0,
    number: '01',
    shortLabel: 'Plan',
    eyebrow: 'Departure Desk · New Delhi',
    title: 'Your journey starts with a single conversation.',
    description:
      'Share your dream destination, dates, and travelers. Our Sawda Colony desk maps your exact visa timeline, flight route, and holiday budget within two hours.',
    detail: 'Origin: New Delhi (28.61°N · 77.21°E)',
    targetDestId: 'dubai',
  },
  {
    index: 1,
    number: '02',
    shortLabel: 'Documents',
    eyebrow: 'Verification & Form Filing',
    title: 'Every passport detail checked before submission.',
    description:
      'We audit bank statements, cover letters, and itineraries line by line—completing Schengen, UK, DS-160, Form 14A, and UAE portals with zero guesswork.',
    detail: 'Dedicated DD-2026-XXXX file reference',
    targetDestId: 'europe',
  },
  {
    index: 2,
    number: '03',
    shortLabel: 'Clearance',
    eyebrow: 'Embassy Slots & Live Tracking',
    title: 'Follow your visa across every milestone.',
    description:
      'From VFS appointment confirmation to embassy screening, our live stage tracker keeps you informed until approved e-visas and stamped passports are dispatched.',
    detail: '14 global destinations covered end to end',
    targetDestId: 'london',
  },
  {
    index: 3,
    number: '04',
    shortLabel: 'Takeoff',
    eyebrow: 'Flights · Rail Europe · Transfers',
    title: 'Cleared for departure across the globe.',
    description:
      'Confirmed airfare, TGV and Swiss Eurail passes, private airport pickups, and embassy-approved travel insurance arrive together in one polished itinerary.',
    detail: 'Cruising altitude synchronized with scroll',
    targetDestId: 'singapore',
  },
  {
    index: 4,
    number: '05',
    shortLabel: 'Arrival',
    eyebrow: 'Dreamy Destination',
    title: 'Step off the plane into a journey crafted for you.',
    description:
      'Whether it is desert dunes in Dubai, alpine viaducts in Switzerland, overwater villas in Maldives, or cherry blossoms in Kyoto—we handle everything before you pack.',
    detail: 'Direct concierge on call & WhatsApp',
    targetDestId: 'japan',
  },
];

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Exact match for Three.js SphereGeometry(radius, wSeg, hSeg) UV convention
 * with an equirectangular canvas texture where u=(lon+180)/360 and top-to-bottom
 * pixel rows map lat=+90 down to lat=-90.
 */
export function latLonToVector3(lat: number, lon: number, radius: number): Vec3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  const sinTheta = Math.sin(theta);

  return {
    x: -radius * Math.cos(phi) * sinTheta,
    y: radius * Math.cos(theta),
    z: radius * Math.sin(phi) * sinTheta,
  };
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/**
 * Builds spherical great-circle points lifted smoothly above the globe radius.
 */
export function createGreatCirclePoints(
  start: GeoPoint,
  end: GeoPoint,
  radius: number,
  peakLift: number,
  segments = 64
): Vec3[] {
  const a = latLonToVector3(start.lat, start.lon, 1);
  const b = latLonToVector3(end.lat, end.lon, 1);
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;

    if (sinOmega < 0.0001) {
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      z = a.z + (b.z - a.z) * t;
    } else {
      const wA = Math.sin((1 - t) * omega) / sinOmega;
      const wB = Math.sin(t * omega) / sinOmega;
      x = a.x * wA + b.x * wB;
      y = a.y * wA + b.y * wB;
      z = a.z * wA + b.z * wB;
    }

    const len = Math.hypot(x, y, z) || 1;
    const lift = Math.sin(Math.PI * t) * peakLift;
    const r = radius + lift;
    pts.push({
      x: (x / len) * r,
      y: (y / len) * r,
      z: (z / len) * r,
    });
  }
  return pts;
}

export interface JourneyTelemetry {
  progress: number;
  stageIndex: number;
  stageLocalProgress: number;
  altitudeFeet: number;
  flightArcProgress: number;
  speedKnots: number;
}

export function computeJourneyTelemetry(rawProgress: number): JourneyTelemetry {
  const progress = clamp01(rawProgress);
  const count = JOURNEY_STAGES.length;
  const scaled = progress * count;
  const stageIndex = Math.min(count - 1, Math.floor(scaled));
  const stageLocalProgress = Math.min(1, scaled - stageIndex);

  // Smooth climb after stage 01, cruising through stage 03–04, gentle descent at stage 05
  let altitudeFeet = 0;
  let speedKnots = 0;
  if (progress > 0.14 && progress < 0.94) {
    const climb = smoothstep01((progress - 0.14) / 0.24);
    const descent = 1 - smoothstep01((progress - 0.78) / 0.16);
    const envelope = Math.min(climb, descent);
    altitudeFeet = Math.round((envelope * 38000) / 100) * 100;
    speedKnots = Math.round(envelope * 490);
  } else if (progress >= 0.94) {
    altitudeFeet = 0;
    speedKnots = 0;
  }

  // Jet travels cleanly along the selected great-circle route from Delhi -> Destination
  const flightArcProgress = smoothstep01((progress - 0.16) / 0.72);

  return {
    progress,
    stageIndex,
    stageLocalProgress,
    altitudeFeet,
    flightArcProgress,
    speedKnots,
  };
}
