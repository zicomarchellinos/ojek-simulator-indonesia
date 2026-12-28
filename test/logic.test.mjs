import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32, makeOrder, nextPhase, payoutFor, starsFor, fareFor, motorStats, UPGRADES, formatRp } from '../js/logic.js';

test('order flow: offer -> accept -> pickup -> dropoff -> done pays fare+tip', () => {
  const o = makeOrder(mulberry32(42), { x: 860, y: 540 });
  assert.equal(o.phase, 'offer');
  assert.ok(o.pickup !== o.dropoff && o.fare >= 8000 && o.timeLeft > 30);
  o.phase = nextPhase(o, 'accept'); assert.equal(o.phase, 'toPickup');
  o.phase = nextPhase(o, 'arrive'); assert.equal(o.phase, 'toDropoff');
  o.phase = nextPhase(o, 'arrive'); assert.equal(o.phase, 'done');
  const p = payoutFor(o);
  assert.equal(p.stars, 5);
  assert.ok(p.tip > 0 && p.total === p.fare + p.tip);
});
test('illegal transitions rejected; decline/expire paths work', () => {
  const o = makeOrder(mulberry32(7), { x: 0, y: 0 });
  assert.equal(nextPhase(o, 'arrive'), null);
  assert.equal(nextPhase(o, 'decline'), 'cancelled');
  o.phase = 'toPickup'; assert.equal(nextPhase(o, 'expire'), 'expired');
});
test('collisions and late arrival reduce stars', () => {
  const o = makeOrder(mulberry32(3), { x: 860, y: 540 });
  o.collisions = 2; assert.equal(starsFor(o), 3);
  o.timeLeft = 5; assert.equal(starsFor(o), 2);
  o.collisions = 9; o.timeLeft = -1; assert.equal(starsFor(o), 1);
});
test('fare scales with distance and type; upgrades improve stats', () => {
  assert.ok(fareFor('passenger', 1600) > fareFor('passenger', 400));
  assert.ok(fareFor('package', 1000) > fareFor('passenger', 1000));
  const base = motorStats({ engine: 0, speed: 0, tank: 0 });
  const up = motorStats({ engine: 5, speed: 5, tank: 5 });
  assert.ok(up.accel > base.accel && up.maxSpeed > base.maxSpeed && up.tank > base.tank);
  assert.ok(UPGRADES.engine.cost(1) > UPGRADES.engine.cost(0));
  assert.match(formatRp(25000), /25\.000/);
});
test('100 generated orders are always valid', () => {
  const rng = mulberry32(99);
  for (let i = 0; i < 100; i++) {
    const o = makeOrder(rng, { x: rng() * 2600, y: rng() * 1900 });
    assert.ok(['passenger', 'package', 'food'].includes(o.type));
    assert.ok(o.pickup.name && o.dropoff.name && o.pickup !== o.dropoff);
    assert.ok(o.fare % 500 === 0 && o.tripKm > 0);
  }
});
