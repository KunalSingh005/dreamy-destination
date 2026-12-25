import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CustomerInquiry, INITIAL_PACKAGES } from '../data/visaData';
import {
  buildSmartWhatsAppReply,
  buildWhatsAppHref,
  detectInquiryLanguage,
  formatWhatsAppNumber,
  matchCountryForInquiry,
  matchPackageForInquiry,
} from './whatsappReply';

const baseInquiry: CustomerInquiry = {
  id: 'INQ-2026-301',
  createdAt: '2026-12-24T10:00:00Z',
  serviceType: 'Visa Consultancy',
  destination: 'Dubai',
  customerName: 'Lavi Sharma',
  email: 'lavi@example.com',
  phone: '9876543210',
  travelDate: '2027-02-10',
  travelers: 2,
  details: 'Dubai tourist visa kitna kharcha lagega aur kya documents chahiye?',
  status: 'New',
};

describe('formatWhatsAppNumber', () => {
  it('prepends 91 to 10-digit Indian numbers', () => {
    assert.equal(formatWhatsAppNumber('9876543210'), '919876543210');
    assert.equal(formatWhatsAppNumber('09876543210'), '919876543210');
    assert.equal(formatWhatsAppNumber('+91 98765 43210'), '919876543210');
  });
});

describe('detectInquiryLanguage', () => {
  it('detects Hinglish inquiries accurately', () => {
    assert.equal(
      detectInquiryLanguage('Dubai visa kitna kharcha lagega aur kya documents chahiye?'),
      'hinglish'
    );
    assert.equal(detectInquiryLanguage('मुझे दुबई वीज़ा चाहिए'), 'hinglish');
  });

  it('defaults to English for standard English queries', () => {
    assert.equal(
      detectInquiryLanguage('Looking for 5-day Dubai family itinerary with flights and visa.'),
      'en'
    );
  });
});

describe('matchCountryForInquiry', () => {
  it('matches aliases like UAE and Schengen', () => {
    assert.equal(
      matchCountryForInquiry({ ...baseInquiry, destination: 'UAE' })?.id,
      'dubai'
    );
    assert.equal(
      matchCountryForInquiry({
        ...baseInquiry,
        destination: 'Schengen tourist',
        details: 'Need visa for Paris and Zurich',
      })?.id,
      'europe'
    );
    assert.equal(
      matchCountryForInquiry({
        ...baseInquiry,
        destination: '',
        details: 'Planning honeymoon in London soon',
      })?.id,
      'uk'
    );
  });
});

describe('matchPackageForInquiry', () => {
  it('matches live tour packages and reflects updated prices', () => {
    const customPackages = INITIAL_PACKAGES.map((pkg) =>
      pkg.id === 'pkg-dubai-luxury' ? { ...pkg, priceINR: 39500 } : pkg
    );
    const pkgInq: CustomerInquiry = {
      ...baseInquiry,
      serviceType: 'Tour Packages',
      destination: 'Dubai',
      details: 'Need 4-star Dubai package for 2 adults',
    };

    const matched = matchPackageForInquiry(pkgInq, customPackages);
    assert.equal(matched?.id, 'pkg-dubai-luxury');

    const reply = buildSmartWhatsAppReply(pkgInq, 'en', customPackages);
    assert.ok(reply.includes('₹39,500'), 'expected live updated package price in reply');
    assert.ok(reply.includes('₹79,000'), 'expected 2-traveler approximate total');
  });
});

describe('buildSmartWhatsAppReply', () => {
  it('builds a Hinglish visa reply with real Dubai fee, turnaround, and documents', () => {
    const reply = buildSmartWhatsAppReply(baseInquiry, 'hinglish', INITIAL_PACKAGES);
    assert.ok(reply.includes('Namaste Lavi ji!'));
    assert.ok(reply.includes('INQ-2026-301'));
    assert.ok(reply.includes('Dubai Visa Details'));
    assert.ok(reply.includes('₹6,800')); // 5600 embassy + 1200 service
    assert.ok(reply.includes('24–48 hrs'));
    assert.ok(reply.includes('Passport front & back color scan'));
    assert.ok(reply.includes('Dubai tourist visa kitna kharcha lagega'));
  });

  it('builds tailored replies for flights, Rail Europe, and travel insurance', () => {
    const flightReply = buildSmartWhatsAppReply(
      {
        ...baseInquiry,
        serviceType: 'Flight Tickets',
        destination: 'Singapore',
        details: 'Round trip DEL to SIN with extra baggage',
      },
      'en',
      INITIAL_PACKAGES
    );
    assert.ok(flightReply.includes('Flight Ticket Assistance'));
    assert.ok(flightReply.includes('Departure & return city'));

    const railReply = buildSmartWhatsAppReply(
      {
        ...baseInquiry,
        serviceType: 'Rail Europe',
        destination: 'Paris & Zurich',
        details: 'Eurail pass chahiye bhai',
      },
      'hinglish',
      INITIAL_PACKAGES
    );
    assert.ok(railReply.includes('Rail Europe & Eurail Pass Details'));

    const insReply = buildSmartWhatsAppReply(
      {
        ...baseInquiry,
        serviceType: 'Travel Insurance',
        destination: 'Europe',
        details: 'Need Schengen insurance policy',
      },
      'en',
      INITIAL_PACKAGES
    );
    assert.ok(insReply.includes('€30,000+'));
  });

  it('encodes the full smart message into a wa.me href', () => {
    const href = buildWhatsAppHref('9876543210', 'Hello Lavi!');
    assert.equal(href, 'https://wa.me/919876543210?text=Hello%20Lavi!');
  });
});
