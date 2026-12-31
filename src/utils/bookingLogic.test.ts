import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { COUNTRIES, INITIAL_BOOKINGS, INITIAL_INQUIRIES, INITIAL_PACKAGES } from '../data/visaData';
import {
  buildNewBookingRecord,
  calculateBookingQuote,
  computeChecklistProgress,
  filterCountries,
  filterPackages,
  formatTravelDateRange,
  generateTrackingId,
  inquiriesToCsv,
  isEuropeanDestination,
  isRouteService,
  lookupApplication,
  resolveBudgetEstimate,
  resolveServiceSwitchDestination,
  validateBookingForm,
  validateInquiryForm,
  validatePhoneNumber,
} from './bookingLogic';

test('calculateBookingQuote computes GST strictly on service, speed, and courier fees', () => {
  const dubai = COUNTRIES.find((c) => c.id === 'dubai')!;
  const option = dubai.options[0]; // embassy: 5600, service: 1200

  const quote = calculateBookingQuote({
    option,
    speed: 'urgent', // +3900 per traveler
    travelers: 2,
    doorstepPickup: true, // +650 flat
  });

  // embassy = 11200, service = 2400, speed = 7800, doorstep = 650
  // taxable = 10850, gst = Math.round(10850 * 0.18) = 1953
  // grandTotal = 11200 + 10850 + 1953 = 24003
  assert.equal(quote.embassyFeeTotal, 11200);
  assert.equal(quote.serviceFeeTotal, 2400);
  assert.equal(quote.speedSurchargeTotal, 7800);
  assert.equal(quote.taxableSubtotal, 10850);
  assert.equal(quote.gstAmount, 1953);
  assert.equal(quote.grandTotal, 24003);
});

test('all 14 requested destinations are available in dataset', () => {
  const expectedNames = [
    'Europe',
    'Switzerland',
    'France',
    'Italy',
    'Germany',
    'UK',
    'USA',
    'Australia',
    'Singapore',
    'Thailand',
    'Dubai',
    'Maldives',
    'Bali',
    'Japan',
  ];
  const actualNames = COUNTRIES.map((c) => c.name);
  for (const name of expectedNames) {
    assert.ok(actualNames.includes(name), `Missing destination: ${name}`);
  }
});

test('filterCountries and filterPackages filter accurately', () => {
  const euUk = filterCountries(COUNTRIES, '', 'Europe & UK');
  assert.equal(euUk.length, 6); // Europe, CH, FR, IT, DE, UK

  const searchJapan = filterCountries(COUNTRIES, 'kyoto', 'All');
  assert.equal(searchJapan.length, 1);
  assert.equal(searchJapan[0].id, 'japan');

  const international = filterPackages(INITIAL_PACKAGES, 'International');
  assert.equal(international.length, 2);
  assert.ok(international.every((p) => p.category === 'International'));

  const mixed = [
    ...INITIAL_PACKAGES,
    { ...INITIAL_PACKAGES[0], id: 'tmp-honeymoon', category: 'Honeymoon' as const },
    { ...INITIAL_PACKAGES[0], id: 'tmp-domestic', category: 'Domestic' as const },
  ];
  const honeymoons = filterPackages(mixed, 'Honeymoon');
  assert.equal(honeymoons.length, 1);
  assert.ok(honeymoons.every((p) => p.category === 'Honeymoon'));

  const domestic = filterPackages(mixed, 'Domestic');
  assert.equal(domestic.length, 1);
  assert.ok(domestic.every((p) => p.category === 'Domestic'));
});

test('validateBookingForm and validateInquiryForm enforce required fields', () => {
  const errs = validateBookingForm(
    {
      travelerName: 'X',
      email: 'bad-email',
      phone: '123',
      passportNumber: '!',
      travelDate: '2026-01-01',
      notes: '',
    },
    '2026-12-21'
  );
  assert.ok(errs.travelerName);
  assert.ok(errs.email);
  assert.ok(errs.phone);
  assert.ok(errs.passportNumber);
  assert.ok(errs.travelDate);

  const inqErrs = validateInquiryForm({
    name: '',
    email: 'nope',
    phone: '999',
    service: 'Tour Packages',
    message: 'short',
  });
  assert.ok(inqErrs.name);
  assert.ok(inqErrs.email);
  assert.ok(inqErrs.phone);
  assert.ok(inqErrs.message);
});

test('validateBookingForm and validateInquiryForm reject return/end date before start date', () => {
  const visaErrs = validateBookingForm(
    {
      travelerName: 'Rohan Malhotra',
      email: 'rohan@example.com',
      phone: '+91 93150 93163',
      passportNumber: 'Z1234567',
      travelDate: '2027-02-10',
      returnDate: '2027-02-05',
      notes: '',
    },
    '2026-12-21'
  );
  assert.ok(visaErrs.returnDate);

  const inqErrs = validateInquiryForm({
    name: 'Rohan Malhotra',
    email: 'rohan@example.com',
    phone: '+91 93150 93163',
    service: 'Tour Packages',
    travelDate: '2027-02-10',
    endDate: '2027-02-05',
    message: 'Custom Goa trip for 4 adults with breakfast.',
  });
  assert.ok(inqErrs.endDate);
});

test('isRouteService, formatTravelDateRange, and resolveBudgetEstimate behave safely', () => {
  assert.equal(isRouteService('Tour Packages'), true);
  assert.equal(isRouteService('Flight Tickets'), true);
  assert.equal(isRouteService('Rail Europe'), true);
  assert.equal(isRouteService('Transfers'), true);
  assert.equal(isRouteService('Visa Consultancy'), false);
  assert.equal(isRouteService('Travel Insurance'), false);

  assert.equal(formatTravelDateRange('2026-12-31', '2027-01-06'), '2026-12-31 → 2027-01-06');
  assert.equal(formatTravelDateRange('2026-12-31', ''), '2026-12-31');
  assert.equal(formatTravelDateRange('', '2027-01-06'), 'Return: 2027-01-06');
  assert.equal(formatTravelDateRange('', ''), 'Flexible');
  assert.ok(formatTravelDateRange('2026-12-31', '2027-01-06').length <= 40);

  const preset = resolveBudgetEstimate('₹30,000 – ₹50,000 / person', '', 4);
  assert.equal(preset.label, '₹30,000 – ₹50,000 / person');
  assert.equal(preset.estimatedINR, 160000);

  const custom = resolveBudgetEstimate('custom', '25000', 2);
  assert.equal(custom.estimatedINR, 50000);
  assert.ok(custom.label.includes('25,000'));
  assert.ok(custom.label.includes('50,000'));

  const flex = resolveBudgetEstimate('', '', 2);
  assert.equal(flex.label, '');
  assert.equal(flex.estimatedINR, undefined);
});

test('generateTrackingId avoids collisions and supports DD and INQ prefixes', () => {
  assert.equal(generateTrackingId(['DD-2026-1042'], 'DD', 1042), 'DD-2026-1043');
  assert.equal(generateTrackingId(['INQ-2026-201'], 'INQ', 201), 'INQ-2026-202');
});

test('computeChecklistProgress measures required readiness only', () => {
  const dubai = COUNTRIES.find((c) => c.id === 'dubai')!;
  const partial = computeChecklistProgress(dubai, ['ae-1', 'ae-4']); // ae-4 optional
  assert.equal(partial.completedRequired, 1);
  assert.equal(partial.totalRequired, 3);
  assert.equal(partial.ready, false);

  const done = computeChecklistProgress(dubai, ['ae-1', 'ae-2', 'ae-3']);
  assert.equal(done.percent, 100);
  assert.equal(done.ready, true);
});

test('lookupApplication matches case-insensitively and ignores spaces', () => {
  const hit = lookupApplication(INITIAL_BOOKINGS, '  dd-2026-1042 ');
  assert.ok(hit);
  assert.equal(hit.travelerName, 'Rohan Malhotra');
  assert.equal(lookupApplication(INITIAL_BOOKINGS, 'DD-9999-0000'), undefined);
});

test('buildNewBookingRecord assigns Delhi desk and uppercases passport', () => {
  const ch = COUNTRIES.find((c) => c.id === 'switzerland')!;
  const rec = buildNewBookingRecord({
    trackingId: 'DD-2026-4040',
    country: ch,
    option: ch.options[0],
    speed: 'standard',
    travelers: 1,
    doorstepPickup: true,
    form: {
      travelerName: 'Asha Jain',
      email: 'asha@example.com',
      phone: '+91 93150 93163',
      passportNumber: 'm4455667',
      travelDate: '2027-04-01',
      notes: 'Honeymoon',
    },
    now: new Date('2026-12-21T10:00:00Z'),
  });
  assert.equal(rec.passportNumber, 'M4455667');
  assert.equal(rec.officeAssigned, 'Sawda Colony Desk, Delhi');
});

test('inquiriesToCsv properly escapes commas and quotes', () => {
  const csv = inquiriesToCsv([
    {
      ...INITIAL_INQUIRIES[0],
      details: 'Need "luxury" hotel, Paris',
    },
  ]);
  assert.ok(csv.includes('"Need ""luxury"" hotel, Paris"'));
  assert.ok(csv.startsWith('ID,Date,Service'));
});

const INVALID_PHONES = [
  '',
  '12345',
  '0000000000',
  '1111111111',
  '9999999999',
  '+91 0000000000',
  '+91 99999 99999',
  '0000001234',
  '1234567890',
  '0123456789',
  '9876543210',
  '0987654321',
  '1234512345',
  '1212121212',
  '0101010101',
  'abc1234567',
  '9811044210123456',
];

const VALID_PHONES = [
  '+91 93150 93163',
  '9811044210',
  '011-23456789',
  '(011) 2345-6789',
  '+971 50 123 4567',
  '+44 20 7946 0958',
  '+1 415 555 0198',
  '919876501234',
];

test('validatePhoneNumber rejects dummy/repeated/invalid phones and allows valid numbers', () => {
  for (const bad of INVALID_PHONES) {
    assert.ok(validatePhoneNumber(bad), `Expected phone to be rejected: ${JSON.stringify(bad)}`);
    const bookingErrs = validateBookingForm(
      {
        travelerName: 'Rohan Malhotra',
        email: 'rohan@example.com',
        phone: bad,
        passportNumber: 'Z1234567',
        travelDate: '2027-03-10',
        notes: '',
      },
      '2026-12-28'
    );
    assert.ok(bookingErrs.phone, `Expected booking form to reject phone: ${JSON.stringify(bad)}`);
    const inqErrs = validateInquiryForm({
      name: 'Rohan Malhotra',
      email: 'rohan@example.com',
      phone: bad,
      service: 'Tour Packages',
      message: 'Need a 5 night holiday quote for family.',
    });
    assert.ok(inqErrs.phone, `Expected inquiry form to reject phone: ${JSON.stringify(bad)}`);
  }

  for (const good of VALID_PHONES) {
    assert.equal(validatePhoneNumber(good), undefined, `Expected phone to be accepted: ${good}`);
  }
});

test('firestore.rules isValidPhone RE2 patterns match client phone validation', () => {
  const rulesText = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
  const phoneFnMatch = rulesText.match(/function isValidPhone\(val\)\s*\{([\s\S]*?)\n {4}\}/);
  const digitsFnMatch = rulesText.match(/function isValidPhoneDigits\(d\)\s*\{([\s\S]*?)\n {4}\}/);
  assert.ok(phoneFnMatch, 'Missing isValidPhone helper in firestore.rules');
  assert.ok(digitsFnMatch, 'Missing isValidPhoneDigits helper in firestore.rules');

  const formatMatch = phoneFnMatch[1].match(/val\.matches\('((?:\\.|[^'])+)'\)/);
  assert.ok(formatMatch, 'Missing format regex in isValidPhone');
  const formatRe = new RegExp(`^(?:${formatMatch[1].replace(/\\\\/g, '\\')})$`);

  const negativeDigitPatterns: RegExp[] = [];
  for (const line of digitsFnMatch[1].split('\n')) {
    const m = line.match(/!d\.matches\('((?:\\.|[^'])+)'\)/);
    if (!m) continue;
    negativeDigitPatterns.push(new RegExp(`^(?:${m[1].replace(/\\\\/g, '\\')})$`));
  }
  assert.ok(negativeDigitPatterns.length >= 3);

  const serverAccepts = (val: string) => {
    const d = val.replace(/[^0-9]/g, '');
    return (
      val.length >= 10 &&
      val.length <= 25 &&
      formatRe.test(val) &&
      d.length >= 10 &&
      d.length <= 15 &&
      negativeDigitPatterns.every((re) => !re.test(d))
    );
  };

  for (const bad of INVALID_PHONES) {
    assert.equal(serverAccepts(bad), false, `Firestore rule should reject ${JSON.stringify(bad)}`);
  }
  for (const good of VALID_PHONES) {
    assert.equal(serverAccepts(good), true, `Firestore rule should accept ${JSON.stringify(good)}`);
  }
});

test('isEuropeanDestination and resolveServiceSwitchDestination clear incompatible values', () => {
  assert.equal(isEuropeanDestination('Dubai'), false);
  assert.equal(isEuropeanDestination('Dubai, UAE'), false);
  assert.equal(isEuropeanDestination('Goa'), false);
  assert.equal(isEuropeanDestination('Delhi (DEL)'), false);
  assert.equal(isEuropeanDestination('Bangkok, Thailand'), false);
  assert.equal(isEuropeanDestination('Switzerland'), true);
  assert.equal(isEuropeanDestination('Paris, France'), true);
  assert.equal(isEuropeanDestination('London (LHR)'), true);
  assert.equal(isEuropeanDestination('Europe'), true);
  assert.equal(isEuropeanDestination('Zurich'), true);

  const dubaiToRail = resolveServiceSwitchDestination('Rail Europe', 'Dubai', 'Delhi (DEL)');
  assert.equal(dubaiToRail.destination, '');
  assert.equal(dubaiToRail.origin, '');
  assert.equal(dubaiToRail.clearedIncompatible, true);

  const swissToRail = resolveServiceSwitchDestination('Rail Europe', 'Switzerland', 'Paris');
  assert.equal(swissToRail.destination, 'Switzerland');
  assert.equal(swissToRail.origin, 'Paris');
  assert.equal(swissToRail.clearedIncompatible, false);

  const mixedToRail = resolveServiceSwitchDestination('Rail Europe', 'Zurich', 'Delhi');
  assert.equal(mixedToRail.destination, 'Zurich');
  assert.equal(mixedToRail.origin, '');
  assert.equal(mixedToRail.clearedIncompatible, true);

  const dubaiToFlights = resolveServiceSwitchDestination('Flight Tickets', 'Dubai', 'Delhi');
  assert.equal(dubaiToFlights.destination, 'Dubai');
  assert.equal(dubaiToFlights.origin, 'Delhi');
  assert.equal(dubaiToFlights.clearedIncompatible, false);
});

