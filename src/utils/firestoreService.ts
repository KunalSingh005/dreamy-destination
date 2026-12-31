import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  CustomerInquiry,
  INITIAL_PACKAGES,
  InquiryStatus,
  TourPackage,
  VisaApplicationStatus,
  VisaBooking,
} from '../data/visaData';
import {
  buildPublicTrackingSnapshot,
  clampText,
  FIELD_LIMITS,
  isValidFirestoreId,
  PublicTrackingRecord,
  sanitizePackagePayload,
  sanitizeTimeline,
} from './authRoles';
import { db, handleFirestoreError, OperationType } from './firebase';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return new Date().toISOString();
}

export async function upsertUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const displayName = clampText(user.displayName || user.email?.split('@')[0] || 'Traveler', FIELD_LIMITS.displayName);
    const email = clampText(user.email || '', FIELD_LIMITS.email);
    const photoURL = user.photoURL ? clampText(user.photoURL, FIELD_LIMITS.url) : undefined;

    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    } else {
      const payload: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkAdminDocument(uid: string): Promise<boolean> {
  if (!isValidFirestoreId(uid)) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function mapPackageDoc(id: string, data: Record<string, unknown>): TourPackage {
  return {
    id: String(data.id ?? id),
    title: String(data.title ?? ''),
    destination: String(data.destination ?? ''),
    category: data.category as TourPackage['category'],
    duration: String(data.duration ?? ''),
    priceINR: Number(data.priceINR ?? 0),
    priceNote: String(data.priceNote ?? ''),
    highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
    accentCode: String(data.accentCode ?? 'TRP'),
    featured: Boolean(data.featured),
    image: typeof data.image === 'string' && data.image.length > 0 ? data.image : undefined,
  };
}

export async function fetchPublicPackages(): Promise<TourPackage[]> {
  const path = 'packages';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => mapPackageDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribePublicPackages(
  onNext: (packages: TourPackage[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'packages';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapPackageDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      onNext(items);
    },
    (error) => {
      console.error('Firestore packages subscription error:', error);
      if (onError) onError(error);
    }
  );
}

export async function seedStarterPackages(
  items: TourPackage[] = INITIAL_PACKAGES
): Promise<TourPackage[]> {
  const path = 'packages';
  try {
    const batch = writeBatch(db);
    const list = items.slice(0, 15);
    const saved: TourPackage[] = [];
    for (const pkg of list) {
      const clean = sanitizePackagePayload(pkg);
      const ref = doc(db, path, clean.id);
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      saved.push(clean);
    }
    await batch.commit();
    return saved;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePackagesByIds(ids: string[]): Promise<number> {
  const uniqueIds = Array.from(new Set(ids.filter((id) => isValidFirestoreId(id))));
  if (uniqueIds.length === 0) return 0;
  const path = 'packages';
  try {
    const batch = writeBatch(db);
    for (const id of uniqueIds) {
      batch.delete(doc(db, path, id));
    }
    await batch.commit();
    return uniqueIds.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createPackageDoc(pkg: TourPackage): Promise<TourPackage> {
  const clean = sanitizePackagePayload(pkg);
  const path = `packages/${clean.id}`;
  try {
    await setDoc(doc(db, 'packages', clean.id), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePackageDoc(pkg: TourPackage): Promise<TourPackage> {
  const clean = sanitizePackagePayload(pkg);
  const path = `packages/${clean.id}`;
  try {
    const payload: Record<string, unknown> = {
      title: clean.title,
      destination: clean.destination,
      category: clean.category,
      duration: clean.duration,
      priceINR: clean.priceINR,
      priceNote: clean.priceNote,
      highlights: clean.highlights,
      accentCode: clean.accentCode,
      featured: clean.featured,
      updatedAt: serverTimestamp(),
    };
    if (clean.image) payload.image = clean.image;
    await updateDoc(doc(db, 'packages', clean.id), payload);
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePackageDoc(packageId: string): Promise<void> {
  const path = `packages/${packageId}`;
  try {
    await deleteDoc(doc(db, 'packages', packageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapInquiryDoc(id: string, data: Record<string, unknown>): CustomerInquiry {
  return {
    id: String(data.id ?? id),
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    createdAt: toIsoString(data.createdAt),
    serviceType: data.serviceType as CustomerInquiry['serviceType'],
    destination: String(data.destination ?? ''),
    customerName: String(data.customerName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    travelDate: String(data.travelDate ?? 'Flexible'),
    travelers: Number(data.travelers ?? 1),
    details: String(data.details ?? ''),
    estimatedINR: typeof data.estimatedINR === 'number' ? data.estimatedINR : undefined,
    status: (data.status as InquiryStatus) ?? 'New',
  };
}

export async function fetchAllInquiries(): Promise<CustomerInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapInquiryDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeAllInquiries(
  onNext: (inquiries: CustomerInquiry[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'inquiries';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapInquiryDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onNext(items);
    },
    (error) => {
      console.error('Firestore inquiries subscription error:', error);
      if (onError) onError(error);
    }
  );
}

export async function fetchUserInquiries(uid: string): Promise<CustomerInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapInquiryDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createInquiryDoc(
  record: CustomerInquiry,
  ownerUid: string
): Promise<CustomerInquiry> {
  const safeId = clampText(record.id, FIELD_LIMITS.docId);
  const path = `inquiries/${safeId}`;
  try {
    const payload: Record<string, unknown> = {
      id: safeId,
      ownerUid,
      serviceType: record.serviceType,
      destination: clampText(record.destination || 'To be discussed', FIELD_LIMITS.destination),
      customerName: clampText(record.customerName, FIELD_LIMITS.displayName),
      email: clampText(record.email, FIELD_LIMITS.email),
      phone: clampText(record.phone, FIELD_LIMITS.phone),
      travelDate: clampText(record.travelDate || 'Flexible', FIELD_LIMITS.travelDate),
      travelers: Math.max(1, Math.min(50, Math.round(record.travelers || 1))),
      details: clampText(record.details, FIELD_LIMITS.details),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (typeof record.estimatedINR === 'number' && Number.isFinite(record.estimatedINR)) {
      payload.estimatedINR = Math.max(0, Math.min(50000000, Math.round(record.estimatedINR)));
    }
    await setDoc(doc(db, 'inquiries', safeId), payload);
    return { ...record, id: safeId, ownerUid, status: 'New' };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInquiryStatusDoc(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryDoc(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapBookingDoc(id: string, data: Record<string, unknown>): VisaBooking {
  return {
    trackingId: String(data.trackingId ?? id),
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    createdAt: toIsoString(data.createdAt),
    countryId: String(data.countryId ?? ''),
    countryName: String(data.countryName ?? ''),
    visaOptionId: String(data.visaOptionId ?? ''),
    visaLabel: String(data.visaLabel ?? ''),
    speed: (data.speed as VisaBooking['speed']) ?? 'standard',
    travelers: Number(data.travelers ?? 1),
    doorstepPickup: Boolean(data.doorstepPickup),
    travelerName: String(data.travelerName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    passportNumber: String(data.passportNumber ?? ''),
    travelDate: String(data.travelDate ?? ''),
    notes: String(data.notes ?? ''),
    totalINR: Number(data.totalINR ?? 0),
    status: (data.status as VisaApplicationStatus) ?? 'Documents Received',
    expectedDispatch: String(data.expectedDispatch ?? ''),
    officeAssigned: String(data.officeAssigned ?? 'Sawda Colony Desk, Delhi'),
    timeline: Array.isArray(data.timeline) ? (data.timeline as VisaBooking['timeline']) : [],
  };
}

export async function fetchAllBookings(): Promise<VisaBooking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeAllBookings(
  onNext: (bookings: VisaBooking[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'bookings';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onNext(items);
    },
    (error) => {
      console.error('Firestore bookings subscription error:', error);
      if (onError) onError(error);
    }
  );
}

export async function fetchUserBookings(uid: string): Promise<VisaBooking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapBookingDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBookingWithPublicTracking(
  booking: VisaBooking,
  ownerUid: string
): Promise<VisaBooking> {
  const safeId = clampText(booking.trackingId, FIELD_LIMITS.docId);
  const path = `bookings/${safeId}`;
  try {
    const safeTimeline = sanitizeTimeline(booking.timeline);
    const normalizedBooking: VisaBooking = {
      ...booking,
      trackingId: safeId,
      ownerUid,
      status: 'Documents Received',
      passportNumber: booking.passportNumber.trim().toUpperCase(),
      timeline: safeTimeline,
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'bookings', safeId), {
      trackingId: safeId,
      ownerUid,
      countryId: clampText(normalizedBooking.countryId, FIELD_LIMITS.countryId),
      countryName: clampText(normalizedBooking.countryName, FIELD_LIMITS.countryName),
      visaOptionId: clampText(normalizedBooking.visaOptionId, FIELD_LIMITS.visaOptionId),
      visaLabel: clampText(normalizedBooking.visaLabel, FIELD_LIMITS.visaLabel),
      speed: normalizedBooking.speed,
      travelers: Math.max(1, Math.min(12, Math.round(normalizedBooking.travelers || 1))),
      doorstepPickup: Boolean(normalizedBooking.doorstepPickup),
      travelerName: clampText(normalizedBooking.travelerName, FIELD_LIMITS.displayName),
      email: clampText(normalizedBooking.email, FIELD_LIMITS.email),
      phone: clampText(normalizedBooking.phone, FIELD_LIMITS.phone),
      passportNumber: clampText(normalizedBooking.passportNumber, 20),
      travelDate: clampText(normalizedBooking.travelDate, FIELD_LIMITS.travelDate),
      notes: clampText(normalizedBooking.notes || '', FIELD_LIMITS.details),
      totalINR: Math.max(0, Math.min(50000000, Math.round(normalizedBooking.totalINR || 0))),
      status: 'Documents Received',
      expectedDispatch: clampText(normalizedBooking.expectedDispatch, FIELD_LIMITS.expectedDispatch),
      officeAssigned: clampText(normalizedBooking.officeAssigned, FIELD_LIMITS.officeAssigned),
      timeline: safeTimeline,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const pub = buildPublicTrackingSnapshot(normalizedBooking);
    batch.set(doc(db, 'trackingPublic', safeId), {
      ...pub,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return normalizedBooking;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingStatusAtomic(
  booking: VisaBooking,
  nextStatus: VisaApplicationStatus,
  expectedDispatch: string,
  timeline: VisaBooking['timeline']
): Promise<void> {
  const safeId = clampText(booking.trackingId, FIELD_LIMITS.docId);
  const path = `bookings/${safeId}`;
  try {
    const safeTimeline = sanitizeTimeline(timeline);
    const safeDispatch = clampText(expectedDispatch, FIELD_LIMITS.expectedDispatch);
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', safeId), {
      status: nextStatus,
      expectedDispatch: safeDispatch,
      timeline: safeTimeline,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'trackingPublic', safeId), {
      status: nextStatus,
      expectedDispatch: safeDispatch,
      timeline: safeTimeline,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicTrackingById(
  trackingId: string
): Promise<PublicTrackingRecord | null> {
  const normalized = trackingId.trim().toUpperCase();
  if (!isValidFirestoreId(normalized, FIELD_LIMITS.docId)) return null;
  const path = `trackingPublic/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'trackingPublic', normalized));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      trackingId: String(data.trackingId ?? normalized),
      countryId: String(data.countryId ?? ''),
      countryName: String(data.countryName ?? ''),
      visaLabel: String(data.visaLabel ?? ''),
      speed: (data.speed as VisaBooking['speed']) ?? 'standard',
      travelers: Number(data.travelers ?? 1),
      status: (data.status as VisaApplicationStatus) ?? 'Documents Received',
      expectedDispatch: String(data.expectedDispatch ?? ''),
      officeAssigned: String(data.officeAssigned ?? ''),
      timeline: Array.isArray(data.timeline) ? (data.timeline as VisaBooking['timeline']) : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchUserChecklists(uid: string): Promise<Record<string, string[]>> {
  const path = `users/${uid}/checklists`;
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'checklists'), limit(30)));
    const result: Record<string, string[]> = {};
    for (const d of snap.docs) {
      const data = d.data();
      if (Array.isArray(data.checkedIds)) {
        result[d.id] = data.checkedIds.map(String);
      }
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserChecklist(
  uid: string,
  countryId: string,
  checkedIds: string[]
): Promise<void> {
  if (!isValidFirestoreId(countryId, FIELD_LIMITS.countryId)) return;
  const path = `users/${uid}/checklists/${countryId}`;
  try {
    const clamped = checkedIds
      .map((id) => clampText(id, FIELD_LIMITS.checklistItem))
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.checklistMax);
    await setDoc(doc(db, 'users', uid, 'checklists', countryId), {
      countryId,
      checkedIds: clamped,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
