import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BRAND, INITIAL_PACKAGES, TourPackage } from '../data/visaData';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import {
  buildPackagePdfFilename,
  buildPackageWhatsAppMessage,
  getPackageCardPriceLabel,
  getPackagePricingDisplay,
  normalizePackageDisplay,
  sanitizePdfText,
} from './packageQuote';

const legacyDubaiPkg: TourPackage = {
  ...INITIAL_PACKAGES[0],
  title: 'Dubai Skyline & Desert Retreat',
  destination: 'Dubai, UAE',
  highlights: ['4-Star Downtown Hotel', 'Burj Khalifa 124th Floor', 'Desert Safari with BBQ Dinner'],
};

const dubaiDetail = PACKAGE_DETAILS['pkg-dubai-luxury'];

describe('BRAND official contact number', () => {
  it('uses +91 93150 93163 everywhere', () => {
    assert.equal(BRAND.phoneDisplay, '+91 93150 93163');
    assert.equal(BRAND.phoneHref, 'tel:+919315093163');
    assert.equal(BRAND.whatsappNumber, '919315093163');
  });
});

describe('normalizePackageDisplay & getPackageCardPriceLabel', () => {
  it('upgrades unmodified legacy Dubai Firestore doc to 5N/6D Bur Dubai title', () => {
    const res = normalizePackageDisplay(legacyDubaiPkg, dubaiDetail);
    assert.equal(res.title, 'Dubai Bur Dubai 5N/6D Tour Package');
    assert.equal(res.destination, 'Dubai · Bur Dubai');
    assert.equal(res.durationLabel, '5 Nights / 6 Days');
    assert.ok(res.highlights[0].includes('CITYMAX Bur Dubai'));
  });

  it('preserves custom admin-edited package titles and durations', () => {
    const edited: TourPackage = {
      ...legacyDubaiPkg,
      title: 'Dubai Luxury New Year Group Special',
      duration: '7 Days / 6 Nights',
    };
    const res = normalizePackageDisplay(edited, dubaiDetail);
    assert.equal(res.title, 'Dubai Luxury New Year Group Special');
    assert.equal(res.durationLabel, '7 Days / 6 Nights');
  });

  it('shows AED 1,950 for default Dubai price and live INR price after admin edit', () => {
    const defaultDubai = INITIAL_PACKAGES.find((p) => p.id === 'pkg-dubai-luxury')!;
    const defaultCard = getPackageCardPriceLabel(defaultDubai, dubaiDetail);
    assert.equal(defaultCard.priceLabel, 'AED 1,950');
    assert.ok(defaultCard.priceNote.includes('excl. GST'));

    const editedDubai: TourPackage = {
      ...defaultDubai,
      priceINR: 49500,
      priceNote: 'per person · special offer',
    };
    const editedCard = getPackageCardPriceLabel(editedDubai, dubaiDetail);
    assert.equal(editedCard.priceLabel, '₹49,500');
    assert.equal(editedCard.priceNote, 'per person · special offer');

    const editedPricing = getPackagePricingDisplay(editedDubai, dubaiDetail);
    assert.equal(editedPricing.currency, 'INR');
    assert.equal(editedPricing.perPersonLabel, '₹49,500');
  });

  it('upgrades unmodified legacy Thailand Firestore doc (₹29,754) to flight-inclusive ₹78,754', () => {
    const thailandPkg = INITIAL_PACKAGES.find((p) => p.id === 'pkg-thailand-pattaya-bangkok')!;
    const legacyThailand: TourPackage = {
      ...thailandPkg,
      title: 'Thailand Pattaya & Bangkok 6N/7D',
      priceINR: 29754,
    };
    const res = normalizePackageDisplay(legacyThailand, PACKAGE_DETAILS[thailandPkg.id]);
    assert.equal(res.title, 'Thailand Holiday Package – Pattaya & Bangkok');
    assert.equal(res.priceINR, 78754);
    assert.ok(res.highlights[0].includes('6E 1347'));
  });
});

describe('active live tour packages (Dubai & Thailand only) retain complete premium quotations', () => {
  it('provides full intact detail records, WhatsApp messages, pricing & safe PDF filenames for both live packages', () => {
    assert.equal(INITIAL_PACKAGES.length, 2);
    assert.deepEqual(
      INITIAL_PACKAGES.map((p) => p.id),
      ['pkg-dubai-luxury', 'pkg-thailand-pattaya-bangkok']
    );
    assert.deepEqual(Object.keys(PACKAGE_DETAILS), [
      'pkg-dubai-luxury',
      'pkg-thailand-pattaya-bangkok',
    ]);

    for (const pkg of INITIAL_PACKAGES) {
      const detail = PACKAGE_DETAILS[pkg.id];
      assert.ok(detail, `missing PACKAGE_DETAILS for ${pkg.id}`);
      assert.ok(detail.days.length >= 6, `expected >= 6 days for ${pkg.id}`);
      assert.ok(detail.inclusions.length >= 5, `expected >= 5 inclusions for ${pkg.id}`);
      assert.ok(detail.exclusions.length >= 4, `expected >= 4 exclusions for ${pkg.id}`);
      assert.equal(detail.terms.length, 8, `expected 8 terms for ${pkg.id}`);
      assert.equal(detail.guestGuides.length, 4, `expected 4 guest guides for ${pkg.id}`);

      const pricing = getPackagePricingDisplay(pkg, detail);
      if (pkg.id === 'pkg-dubai-luxury') {
        assert.equal(pricing.currency, 'AED');
        assert.equal(pricing.perPersonLabel, 'AED 1,950');
        assert.equal(pricing.totalLabel, 'AED 7,800');
        assert.equal(detail.days.length, 6);
        assert.equal(detail.hotelName, 'CITYMAX Hotel Bur Dubai');
      } else if (pkg.id === 'pkg-thailand-pattaya-bangkok') {
        assert.equal(pricing.currency, 'INR');
        assert.equal(pricing.perPersonLabel, '₹78,754');
        assert.equal(pricing.totalLabel, '₹3,15,017');
        assert.equal(detail.days.length, 7);
        assert.equal(detail.refCode, 'DD-QT-2026-PBHGF');
        assert.equal(detail.flights?.length, 2);
      }

      const msg = buildPackageWhatsAppMessage(pkg, detail);
      assert.ok(msg.includes('*DREAMY DESTINATION*'));
      assert.ok(msg.includes(detail.refCode));
      assert.ok(msg.includes(detail.hotelName));
      if (pkg.id === 'pkg-thailand-pattaya-bangkok') {
        assert.ok(msg.includes('6E 1347'), 'missing departure flight in Thailand quote');
        assert.ok(msg.includes('6E 1305'), 'missing return flight in Thailand quote');
        assert.ok(msg.includes('₹3,15,017'), 'missing updated total in Thailand quote');
        assert.ok(!/excludes flights/i.test(msg), 'flight-inclusive Thailand quote must not say Excludes flights');
      }
      assert.ok(!msg.includes('98735 58846'), `old number leaked in ${pkg.id}`);
      assert.ok(!/yutrp|artika|hari dhingra|9599234608/i.test(msg), `supplier info leaked in ${pkg.id}`);
      assert.ok(msg.length < 2800, `WhatsApp quote too long for ${pkg.id}: ${msg.length}`);

      const filename = buildPackagePdfFilename(pkg, detail);
      assert.ok(filename.startsWith('Dreamy-Destination-'));
      assert.ok(filename.endsWith(`${detail.refCode}.pdf`));
    }
  });
});

describe('buildPackageWhatsAppMessage (legacy Dubai)', () => {
  it('creates a rich premium WhatsApp quote using normalized title, hotel, pricing & days', () => {
    const msg = buildPackageWhatsAppMessage(legacyDubaiPkg, dubaiDetail);
    assert.ok(msg.includes('*Dubai Bur Dubai 5N/6D Tour Package*'));
    assert.ok(!msg.includes('Dubai Skyline & Desert Retreat'), 'must not leak legacy title');
    assert.ok(msg.includes('AED 1,950 / person'));
    assert.ok(msg.includes('AED 7,800'));
    assert.ok(msg.includes('+971 52 592 5868'));
    assert.ok(msg.includes('+91 93150 93163'));
  });
});

describe('sanitizePdfText', () => {
  it('replaces unsupported WinAnsi glyphs while preserving readable dashes and bullets', () => {
    assert.equal(
      sanitizePdfText('CITYMAX (3★) → Dubai Mall — “Peak” ↔ Gulmarg'),
      'CITYMAX (3 Star) to Dubai Mall - "Peak" - Gulmarg'
    );
    assert.equal(sanitizePdfText('₹44,850 • 5 Nights'), 'INR 44,850 • 5 Nights');
  });
});
