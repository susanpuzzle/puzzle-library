(function (root) {'use strict'; const L = root.Glasshouse.LEVELS;
L.push({ name: 'The mixing still', kind: 'machine', makes: 'FOOD', need: 380, well: 520, best: 620,
  tip: 'Make plant food for the next glasshouse. Grit has sunk to the bottom of the feed tank.',
  spine: 148,
  pieces: [
    { type: 'chamber', x: 18, y: 14, w: 64, h: 68, label: 'Water' },
    { type: 'chamber', x: 234, y: 44, w: 64, h: 78, label: 'Feed & grit' },
    { type: 'chamber', x: 98, y: 92, w: 100, h: 82, label: 'Mixing' },
    { type: 'pipe', pts: [[148, 34], [100, 34], [100, 60], [84, 60]] },
    { type: 'pipe', pts: [[148, 26], [266, 26], [266, 40]] },
    { type: 'gauge', x: 214, y: 60, r: 8 },
    { type: 'gauge', x: 120, y: 60, r: 6 },
    { type: 'gauge', x: 236, y: 172, r: 9, kind: 'clock' },
    // water tank, top left
    { type: 'plate', x: 16, y: 40, w: 4, h: 42 }, { type: 'plate', x: 80, y: 40, w: 4, h: 42 },
    { type: 'fill', mat: 'WATER', x: 20, y: 72, w: 60, h: 8 },
    { type: 'pin', id: '1', x: 20, y: 80, len: 60 },
    { type: 'chute', x1: 18, y1: 92, x2: 104, y2: 118 },
    { type: 'plate', x: 2, y: 84, w: 16, h: 12 },
    // feed tank, right: grit at the bottom, feed above; a door in its side and a floor pin
    { type: 'plate', x: 232, y: 70, w: 4, h: 34 }, { type: 'plate', x: 232, y: 116, w: 4, h: 6 },
    { type: 'pin', id: '2', x: 232, y: 104, len: 12, vertical: true, end: -1 },
    { type: 'plate', x: 296, y: 70, w: 4, h: 52 },
    { type: 'fill', mat: 'STONE', x: 236, y: 116, w: 60, h: 4 },
    { type: 'fill', mat: 'FEED', x: 236, y: 110, w: 60, h: 6 },
    { type: 'pin', id: '3', x: 236, y: 120, len: 60 },
    { type: 'chute', x1: 298, y1: 126, x2: 192, y2: 142 },
    // the mixing chamber and its outlet to the jar
    { type: 'plate', x: 96, y: 122, w: 4, h: 54 }, { type: 'plate', x: 196, y: 146, w: 4, h: 30 },
    { type: 'plate', x: 96, y: 172, w: 42, h: 4 }, { type: 'plate', x: 162, y: 172, w: 38, h: 4 },
    { type: 'pin', id: '4', x: 138, y: 172, len: 24 },
    { type: 'jar', x: 128, y: 182, w: 44, h: 30 },
  ] });
/* ---------- The fertiliser machine: greenhouse meets steampunk ---------- */
// Riveted copper, brass bands and domed glass chambers in a warm, lamp-lit glasshouse workshop.
function copperPlate(g, x, y, w, h, r) {
  g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#6e3a1e'], [.25, '#c27a45'], [.5, '#e3a46a'], [.75, '#a8602f'], [1, '#5a2e17']]);
  rr(g, x, y, w, h, Math.min(4, w / 3, h / 3)); g.fill();
  g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(x + w * .3, y + 2, Math.max(1.5, w * .12), h - 4);
  g.strokeStyle = 'rgba(50,22,8,.7)'; g.lineWidth = 1.5; rr(g, x, y, w, h, Math.min(4, w / 3, h / 3)); g.stroke();
  // brass bands and rivets
  const vertical = h >= w;
  const step = 34;
  if (vertical) for (let yy = y + 10; yy < y + h - 6; yy += step) { band(g, x - 2, yy, w + 4, 6); }
  else for (let xx = x + 10; xx < x + w - 6; xx += step) { band(g, xx, y - 2, 6, h + 4); }
  const rv = (cx, cy) => { g.fillStyle = '#4a2410'; g.beginPath(); g.arc(cx + .6, cy + .6, 2.2, 0, 7); g.fill(); g.fillStyle = '#f0b880'; g.beginPath(); g.arc(cx - .4, cy - .4, 1.6, 0, 7); g.fill(); };
  if (vertical) for (let yy = y + 6; yy < y + h - 3; yy += 11) { rv(x + 4, yy); if (w > 12) rv(x + w - 4, yy); }
  else for (let xx = x + 6; xx < x + w - 3; xx += 11) { rv(xx, y + 4); if (h > 12) rv(xx, y + h - 4); }
}
function band(g, x, y, w, h) {
  g.fillStyle = lin(g, x, y, x + (w > h ? 0 : w), y + (w > h ? h : 0), [[0, '#7a5a1c'], [.5, '#e8c873'], [1, '#6a4a14']]);
  g.fillRect(x, y, w, h);
}
function domedGlass(g, x, y, w, h, r) {   // a glass chamber with a domed top and brass glazing bars, seen from the front
  const top = y + w * .32;
  g.save();
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, top); g.bezierCurveTo(x, y - w * .02, x + w, y - w * .02, x + w, top); g.lineTo(x + w, y + h); g.closePath();
  g.fillStyle = lin(g, x, 0, x + w, 0, [[0, 'rgba(255,214,150,.20)'], [.35, 'rgba(255,236,200,.10)'], [.7, 'rgba(120,80,40,.10)'], [1, 'rgba(255,210,140,.22)']]);
  g.fill();
  g.clip();
  // glazing bars: arched like the glasshouse roof
  g.strokeStyle = 'rgba(176,128,58,.55)'; g.lineWidth = 2.5;
  for (let k = 1; k < 4; k++) { const xx = x + w * k / 4; g.beginPath(); g.moveTo(xx, y + h); g.lineTo(xx, top - 10); g.stroke(); }
  for (let yy = top + 60; yy < y + h; yy += 70) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(x + w * .12, y + h - 10); g.lineTo(x + w * .12, top); g.stroke();
  g.restore();
  // the brass rim of the dome and a finial
  g.strokeStyle = '#7a5a1c'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, top); g.bezierCurveTo(x, y - w * .02, x + w, y - w * .02, x + w, top); g.lineTo(x + w, y + h); g.stroke();
  g.strokeStyle = '#e2c06e'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, top); g.bezierCurveTo(x, y - w * .02, x + w, y - w * .02, x + w, top); g.lineTo(x + w, y + h); g.stroke();
  const fx = x + w / 2, fy = y + w * .07;
  g.fillStyle = '#6a4a14'; g.fillRect(fx - 3, fy - 16, 6, 16);
  g.fillStyle = rad(g, fx - 2, fy - 20, 1, 8, [[0, '#fff0b0'], [.5, '#d9b05a'], [1, '#6a4a14']]); g.beginPath(); g.arc(fx, fy - 18, 7, 0, 7); g.fill();
}
function gaugeFace(g, x, y, R, r, kind) {
  g.fillStyle = rad(g, x - R * .3, y - R * .3, 2, R + 6, [[0, '#fff2c0'], [.6, '#d4ad5c'], [1, '#5e4212']]); g.beginPath(); g.arc(x, y, R + 6, 0, 7); g.fill();
  g.fillStyle = rad(g, x, y, 2, R, [[0, '#fbf3dc'], [1, '#dccb9e']]); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  g.strokeStyle = '#3a2a14'; g.lineWidth = 1.5;
  const n = kind === 'clock' ? 12 : 9;
  for (let k = 0; k < n; k++) {
    const a = kind === 'clock' ? k / n * Math.PI * 2 : Math.PI * .75 + k / (n - 1) * Math.PI * 1.5;
    g.beginPath(); g.moveTo(x + Math.cos(a) * R * .78, y + Math.sin(a) * R * .78); g.lineTo(x + Math.cos(a) * R * .92, y + Math.sin(a) * R * .92); g.stroke();
  }
  if (kind !== 'clock') { g.strokeStyle = '#a8321f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * .85, Math.PI * 1.95, Math.PI * 2.25); g.stroke(); }
  const a1 = kind === 'clock' ? -1.1 : Math.PI * (1 + r() * .9), a2 = 1.9;
  g.strokeStyle = '#1e140a'; g.lineCap = 'round'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a1) * R * .75, y + Math.sin(a1) * R * .75); g.stroke();
  if (kind === 'clock') { g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * R * .5, y + Math.sin(a2) * R * .5); g.stroke(); }
  g.fillStyle = '#6a4a14'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - R * .35, y - R * .4, R * .35, R * .18, -.6, 0, 7); g.fill();
}
function lantern(g, x, y) {
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = rad(g, x, y + 14, 2, 120, [[0, 'rgba(255,200,110,.55)'], [.3, 'rgba(255,170,80,.18)'], [1, 'rgba(255,170,80,0)']]);
  g.beginPath(); g.arc(x, y + 14, 120, 0, 7); g.fill(); g.restore();
  g.strokeStyle = '#2a1c10'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - 12); g.stroke();
  g.fillStyle = '#2a1c10'; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x + 6, y - 12); g.lineTo(x - 6, y - 12); g.fill();
  g.fillStyle = rad(g, x, y + 14, 1, 14, [[0, '#fff6d0'], [.5, '#ffc060'], [1, '#c77a20']]); g.fillRect(x - 9, y, 18, 26);
  g.strokeStyle = '#2a1c10'; g.lineWidth = 2; g.strokeRect(x - 9, y, 18, 26); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke();
  g.fillStyle = '#2a1c10'; g.fillRect(x - 11, y + 26, 22, 4);
}
function paintMachine(g, level) {
  const r = rng(level.seed || 9);
  // --- the workshop: a tall glasshouse in warm evening light
  g.fillStyle = lin(g, 0, 0, 0, SH, [[0, '#4a3a22'], [.35, '#7a6238'], [.7, '#5a4a2c'], [1, '#2e2414']]);
  g.fillRect(0, 0, SW, SH);
  g.fillStyle = rad(g, SW * .5, 160, 20, 700, [[0, 'rgba(255,214,140,.75)'], [.4, 'rgba(240,180,90,.25)'], [1, 'rgba(200,140,60,0)']]);
  g.fillRect(0, 0, SW, SH);
  const blob = (x, y, rr0, col) => { g.fillStyle = rad(g, x, y, 0, rr0, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); g.beginPath(); g.arc(x, y, rr0, 0, 7); g.fill(); };
  for (let k = 0; k < 90; k++) blob(r() * SW, 380 + r() * 300, 30 + r() * 80, `rgba(${70 + r() * 40 | 0},${90 + r() * 30 | 0},${40 + r() * 20 | 0},.28)`);
  // amber panes and dark timber glazing bars, a pitched roof
  const bar = (x0, y0, x1, y1, w) => {
    g.lineCap = 'round';
    g.strokeStyle = '#1f150b'; g.lineWidth = w + 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = '#4a3220'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = 'rgba(255,200,130,.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 - w / 4, y0); g.lineTo(x1 - w / 4, y1); g.stroke();
  };
  for (let x = 0; x <= SW; x += 128) { bar(x, 200, x, 760, 9); bar(x + 64, 230, x + 64, 760, 4); }
  for (const y of [200, 420, 600]) bar(0, y, SW, y, 7);
  for (let x = -200; x <= SW + 200; x += 110) { bar(SW / 2, -40, x, 200, 5); }
  g.fillStyle = 'rgba(255,220,160,.06)'; for (let x = 0; x < SW; x += 128) { g.beginPath(); g.moveTo(x + 20, 760); g.lineTo(x + 50, 760); g.lineTo(x + 110, 210); g.lineTo(x + 90, 210); g.fill(); }
  // hanging ferns and ivy at the sides
  for (let k = 0; k < 10; k++) {
    let x = (k < 5 ? 20 + r() * 220 : SW - 240 + r() * 220), y = 200;
    const len = 120 + r() * 260;
    g.strokeStyle = 'rgba(60,80,30,.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y);
    const pts = [];
    for (let s = 0; s < len; s += 12) { x += (r() - .5) * 8; y += 12; g.lineTo(x, y); pts.push([x, y]); }
    g.stroke();
    for (const [lx, ly] of pts) ivyLeaf(g, lx + (r() < .5 ? -6 : 6), ly, 6 + r() * 5, r() * 6, r());
  }
  // shelves of potted seedlings in the background
  for (const sy of [520, 690]) {
    g.fillStyle = 'rgba(40,26,14,.7)'; g.fillRect(0, sy, SW, 10);
    for (let x = 30 + r() * 40; x < SW - 20; x += 60 + r() * 70) backPot(g, x, sy, r);
  }
  for (let k = 0; k < 5; k++) lantern(g, 120 + k * 260 + r() * 40, 120 + r() * 60);
  // haze so the back sits behind the machine
  g.fillStyle = 'rgba(60,40,18,.38)'; g.fillRect(0, 0, SW, SH);
  // --- the machine's spine: a brass column with a great clock, behind the chambers
  const cx = (level.spine || 160) * C;
  g.fillStyle = lin(g, cx - 40, 0, cx + 40, 0, [[0, '#3c2a0e'], [.3, '#a8823a'], [.5, '#e8cc80'], [.7, '#9a7430'], [1, '#3a280c']]);
  g.fillRect(cx - 34, 0, 68, FLOOR * C);
  for (let y = 40; y < FLOOR * C; y += 90) band(g, cx - 42, y, 84, 10);
  gaugeFace(g, cx, 70, 46, r, 'clock');
  // --- pipes and gauges listed by the level (decoration only)
  for (const p of level.pieces) if (p.type === 'pipe') {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); p.pts.forEach(([x, y], k) => k ? g.lineTo(x * C, y * C) : g.moveTo(x * C, y * C)); };
    g.strokeStyle = '#3a1c0c'; g.lineWidth = 20; path(); g.stroke();
    g.strokeStyle = '#b0683a'; g.lineWidth = 16; path(); g.stroke();
    g.strokeStyle = 'rgba(255,210,160,.55)'; g.lineWidth = 4; path(); g.stroke();
    for (const [x, y] of p.pts) { g.fillStyle = '#7a5a1c'; g.beginPath(); g.arc(x * C, y * C, 13, 0, 7); g.fill(); g.fillStyle = '#e2c06e'; g.beginPath(); g.arc(x * C, y * C, 9, 0, 7); g.fill(); }
  }
  for (const p of level.pieces) if (p.type === 'gauge') gaugeFace(g, p.x * C, p.y * C, (p.r || 7) * C, r, p.kind);
  // --- glass chambers behind the tanks
  for (const p of level.pieces) if (p.type === 'chamber') domedGlass(g, p.x * C, p.y * C, p.w * C, p.h * C, r);
  // --- the floor: worn flagstones
  const fy = FLOOR * C;
  g.fillStyle = lin(g, 0, fy, 0, SH, [[0, '#6a5a44'], [1, '#3a3024']]); g.fillRect(0, fy, SW, SH - fy);
  for (let x = 0; x < SW; x += 90 + (r() * 40 | 0)) { g.fillStyle = 'rgba(20,14,8,.45)'; g.fillRect(x, fy, 2, SH - fy); }
  g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(0, fy, SW, 2);
  // --- copper plates, chutes and the jar
  for (const p of level.pieces) {
    if (p.type === 'plate') copperPlate(g, p.x * C, p.y * C, p.w * C, p.h * C, r);
    else if (p.type === 'chute') {
      const t = (p.t || 3) * C, x1 = p.x1 * C, y1 = p.y1 * C, x2 = p.x2 * C, y2 = p.y2 * C;
      g.lineCap = 'round';
      g.strokeStyle = '#3a1c0c'; g.lineWidth = t + 4; g.beginPath(); g.moveTo(x1, y1 + t / 2); g.lineTo(x2, y2 + t / 2); g.stroke();
      g.strokeStyle = lin(g, 0, Math.min(y1, y2), 0, Math.max(y1, y2) + t, [[0, '#d08a52'], [1, '#8a4a24']]); g.lineWidth = t; g.beginPath(); g.moveTo(x1, y1 + t / 2); g.lineTo(x2, y2 + t / 2); g.stroke();
      g.strokeStyle = 'rgba(255,215,165,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1 + 2); g.lineTo(x2, y2 + 2); g.stroke();
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 60));
      for (let k = 0; k <= n; k++) { const xx = x1 + (x2 - x1) * k / n, yy = y1 + (y2 - y1) * k / n + t / 2; g.fillStyle = '#4a2410'; g.beginPath(); g.arc(xx, yy, 2.4, 0, 7); g.fill(); g.fillStyle = '#f0b880'; g.beginPath(); g.arc(xx - .5, yy - .5, 1.5, 0, 7); g.fill(); }
    } else if (p.type === 'drain') {
      const x = p.x * C, w = p.w * C;
      g.fillStyle = '#120c06'; g.fillRect(x, fy, w, SH - fy);
      g.fillStyle = '#5a4a30'; for (let xx = x + 3; xx < x + w; xx += 8) g.fillRect(xx, fy, 3, 10);
    }
  }
  // soft vignette
  g.fillStyle = rad(g, SW / 2, SH * .45, SH * .45, SH * .95, [[0, 'rgba(20,10,0,0)'], [1, 'rgba(20,10,0,.4)']]);
  g.fillRect(0, 0, SW, SH);
}
// The collecting jar is drawn over the matter, so the glass and the label sit in front of what is inside.
function drawJar(g, w) {
  const j = w.jar; if (!j) return;
  const x = j.x * C, y = j.y * C, wd = j.w * C, h = j.h * C;
  g.save();
  g.fillStyle = 'rgba(220,240,235,.10)'; rr(g, x, y, wd, h, 10); g.fill();
  g.strokeStyle = 'rgba(210,235,230,.75)'; g.lineWidth = 3; rr(g, x + 2, y, wd - 4, h - 2, 10); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 12, y + 16); g.lineTo(x + 12, y + h - 18); g.stroke();
  band(g, x - 4, y - 6, wd + 8, 10);
  const c = w.jarCount(), L = w.level;
  // the label: cream card, copperplate lettering, and a fill line for "enough"
  const lw = Math.min(wd - 30, 120), lx = x + (wd - lw) / 2, ly = y + h * .42;
  g.fillStyle = 'rgba(239,230,207,.94)'; rr(g, lx, ly, lw, 34, 3); g.fill();
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; rr(g, lx + 3, ly + 3, lw - 6, 28, 2); g.stroke();
  g.fillStyle = '#3a2c1c'; g.font = 'italic 17px "IM Fell English", Georgia, serif'; g.textAlign = 'center';
  g.fillText(L.makes === 'COMPOST' ? 'Compost' : 'Plant food', lx + lw / 2, ly + 23);
  g.restore();
}
L.push({ name: 'Your own plant food', tip: 'Pour the plant food you made into the tank. The pulley, the seesaw and the grating all matter.', need: 240, well: 480, feed: 200,
  pieces: [
    { type: 'seesaw', id: 'S', x: 150, y: 110, len: 40, tilt: -1, need: 24 },
    { type: 'pulley', id: 'P', bucket: { x: 96, y: 150, w: 28, h: 14 }, gate: { x: 238, y: 56, w: 3, h: 22 }, need: 180, drop: 14 },
    { type: 'wall', x: 238, y: 78, w: 52, h: 2 },
    { type: 'wall', x: 288, y: 52, w: 2, h: 26 },
    { type: 'shelf', x: 282, y: 42, w: 34 },
    { type: 'bottle', id: 's', x: 290, y: 42, dir: -1, mat: 'FOOD', amount: 0, carry: true },
    { type: 'pin', id: '4', holds: 's', x: 308, y: 34, side: 1 },
    { type: 'gutter', x1: 236, y1: 84, x2: 214, y2: 114, cap: false },
    { type: 'tray', x: 176, y: 128, w: 44, h: 10, hole: [2, 40] },
    { type: 'grate', x: 178, y: 136, w: 40 },
    { type: 'funnel', x: 198, y: 140, top: 20, neck: 5, h: 12 },
    { type: 'plant', x: 198, y: 212 },
    { type: 'shelf', x: 138, y: 56, w: 26 },
    { type: 'bucket', id: 'k', x: 145, y: 56, dir: -1, mat: 'STONE', amount: 70 },
    { type: 'pin', id: '1', holds: 'k', x: 156, y: 48 },
    { type: 'shelf', x: 190, y: 46, w: 30 },
    { type: 'bucket', id: 'm', x: 195, y: 46, dir: -1, mat: 'STONE', amount: 40 },
    { type: 'pin', id: '2', holds: 'm', x: 212, y: 38 },
    { type: 'shelf', x: 70, y: 34, w: 50 },
    { type: 'can', id: 'c', x: 118, y: 34, dir: 1, mat: 'WATER', amount: 320 },
    { type: 'pin', id: '3', holds: 'c', x: 82, y: 26 },
  ] });
})(typeof window !== 'undefined' ? window : globalThis);
