import test from 'node:test';
import assert from 'node:assert/strict';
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
  isRouteService,
  lookupApplication,
  resolveBudgetEstimate,
  validateBookingForm,
  validateInquiryForm,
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

  const honeymoons = filterPackages(INITIAL_PACKAGES, 'Honeymoon');
  assert.ok(honeymoons.length >= 2);
  assert.ok(honeymoons.every((p) => p.category === 'Honeymoon'));

  const domestic = filterPackages(INITIAL_PACKAGES, 'Domestic');
  assert.equal(domestic.length, 4);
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
