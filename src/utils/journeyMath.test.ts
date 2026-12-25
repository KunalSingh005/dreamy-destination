import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DELHI_HUB,
  JOURNEY_DESTINATIONS,
  JOURNEY_STAGES,
  computeJourneyTelemetry,
  createGreatCirclePoints,
  latLonToVector3,
} from './journeyMath';

test('latLonToVector3 places geographic coordinates on exact sphere radius', () => {
  const radius = 2.2;
  const samples = [DELHI_HUB, ...JOURNEY_DESTINATIONS];

  for (const city of samples) {
    const p = latLonToVector3(city.lat, city.lon, radius);
    const len = Math.hypot(p.x, p.y, p.z);
    assert.ok(Math.abs(len - radius) < 1e-6, `${city.code} length mismatch: ${len}`);
  }

  // North pole is +Y, south pole is -Y
  const north = latLonToVector3(90, 0, radius);
  assert.ok(Math.abs(north.y - radius) < 1e-6);
  const south = latLonToVector3(-90, 0, radius);
  assert.ok(Math.abs(south.y + radius) < 1e-6);
});

test('createGreatCirclePoints starts and ends on globe surface and lifts cleanly in middle', () => {
  const radius = 2.2;
  const peakLift = 0.45;
  const pts = createGreatCirclePoints(DELHI_HUB, JOURNEY_DESTINATIONS[1], radius, peakLift, 40);

  assert.equal(pts.length, 41);
  const rStart = Math.hypot(pts[0].x, pts[0].y, pts[0].z);
  const rMid = Math.hypot(pts[20].x, pts[20].y, pts[20].z);
  const rEnd = Math.hypot(pts[40].x, pts[40].y, pts[40].z);

  assert.ok(Math.abs(rStart - radius) < 1e-5);
  assert.ok(Math.abs(rEnd - radius) < 1e-5);
  assert.ok(Math.abs(rMid - (radius + peakLift)) < 1e-3);
});

test('computeJourneyTelemetry clamps bounds and progresses through all 5 chapters', () => {
  const start = computeJourneyTelemetry(-0.2);
  assert.equal(start.progress, 0);
  assert.equal(start.stageIndex, 0);
  assert.equal(start.altitudeFeet, 0);
  assert.equal(start.flightArcProgress, 0);

  const mid = computeJourneyTelemetry(0.52);
  assert.equal(mid.stageIndex, 2);
  assert.equal(mid.altitudeFeet, 38000);
  assert.ok(mid.flightArcProgress > 0.3 && mid.flightArcProgress < 0.7);

  const end = computeJourneyTelemetry(1.4);
  assert.equal(end.progress, 1);
  assert.equal(end.stageIndex, JOURNEY_STAGES.length - 1);
  assert.equal(end.altitudeFeet, 0);
  assert.equal(end.flightArcProgress, 1);
});

test('every journey destination references valid geographic coordinates and distinct IDs', () => {
  const ids = new Set(JOURNEY_DESTINATIONS.map((d) => d.id));
  assert.equal(ids.size, JOURNEY_DESTINATIONS.length);
  for (const d of JOURNEY_DESTINATIONS) {
    assert.ok(d.lat >= -90 && d.lat <= 90);
    assert.ok(d.lon >= -180 && d.lon <= 180);
  }
});
