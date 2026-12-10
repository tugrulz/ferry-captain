const test = require('node:test');
const assert = require('node:assert');
const Ph = require('../physics.js');
const { P } = Ph;
const mid = (P.LEFT + P.RIGHT) / 2;

test('current flows north and is strongest mid-channel', () => {
  const m = Ph.currentAt(mid, 200, 0, 1), e = Ph.currentAt(P.LEFT + 2, 200, 0, 1);
  assert.ok(m.y < 0 && e.y < 0);
  assert.ok(Math.abs(m.y) > Math.abs(e.y) * 3);
  assert.ok(Math.abs(m.y + P.CURRENT_MID) < 1e-9);
});

test('idle ferry drifts north with the current (storm scales it)', () => {
  const s = Ph.newShip(mid, 300, 0);
  for (let i = 0; i < 60; i++) Ph.step(s, {}, 1 / 60, { k: 1, t: 0 });
  assert.ok(s.y < 300 - 8 && s.y > 300 - 10);
  const q = Ph.newShip(mid, 300, 0);
  for (let i = 0; i < 60; i++) Ph.step(q, {}, 1 / 60, { k: 1.4, t: 0 });
  assert.ok(300 - q.y > 300 - s.y);
});

test('heading south against the current can cancel drift', () => {
  const s = Ph.newShip(mid, 200, Math.PI);
  s.speed = 9; s.throttle = 9 / P.MAXSPEED;
  Ph.step(s, {}, 0.001, { k: 1, t: 0 });
  assert.ok(s.gs < 2);
});

test('docking threshold uses ground speed', () => {
  assert.ok(Ph.canDock(P.DOCK_MAX));
  assert.ok(Ph.canDock(P.DOCK_MAX - 0.1));
  assert.ok(!Ph.canDock(P.DOCK_MAX + 0.1));
  const s = Ph.newShip(P.LEFT + 8, 200, Math.PI / 2);
  Ph.step(s, {}, 1 / 60, { k: 1, t: 0 });
  assert.ok(Ph.canDock(s.gs), 'drifting at the pier is slow enough');
  const f = Ph.newShip(mid, 200, 0); f.speed = 20;
  Ph.step(f, {}, 1 / 60, { k: 1, t: 0 });
  assert.ok(!Ph.canDock(f.gs), 'fast mid-channel ferry cannot dock');
});

test('hard turns at speed cost comfort, gentle ones do not', () => {
  assert.strictEqual(Ph.turnDiscomfort(0.3, P.MAXSPEED), 0);
  assert.ok(Ph.turnDiscomfort(1, P.MAXSPEED) > 0);
});

test('out of fuel kills the engine', () => {
  const s = Ph.newShip(mid, 200, 0); s.fuel = 0; s.speed = 20; s.throttle = 1;
  for (let i = 0; i < 600; i++) Ph.step(s, {}, 1 / 60, { k: 0, t: 0 });
  assert.ok(s.speed < 1);
});
