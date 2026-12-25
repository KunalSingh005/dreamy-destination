import {
  CustomerInquiry,
  INITIAL_BOOKINGS,
  INITIAL_INQUIRIES,
  INITIAL_PACKAGES,
  TourPackage,
  VisaBooking,
} from '../data/visaData';

const BOOKINGS_STORAGE_KEY = 'dreamy_dest_bookings_v1';
const INQUIRIES_STORAGE_KEY = 'dreamy_dest_inquiries_v1';
const PACKAGES_STORAGE_KEY = 'dreamy_dest_packages_v1';
const CHECKLIST_STORAGE_KEY = 'dreamy_dest_checklists_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully skip persistence when storage quota or privacy blocks access
  }
}

export function loadBookings(): VisaBooking[] {
  const list = readJson<VisaBooking[]>(BOOKINGS_STORAGE_KEY, INITIAL_BOOKINGS);
  return Array.isArray(list) && list.length > 0 ? list : INITIAL_BOOKINGS;
}
export function saveBookings(bookings: VisaBooking[]): void {
  writeJson(BOOKINGS_STORAGE_KEY, bookings);
}

export function loadInquiries(): CustomerInquiry[] {
  const list = readJson<CustomerInquiry[]>(INQUIRIES_STORAGE_KEY, INITIAL_INQUIRIES);
  return Array.isArray(list) ? list : INITIAL_INQUIRIES;
}
export function saveInquiries(inquiries: CustomerInquiry[]): void {
  writeJson(INQUIRIES_STORAGE_KEY, inquiries);
}

export function loadPackages(): TourPackage[] {
  const list = readJson<TourPackage[]>(PACKAGES_STORAGE_KEY, INITIAL_PACKAGES);
  return Array.isArray(list) && list.length > 0 ? list : INITIAL_PACKAGES;
}
export function savePackages(packages: TourPackage[]): void {
  writeJson(PACKAGES_STORAGE_KEY, packages);
}

export function loadChecklistState(): Record<string, string[]> {
  const state = readJson<Record<string, string[]>>(CHECKLIST_STORAGE_KEY, {});
  return state && typeof state === 'object' ? state : {};
}
export function saveChecklistState(state: Record<string, string[]>): void {
  writeJson(CHECKLIST_STORAGE_KEY, state);
}
