import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, INITIAL_PACKAGES } from '../data/visaData';
import { computeChecklistProgress } from './bookingLogic';
import {
  buildPriceMatchInquiryDetails,
  buildPriceMatchWhatsAppMessage,
  buildProposalShareUrl,
  buildVisaReadinessWhatsAppMessage,
  calculateTripProposal,
  clampProposalConfig,
  computeVisaReadinessScore,
  decodeProposalFromSearch,
} from './smartTools';

test('buildPriceMatchWhatsAppMessage formats platform, total, and per-person fare cleanly', () => {
  const msg = buildPriceMatchWhatsAppMessage({
    platform: 'MakeMyTrip',
    service: 'Flight Tickets',
    destination: 'Delhi (DEL) to Dubai (DXB)',
    travelDate: '2027-02-14',
    travelers: 4,
    onlinePriceINR: 80000,
    notes: 'IndiGo non-stop',
  });
  assert.ok(msg.includes('MakeMyTrip'));
  assert.ok(msg.includes('₹80,000'));
  assert.ok(msg.includes('₹20,000 / person'));
  assert.ok(msg.includes('IndiGo non-stop'));

  const details = buildPriceMatchInquiryDetails({
    platform: 'Booking.com',
    service: 'Hotel Stay',
    destination: 'Bangkok',
    travelDate: '2027-03-01',
    travelers: 2,
    onlinePriceINR: 25000,
  });
  assert.ok(details.includes('Booking.com'));
  assert.ok(details.includes('₹25,000'));
});

test('calculateTripProposal computes group totals, splits, addons, and balanced 100% milestones', () => {
  const dubai = INITIAL_PACKAGES.find((p) => p.id === 'pkg-dubai-luxury')!;
  const breakdown = calculateTripProposal(
    {
      packageId: dubai.id,
      adults: 4,
      children: 1,
      rooms: 2,
      splitMode: 'couple',
      addons: ['visa', 'transfers'],
    },
    INITIAL_PACKAGES
  );

  assert.equal(breakdown.totalTravelers, 5);
  assert.equal(breakdown.baseAdultsINR, dubai.priceINR * 4);
  assert.equal(breakdown.baseChildrenINR, Math.round(dubai.priceINR * 0.7));
  assert.equal(breakdown.addonsINR, 7500 * 4 + 3500);
  assert.equal(
    breakdown.groupTotalINR,
    breakdown.baseAdultsINR + breakdown.baseChildrenINR + breakdown.addonsINR
  );
  assert.equal(breakdown.shareCount, 2);
  assert.equal(breakdown.shareLabel, 'Per Couple');
  assert.equal(breakdown.perShareINR, Math.round(breakdown.groupTotalINR / 2));

  const milestoneSum = breakdown.milestones.reduce((s, m) => s + m.amountINR, 0);
  assert.equal(milestoneSum, breakdown.groupTotalINR);
});

test('proposal share URL round-trips cleanly through encode/decode and clamps bad input', () => {
  const url = buildProposalShareUrl('https://dreamydestination.example', {
    packageId: 'pkg-thailand-pattaya-bangkok',
    adults: 6,
    children: 2,
    rooms: 3,
    splitMode: 'room',
    addons: ['insurance', 'hotel_upgrade'],
  });
  const search = url.slice(url.indexOf('?'));
  const decoded = decodeProposalFromSearch(search);
  assert.ok(decoded);
  assert.equal(decoded!.packageId, 'pkg-thailand-pattaya-bangkok');
  assert.equal(decoded!.adults, 6);
  assert.equal(decoded!.children, 2);
  assert.equal(decoded!.rooms, 3);
  assert.equal(decoded!.splitMode, 'room');
  assert.deepEqual(decoded!.addons, ['insurance', 'hotel_upgrade']);

  assert.equal(decodeProposalFromSearch('?foo=bar'), null);

  const clamped = clampProposalConfig({
    packageId: 'custom',
    adults: 99,
    children: -3,
    rooms: 0,
    customBaseINR: -50,
    addons: ['visa', 'invalid' as never],
  });
  assert.equal(clamped.adults, 16);
  assert.equal(clamped.children, 0);
  assert.equal(clamped.rooms, Math.ceil(16 / 3));
  assert.equal(clamped.customBaseINR, 1000);
  assert.deepEqual(clamped.addons, ['visa']);
});

test('computeVisaReadinessScore combines document progress and profile signals accurately', () => {
  const dubai = COUNTRIES.find((c) => c.id === 'dubai')!;
  const emptyProgress = computeChecklistProgress(dubai, []);
  const low = computeVisaReadinessScore(dubai, emptyProgress, [], []);
  assert.equal(low.score, 0);
  assert.equal(low.band, 'Needs Preparation');
  assert.ok(low.missingGaps.length > 0);

  const allReqIds = dubai.checklist.filter((i) => i.required).map((i) => i.id);
  const fullProgress = computeChecklistProgress(dubai, allReqIds);
  const mid = computeVisaReadinessScore(dubai, fullProgress, allReqIds, ['passport6m', 'bankItr']);
  assert.equal(mid.docScore, 60);
  assert.equal(mid.profileScore, 16);
  assert.equal(mid.score, 76);
  assert.equal(mid.band, 'Almost Ready');

  const high = computeVisaReadinessScore(
    dubai,
    fullProgress,
    allReqIds,
    ['passport6m', 'bankItr', 'travelHistory', 'employmentProof', 'returnPlan']
  );
  assert.equal(high.score, 100);
  assert.equal(high.band, 'Strong File');
  assert.equal(high.missingGaps.length, 0);

  const waMsg = buildVisaReadinessWhatsAppMessage(dubai, high);
  assert.ok(waMsg.includes('100/100'));
  assert.ok(waMsg.includes('Strong File'));
});
