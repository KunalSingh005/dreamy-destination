import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPublicTrackingSnapshot,
  formatUserInitials,
  isAdminEmail,
  isPackageOwnerEmail,
  isValidFirestoreId,
  resolveUserRole,
  sanitizeHighlights,
  sanitizePackagePayload,
} from './authRoles';
import type { TourPackage, VisaBooking } from '../data/visaData';

test('isAdminEmail grants admin only to verified allowlisted emails', () => {
  assert.equal(isAdminEmail('kunalhlc10@gmail.com', true), true);
  assert.equal(isAdminEmail('KUNALHLC10@GMAIL.COM', true), true);
  assert.equal(isAdminEmail('destinationdreamyy@gmail.com', true), true);
  assert.equal(isAdminEmail('kunalhlc10@gmail.com', false), false);
  assert.equal(isAdminEmail('customer@gmail.com', true), false);
  assert.equal(isAdminEmail(null, true), false);
});

test('isPackageOwnerEmail allows only verified kunalhlc10@gmail.com', () => {
  assert.equal(isPackageOwnerEmail('kunalhlc10@gmail.com', true), true);
  assert.equal(isPackageOwnerEmail('KUNALHLC10@GMAIL.COM', true), true);
  assert.equal(isPackageOwnerEmail('kunalhlc10@gmail.com', false), false);
  assert.equal(isPackageOwnerEmail('destinationdreamyy@gmail.com', true), false);
  assert.equal(isPackageOwnerEmail('customer@gmail.com', true), false);
  assert.equal(isPackageOwnerEmail(null, true), false);
});

test('resolveUserRole supports admins collection flag only when email verified', () => {
  assert.equal(
    resolveUserRole({ email: 'staff@example.com', emailVerified: true, inAdminsCollection: true }),
    'admin'
  );
  assert.equal(
    resolveUserRole({ email: 'staff@example.com', emailVerified: false, inAdminsCollection: true }),
    'customer'
  );
  assert.equal(
    resolveUserRole({ email: 'customer@example.com', emailVerified: true, inAdminsCollection: false }),
    'customer'
  );
});

test('isValidFirestoreId enforces pattern and maxLength constraints', () => {
  assert.equal(isValidFirestoreId('DD-2026-1042'), true);
  assert.equal(isValidFirestoreId('pkg_dubai_01'), true);
  assert.equal(isValidFirestoreId(''), false);
  assert.equal(isValidFirestoreId('bad id with spaces'), false);
  assert.equal(isValidFirestoreId('bad/slash'), false);
  assert.equal(isValidFirestoreId('a'.repeat(130)), false);
});

test('buildPublicTrackingSnapshot strips all PII fields completely', () => {
  const booking: VisaBooking = {
    trackingId: 'DD-2026-5001',
    createdAt: '2026-12-21T10:00:00Z',
    countryId: 'dubai',
    countryName: 'Dubai (UAE)',
    visaOptionId: 'uae-30d',
    visaLabel: '30-Day Tourist E-Visa',
    speed: 'express',
    travelers: 2,
    doorstepPickup: false,
    travelerName: 'Secret Name',
    email: 'secret@example.com',
    phone: '+91 99999 00000',
    passportNumber: 'P9999999',
    travelDate: '2027-02-01',
    notes: 'Private notes',
    totalINR: 15000,
    status: 'Documents Received',
    expectedDispatch: 'Est. 24 Dec 2026',
    officeAssigned: 'Sawda Colony Desk, Delhi',
    timeline: [
      { stage: 'Documents Received', dateLabel: '21 Dec', note: 'Received', completed: true, current: true },
    ],
  };

  const pub = buildPublicTrackingSnapshot(booking);
  assert.equal(pub.trackingId, 'DD-2026-5001');
  assert.equal(pub.timeline.length, 4);
  assert.equal('travelerName' in pub, false);
  assert.equal('email' in pub, false);
  assert.equal('phone' in pub, false);
  assert.equal('passportNumber' in pub, false);
  assert.equal('notes' in pub, false);
});

test('sanitizePackagePayload clamps bounds and guarantees non-empty highlights', () => {
  const raw: TourPackage = {
    id: 'pkg-goa',
    title: '  Goa Retreat  ',
    destination: 'Goa',
    category: 'Domestic',
    duration: '4 Days / 3 Nights',
    priceINR: 14999.7,
    priceNote: 'per person',
    highlights: ['  ', ''],
    accentCode: 'goa',
    featured: true,
    image: '',
  };
  const clean = sanitizePackagePayload(raw);
  assert.equal(clean.title, 'Goa Retreat');
  assert.equal(clean.priceINR, 15000);
  assert.equal(clean.accentCode, 'GOA');
  assert.ok(clean.highlights.length >= 1);
  assert.equal('image' in clean, false);
  assert.equal(sanitizeHighlights(Array.from({ length: 20 }, (_, i) => `H${i}`)).length, 12);
});

test('formatUserInitials handles names and emails cleanly', () => {
  assert.equal(formatUserInitials('Joginder Thakur', 'a@b.com'), 'JT');
  assert.equal(formatUserInitials('', 'kunal@gmail.com'), 'KU');
  assert.equal(formatUserInitials(null, null), 'U');
});
