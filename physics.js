/* Ferry Captain physics: pure functions, usable in browser and node. MIT. */
(function (root) {
  'use strict';
  var P = {
    W: 240, H: 400,
    LEFT: 60, RIGHT: 180,        // water spans x in [LEFT, RIGHT]
    MAXSPEED: 32,                // px/s through water
    DOCK_MAX: 12,                // max ground speed (px/s) to dock
    CURRENT_EDGE: 1.5,           // southward current at shore (Black Sea to Marmara)
    CURRENT_MID: 9,              // southward current mid-channel
    HULL: 5
  };

  // Surface current (px/s). Flows south (positive y), Black Sea to Marmara, as the real Bosphorus surface current does; parabolic profile: strongest mid-channel.
  function currentAt(x, y, t, k) {
    k = k == null ? 1 : k;
    var mid = (P.LEFT + P.RIGHT) / 2, half = (P.RIGHT - P.LEFT) / 2;
    var u = (x - mid) / half;
    var prof = Math.max(0, 1 - u * u);
    var base = P.CURRENT_EDGE + (P.CURRENT_MID - P.CURRENT_EDGE) * prof;
    return { x: Math.sin(y * 0.05 + t * 0.6) * 1.2 * prof * k, y: base * k };
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // heading 0 = north (up), pi/2 = east. input: {rudder:-1..1, thr:-1..1 (rate)}
  function step(s, input, dt, env) {
    env = env || {};
    s.throttle = clamp(s.throttle + (input.thr || 0) * 0.6 * dt, 0, 1);
    var cap = env.storm ? 0.9 : 1;
    var target = s.fuel > 0 ? s.throttle * P.MAXSPEED * cap : 0;
    s.speed += (target - s.speed) * Math.min(1, dt * 0.8);
    s.rudder += ((input.rudder || 0) - s.rudder) * Math.min(1, dt * 4);
    s.turn = s.rudder * 1.1 * (0.3 + s.speed / P.MAXSPEED);
    s.h += s.turn * dt;
    var c = currentAt(s.x, s.y, env.t || 0, env.k);
    s.vx = Math.sin(s.h) * s.speed + c.x;
    s.vy = -Math.cos(s.h) * s.speed + c.y;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.gs = Math.hypot(s.vx, s.vy);
    if (s.fuel > 0) s.fuel = Math.max(0, s.fuel - (0.2 + s.throttle * s.throttle * 1.5) * dt);
    return s;
  }

  function canDock(groundSpeed, max) { return groundSpeed <= (max == null ? P.DOCK_MAX : max); }

  // Comfort loss per second from turning hard at speed.
  function turnDiscomfort(rudder, speed) {
    return Math.max(0, Math.abs(rudder) * (speed / P.MAXSPEED) - 0.45) * 12;
  }

  function newShip(x, y, h) {
    return { x: x, y: y, h: h, speed: 0, throttle: 0, rudder: 0, fuel: 100, vx: 0, vy: 0, gs: 0, turn: 0 };
  }

  var api = { P: P, currentAt: currentAt, step: step, canDock: canDock, turnDiscomfort: turnDiscomfort, newShip: newShip, clamp: clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Physics = api;
})(typeof self !== 'undefined' ? self : this);
