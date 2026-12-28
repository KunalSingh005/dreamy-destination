import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { searchLocations } from './locationSearch';

describe('searchLocations autocomplete', () => {
  it('returns Delhi and New Delhi (DEL) when typing DEL', () => {
    const results = searchLocations('DEL');
    assert.ok(results.length > 0);
    const labels = results.map((r) => r.label);
    assert.ok(labels.some((l) => l.includes('Delhi')), `expected Delhi in ${labels.join(', ')}`);
    assert.ok(results[0].code === 'DEL');
  });

  it('returns Punjab and Pune first without noisy partial hits when typing PUN', () => {
    const results = searchLocations('PUN');
    const labels = results.map((r) => r.label);
    assert.equal(labels[0], 'Punjab', `expected Punjab first, got ${labels.join(', ')}`);
    assert.equal(labels[1], 'Pune', `expected Pune second, got ${labels.join(', ')}`);
    assert.ok(!labels.includes('Bhutan'), `unexpected Bhutan in ${labels.join(', ')}`);
    assert.ok(!labels.includes('Maharashtra'), `unexpected Maharashtra in ${labels.join(', ')}`);
    assert.ok(!labels.includes('Meghalaya'), `unexpected Meghalaya in ${labels.join(', ')}`);
  });

  it('matches Indian states, cities, tourist areas and airports', () => {
    assert.ok(searchLocations('GOA').some((r) => r.label === 'Goa'));
    assert.ok(searchLocations('KER').some((r) => r.label === 'Kerala'));
    assert.ok(searchLocations('RAJ').some((r) => r.label === 'Rajasthan'));
    assert.ok(searchLocations('SXR').some((r) => r.label.includes('Srinagar')));
    assert.ok(searchLocations('ATQ').some((r) => r.label.includes('Amritsar')));
    assert.ok(searchLocations('Sawda').some((r) => r.label.includes('Sawda Colony')));
  });

  it('matches international countries, cities, and airport codes', () => {
    assert.ok(searchLocations('DXB').some((r) => r.countryVisaId === 'dubai'));
    assert.ok(searchLocations('PAR').some((r) => r.countryVisaId === 'france'));
    assert.ok(searchLocations('LON').some((r) => r.countryVisaId === 'uk'));
    assert.ok(searchLocations('TYO').some((r) => r.countryVisaId === 'japan'));
    assert.ok(searchLocations('EU').some((r) => r.countryVisaId === 'europe'));
  });

  it('restricts suggestions to visa destinations when visaOnly is true', () => {
    const punResults = searchLocations('PUN', { visaOnly: true });
    assert.equal(punResults.length, 0);

    const emptyVisa = searchLocations('', { visaOnly: true, limit: 8 });
    assert.ok(emptyVisa.length > 0);
    assert.ok(emptyVisa.every((r) => Boolean(r.countryVisaId)));
  });

  it('returns balanced popular Domestic & International picks when query is empty', () => {
    const popular = searchLocations('', { limit: 12 });
    assert.ok(popular.some((r) => r.scope === 'Domestic'));
    assert.ok(popular.some((r) => r.scope === 'International'));
  });
});
