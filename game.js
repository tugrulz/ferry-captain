/* Ferry Captain / Vapur Kaptani - MIT licence. All art drawn procedurally. */
(function () {
  'use strict';
  var Ph = window.Physics, P = Ph.P, W = P.W, H = P.H, DT = 1 / 60;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- data ----------
  var LEVELS = [
    { a: 'Eminönü', b: 'Üsküdar', sy: 330, ey: 250, par: 12, traffic: 3, fog: 0, night: 0, storm: 0,
      radio: { en: 'Eminönü tower to Captain. Gulls on the quay, tea on the stove. The current runs south from the Black Sea, so aim a little north. Easy does it.', tr: 'Eminönü kulesi, Kaptan\'a. İskelede martılar, ocakta çay var. Akıntı Karadeniz'den güneye akar, biraz kuzeyi hedefle. Sakin ol.' },
      done: { en: 'Smooth docking. The simit seller salutes you.', tr: 'Pürüzsüz yanaşma. Simitçi sana selam duruyor.' } },
    { a: 'Karaköy', b: 'Kadıköy', sy: 340, ey: 215, par: 13, traffic: 5, fog: 0, night: 0, storm: 0,
      radio: { en: 'Karaköy here. A tanker is out for a stroll, they never hurry. Give the big ones room, captain.', tr: 'Karaköy burada. Bir tanker gezintide, hiç acele etmezler. Büyüklere yol ver kaptan.' },
      done: { en: 'Kadıköy sends its regards and a plate of fish.', tr: 'Kadıköy selam ve bir tabak balık gönderdi.' } },
    { a: 'Beşiktaş', b: 'Üsküdar', sy: 250, ey: 165, par: 15, traffic: 6, fog: 1, night: 0, storm: 0,
      radio: { en: 'Fog has sat down on the strait like a cat on a keyboard. Watch your radar-eyes and tap the horn.', tr: 'Sis boğaza klavyedeki kedi gibi oturdu. Gözlerini aç ve kornaya bas.' },
      done: { en: 'You found the pier by instinct. The fog is impressed.', tr: 'İskeleyi içgüdüyle buldun. Sis etkilendi.' } },
    { a: 'Kabataş', b: 'Kadıköy', sy: 255, ey: 360, par: 16, traffic: 7, fog: 0, night: 1, storm: 0,
      radio: { en: 'Night shift. City lights on both shores, ship lanterns in between. Green on your right, red on your left, tea in the middle.', tr: 'Gece vardiyası. İki yakada şehir ışıkları, arada gemi fenerleri. Sağda yeşil, solda kırmızı, ortada çay.' },
      done: { en: 'Night crossing done. The moon tips its hat.', tr: 'Gece seferi tamam. Ay şapka çıkarıyor.' } },
    { a: 'Sarıyer', b: 'Anadolu Kavağı', sy: 130, ey: 60, par: 18, traffic: 8, fog: 0, night: 0, storm: 1,
      radio: { en: 'Storm up north. The current is cross and the waves are cheeky. Hold your nerve and your tea.', tr: 'Kuzeyde fırtına var. Akıntı huysuz, dalgalar yaramaz. Soğukkanlı kal, çayını da tut.' },
      done: { en: 'Soaked, but docked. The harbour cat approves.', tr: 'Sırılsıklam ama yanaştın. Liman kedisi onaylıyor.' } },
    { a: 'Rumeli Kavağı', b: 'Anadolu Kavağı', sy: 110, ey: 40, par: 20, traffic: 10, fog: 1, night: 1, storm: 1,
      radio: { en: 'Final run: fog, dark and a storm, all at once. The strait saved its best for you. Good luck, Captain.', tr: 'Son sefer: sis, karanlık ve fırtına bir arada. Boğaz en iyisini sana sakladı. Bol şans Kaptan.' },
      done: { en: 'Legend of the Bosphorus. Free tea for life.', tr: 'Boğaz\'ın efsanesi. Ömür boyu bedava çay.' } }
  ];
  var TXT = {
    en: { title: 'Ferry Captain', play: 'Set sail', cont: 'Continue', levels: 'Routes', how: 'Arrows/WASD: throttle and rudder. Space: horn. M: mute. Cross from the European pier (left) to the Asian pier (right). The current runs south from the Black Sea, strongest mid-channel. Dock gently: ground speed under the limit. Avoid ships and their wakes; do not turn hard at speed.',
      time: 'Time', fuel: 'Fuel', comfort: 'Comfort', speed: 'Speed', dockok: 'DOCK OK', toofast: 'Too fast to dock!', bump: 'Bump!', wake: 'Wake!', shore: 'Shore!', fuelout: 'Out of fuel!',
      onTime: 'On time', total: 'Total', best: 'Best', stars: 'Stars', pax: 'Passengers', next: 'Next route', retry: 'Retry', menu: 'Menu', start: 'Cast off', radio: 'Harbour Master', locked: 'locked', arrived: 'Docked at', end: 'You have crossed all six routes!', reset: 'Reset progress', resume: 'Resume', paused: 'Paused', cond: ['', 'Fog', 'Night', 'Storm'] },
    tr: { title: 'Vapur Kaptanı', play: 'Demir al', cont: 'Devam', levels: 'Hatlar', how: 'Oklar/WASD: gaz ve dümen. Boşluk: korna. M: sessiz. Avrupa iskelesinden (sol) Asya iskelesine (sağ) geç. Akıntı güneye iter, orta kanalda en güçlüdür. Yumuşak yanaş: yer hızı sınırın altında olsun. Gemilerden ve kıç dalgalarından kaçın; hızlıyken sert dönme.',
      time: 'Süre', fuel: 'Yakıt', comfort: 'Konfor', speed: 'Hız', dockok: 'YANAŞ', toofast: 'Yanaşmak için çok hızlı!', bump: 'Çarpma!', wake: 'Dalga!', shore: 'Kıyı!', fuelout: 'Yakıt bitti!',
      onTime: 'Zamanında', total: 'Toplam', best: 'En iyi', stars: 'Yıldız', pax: 'Yolcu', next: 'Sonraki hat', retry: 'Tekrar', menu: 'Menü', start: 'Palamarı çöz', radio: 'Liman Reisi', locked: 'kilitli', arrived: 'Yanaşıldı:', end: 'Altı hattı da geçtin!', reset: 'İlerlemeyi sıfırla', resume: 'Sürdür', paused: 'Duraklatıldı', cond: ['', 'Sis', 'Gece', 'Fırtına'] }
  };

  // ---------- save ----------
  var save = { unlocked: 1, best: {}, lang: 'en', mute: false };
  try { var raw = localStorage.getItem('ferryCaptain.v1'); if (raw) { var o = JSON.parse(raw); for (var k in o) save[k] = o[k]; } } catch (e) { /* ignore */ }
  function persist() { try { localStorage.setItem('ferryCaptain.v1', JSON.stringify(save)); } catch (e) { /* ignore */ } }
  function t(k) { return TXT[save.lang][k]; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  // ---------- audio ----------
  var A = { ctx: null };
  function audioInit() {
    if (A.ctx || save.mute) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    A.ctx = new AC();
    A.eng = A.ctx.createOscillator(); A.eng.type = 'sawtooth'; A.eng.frequency.value = 45;
    A.lp = A.ctx.createBiquadFilter(); A.lp.type = 'lowpass'; A.lp.frequency.value = 260;
    A.g = A.ctx.createGain(); A.g.gain.value = 0;
    A.eng.connect(A.lp); A.lp.connect(A.g); A.g.connect(A.ctx.destination); A.eng.start();
  }
  function horn() {
    if (save.mute) return; audioInit(); if (!A.ctx) return;
    var now = A.ctx.currentTime, g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
    g.gain.setValueAtTime(0.12, now + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    g.connect(A.ctx.destination);
    [174.6, 220].forEach(function (f) { var o = A.ctx.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(now); o.stop(now + 0.95); });
    G.hornT = 1.2;
  }
  function audioUpdate() {
    if (!A.ctx) return;
    var on = !save.mute && G.scene === 'play';
    var sp = G.ship ? G.ship.speed / P.MAXSPEED : 0, th = G.ship ? G.ship.throttle : 0;
    A.g.gain.setTargetAtTime(on ? 0.025 + 0.03 * th : 0, A.ctx.currentTime, 0.1);
    A.eng.frequency.setTargetAtTime(40 + sp * 40 + th * 12, A.ctx.currentTime, 0.1);
    A.lp.frequency.setTargetAtTime(200 + sp * 300, A.ctx.currentTime, 0.1);
  }

  // ---------- game state ----------
  var G = { scene: 'menu', level: 0, t: 0, time: 0, ship: null, traffic: [], foam: [], comfort: 100, shake: 0, cd: 0, hornT: 0, flash: 0, rain: [], result: null };
  var input = { left: false, right: false, up: false, down: false };
  var rng = (function () { var s = 12345; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();

  function startLevel(i) {
    var L = LEVELS[i]; G.level = i; G.time = 0; G.comfort = 100; G.cd = 0; G.foam = []; G.shake = 0;
    G.ship = Ph.newShip(P.LEFT + 8, L.sy, Math.PI / 2);
    G.traffic = [];
    var lanes = [82, 100, 118, 136, 154, 168];
    for (var n = 0; n < L.traffic; n++) {
      var r = rng(), kind = r < 0.4 ? 'tanker' : r < 0.7 ? 'cargo' : 'skiff';
      var dir = n % 2 ? 1 : -1;
      var s = { kind: kind, dir: dir, trail: [], tt: 0, ph: rng() * 6 };
      if (kind === 'tanker') { s.len = 44; s.w = 11; s.sp = 12 + rng() * 5; s.col = '#a33a2e'; }
      else if (kind === 'cargo') { s.len = 32; s.w = 9; s.sp = 16 + rng() * 6; s.col = '#3a4a5e'; }
      else { s.len = 9; s.w = 4; s.sp = 18 + rng() * 8; s.col = '#d9c28a'; }
      s.x = kind === 'skiff' ? 75 + rng() * 90 : lanes[n % lanes.length];
      s.x0 = s.x; s.y = (n * 97 + rng() * 60) % (H + 120) - 40;
      G.traffic.push(s);
    }
    G.rain = []; for (var q = 0; q < 70; q++) G.rain.push({ x: rng() * W, y: rng() * H });
    hud(); setToast('');
  }

  function env() { var L = LEVELS[G.level]; return { k: L.storm ? 1.4 : 1, t: G.t, storm: !!L.storm }; }
  var toastT = 0;
  function setToast(s) { var e = $('toast'); e.textContent = s; e.className = s ? 'on' : ''; toastT = 1.2; }
  function bump(sev, msg) {
    if (G.cd > 0) return; G.cd = 1;
    G.comfort = Math.max(0, G.comfort - sev); G.shake = reduced ? 0 : 0.3; setToast(msg);
  }

  // ---------- update ----------
  function update(dt) {
    G.t += dt;
    if (G.hornT > 0) G.hornT -= dt;
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').className = ''; }
    if (G.scene !== 'play') { moveTraffic(dt); return; }
    var L = LEVELS[G.level], s = G.ship;
    G.time += dt; if (G.cd > 0) G.cd -= dt; if (G.shake > 0) G.shake -= dt;
    var wasFuel = s.fuel;
    Ph.step(s, { rudder: (input.right ? 1 : 0) - (input.left ? 1 : 0), thr: (input.up ? 1 : 0) - (input.down ? 1 : 0) }, dt, env());
    if (wasFuel > 0 && s.fuel <= 0) setToast(t('fuelout'));
    G.comfort = Math.max(0, G.comfort - Ph.turnDiscomfort(s.rudder, s.speed) * dt);
    moveTraffic(dt);

    // foam
    if (s.speed > 4 && Math.floor(G.t * 20) !== Math.floor((G.t - dt) * 20)) G.foam.push({ x: s.x - Math.sin(s.h) * 8, y: s.y + Math.cos(s.h) * 8, a: 0 });
    for (var f = G.foam.length - 1; f >= 0; f--) { G.foam[f].a += dt; if (G.foam[f].a > 1.5) G.foam.splice(f, 1); }

    // traffic collisions and wakes
    var inWake = false;
    G.traffic.forEach(function (o) {
      var n = Math.max(2, Math.floor(o.len / 6));
      for (var i = 0; i <= n; i++) {
        var py = o.y - o.len / 2 + (o.len * i) / n;
        if (Math.hypot(s.x - o.x, s.y - py) < P.HULL + o.w / 2) {
          bump(18, t('bump'));
          var dx = s.x - o.x, dy = s.y - py, d = Math.hypot(dx, dy) || 1;
          s.x += (dx / d) * 2; s.y += (dy / d) * 2; s.speed *= 0.5; break;
        }
      }
      for (var w = 0; w < o.trail.length; w++) {
        var tr = o.trail[w], rad = 2 + tr.a * 3;
        if (tr.a < 3 && Math.hypot(s.x - tr.x, s.y - tr.y) < rad + 3) { inWake = true; break; }
      }
    });
    if (inWake) { G.comfort = Math.max(0, G.comfort - 5 * dt); if (G.cd <= 0 && s.speed > 3) { setToast(t('wake')); G.cd = 0.8; } if (!reduced) G.shake = Math.max(G.shake, 0.05); }

    // shore + bounds
    var imp = Math.abs(s.vx);
    if (s.x < P.LEFT + 4) { s.x = P.LEFT + 4; if (imp > 6) { bump(10, t('shore')); s.speed *= 0.4; } }
    if (s.x > P.RIGHT - 4) { s.x = P.RIGHT - 4; if (imp > 6 && !dockZone(s)) { bump(10, t('shore')); s.speed *= 0.4; } }
    if (s.y < 8) s.y = 8; if (s.y > H - 8) s.y = H - 8;

    // docking
    var dx = P.RIGHT - 8 - s.x, dy = L.ey - s.y, dist = Math.hypot(dx, dy);
    if (dist < 12 && G.time > 2) {
      if (Ph.canDock(s.gs)) return finish();
      if (G.cd <= 0) { bump(8, t('toofast')); s.speed *= 0.3; s.x -= 3; }
    }
    audioUpdate();
  }
  function dockZone(s) { return Math.hypot(P.RIGHT - 8 - s.x, LEVELS[G.level].ey - s.y) < 14; }

  function moveTraffic(dt) {
    G.traffic.forEach(function (o) {
      o.y += o.dir * o.sp * dt;
      if (o.kind === 'skiff') o.x = o.x0 + Math.sin(G.t * 0.7 + o.ph) * 10;
      if (o.dir < 0 && o.y < -50) o.y = H + 50; if (o.dir > 0 && o.y > H + 50) o.y = -50;
      o.tt += dt;
      if (o.tt > 0.3) { o.tt = 0; o.trail.push({ x: o.x, y: o.y - o.dir * o.len / 2, a: 0 }); if (o.trail.length > 14) o.trail.shift(); }
      o.trail.forEach(function (p) { p.a += dt; });
    });
  }

  function finish() {
    var L = LEVELS[G.level], s = G.ship;
    var over = Math.max(0, G.time - L.par);
    var sT = Math.round(300 * Math.max(0, 1 - over / L.par));
    var sC = Math.round(G.comfort * 3), sF = Math.round(s.fuel * 3);
    var total = sT + sC + sF, stars = total >= 700 ? 3 : total >= 500 ? 2 : 1;
    G.result = { sT: sT, sC: sC, sF: sF, total: total, stars: stars, time: G.time, pax: Math.round(40 + G.comfort * 0.6 + L.traffic * 3) };
    var b = save.best[G.level];
    if (!b || total > b.score) save.best[G.level] = { score: total, stars: stars };
    if (G.level + 1 >= save.unlocked && G.level < LEVELS.length - 1) save.unlocked = G.level + 2;
    save.unlocked = Math.min(save.unlocked, LEVELS.length);
    persist(); G.scene = 'result'; horn(); showResult();
  }

  // ---------- rendering ----------
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var land = document.createElement('canvas'); land.width = W; land.height = H;
  (function buildLand() {
    var c = land.getContext('2d');
    function side(x0, x1, seed, grass) {
      c.fillStyle = grass; c.fillRect(x0, 0, x1 - x0, H);
      for (var y = 0; y < H; y += 10) for (var x = x0; x < x1 - 12; x += 12) {
        var r = hash(x + seed, y);
        if (r < 0.55) {
          var w = 6 + Math.floor(hash(x, y + seed) * 4), h = 5 + Math.floor(hash(y, x + seed) * 3);
          var bx = x + Math.floor(hash(x + 1, y + seed) * 4), by = y + 1;
          c.fillStyle = '#e8dcc0'; c.fillRect(bx, by, w, h);
          c.fillStyle = r < 0.2 ? '#b8472e' : r < 0.4 ? '#c9703a' : '#8a3b2a'; c.fillRect(bx, by - 1, w, 2);
        } else if (r < 0.7) { c.fillStyle = '#2f6a3a'; c.fillRect(x + 3, y + 3, 4, 4); }
      }
    }
    side(0, P.LEFT - 4, 7, '#5b8a50'); side(P.RIGHT + 4, W, 99, '#6a8f55');
    // mosque landmarks: dome + minaret
    [[22, 70], [P.RIGHT + 28, 310], [30, 330], [P.RIGHT + 30, 130]].forEach(function (m) {
      c.fillStyle = '#d8d2c4'; c.fillRect(m[0] - 7, m[1], 14, 9);
      c.fillStyle = '#7a8fa8'; c.fillRect(m[0] - 5, m[1] - 3, 10, 3); c.fillRect(m[0] - 3, m[1] - 5, 6, 2);
      c.fillStyle = '#eee'; c.fillRect(m[0] + 8, m[1] - 8, 2, 17); c.fillStyle = '#7a8fa8'; c.fillRect(m[0] + 8, m[1] - 10, 2, 2);
    });
    c.fillStyle = '#d9c28a'; c.fillRect(P.LEFT - 4, 0, 4, H); c.fillRect(P.RIGHT, 0, 4, H);
  })();

  var layer = document.createElement('canvas'); layer.width = W; layer.height = H; var lc = layer.getContext('2d');
  function darkLayer(color, holes) {
    lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H); lc.fillStyle = color; lc.fillRect(0, 0, W, H);
    lc.globalCompositeOperation = 'destination-out';
    holes.forEach(function (h) {
      var g = lc.createRadialGradient(h[0], h[1], 0, h[0], h[1], h[2]);
      g.addColorStop(0, 'rgba(0,0,0,' + (h[3] || 1) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g; lc.fillRect(h[0] - h[2], h[1] - h[2], h[2] * 2, h[2] * 2);
    });
    ctx.drawImage(layer, 0, 0);
  }

  function drawWater(L) {
    ctx.fillStyle = L.night ? '#0f2c4a' : L.storm ? '#2a5068' : '#2a74a6'; ctx.fillRect(P.LEFT - 4, 0, P.RIGHT - P.LEFT + 8, H);
    var dens = L.storm ? 0.16 : 0.09;
    ctx.fillStyle = L.night ? '#1f4a78' : L.storm ? '#7fa5b8' : '#5fb0d8';
    for (var iy = 0; iy < H / 4; iy++) for (var ix = (P.LEFT - 4) / 4; ix < (P.RIGHT + 4) / 4; ix++) {
      var c = Ph.currentAt(ix * 4, iy * 4, 0, 1).y;
      var sh = Math.floor(G.t * -c * (L.storm ? 0.4 : 0.25));
      if (hash(ix, iy + sh) < dens) ctx.fillRect(ix * 4, iy * 4, 3, 1);
    }
  }
  function drawPier(x, y, dir, name, hot) {
    ctx.fillStyle = '#7a5a36'; ctx.fillRect(dir < 0 ? P.LEFT - 4 : P.RIGHT - 14, y - 6, 18, 12);
    ctx.fillStyle = '#9b7648'; ctx.fillRect(dir < 0 ? P.LEFT - 4 : P.RIGHT - 14, y - 5, 18, 2);
    ctx.fillStyle = '#d9d9d9'; ctx.fillRect(dir < 0 ? P.LEFT - 12 : P.RIGHT + 6, y - 5, 6, 10);
    ctx.fillStyle = hot && Math.floor(G.t * 3) % 2 ? '#ffe066' : '#c0392b'; ctx.fillRect(x - 1, y - 8, 2, 2);
    ctx.font = '7px monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = dir < 0 ? 'right' : 'left';
    ctx.fillText(name, dir < 0 ? P.LEFT - 14 : P.RIGHT + 14, y + 3);
  }
  function drawShip(o, L) {
    ctx.save(); ctx.translate(Math.round(o.x), Math.round(o.y)); if (o.dir > 0) ctx.rotate(Math.PI);
    var hw = o.w / 2, hl = o.len / 2;
    ctx.fillStyle = o.col; ctx.fillRect(-hw, -hl + 3, o.w, o.len - 3);
    ctx.fillRect(-hw + 2, -hl, o.w - 4, 3); ctx.fillRect(-hw + 1, -hl + 2, o.w - 2, 2);
    if (o.kind === 'tanker') { ctx.fillStyle = '#222'; ctx.fillRect(-hw + 1, -hl + 6, o.w - 2, o.len - 16); ctx.fillStyle = '#ddd'; ctx.fillRect(-hw + 1, hl - 8, o.w - 2, 6); ctx.fillStyle = '#f5c542'; ctx.fillRect(-2, hl - 6, 4, 2); }
    else if (o.kind === 'cargo') { var cc = ['#c0392b', '#2e86c1', '#d4a017', '#27ae60']; for (var i = 0; i < 4; i++) { ctx.fillStyle = cc[i]; ctx.fillRect(-hw + 1, -hl + 5 + i * 5, o.w - 2, 4); } ctx.fillStyle = '#eee'; ctx.fillRect(-hw + 1, hl - 6, o.w - 2, 5); }
    else { ctx.fillStyle = '#7a4a22'; ctx.fillRect(-1, -1, 2, 3); }
    ctx.restore();
  }
  function drawFerry(s) {
    ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y)); ctx.rotate(s.h);
    ctx.fillStyle = '#f2f2ea'; ctx.fillRect(-3, -6, 6, 13); ctx.fillRect(-2, -8, 4, 2); ctx.fillRect(-1, -9, 2, 1);
    ctx.fillStyle = '#1b6ca8'; ctx.fillRect(-3, 3, 6, 2);
    ctx.fillStyle = '#6fa8c8'; ctx.fillRect(-2, -5, 4, 2); ctx.fillRect(-2, -1, 4, 2);
    ctx.fillStyle = '#d6401f'; ctx.fillRect(-1, 1, 2, 3); ctx.fillStyle = '#111'; ctx.fillRect(-1, 1, 2, 1);
    ctx.restore();
  }

  function render() {
    var L = LEVELS[G.level], s = G.ship;
    ctx.save();
    if (G.shake > 0 && !reduced) ctx.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 4));
    else if (L.storm && G.scene === 'play' && !reduced) ctx.translate(Math.round(Math.sin(G.t * 9) * 0.6), 0);
    ctx.clearRect(-4, -4, W + 8, H + 8);
    ctx.drawImage(land, 0, 0);
    drawWater(L);
    drawPier(P.LEFT + 8, L.sy, -1, L.a, false);
    drawPier(P.RIGHT - 8, L.ey, 1, L.b, G.scene === 'play');
    // wakes
    ctx.fillStyle = '#cfe9f5';
    G.traffic.forEach(function (o) { o.trail.forEach(function (p) { if (p.a < 3 && hash(Math.floor(p.x), Math.floor(p.y)) < 1 - p.a / 3) { var r = 2 + p.a * 3; ctx.fillRect(Math.round(p.x - r), Math.round(p.y), 2, 1); ctx.fillRect(Math.round(p.x + r), Math.round(p.y), 2, 1); } }); });
    if (s) G.foam.forEach(function (f) { ctx.globalAlpha = 1 - f.a / 1.5; ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y), 2, 2); ctx.globalAlpha = 1; });
    G.traffic.forEach(function (o) { drawShip(o, L); });
    if (s) drawFerry(s);
    var sx = s ? s.x : W / 2, sy = s ? s.y : H / 2;
    if (L.night) {
      var holes = [[sx, sy, 48, 0.95], [P.LEFT + 8, L.sy, 26, 0.9], [P.RIGHT - 8, L.ey, 30, 0.9]];
      G.traffic.forEach(function (o) { holes.push([o.x, o.y, o.kind === 'skiff' ? 12 : 22, 0.8]); });
      for (var y = 20; y < H; y += 40) { holes.push([8, y, 16, 0.7]); holes.push([W - 8, y + 12, 16, 0.7]); }
      darkLayer('rgba(3,6,24,0.8)', holes);
    }
    if (L.fog) darkLayer('rgba(190,202,210,0.92)', [[sx, sy, 46, 1]]);
    // destination beacon above fog
    if (L.fog && G.scene === 'play' && Math.floor(G.t * 2) % 2) { ctx.fillStyle = '#ffe066'; ctx.fillRect(P.RIGHT - 9, L.ey - 1, 3, 3); }
    if (L.storm) {
      ctx.fillStyle = 'rgba(210,225,240,0.55)';
      G.rain.forEach(function (r) { r.y += 3; r.x -= 1; if (r.y > H) { r.y = -4; r.x = Math.random() * W + 10; } ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 3); });
      if (!reduced && Math.random() < 0.002) G.flash = 0.25;
      if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + G.flash + ')'; ctx.fillRect(0, 0, W, H); G.flash -= 0.02; }
    }
    ctx.restore();
    if (G.scene === 'play') hud();
  }

  // ---------- HUD / overlay ----------
  function hud() {
    var L = LEVELS[G.level], s = G.ship; if (!s) return;
    $('route').textContent = L.a + ' > ' + L.b;
    $('hTime').textContent = t('time') + ' ' + G.time.toFixed(0) + '/' + L.par;
    var ok = Ph.canDock(s.gs);
    $('hSpd').textContent = t('speed') + ' ' + s.gs.toFixed(0) + (ok ? ' ' + t('dockok') : '');
    $('hSpd').style.color = ok ? '#7dff7d' : '#fff';
    $('bFuel').style.width = s.fuel + '%'; $('bCom').style.width = G.comfort + '%';
    $('lFuel').textContent = t('fuel'); $('lCom').textContent = t('comfort');
  }
  function overlay(html) { var o = $('overlay'); o.innerHTML = html; o.className = html ? 'on' : ''; }
  function stars(n) { return '*'.repeat(n) + '.'.repeat(3 - n); }
  function condTxt(L) { var c = []; if (L.fog) c.push(t('cond')[1]); if (L.night) c.push(t('cond')[2]); if (L.storm) c.push(t('cond')[3]); return c.join(' + '); }

  function showMenu() {
    G.scene = 'menu'; var h = '<h2>' + t('title') + '</h2><div>' + t('how') + '</div><h2>' + t('levels') + '</h2>';
    LEVELS.forEach(function (L, i) {
      var b = save.best[i], lock = i >= save.unlocked;
      h += '<button data-lv="' + i + '"' + (lock ? ' disabled' : '') + '>' + (i + 1) + '. ' + esc(L.a) + ' - ' + esc(L.b) + (condTxt(L) ? ' [' + condTxt(L) + ']' : '') + '<br><small>' + (lock ? t('locked') : b ? t('best') + ' ' + b.score + ' ' + stars(b.stars) : '') + '</small></button>';
    });
    h += '<button data-act="reset" style="background:#5a2a2a">' + t('reset') + '</button>';
    overlay(h);
  }
  function showBrief(i) {
    G.scene = 'brief'; startLevel(i); var L = LEVELS[i];
    overlay('<h2>' + (i + 1) + '. ' + esc(L.a) + ' - ' + esc(L.b) + '</h2>' + (condTxt(L) ? '<div>' + condTxt(L) + '</div>' : '') +
      '<div class="radio"><b>' + t('radio') + ':</b><br>' + esc(L.radio.en) + '<br>' + esc(L.radio.tr) + '</div>' +
      '<button data-act="go">' + t('start') + '</button><button data-act="menu">' + t('menu') + '</button>');
  }
  function showResult() {
    var L = LEVELS[G.level], r = G.result, b = save.best[G.level];
    var h = '<h2>' + t('arrived') + ' ' + esc(L.b) + '</h2>' +
      '<div class="row"><span>' + t('onTime') + ' (' + r.time.toFixed(1) + 's / ' + L.par + 's)</span><b>' + r.sT + '</b></div>' +
      '<div class="row"><span>' + t('comfort') + '</span><b>' + r.sC + '</b></div>' +
      '<div class="row"><span>' + t('fuel') + '</span><b>' + r.sF + '</b></div>' +
      '<div class="row"><span>' + t('total') + ' ' + stars(r.stars) + '</span><b>' + r.total + '</b></div>' +
      '<div class="row"><span>' + t('best') + '</span><b>' + b.score + '</b></div>' +
      '<div class="row"><span>' + t('pax') + '</span><b>' + r.pax + '</b></div>' +
      '<div class="radio"><b>' + t('radio') + ':</b><br>' + esc(L.done.en) + '<br>' + esc(L.done.tr) + '</div>';
    if (G.level < LEVELS.length - 1) h += '<button data-act="next">' + t('next') + '</button>'; else h += '<div>' + t('end') + '</div>';
    h += '<button data-act="retry">' + t('retry') + '</button><button data-act="menu">' + t('menu') + '</button>';
    overlay(h);
  }
  $('overlay').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; audioInit();
    if (b.dataset.lv != null) showBrief(+b.dataset.lv);
    else if (b.dataset.act === 'go') { G.scene = 'play'; overlay(''); }
    else if (b.dataset.act === 'menu') showMenu();
    else if (b.dataset.act === 'next') showBrief(G.level + 1);
    else if (b.dataset.act === 'retry') showBrief(G.level);
    else if (b.dataset.act === 'reset') { save.unlocked = 1; save.best = {}; persist(); showMenu(); }
    else if (b.dataset.act === 'resume') { G.scene = 'play'; overlay(''); }
  });

  // ---------- chrome ----------
  function applyLang() {
    document.documentElement.lang = save.lang; $('title').textContent = t('title'); document.title = t('title') + ' / ' + TXT[save.lang === 'en' ? 'tr' : 'en'].title;
    $('btnLang').textContent = save.lang === 'en' ? 'TR' : 'EN'; $('btnMute').textContent = save.mute ? 'MUTED' : 'SND'; $('btnMute').setAttribute('aria-pressed', save.mute);
    if (G.scene === 'menu') showMenu(); else if (G.scene === 'brief') showBrief(G.level); else if (G.scene === 'result') showResult(); hud();
  }
  $('btnLang').onclick = function () { save.lang = save.lang === 'en' ? 'tr' : 'en'; persist(); applyLang(); };
  function toggleMute() { save.mute = !save.mute; persist(); if (!save.mute) audioInit(); if (A.ctx) { if (save.mute) A.ctx.suspend(); else A.ctx.resume(); } applyLang(); }
  $('btnMute').onclick = toggleMute;
  $('btnMenu').onclick = function () { if (G.scene === 'play') { G.scene = 'paused'; overlay('<h2>' + t('paused') + '</h2><button data-act="resume">' + t('resume') + '</button><button data-act="retry">' + t('retry') + '</button><button data-act="menu">' + t('menu') + '</button>'); } else showMenu(); };
  $('btnHorn').addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); horn(); });

  var KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
  addEventListener('keydown', function (e) {
    var k = KEYS[e.key]; if (k) { input[k] = true; e.preventDefault(); audioInit(); }
    if (e.key === ' ' || e.key === 'h') { e.preventDefault(); if (!e.repeat) horn(); }
    if (e.key === 'm' || e.key === 'M') toggleMute();
    if (e.key === 'Enter' && G.scene === 'brief') { G.scene = 'play'; overlay(''); }
  });
  addEventListener('keyup', function (e) { var k = KEYS[e.key]; if (k) input[k] = false; });
  addEventListener('blur', function () { for (var k in input) input[k] = false; });
  document.querySelectorAll('#controls [data-k]').forEach(function (b) {
    var k = b.dataset.k;
    function on(e) { e.preventDefault(); input[k] = true; b.classList.add('on'); audioInit(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
    function off() { input[k] = false; b.classList.remove('on'); }
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });

  // ---------- loop (fixed timestep) ----------
  var last = 0, acc = 0;
  function frame(ts) {
    var d = Math.min(0.1, (ts - last) / 1000); last = ts; acc += d; var n = 0;
    while (acc >= DT && n < 6) { update(DT); acc -= DT; n++; }
    render(); requestAnimationFrame(frame);
  }
  startLevel(0); applyLang();
  window.FerryGame = { G: G, input: input, LEVELS: LEVELS, save: save, showBrief: showBrief, update: update };
  requestAnimationFrame(function (ts) { last = ts; frame(ts); });
})();
