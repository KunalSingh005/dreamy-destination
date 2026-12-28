import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PACKAGES, TourPackage } from '../data/visaData';
import { PACKAGE_DETAILS } from '../data/packageDetails';
import {
  buildPackagePdfFilename,
  buildPackageWhatsAppMessage,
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
});

describe('buildPackageWhatsAppMessage', () => {
  it('creates a rich premium WhatsApp quote using normalized title, hotel, pricing & days', () => {
    const msg = buildPackageWhatsAppMessage(legacyDubaiPkg, dubaiDetail);
    assert.ok(msg.includes('*DREAMY DESTINATION*'));
    assert.ok(msg.includes('*Dubai Bur Dubai 5N/6D Tour Package*'));
    assert.ok(!msg.includes('Dubai Skyline & Desert Retreat'), 'must not leak legacy title');
    assert.ok(msg.includes('DD-QT-2026-5216'));
    assert.ok(msg.includes('CITYMAX Hotel Bur Dubai'));
    assert.ok(msg.includes('AED 1,950 / person'));
    assert.ok(msg.includes('AED 7,800'));
    assert.ok(msg.includes('Day 1'));
    assert.ok(msg.includes('Day 6'));
    assert.ok(msg.includes('+971 52 592 5868'));
    assert.ok(msg.length < 2800, `expected concise WhatsApp URL-safe message, got ${msg.length} chars`);
  });
});

describe('buildPackagePdfFilename', () => {
  it('returns a safe, branded PDF filename', () => {
    assert.equal(
      buildPackagePdfFilename(legacyDubaiPkg, dubaiDetail),
      'Dreamy-Destination-Dubai-Bur-Dubai-DD-QT-2026-5216.pdf'
    );
  });
});

describe('sanitizePdfText', () => {
  it('replaces unsupported WinAnsi glyphs while preserving readable dashes and bullets', () => {
    assert.equal(
      sanitizePdfText('CITYMAX (3★) → Dubai Mall — “Peak”'),
      'CITYMAX (3 Star) to Dubai Mall - "Peak"'
    );
    assert.equal(sanitizePdfText('₹44,850 • 5 Nights'), 'INR 44,850 • 5 Nights');
  });
});
