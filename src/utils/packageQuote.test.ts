import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BRAND, INITIAL_PACKAGES, TourPackage } from '../data/visaData';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import {
  buildPackagePdfFilename,
  buildPackageWhatsAppMessage,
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

describe('normalizePackageDisplay', () => {
  it('upgrades unmodified legacy Dubai Firestore doc to 5N/6D Bur Dubai title', () => {
    const res = normalizePackageDisplay(legacyDubaiPkg, dubaiDetail);
    assert.equal(res.title, 'Dubai Bur Dubai 5N/6D Tour Package');
    assert.equal(res.destination, 'Dubai · Bur Dubai');
    assert.equal(res.durationLabel, '5 Nights / 6 Days');
    assert.ok(res.highlights[0].includes('CITYMAX Bur Dubai'));
  });

  it('preserves custom admin-edited package titles', () => {
    const edited: TourPackage = {
      ...legacyDubaiPkg,
      title: 'Dubai Luxury New Year Group Special',
    };
    const res = normalizePackageDisplay(edited, dubaiDetail);
    assert.equal(res.title, 'Dubai Luxury New Year Group Special');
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

describe('all 10 tour packages (incl. 4 Domestic & Thailand 6N/7D) have complete premium quotations', () => {
  it('provides full detail records, WhatsApp messages, pricing & safe PDF filenames for every starter package', () => {
    assert.equal(INITIAL_PACKAGES.length, 10);
    for (const pkg of INITIAL_PACKAGES) {
      const detail = PACKAGE_DETAILS[pkg.id];
      assert.ok(detail, `missing PACKAGE_DETAILS for ${pkg.id}`);
      assert.ok(detail.days.length >= 5, `expected >= 5 days for ${pkg.id}`);
      assert.ok(detail.inclusions.length >= 5, `expected >= 5 inclusions for ${pkg.id}`);
      assert.ok(detail.exclusions.length >= 4, `expected >= 4 exclusions for ${pkg.id}`);
      assert.equal(detail.terms.length, 8, `expected 8 terms for ${pkg.id}`);
      assert.equal(detail.guestGuides.length, 4, `expected 4 guest guides for ${pkg.id}`);

      const pricing = getPackagePricingDisplay(pkg, detail);
      if (pkg.id === 'pkg-dubai-luxury') {
        assert.equal(pricing.currency, 'AED');
        assert.equal(pricing.perPersonLabel, 'AED 1,950');
        assert.equal(pricing.totalLabel, 'AED 7,800');
      } else if (pkg.id === 'pkg-thailand-pattaya-bangkok') {
        assert.equal(pricing.currency, 'INR');
        assert.equal(pricing.perPersonLabel, '₹78,754');
        assert.equal(pricing.totalLabel, '₹3,15,017');
        assert.equal(detail.days.length, 7);
        assert.equal(detail.refCode, 'DD-QT-2026-PBHGF');
        assert.equal(detail.flights?.length, 2);
      } else {
        assert.equal(pricing.currency, 'INR');
        assert.ok(pricing.perPersonLabel.startsWith('₹'));
        assert.ok(pricing.totalLabel.startsWith('₹'));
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
