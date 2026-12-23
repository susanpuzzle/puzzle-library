/* Glasshouse art: everything is painted in code at full screen resolution, so there are no image files.
   paintScene() paints the glasshouse and the fixed pieces once per level; the draw* functions paint
   what moves (vessels, pins, flaps, the plant) every frame. Units: 1 cell = 4 pixels; the scene is 1280 x 880. */
(function (root) {
'use strict';
const G = root.Glasshouse, { W, H, FLOOR } = G;
const C = 4, SW = W * C, SH = H * C;

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const rad = (g, x, y, r0, r1, stops, x1, y1) => { const gr = g.createRadialGradient(x, y, r0, x1 === undefined ? x : x1, y1 === undefined ? y : y1, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ================= The glasshouse ================= */
function paintScene(g, level) {
  const r = rng(level.seed || 5);
  // --- the garden beyond the glass
  g.fillStyle = lin(g, 0, 0, 0, SH, [[0, '#dfe8d6'], [.45, '#eef0dc'], [.75, '#e6e3c8'], [1, '#d8d6b6']]);
  g.fillRect(0, 0, SW, SH);
  g.fillStyle = rad(g, 1010, 120, 10, 520, [[0, 'rgba(255,248,222,.95)'], [.35, 'rgba(255,240,200,.35)'], [1, 'rgba(255,240,200,0)']]);
  g.fillRect(0, 0, SW, SH);
  const blob = (x, y, rr0, col) => { g.fillStyle = rad(g, x, y, 0, rr0, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); g.beginPath(); g.arc(x, y, rr0, 0, 7); g.fill(); };
  for (let k = 0; k < 150; k++) {   // far trees: soft, pale
    const x = r() * SW, y = 260 + r() * 260;
    blob(x, y, 40 + r() * 90, `rgba(${120 + r() * 40 | 0},${150 + r() * 30 | 0},${110 + r() * 30 | 0},.22)`);
  }
  for (let k = 0; k < 120; k++) {   // nearer shrubs: deeper greens and a few roses
    const x = r() * SW, y = 470 + r() * 200, red = r() < .12;
    blob(x, y, 20 + r() * 60, red ? 'rgba(196,74,58,.28)' : `rgba(${70 + r() * 40 | 0},${115 + r() * 35 | 0},${70 + r() * 25 | 0},.30)`);
  }
  // --- light falling through the roof
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) {
    const x = 200 + k * 230 + r() * 60;
    g.fillStyle = lin(g, x, 0, x - 300, SH, [[0, 'rgba(255,245,215,.10)'], [1, 'rgba(255,245,215,0)']]);
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x - 230, SH); g.lineTo(x - 380, SH); g.fill();
  }
  g.restore();
  // --- glass panes: faint reflections
  const bay = 160, sill = 600;
  for (let x = 0; x < SW; x += bay) {
    g.fillStyle = 'rgba(255,255,255,.05)';
    g.beginPath(); g.moveTo(x + 30, sill); g.lineTo(x + 70, sill); g.lineTo(x + 130, 170); g.lineTo(x + 105, 170); g.fill();
    g.fillStyle = 'rgba(255,255,255,.035)';
    g.beginPath(); g.moveTo(x + 80, sill); g.lineTo(x + 92, sill); g.lineTo(x + 150, 170); g.lineTo(x + 140, 170); g.fill();
  }
  // --- ironwork: glazing bars, arched tops and roundels, painted a weathered copper
  const iron = (x0, y0, x1, y1, w) => {
    g.lineCap = 'round';
    g.strokeStyle = '#5b3a26'; g.lineWidth = w + 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = '#9a6340'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = 'rgba(240,190,140,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 - w / 4, y0); g.lineTo(x1 - w / 4, y1); g.stroke();
  };
  const arch = (cx, cy, rad0, w) => {
    g.strokeStyle = '#5b3a26'; g.lineWidth = w + 2; g.beginPath(); g.arc(cx, cy, rad0, Math.PI, 0); g.stroke();
    g.strokeStyle = '#9a6340'; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, rad0, Math.PI, 0); g.stroke();
    g.strokeStyle = 'rgba(240,190,140,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, rad0 - w / 4, Math.PI, 0); g.stroke();
  };
  const springs = 230;
  for (let x = 0; x <= SW; x += bay) {
    iron(x, springs, x, sill, 10);                       // main bars
    if (x < SW) {
      iron(x + bay / 2, springs + 30, x + bay / 2, sill, 5);   // thin mullion
      arch(x + bay / 2, springs, bay / 2, 9);          // arched top of the bay
      arch(x + bay / 4, springs + 30, bay / 4, 4);     // gothic pair
      arch(x + bay * 3 / 4, springs + 30, bay / 4, 4);
      g.strokeStyle = '#8a5a3a'; g.lineWidth = 4; g.beginPath(); g.arc(x + bay / 2, springs - 22, 18, 0, 7); g.stroke();   // roundel
      g.strokeStyle = 'rgba(240,190,140,.45)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x + bay / 2, springs - 22, 16, 0, 7); g.stroke();
      for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3; iron(x + bay / 2 + Math.cos(t) * 5, springs - 22 + Math.sin(t) * 5, x + bay / 2 + Math.cos(t) * 15, springs - 22 + Math.sin(t) * 15, 2); }
    }
  }
  iron(0, 400, SW, 400, 6);                              // transom
  // roof: rafters fanning across the top, darker glass
  g.fillStyle = lin(g, 0, 0, 0, springs - bay / 2, [[0, 'rgba(70,90,70,.35)'], [1, 'rgba(70,90,70,0)']]);
  g.fillRect(0, 0, SW, springs - bay / 2 + 20);
  for (let x = -bay / 2; x <= SW + bay; x += bay / 2) iron(x, 0, x + 40, springs - bay / 2 - 4, 5);
  iron(0, springs - bay / 2 - 6, SW, springs - bay / 2 - 6, 8);
  // --- hanging ivy from the roof bars
  for (let k = 0; k < 9; k++) {
    let x = 40 + r() * (SW - 80), y = springs - bay / 2;
    const len = 80 + r() * 200;
    g.strokeStyle = 'rgba(80,100,50,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y);
    const pts = [];
    for (let s = 0; s < len; s += 12) { x += (r() - .5) * 8; y += 12; g.lineTo(x, y); pts.push([x, y]); }
    g.stroke();
    for (const [lx, ly] of pts) ivyLeaf(g, lx + (r() < .5 ? -6 : 6), ly, 6 + r() * 5, r() * 6, r());
  }
  // --- brick dwarf wall with a stone sill
  const by = sill + 14;
  g.fillStyle = '#7d3f2c'; g.fillRect(0, by, SW, FLOOR * C - by);
  for (let y = by, row = 0; y < FLOOR * C; y += 18, row++) {
    for (let x = (row % 2) * -32; x < SW; x += 64) {
      const t = r();
      g.fillStyle = `rgb(${128 + t * 34 | 0},${74 + t * 22 | 0},${58 + t * 16 | 0})`;
      g.fillRect(x + 2, y + 2, 60, 14);
      g.fillStyle = 'rgba(255,220,190,.10)'; g.fillRect(x + 2, y + 2, 60, 3);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 2, y + 13, 60, 3);
    }
  }
  g.fillStyle = lin(g, 0, by, 0, FLOOR * C, [[0, 'rgba(30,18,10,.25)'], [1, 'rgba(30,18,10,.5)']]); g.fillRect(0, by, SW, FLOOR * C - by);
  g.fillStyle = lin(g, 0, sill, 0, sill + 16, [[0, '#d9cfb8'], [.5, '#bfb39a'], [1, '#8d8270']]);
  g.fillRect(0, sill, SW, 16);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, sill + 16, SW, 6);
  // --- pots of ferns and pelargoniums standing on the sill, softened by distance
  for (let x = 60 + r() * 60; x < SW - 40; x += 150 + r() * 120) backPot(g, x, sill, r);
  // --- haze so the back sits behind the play pieces
  g.fillStyle = 'rgba(244,238,220,.18)'; g.fillRect(0, 0, SW, SH);
  // --- the stone floor
  const fy = FLOOR * C;
  g.fillStyle = lin(g, 0, fy, 0, SH, [[0, '#a99c86'], [1, '#7c705e']]); g.fillRect(0, fy, SW, SH - fy);
  for (let x = 0; x < SW; x += 96 + (r() * 30 | 0)) { g.fillStyle = 'rgba(40,30,20,.35)'; g.fillRect(x, fy, 2, SH - fy); }
  g.fillStyle = 'rgba(255,250,235,.35)'; g.fillRect(0, fy, SW, 2);
  // --- the pieces of this level
  const pieces = level.pieces.slice().sort((a, b) => (ORDER[a.type] || 5) - (ORDER[b.type] || 5));
  for (const p of pieces) if (PIECE[p.type]) PIECE[p.type](g, p, r);
  // soft vignette
  g.fillStyle = rad(g, SW / 2, SH * .45, SH * .45, SH * .95, [[0, 'rgba(40,25,10,0)'], [1, 'rgba(40,25,10,.28)']]);
  g.fillRect(0, 0, SW, SH);
}
const ORDER = { board: 1.5, butt: 3, prop: 6, trug: 6, post: 1, wall: 1, table: 2, stake: 3, netting: 6, fork: 6, plant: 7 };

function ivyLeaf(g, x, y, s, a, t) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = `rgba(${60 + t * 30 | 0},${100 + t * 30 | 0},${45 + t * 15 | 0},.75)`;
  g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .9, -s * .6, s * .7, 0); g.quadraticCurveTo(s * .5, s * .6, 0, s * .5); g.quadraticCurveTo(-s * .5, s * .6, -s * .7, 0); g.quadraticCurveTo(-s * .9, -s * .6, 0, -s); g.fill();
  g.restore();
}
function backPot(g, x, y, r) {
  g.save(); g.globalAlpha = .75;
  const kind = r();
  // foliage first
  if (kind < .5) {   // fern
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI / 2 + (k - 5) * .27, len = 50 + r() * 40;
      g.strokeStyle = 'rgba(70,110,50,.8)'; g.lineWidth = 1.4;
      const ex = x + Math.cos(a) * len, ey = y - 30 + Math.sin(a) * len * .8 + Math.abs(k - 5) * 6;
      g.beginPath(); g.moveTo(x, y - 28); g.quadraticCurveTo((x + ex) / 2, ey - 20, ex, ey); g.stroke();
      for (let s = .2; s < 1; s += .1) {
        const px = x + (ex - x) * s, py = y - 28 + (ey - y + 28) * s - 12 * Math.sin(s * Math.PI);
        g.fillStyle = 'rgba(90,135,60,.7)';
        g.beginPath(); g.ellipse(px, py, 7 * (1.1 - s), 2.4, a + 1.2, 0, 7); g.fill();
        g.beginPath(); g.ellipse(px, py, 7 * (1.1 - s), 2.4, a - 1.2, 0, 7); g.fill();
      }
    }
  } else {           // pelargonium with red heads
    for (let k = 0; k < 7; k++) {
      const lx = x + (r() - .5) * 60, ly = y - 34 - r() * 30;
      g.fillStyle = 'rgba(80,120,55,.85)'; g.beginPath(); g.arc(lx, ly, 9 + r() * 5, 0, 7); g.fill();
      g.strokeStyle = 'rgba(60,80,40,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(lx, ly, 5, 0, 7); g.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const fx = x + (k - 1) * 22 + (r() - .5) * 10, fy = y - 80 - r() * 25;
      g.strokeStyle = 'rgba(70,100,45,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + (k - 1) * 6, y - 30); g.lineTo(fx, fy); g.stroke();
      for (let f = 0; f < 9; f++) { g.fillStyle = f % 2 ? 'rgba(205,60,50,.85)' : 'rgba(225,85,65,.85)'; g.beginPath(); g.arc(fx + (r() - .5) * 16, fy + (r() - .5) * 12, 4 + r() * 2, 0, 7); g.fill(); }
    }
  }
  terracotta(g, x, y, 26, 30);
  g.restore();
}
function palm(g, x, y, r) {
  g.save(); g.globalAlpha = .55;
  g.strokeStyle = '#6b5a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 10, y - 200, x - 5, y - 330); g.stroke();
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k - 4) * .38, len = 140 + r() * 60;
    const ex = x - 5 + Math.cos(a) * len, ey = y - 330 + Math.sin(a) * len * .6 + 70;
    g.strokeStyle = 'rgba(70,100,50,.9)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - 5, y - 330); g.quadraticCurveTo(x - 5 + Math.cos(a) * len * .5, y - 360, ex, ey); g.stroke();
    for (let s = .15; s < 1; s += .06) {
      const t = s, px = (1 - t) * (1 - t) * (x - 5) + 2 * t * (1 - t) * (x - 5 + Math.cos(a) * len * .5) + t * t * ex;
      const py = (1 - t) * (1 - t) * (y - 330) + 2 * t * (1 - t) * (y - 360) + t * t * ey;
      g.strokeStyle = 'rgba(80,125,60,.8)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + 10 * Math.cos(a + 1.9), py + 16); g.moveTo(px, py); g.lineTo(px + 10 * Math.cos(a - 1.9), py + 16); g.stroke();
    }
  }
  terracotta(g, x, y, 48, 52);
  g.restore();
}
function terracotta(g, x, y, w, h) {   // a pot standing at (x, y), w wide at the rim
  const b = w * .7;
  g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [[0, '#8f4a2c'], [.35, '#cc7a4e'], [.6, '#b9653d'], [1, '#7a3c22']]);
  g.beginPath(); g.moveTo(x - w / 2 + 2, y - h + h * .16); g.lineTo(x + w / 2 - 2, y - h + h * .16); g.lineTo(x + b / 2, y); g.lineTo(x - b / 2, y); g.closePath(); g.fill();
  g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [[0, '#9a5232'], [.35, '#dc8a5c'], [1, '#86422a']]);
  rr(g, x - w / 2 - 2, y - h, w + 4, h * .18, 2); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - w / 2 + 1, y - h + h * .18, w - 2, 2);
}

/* ================= The pieces ================= */
function wood(g, x, y, w, h, r, dark) {
  g.fillStyle = lin(g, 0, y, 0, y + h, dark ? [[0, '#8a6342'], [1, '#5d3f27']] : [[0, '#c69a68'], [.5, '#a8784b'], [1, '#7c5332']]);
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(70,40,20,.25)'; g.lineWidth = 1;
  for (let k = 0; k < Math.max(2, h / 4); k++) {
    const yy = y + 2 + r() * (h - 4); g.beginPath(); g.moveTo(x, yy);
    for (let xx = x; xx < x + w; xx += 30) g.quadraticCurveTo(xx + 15, yy + (r() - .5) * 3, xx + 30, yy);
    g.stroke();
  }
  g.fillStyle = 'rgba(255,235,200,.35)'; g.fillRect(x, y, w, 1.5);
  g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(x, y + h - 1.5, w, 1.5);
}
function bracket(g, x, y, dir) {   // a cast-iron scroll bracket under a shelf
  g.strokeStyle = '#3d2c22'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 36); g.stroke();
  g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + dir * 30, y + 4, x + dir * 26, y + 20); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(x + dir * 20, y + 20, 6, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(200,170,140,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x - 1, y + 34); g.stroke();
}
function zinc(g, x, y, w, h) {
  g.fillStyle = lin(g, 0, y, 0, y + h, [[0, '#c9ccc8'], [.4, '#a5aaa6'], [1, '#7d827f']]);
  g.fillRect(x, y, w, h);
}
const PIECE = {
  board(g, p, r) {   // a slatted staging board on timber legs that run down to the floor (or to p.to)
    const x = p.x * C, y = p.y * C, w = p.w * C, fy = (p.to || FLOOR) * C;
    const legs = p.legs ? p.legs.map(lx => lx * C) : [x + 10, x + w - 24];
    for (const lx of legs) {   // square timber legs, darker for being further back
      g.fillStyle = lin(g, lx, 0, lx + 14, 0, [[0, '#5d3f27'], [.4, '#8a6342'], [1, '#4a3220']]); g.fillRect(lx, y + 10, 14, fy - y - 10);
      g.fillStyle = 'rgba(255,235,200,.18)'; g.fillRect(lx + 3, y + 12, 2, fy - y - 14);
    }
    if (legs.length > 1 && fy - y > 120) {   // a cross brace between the outer legs
      const a = legs[0] + 7, b = legs[legs.length - 1] + 7, my = y + Math.min(110, (fy - y) * .55);
      g.strokeStyle = '#5d3f27'; g.lineWidth = 7; g.beginPath(); g.moveTo(a, y + 22); g.lineTo(b, my); g.moveTo(b, y + 22); g.lineTo(a, my); g.stroke();
      g.strokeStyle = 'rgba(255,235,200,.15)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a, y + 21); g.lineTo(b, my - 1); g.stroke();
    }
    g.fillStyle = 'rgba(30,20,10,.28)'; g.fillRect(x + 4, y + 12, w - 4, 6);
    // the slats: three narrow boards seen edge on, with dark gaps between them, on an iron angle rail
    g.fillStyle = '#2e241c'; g.fillRect(x, y + 8, w, 5);
    for (let k = 0; k < 3; k++) { wood(g, x, y + k * 3, w, 3, r, k === 2); }
    g.fillStyle = 'rgba(25,15,8,.55)'; for (let xx = x + 40 + r() * 20; xx < x + w - 10; xx += 70 + r() * 30) g.fillRect(xx, y, 1.5, 9);   // board joints
    g.fillStyle = '#c9a14f'; for (let xx = x + 8; xx < x + w; xx += 48) { g.beginPath(); g.arc(xx, y + 10.5, 1.6, 0, 7); g.fill(); }
  },
  trug(g, p, r) {   // a Sussex trug: broad willow boards in a pale chestnut rim, a tall carrying handle and two little feet
    const x = p.x * C, y = p.y * C, w = p.w * C, h = (p.h || 8) * C, top = y - h;
    const hw = w * .2, hl = x + w / 2 - hw, hr = x + w / 2 + hw, ht = top - h * 1.4;
    const hand = () => { g.beginPath(); g.moveTo(hl - 4, top + 4); g.lineTo(hl - 4, ht + hw); g.arc(x + w / 2, ht + hw, hw + 4, Math.PI, 0); g.lineTo(hr + 4, top + 4); g.lineTo(hr - 3, top + 4); g.lineTo(hr - 3, ht + hw); g.arc(x + w / 2, ht + hw, hw - 3, 0, Math.PI, true); g.lineTo(hl + 3, top + 4); g.closePath(); };
    hand(); g.fillStyle = lin(g, 0, ht, 0, top, [[0, '#f0d29c'], [1, '#c79a62']]); g.fill(); outline(g, 1.6);
    g.fillStyle = 'rgba(90,60,30,.45)'; g.fillRect(x + 8, top + 3, w - 16, h - 8);   // the inside, behind whatever lands in it
    const body = () => { g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top); g.bezierCurveTo(x + w, top + h * .8, x + w * .82, y - 3, x + w * .62, y - 3); g.lineTo(x + w * .38, y - 3); g.bezierCurveTo(x + w * .18, y - 3, x, top + h * .8, x, top); g.closePath(); };
    body(); g.fillStyle = lin(g, 0, top, 0, y, [[0, '#f0d29c'], [.55, '#d9b073'], [1, '#a87c46']]); g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(120,80,40,.55)'; g.lineWidth = 1.4;   // the overlapping boards
    for (let k = 1; k < 4; k++) { const yy = top + h * k / 4; g.beginPath(); g.moveTo(x, yy - 4); g.quadraticCurveTo(x + w / 2, yy + 5, x + w, yy - 4); g.stroke(); }
    g.restore(); body(); outline(g, 1.8);
    rr(g, x - 2, top - 4, w + 4, 8, 4); g.fillStyle = lin(g, 0, top - 4, 0, top + 4, [[0, '#f4d8a4'], [1, '#b88c52']]); g.fill(); outline(g, 1.6);
    g.fillStyle = '#a87c46'; for (const fx of [x + w * .3, x + w * .7 - 8]) { rr(g, fx, y - 4, 8, 6, 2); g.fill(); }
  },
  butt(g, p, r) {   // an oak water butt, cut away at the front so you can see what it holds
    const x = p.x * C, y = p.y * C, w = p.w * C, h = p.h * C, gap = (p.gap || 0) * C, side = p.side || -1;
    g.fillStyle = 'rgba(30,20,10,.3)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 6, 6, 0, 0, 7); g.fill();
    g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#3b2717'], [.5, '#5a3d24'], [1, '#33210f']]); g.fillRect(x + 8, y - h + 4, w - 16, h - 12);   // the inside of the back staves
    g.strokeStyle = 'rgba(20,10,5,.35)'; g.lineWidth = 1; for (let xx = x + 16; xx < x + w - 10; xx += 10) { g.beginPath(); g.moveTo(xx, y - h + 4); g.lineTo(xx, y - 8); g.stroke(); }
    const stave = (sx, top, bot) => { g.fillStyle = lin(g, sx, 0, sx + 12, 0, [[0, '#6e4a2a'], [.45, '#b8875a'], [1, '#5d3f27']]); rr(g, sx, top, 12, bot - top, 3); g.fill(); };
    stave(x, y - h - 4, side < 0 ? y - gap : y); stave(x + w - 12, y - h - 4, side > 0 ? y - gap : y);
    g.fillStyle = lin(g, 0, y - 12, 0, y, [[0, '#9a6d44'], [1, '#5d3f27']]); g.fillRect(x, y - 12, w, 12);
    g.fillStyle = '#2b2622';   // iron hoops on the staves
    for (const hy of [y - h + 6, y - h * .5, y - 10]) { if (side < 0 && hy > y - gap) { g.fillRect(x + w - 14, hy - 3, 16, 6); continue; } g.fillRect(x - 2, hy - 3, 16, 6); g.fillRect(x + w - 14, hy - 3, 16, 6); }
    g.fillStyle = '#8a8580'; g.fillRect(x - 2, y - h - 6, w + 4, 4);
  },
  prop(g, p, r) { PROP[p.kind](g, p.x * C, p.y * C, r, p); },
  shelf(g, p, r) {
    const x = p.x * C, y = p.y * C, w = p.w * C;
    g.fillStyle = 'rgba(30,20,10,.25)'; g.fillRect(x + 4, y + 12, w - 4, 8);
    bracket(g, x + 14, y + 10, 1); bracket(g, x + w - 14, y + 10, -1);
    wood(g, x, y, w, 12, r);
  },
  table(g, p, r) {
    const x = p.x * C, y = p.y * C, w = p.w * C, fy = FLOOR * C;
    g.fillStyle = 'rgba(30,20,10,.3)'; g.fillRect(x + 10, fy - 4, w - 20, 6);
    for (const lx of [x + 16, x + w - 32]) { g.fillStyle = lin(g, lx, 0, lx + 16, 0, [[0, '#7c5332'], [.4, '#a8784b'], [1, '#5d3f27']]); g.fillRect(lx, y + 20, 16, fy - y - 20); }
    wood(g, x + 18, fy - 70, w - 36, 10, r, true);              // lower slatted shelf
    terracotta(g, x + 50, fy - 70, 20, 18); terracotta(g, x + 72, fy - 70, 20, 18); terracotta(g, x + 61, fy - 88, 20, 18);
    wood(g, x - 4, y, w + 8, 20, r);                              // the top
    g.fillStyle = 'rgba(70,40,20,.35)'; for (let k = 1; k < 4; k++) g.fillRect(x - 4 + (w + 8) * k / 4, y + 2, 1.5, 16);
    g.fillStyle = lin(g, 0, y + 20, 0, y + 46, [[0, '#9a6d44'], [1, '#6d4a2e']]); g.fillRect(x + 40, y + 20, w - 80, 26);   // drawer
    g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 1.5; g.strokeRect(x + 44, y + 23, w - 88, 20);
    g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(x + w / 2, y + 33, 4, 0, 7); g.fill();
    g.fillStyle = 'rgba(90,60,30,.5)'; for (let k = 0; k < 18; k++) g.fillRect(x + r() * w, y - 1, 3 + r() * 4, 1.5);   // spilled soil
  },
  grate(g, p) {   // a cast-iron grating: water and feed through, pebbles and compost stay on top
    const x = p.x * C, y = p.y * C, w = p.w * C;
    g.fillStyle = '#2a2523'; rr(g, x - 3, y - 1, w + 6, 10, 2); g.fill();
    g.fillStyle = '#4b4440'; g.fillRect(x - 3, y - 1, w + 6, 2.5);
    for (let xx = x + 4; xx < x + w - 2; xx += 7) { g.fillStyle = 'rgba(235,230,215,.55)'; g.fillRect(xx, y + 2, 3, 5); }
    g.fillStyle = '#6a605a'; g.fillRect(x - 3, y - 1, 5, 10); g.fillRect(x + w - 2, y - 1, 5, 10);
  },
  tray(g, p) {
    const x = p.x * C, y = p.y * C, w = p.w * C, h = (p.h || 6) * C, hole = p.hole;
    g.fillStyle = 'rgba(160,170,170,.25)'; g.fillRect(x + 8, y + 6, w - 16, h - 12);   // inside back wall
    zinc(g, x, y + h - 8, w, 8);
    if (hole) { g.clearRect(0, 0, 0, 0); g.fillStyle = '#2d2a26'; g.fillRect(x + hole[0] * C, y + h - 8, hole[1] * C, 8); }
    zinc(g, x, y, 8, h); zinc(g, x + w - 8, y, 8, h);
    g.fillStyle = '#e3e6e2'; g.fillRect(x - 2, y - 2, 12, 4); g.fillRect(x + w - 10, y - 2, 12, 4);
    g.fillStyle = 'rgba(60,60,60,.5)'; for (const rx of [x + 4, x + w - 4]) for (let ry = y + 8; ry < y + h - 4; ry += 12) { g.beginPath(); g.arc(rx, ry, 1.4, 0, 7); g.fill(); }
  },
  gutter(g, p) {
    const x1 = p.x1 * C, y1 = p.y1 * C + 4, x2 = p.x2 * C, y2 = p.y2 * C + 4;
    g.lineCap = 'butt';
    g.strokeStyle = '#6b3b20'; g.lineWidth = 12; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = '#b8703f'; g.lineWidth = 9; g.beginPath(); g.moveTo(x1, y1 - 1); g.lineTo(x2, y2 - 1); g.stroke();
    g.strokeStyle = 'rgba(255,210,160,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1 - 4); g.lineTo(x2, y2 - 4); g.stroke();
    const ex = p.x2 > p.x1 ? x1 - 6 : x1 + 6;   // end cap at the high end
    if (p.sieve) {   // a perforated zinc stretch that lets water through and carries pebbles on
      const f = xx => y1 + (y2 - y1) * (xx - x1) / (x2 - x1), a = p.sieve[0] * C, b = p.sieve[1] * C;
      g.lineCap = 'butt'; g.strokeStyle = '#7d8582'; g.lineWidth = 11; g.beginPath(); g.moveTo(a, f(a)); g.lineTo(b, f(b)); g.stroke();
      g.strokeStyle = '#b9c0bc'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, f(a) - 4); g.lineTo(b, f(b) - 4); g.stroke();
      g.fillStyle = '#1f2423';
      for (let xx = a + 3; xx < b - 2; xx += 5) for (const dy of [-2, 2]) { g.beginPath(); g.arc(xx + (dy > 0 ? 2.5 : 0), f(xx) + dy, 1.3, 0, 7); g.fill(); }
    }
    if (p.cap !== false) { g.fillStyle = '#8a4f2c'; rr(g, ex - 4, y1 - 26, 8, 32, 3); g.fill(); g.fillStyle = 'rgba(255,210,160,.5)'; g.fillRect(ex - 2, y1 - 24, 2, 28); }
    for (const k of [1, 3]) { const hx = x1 + (x2 - x1) * k / 4, hy = y1 + (y2 - y1) * k / 4; g.lineWidth = 1.4; g.strokeStyle = '#4a3a2c';   // a small brass-black chain hanging from the roof bar
      for (let cy = 150, k2 = 0; cy < hy - 6; cy += 5.5, k2++) { g.beginPath(); g.ellipse(hx, cy + 3, k2 % 2 ? 1.1 : 2.4, 3.2, 0, 0, Math.PI * 2); g.stroke(); } g.fillStyle = '#3d2c22'; g.fillRect(hx - 5, hy - 6, 10, 3); }
  },
  funnel(g, p) {
    const x = p.x * C, y = p.y * C, t = p.top * C, n = p.neck * C, h = p.h * C;
    g.fillStyle = lin(g, x - t, 0, x + t, 0, [[0, '#7a4326'], [.3, '#d08a55'], [.55, '#b8703f'], [1, '#6b3b20']]);
    g.beginPath(); g.moveTo(x - t - 4, y); g.lineTo(x + t + 4, y); g.lineTo(x + n + 6, y + h + 6); g.lineTo(x - n - 6, y + h + 6); g.closePath(); g.fill();
    g.fillStyle = 'rgba(40,25,15,.75)'; g.beginPath(); g.moveTo(x - t + 4, y + 2); g.lineTo(x + t - 4, y + 2); g.lineTo(x + n, y + h + 6); g.lineTo(x - n, y + h + 6); g.closePath(); g.fill();
    g.fillStyle = '#e2a774'; g.fillRect(x - t - 6, y - 3, 2 * t + 12, 5);
  },
  post(g, p) {
    const x = p.x * C, y = p.y * C, w = (p.w || 5) * C, h = p.h * C;
    g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#2d211a'], [.35, '#6a5240'], [.6, '#4a382c'], [1, '#22180f']]);
    g.fillRect(x, y, w, h);
    g.fillStyle = '#3a2b21'; rr(g, x - 5, y - 4, w + 10, 10, 3); g.fill(); rr(g, x - 6, FLOOR * C - 12, w + 12, 12, 3); g.fill();
    g.fillStyle = 'rgba(220,190,150,.25)'; g.fillRect(x + w * .3, y + 8, 2, h - 20);
  },
  wall(g, p, r) {
    const x = p.x * C, y = p.y * C, w = p.w * C, h = p.h * C;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = '#6e3626'; g.fillRect(x, y, w, h);
    for (let yy = y, row = 0; yy < y + h; yy += 16, row++) for (let xx = x - (row % 2) * 16; xx < x + w; xx += 32) {
      const t = r(); g.fillStyle = `rgb(${160 + t * 40 | 0},${78 + t * 24 | 0},${55 + t * 16 | 0})`; g.fillRect(xx + 1.5, yy + 1.5, 29, 13);
    }
    g.restore();
    g.fillStyle = '#cfc4ab'; g.fillRect(x - 3, y - 6, w + 6, 8);
  },
  stake(g, p) {
    const x1 = p.x1 * C, y1 = p.y1 * C + 2, x2 = p.x2 * C, y2 = p.y2 * C + 2;
    g.lineCap = 'round'; g.strokeStyle = '#8a7340'; g.lineWidth = 6; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = '#d4bd7c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x1, y1 - 1); g.lineTo(x2, y2 - 1); g.stroke();
    const n = Math.hypot(x2 - x1, y2 - y1) / 34;
    for (let k = 1; k < n; k++) { const t = k / n; g.fillStyle = '#7a6332'; g.beginPath(); g.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 3.2, 0, 7); g.fill(); }
  },
  spade(g, p) {
    const x1 = p.x1 * C, y1 = p.y1 * C + 4, x2 = p.x2 * C, y2 = p.y2 * C + 4, b = (p.blade || 14) * C;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    g.lineCap = 'round'; g.strokeStyle = '#6e4a2a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = '#b88a5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x1, y1 - 1.5); g.lineTo(x2, y2 - 1.5); g.stroke();
    g.strokeStyle = '#5b3d22'; g.lineWidth = 5; g.beginPath(); g.ellipse(x1 - ux * 12, y1 - uy * 12, 10, 7, Math.atan2(uy, ux), 0, 7); g.stroke();   // D handle
    const ang = Math.atan2(Math.sign(dx || 1) * (y2 - y1) / Math.max(1, Math.abs(dx)), 1);
    g.save(); g.translate(x2, y2); g.rotate(Math.atan2(dy, dx));
    g.fillStyle = lin(g, 0, -12, 0, 12, [[0, '#dfe2e0'], [.5, '#9aa09d'], [1, '#5f6461']]);
    g.beginPath(); g.moveTo(0, -11); g.lineTo(b * .85, -12); g.quadraticCurveTo(b + 4, 0, b * .85, 12); g.lineTo(0, 11); g.closePath(); g.fill();
    g.fillStyle = '#4a4e4c'; g.fillRect(-8, -5, 12, 10);
    g.restore(); void ang;
  },
  fork(g, p) {
    const x = p.x * C, y = p.y * C, w = p.w * C;
    g.fillStyle = '#6e4a2a'; rr(g, x + w, y - 1, 90, 9, 4); g.fill();
    g.fillStyle = '#b88a5a'; g.fillRect(x + w + 6, y, 80, 2.5);
    g.fillStyle = '#4a4e4c'; g.fillRect(x + w - 10, y - 4, 14, 14);
    for (let k = 0; k < 4; k++) {
      const ty = y - 3 + k * 4;
      g.fillStyle = lin(g, 0, ty, 0, ty + 3, [[0, '#e3e6e4'], [1, '#6a6f6c']]);
      g.beginPath(); g.moveTo(x + w - 6, ty); g.lineTo(x + 4, ty + .5); g.lineTo(x, ty + 1.5); g.lineTo(x + 4, ty + 2.6); g.lineTo(x + w - 6, ty + 3); g.fill();
    }
  },
  netting(g, p) {
    if (p.id) return;   // a net on a lever is drawn as it moves
    const x = p.x * C, y = p.y * C, w = p.w * C, h = Math.max(2, p.h || 2) * C;
    g.strokeStyle = 'rgba(46,96,52,.95)'; g.lineWidth = 1.3;
    for (let xx = x; xx <= x + w; xx += 7) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx + 4, y + h); g.stroke(); g.beginPath(); g.moveTo(xx + 4, y); g.lineTo(xx, y + h); g.stroke(); }
    g.strokeStyle = 'rgba(46,96,52,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.stroke();
    // the roll at one end, and a cane at the other
    g.fillStyle = lin(g, 0, y - 10, 0, y + h + 10, [[0, '#6f9a5c'], [.5, '#3f6c3a'], [1, '#274526']]);
    rr(g, x + w - 4, y - 9, 16, h + 18, 7); g.fill();
    g.strokeStyle = 'rgba(200,230,190,.35)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + w - 2 + k * 4, y - 8); g.lineTo(x + w - 2 + k * 4, y + h + 8); g.stroke(); }
    g.fillStyle = '#d4bd7c'; g.fillRect(x - 4, y - 6, 5, h + 12);
  },
  flowerpot(g, p) {
    const x = p.x * C, y = p.y * C, w = 2 * (p.r || 9) * C, h = (p.h || 16) * C;
    g.fillStyle = 'rgba(40,20,10,.55)'; g.beginPath(); g.ellipse(x, y - h + 6, w / 2 - 6, 5, 0, 0, 7); g.fill();
    terracotta(g, x, y, w, h);
  },
  drain(g, p) {
    const x = p.x * C, w = p.w * C, fy = FLOOR * C;
    g.fillStyle = '#1e1a16'; g.fillRect(x, fy, w, SH - fy);
    g.fillStyle = '#4a433b'; for (let xx = x + 3; xx < x + w; xx += 7) g.fillRect(xx, fy, 3, SH - fy);
    g.fillStyle = '#5a5248'; g.fillRect(x - 3, fy - 2, w + 6, 4);
  },
  rose(g, p) {   // a rose bush in a small pot (the aphids on it are drawn as they come and go)
    const x = p.x * C, y = p.y * C;
    g.strokeStyle = '#4a5a2a'; g.lineWidth = 3;
    for (const [a, b, c2, d] of [[0, -14, -20, -46], [0, -14, 18, -50], [0, -14, 2, -58], [0, -14, -30, -32], [0, -14, 28, -34]]) { g.beginPath(); g.moveTo(x + a * C / 4, y + b * C); g.quadraticCurveTo(x + c2, y + d + 20, x + c2 * 1.4, y + d * 1.05); g.stroke(); }
    for (let k = 0; k < 26; k++) { const a = k * 2.4, rr2 = 14 + (k * 7) % 22; g.fillStyle = k % 3 ? '#3f6a2e' : '#56803a'; g.beginPath(); g.ellipse(x + Math.cos(a) * rr2 * 1.3, y - 46 * C / 4 * 4 / 4 - 10 + Math.sin(a) * rr2 * .7 - 26, 7, 4, a, 0, 7); g.fill(); }
    for (const [dx, dy] of [[-22, -70], [18, -78], [2, -92], [-34, -54], [30, -58]]) { g.fillStyle = '#c23a4a'; g.beginPath(); g.arc(x + dx, y + dy, 6, 0, 7); g.fill(); g.fillStyle = '#e06070'; g.beginPath(); g.arc(x + dx - 1, y + dy - 1, 3, 0, 7); g.fill(); }
    terracotta(g, x, y, 16 * C + 4, 14 * C);
  },
  plant(g, p) {
    const r = (p.r || 18) * C, h = (p.h || 28) * C, x = p.x * C, y = p.y * C;
    g.fillStyle = 'rgba(30,20,10,.3)'; g.beginPath(); g.ellipse(x, y + 2, r * 1.2, 7, 0, 0, 7); g.fill();
    if (p.y === 212 && p.saucer !== 0) {   // the saucer that catches splashes
      const sr = ((p.r || 18) + 6) * C;
      g.fillStyle = lin(g, 0, y - 14, 0, y, [[0, '#c9744a'], [.5, '#a8583a'], [1, '#7c3f28']]);
      g.beginPath(); g.moveTo(x - sr, y - 13); g.lineTo(x + sr, y - 13); g.lineTo(x + sr - 6, y); g.lineTo(x - sr + 6, y); g.closePath(); g.fill();
      g.fillStyle = '#d98a5c'; g.fillRect(x - sr, y - 14, 2 * sr, 3);
    }
    // soil inside, then the pot body
    g.fillStyle = '#3b2a1e'; g.beginPath(); g.ellipse(x, y - h + 20, r - 6, 7, 0, 0, 7); g.fill();
    terracotta(g, x, y, 2 * r + 4, h);
    g.fillStyle = 'rgba(255,225,190,.18)'; g.fillRect(x - r * .55, y - h + h * .25, 5, h * .6);
    g.fillStyle = lin(g, 0, y - h + 8, 0, y - h + 22, [[0, '#4a3424'], [1, '#2e2016']]);
    g.beginPath(); g.ellipse(x, y - h + 14, r - 7, 6, 0, 0, 7); g.fill();
  }
};


/* Clutter on the staging: drawn to the footprints in engine.js PROPS (cells), standing on y.
   Each has a dark outline so it still reads at phone size. */
const INK = 'rgba(40,24,12,.85)';
function outline(g, w) { g.strokeStyle = INK; g.lineWidth = w || 2; g.stroke(); }
function claypot(g, x, y, w, h) {   // an upright clay pot with an outline (x is its centre, y its foot)
  const b = w * .68, rim = h * .2;
  g.beginPath(); g.moveTo(x - w / 2 + 3, y - h + rim); g.lineTo(x + w / 2 - 3, y - h + rim); g.lineTo(x + b / 2, y); g.lineTo(x - b / 2, y); g.closePath();
  g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [[0, '#8f4a2c'], [.35, '#d4845a'], [.6, '#bf6a40'], [1, '#7a3c22']]); g.fill(); outline(g, 1.6);
  rr(g, x - w / 2, y - h, w, rim, 2); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [[0, '#9a5232'], [.35, '#e39566'], [1, '#86422a']]); g.fill(); outline(g, 1.6);
}
const PROP = {
  pots(g, x, y) {   // a stack of clay pots nested one inside another, rims showing
    const w = 44;
    claypot(g, x + 24, y, w, 40);
    for (let k = 1; k <= 4; k++) { rr(g, x + 2, y - 40 - k * 9, w, 9, 2); g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#9a5232'], [.35, '#e39566'], [1, '#86422a']]); g.fill(); outline(g, 1.6); }
  },
  seedling(g, x, y) {   // a little pot with a young plant in it
    claypot(g, x + 18, y, 32, 30);
    g.fillStyle = '#3b2a1e'; g.beginPath(); g.ellipse(x + 18, y - 28, 12, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#4f7a2e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 18, y - 29); g.lineTo(x + 18, y - 52); g.stroke();
    for (const [dx, dy, a] of [[-9, -40, -.5], [9, -46, .5], [-7, -54, -.3], [7, -56, .3]]) { g.fillStyle = '#6a9c3c'; g.beginPath(); g.ellipse(x + 18 + dx, y + dy, 9, 4.5, a, 0, 7); g.fill(); outline(g, 1.2); }
  },
  gloves(g, x, y) {   // a pair of leather gardening gloves propped against each other: cuffs down, fingers up
    const glove = (gx, a, col, cuff) => { g.save(); g.translate(gx, y); g.rotate(a);
      g.beginPath(); g.moveTo(-10, 0); g.lineTo(-11, -12);                              // cuff, left side
      g.quadraticCurveTo(-20, -16, -19, -24); g.quadraticCurveTo(-17, -28, -13, -23); g.lineTo(-10, -20);   // thumb
      const tips = [[-8, -36], [-3, -40], [2, -39], [7, -34]];
      g.lineTo(-10, -26); for (const [fx, fy] of tips) { g.lineTo(fx - 2.4, fy + 4); g.arc(fx, fy + 2, 2.6, Math.PI, 0); g.lineTo(fx + 2.4, -26); }
      g.lineTo(10, -14); g.lineTo(11, 0); g.closePath();
      g.fillStyle = col; g.fill(); outline(g, 1.8);
      rr(g, -12, -11, 24, 11, 2); g.fillStyle = cuff; g.fill(); outline(g, 1.4);
      g.strokeStyle = 'rgba(60,30,10,.45)'; g.lineWidth = 1; for (const fx of [-5.5, -.5, 4.5]) { g.beginPath(); g.moveTo(fx, -26); g.lineTo(fx, -18); g.stroke(); }
      g.restore(); };
    glove(x + 16, -.22, '#c98d4e', '#7a8c4a'); glove(x + 32, .2, '#b67a3e', '#6d7f42');
  },
  trowel(g, x, y) {   // a garden trowel lying on the board: pointed steel blade, wooden handle
    g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x + 14, y - 16, x + 44, y - 12); g.lineTo(x + 44, y - 2); g.quadraticCurveTo(x + 14, y + 2, x, y - 6); g.closePath();
    g.fillStyle = lin(g, 0, y - 16, 0, y, [[0, '#eef0ee'], [.5, '#a9aeab'], [1, '#6e7370']]); g.fill(); outline(g, 1.6);
    g.fillStyle = '#4a4e4c'; g.fillRect(x + 44, y - 9, 10, 4);
    rr(g, x + 54, y - 11, 30, 10, 5); g.fillStyle = lin(g, 0, y - 11, 0, y, [[0, '#e0aa70'], [1, '#7a4a26']]); g.fill(); outline(g, 1.6);
  },
  seedtray(g, x, y) {   // a wooden seed tray with a row of seedlings
    for (let k = 0; k < 11; k++) { const sx = x + 8 + k * 8; g.strokeStyle = '#4f7a2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, y - 18); g.lineTo(sx, y - 30); g.stroke();
      g.fillStyle = '#7aa84a'; g.beginPath(); g.ellipse(sx - 4, y - 31, 4.5, 2.4, -.5, 0, 7); g.ellipse(sx + 4, y - 31, 4.5, 2.4, .5, 0, 7); g.fill(); }
    rr(g, x, y - 20, 96, 20, 2); g.fillStyle = lin(g, 0, y - 20, 0, y, [[0, '#c69a68'], [1, '#7c5332']]); g.fill(); outline(g, 1.8);
    g.strokeStyle = 'rgba(60,35,15,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, y - 10); g.lineTo(x + 93, y - 10); g.stroke();
  },
  twine(g, x, y) {   // a ball of garden twine with its end trailing
    g.beginPath(); g.arc(x + 16, y - 16, 16, 0, 7); g.fillStyle = lin(g, x, y - 32, x + 32, y, [[0, '#f0dca8'], [1, '#b0904e']]); g.fill(); outline(g, 1.6);
    g.strokeStyle = 'rgba(120,88,40,.7)'; g.lineWidth = 1.2; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + 16, y - 16, 15, 3 + k * 2, .6 + k * .35, 0, 7); g.stroke(); }
    g.strokeStyle = '#a88a50'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 28, y - 6); g.quadraticCurveTo(x + 40, y - 2, x + 48, y - 1); g.stroke();
  },
  labels(g, x, y) {   // a pot of white plant labels
    for (const [dx, a] of [[-8, -.18], [-2, -.05], [5, .08], [11, .2]]) { g.save(); g.translate(x + 18 + dx, y - 20); g.rotate(a);
      g.beginPath(); g.moveTo(-3, 0); g.lineTo(-3, -30); g.lineTo(0, -34); g.lineTo(3, -30); g.lineTo(3, 0); g.closePath(); g.fillStyle = '#f6f2e6'; g.fill(); outline(g, 1.2); g.restore(); }
    claypot(g, x + 18, y, 34, 26);
  },
  secateurs(g, x, y) {   // secateurs lying shut: curved steel blades, red handles
    g.beginPath(); g.moveTo(x + 2, y - 10); g.quadraticCurveTo(x + 14, y - 16, x + 26, y - 10); g.lineTo(x + 26, y - 4); g.quadraticCurveTo(x + 14, y - 6, x + 2, y - 10); g.closePath();
    g.fillStyle = lin(g, 0, y - 16, 0, y - 4, [[0, '#eef0ee'], [1, '#8a8f8c']]); g.fill(); outline(g, 1.4);
    g.fillStyle = '#4a4e4c'; g.beginPath(); g.arc(x + 27, y - 8, 4.5, 0, 7); g.fill();
    for (const [dy, a] of [[-11, -.08], [-4, .08]]) { g.save(); g.translate(x + 30, y + dy + 3); g.rotate(a); rr(g, 0, -3.5, 34, 7, 3.5); g.fillStyle = '#d0402c'; g.fill(); outline(g, 1.4); g.restore(); }
  }
};

/* ================= Things that move ================= */
function drawVessel(g, v, tick, frac) {
  const geo = G.GEOM[v.kind], x = v.x * C, y = v.y * C, d = v.dir;
  const k = v.tipped === false ? 0 : Math.min(1, (tick + frac - v.tipped) / 14);
  const a = d * geo.ang * (k * k * (3 - 2 * k));
  const px = x + d * geo.pivot * geo.s;
  g.save();
  g.translate(px, y); g.rotate(a); g.translate(-px, -y);
  g.translate(x, y); g.scale(geo.s, geo.s); g.translate(-x, -y);
  VESSEL[v.kind](g, x, y, d, v.amount ? v.left / v.amount : 0, v.mat);
  g.restore();
}
const VESSEL = {
  can(g, x, y, d, full) {   // a galvanised watering can with a long spout and a rose
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(0, 1, 26, 4, 0, 0, 7); g.fill();
    g.strokeStyle = '#7b817d'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(14, -46); g.lineTo(92, -84); g.stroke();
    g.strokeStyle = '#c9cdca'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, -48); g.lineTo(92, -86); g.stroke();
    g.fillStyle = '#8c928e'; g.save(); g.translate(96, -86); g.rotate(-.45); rr(g, -4, -9, 10, 18, 4); g.fill(); g.fillStyle = '#5f6461'; for (let k = -6; k <= 6; k += 3) { g.beginPath(); g.arc(5, k, .9, 0, 7); g.fill(); } g.restore();
    g.fillStyle = lin(g, -24, 0, 24, 0, [[0, '#6e7370'], [.3, '#dfe2df'], [.55, '#aeb3af'], [1, '#666b68']]);
    rr(g, -24, -56, 48, 56, 6); g.fill();
    g.strokeStyle = 'rgba(60,64,62,.6)'; g.lineWidth = 1.5; for (const yy of [-46, -10]) { g.beginPath(); g.moveTo(-24, yy); g.lineTo(24, yy); g.stroke(); }
    g.strokeStyle = '#7b817d'; g.lineWidth = 5; g.beginPath(); g.moveTo(-20, -56); g.quadraticCurveTo(-4, -86, 18, -56); g.stroke();   // top handle
    g.beginPath(); g.moveTo(-24, -48); g.quadraticCurveTo(-42, -30, -24, -12); g.stroke();                                         // back handle
    g.fillStyle = 'rgba(70,130,170,.25)'; g.fillRect(-21, -56 + 46 * (1 - full), 42, 46 * full * 0);
    g.restore();
  },
  jug(g, x, y, d, full) {
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = lin(g, -16, 0, 16, 0, [[0, '#6f4a2b'], [.4, '#e7d6b5'], [1, '#8a6a46']]);
    g.beginPath(); g.moveTo(-14, -40); g.quadraticCurveTo(-20, -18, -14, 0); g.lineTo(14, 0); g.quadraticCurveTo(20, -18, 14, -40); g.lineTo(18, -44); g.lineTo(-14, -44); g.closePath(); g.fill();
    g.strokeStyle = '#7b5a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -36); g.quadraticCurveTo(-30, -24, -15, -10); g.stroke();
    g.restore(); void full;
  },
  bottle(g, x, y, d, full, mat) {   // an amber glass bottle of concentrated feed, or a green one of plant food
    const food = mat === 7, kill = mat === 11, bug = mat === 15;
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(0, 1, 13, 3, 0, 0, 7); g.fill();
    g.fillStyle = bug ? 'rgba(28,70,66,.94)' : kill ? 'rgba(62,30,80,.94)' : food ? 'rgba(52,84,34,.92)' : 'rgba(120,60,10,.92)';
    g.beginPath(); g.moveTo(-12, 0); g.lineTo(-12, -30); g.quadraticCurveTo(-12, -40, -4, -44); g.lineTo(-4, -54); g.lineTo(4, -54); g.lineTo(4, -44); g.quadraticCurveTo(12, -40, 12, -30); g.lineTo(12, 0); g.closePath(); g.fill();
    g.fillStyle = bug ? 'rgba(90,170,160,.85)' : kill ? 'rgba(150,80,175,.85)' : food ? 'rgba(160,184,80,.85)' : 'rgba(214,140,40,.85)'; const lv = -30 * full; g.fillRect(-10, lv, 20, -lv - 2);
    g.fillStyle = 'rgba(255,230,180,.45)'; g.fillRect(-8, -38, 3, 34);
    g.fillStyle = '#efe4c8'; g.fillRect(-11, -26, 22, 14); g.scale(d, 1); g.fillStyle = '#7a3f1a'; g.font = '600 7px Figtree, sans-serif'; g.textAlign = 'center'; g.fillText(bug ? 'BUGS' : kill ? 'WEEDS' : food ? 'FOOD' : 'FEED', 0, -16); if (kill || bug) { g.fillStyle = '#6b1f1f'; g.font = '700 5px Figtree, sans-serif'; g.fillText('POISON', 0, -21); } g.scale(d, 1);
    g.fillStyle = '#b08a5a'; g.fillRect(-4, -59, 8, 6);
    g.restore();
  },
  bucket(g, x, y, d, full) {   // a zinc bucket of pebbles
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(0, 1, 18, 4, 0, 0, 7); g.fill();
    g.strokeStyle = '#555a57'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-20, -38); g.quadraticCurveTo(0, -66, 20, -38); g.stroke();
    if (full > 0) for (let k = 0; k < 9; k++) { g.fillStyle = ['#8f8a80', '#a79f92', '#6f6a62'][k % 3]; g.beginPath(); g.arc(-14 + k * 3.6, -40 + (k % 2) * 2, 4, 0, 7); g.fill(); }
    g.fillStyle = lin(g, -20, 0, 20, 0, [[0, '#6e7370'], [.35, '#d7dad7'], [.6, '#a5aaa6'], [1, '#626764']]);
    g.beginPath(); g.moveTo(-21, -40); g.lineTo(21, -40); g.lineTo(16, 0); g.lineTo(-16, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,64,62,.6)'; g.lineWidth = 1.5; for (const yy of [-34, -6]) { g.beginPath(); g.moveTo(-20, yy); g.lineTo(20, yy); g.stroke(); }
    g.fillStyle = '#e3e6e2'; g.fillRect(-22, -42, 44, 3);
    g.restore();
  },
  sack(g, x, y, d, full) {    // a hessian sack of compost
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(0, 1, 22, 4, 0, 0, 7); g.fill();
    const top = -44 + (1 - full) * 14;
    g.fillStyle = lin(g, -22, 0, 22, 0, [[0, '#7d6440'], [.4, '#c7a874'], [1, '#856b45']]);
    g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-26, top / 2, -14, top); g.quadraticCurveTo(0, top - 6, 14, top); g.quadraticCurveTo(26, top / 2, 20, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(90,65,35,.35)'; g.lineWidth = 1; for (let k = -18; k < 20; k += 3) { g.beginPath(); g.moveTo(k, top + 4); g.lineTo(k * 1.1, -2); g.stroke(); }
    g.fillStyle = '#3b2a1e'; g.beginPath(); g.ellipse(18, top + 6, 5, 3, .4, 0, 7); g.fill();
    g.scale(d, 1); g.fillStyle = '#5a4630'; g.font = '600 8px Figtree, sans-serif'; g.textAlign = 'center'; g.fillText('COMPOST', 0, -16);
    g.restore();
  }
};

// Where a tipping lever is drawn: its pivot (in pixels), its angle from upright and its length.
// It leans away from the thing it holds, and swings over towards it when tapped.
function leverPose(p, now, vessels) {
  const side = p.side || -1, len = 62;
  let k = 0;
  if (p.pulled) { k = Math.min(1, (now - (p.at || 0)) / 350); k = 1 - (1 - k) * (1 - k); }
  return [p.x * C, p.y * C + 18, side * (0.42 - 1.25 * k), len];
}
/* In the glasshouse a sloping pin can be a garden spade or fork, pushed through the staging:
   the blade or tines are the far third, and you pull it out by its D-shaped grip. */
function tool(g, kind, x0, y0, x1, y1, ux, uy) {
  const L = Math.hypot(x1 - x0, y1 - y0), bl = Math.min(64, L * .34), a = Math.atan2(uy, ux);
  g.save(); g.translate(x0, y0); g.rotate(a);
  // the ash shaft
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(bl - 6, 0); g.lineTo(L + 14, 0); g.stroke();
  g.strokeStyle = '#c99a5e'; g.lineWidth = 7; g.beginPath(); g.moveTo(bl - 6, 0); g.lineTo(L + 14, 0); g.stroke();
  g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(bl, -2); g.lineTo(L + 12, -2); g.stroke();
  // the D grip: two cheeks and a crosspiece
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(L + 12, 0); g.lineTo(L + 26, -11); g.lineTo(L + 36, -11); g.lineTo(L + 36, 11); g.lineTo(L + 26, 11); g.closePath(); g.stroke();
  g.strokeStyle = '#d9ab6c'; g.lineWidth = 4; g.stroke();
  // the steel: a socket, then a spade blade or four fork tines
  g.fillStyle = '#5a5f5c'; rr(g, bl - 14, -5, 16, 10, 3); g.fill();
  if (kind === 'fork') {
    g.fillStyle = '#7d827f'; rr(g, bl - 22, -13, 10, 26, 3); g.fill();
    for (const dy of [-10, -3.5, 3.5, 10]) { g.beginPath(); g.moveTo(bl - 20, dy - 2); g.lineTo(-2, dy - .8); g.lineTo(-6, dy + 1); g.lineTo(bl - 20, dy + 2); g.closePath();
      g.fillStyle = lin(g, 0, dy - 2, 0, dy + 2, [[0, '#eef0ee'], [1, '#7d827f']]); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
  } else {
    g.beginPath(); g.moveTo(bl - 14, -12); g.lineTo(4, -13); g.quadraticCurveTo(-6, 0, 4, 13); g.lineTo(bl - 14, 12); g.closePath();
    g.fillStyle = lin(g, 0, -13, 0, 13, [[0, '#eef0ee'], [.5, '#a9aeab'], [1, '#6e7370']]); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bl - 18, -8); g.lineTo(6, -9); g.stroke();
  }
  g.restore();
}
function drawPin(g, p, hover, now) {
  let off = 0, alpha = 1;
  if (p.pulled && !p.holds) { const k = Math.min(1, (now - (p.at || 0)) / 500); if (k >= 1) return; off = k * k * 70; alpha = 1 - k; }
  g.save(); g.globalAlpha = alpha;
  if (hover && !p.pulled) { g.shadowColor = 'rgba(255,225,150,1)'; g.shadowBlur = 16; }
  const rod = (x0, y0, x1, y1, th) => {
    g.lineCap = 'round';
    g.strokeStyle = '#6b4c1a'; g.lineWidth = th + 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = '#d4ad5c'; g.lineWidth = th; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = 'rgba(255,245,200,.85)'; g.lineWidth = th / 3; g.beginPath(); g.moveTo(x0, y0 - th / 4); g.lineTo(x1, y1 - th / 4); g.stroke();
  };
  const ring = (x, y) => {
    g.strokeStyle = '#6b4c1a'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke();
    g.strokeStyle = '#e2bf6e'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,248,210,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 14, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  };
  if (p.holds) {          // a tipping lever: a brass arm on an iron boss, with a red knob to tap
    const [bx, by, ang, len] = leverPose(p, now);
    g.globalAlpha = 1;
    g.fillStyle = '#2f231b'; g.beginPath(); g.arc(bx, by, 9, 0, 7); g.fill();
    g.fillRect(bx - 12, by + 4, 24, 6);
    const kx = bx + Math.sin(ang) * len, ky = by - Math.cos(ang) * len;
    rod(bx, by, kx, ky, 9);
    g.fillStyle = '#5a1712'; g.beginPath(); g.arc(kx, ky, 15, 0, 7); g.fill();
    const kg = g.createRadialGradient(kx - 5, ky - 6, 2, kx, ky, 14);
    kg.addColorStop(0, '#f07a62'); kg.addColorStop(.45, '#c23a28'); kg.addColorStop(1, '#7a1f16');
    g.fillStyle = kg; g.beginPath(); g.arc(kx, ky, 13, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,225,.8)'; g.beginPath(); g.ellipse(kx - 4.5, ky - 5, 4, 2.6, -.6, 0, 7); g.fill();
    g.fillStyle = '#d4ad5c'; g.beginPath(); g.arc(bx, by, 4, 0, 7); g.fill();
  } else if (p.sloped) {   // a sloping pin: slides out along its own line, ring at the (x2, y2) end
    const dx = p.x2 - p.x1, dy = p.y2 - p.y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const x0 = p.x1 * C + ux * off, y0 = p.y1 * C + 4 + uy * off, x1 = p.x2 * C + ux * off, y1 = p.y2 * C + 4 + uy * off;
    if (p.tool) tool(g, p.tool, x0, y0, x1, y1, ux, uy); else { rod(x0, y0, x1, y1, 8); ring(x1 + ux * 15, y1 + uy * 15); }
  } else if (p.vertical) {
    const x = p.x * C + 4, y0 = p.y * C - off * p.end, y1 = (p.y + p.len) * C - off * p.end;
    rod(x, y0, x, y1, 8); ring(x, p.end > 0 ? y1 + 15 : y0 - 15);
  } else {
    const y = p.y * C + 4, x0 = p.x * C + off * p.end, x1 = (p.x + p.len) * C + off * p.end;
    rod(x0, y, x1, y, 8); ring(p.end > 0 ? x1 + 15 : x0 - 15, y);
  }
  g.restore();
}

// Where a flap's red knob hangs while the flap is shut (for tapping).
function flapKnob(f) { return [f.hinge === 'left' ? (f.x + f.w) * C - 6 : f.x * C + 6, f.y * C + 4 + 26]; }
/* ================= Simple machines ================= */
function drawSeesaw(g, s, tick) {
  const k = Math.min(1, (tick - (s.at || 0)) / 12), drop = Math.round(s.len * 0.32);
  const cur = s.flipped ? -s.tilt + 2 * s.tilt * k : s.tilt;   // swing from the old tilt to the new one
  const x = s.x * C, y = s.y * C + 4, L = s.len * C, dy = drop * C * cur;
  // the fulcrum: a cast-iron wedge on a little plinth
  g.fillStyle = '#2f2a27'; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - 14, y + 24); g.lineTo(x + 14, y + 24); g.closePath(); g.fill();
  g.fillStyle = '#4c4540'; g.fillRect(x - 18, y + 22, 36, 6);
  // the plank
  g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, L));   // tilt -1: left end down, right end up
  g.fillStyle = lin(g, 0, -6, 0, 6, [[0, '#d8b07a'], [.5, '#a97a48'], [1, '#6c4a2a']]); rr(g, -L - 4, -6, 2 * L + 8, 12, 3); g.fill();
  g.strokeStyle = 'rgba(70,40,20,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke();
  g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.fillStyle = '#6b4c1a'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill();
  g.restore();
}
function drawPulley(g, u, tick) {
  // the bucket sinks a cell at a time in the engine; glide between those steps so the motion reads smoothly
  const moving = u.done && (u.sunk || 0) < u.drop, pace = u.pace || 40, frac = moving ? ((tick - u.at) % pace) / pace : 0, s = u.done ? (u.sunk || 0) + frac : 0;
  const k = u.done ? s / u.drop : 0;
  const b = u.bucket, by = (b.y + frac) * C, turn = s * C / 13, bx = b.x * C, bw = b.w * C, bh = b.h * C;
  const gate = u.gate, lift = s * Math.max(1, (gate.h + 1) / u.drop);   // the gate rises with the bucket
  const gx = gate.x * C, gy = (gate.y - lift) * C, gw = gate.w * C, gh = gate.h * C;
  const [w1, w2] = u.wheels.map(([x, y]) => [x * C, y * C]);
  // a beam from the roof bar holding the wheels
  g.strokeStyle = '#2f2a27'; g.lineWidth = 6;
  for (const [x, y] of [w1, w2]) { g.beginPath(); g.moveTo(x, Math.min(150, y - 20)); g.lineTo(x, y); g.stroke(); }
  // rope: up from the bucket handle, over both wheels, down to the gate
  const hx = bx + bw / 2, hy = by - bh - 14, tx = gx + gw / 2;
  // a thick hemp rope, dark edge then light core, with twist marks that travel along it as it runs
  const rope = () => { g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, w1[1] - 13); g.lineTo(w2[0] + (tx - w2[0]), w2[1] - 13); g.lineTo(tx, gy); };
  g.lineCap = 'round'; g.strokeStyle = '#3b2a18'; g.lineWidth = 8; rope(); g.stroke();
  g.strokeStyle = '#c9a66b'; g.lineWidth = 5; rope(); g.stroke();
  g.strokeStyle = 'rgba(90,60,30,.7)'; g.lineWidth = 5; g.setLineDash([3, 7]); g.lineDashOffset = -s * C; rope(); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
  for (const [x, y] of [w1, w2]) {
    g.fillStyle = '#3a332e'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill();
    g.strokeStyle = '#8a7a66'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke();
    for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9 * Math.cos(a + turn), y + 9 * Math.sin(a + turn)); g.stroke(); }
    g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
  }
  // the bucket: a zinc pail with a wire handle
  g.strokeStyle = '#555c59'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 6, by - bh + 2); g.quadraticCurveTo(hx, hy - 12, bx + bw - 6, by - bh + 2); g.stroke();
  g.fillStyle = 'rgba(160,170,170,.25)'; g.fillRect(bx + 8, by - bh + 6, bw - 16, bh - 12);
  zinc(g, bx, by - 8, bw, 8); zinc(g, bx, by - bh, 8, bh); zinc(g, bx + bw - 8, by - bh, 8, bh);
  // the gate: a wooden sluice board in iron guides
  g.fillStyle = '#2f2a27'; g.fillRect(gx - 5, gate.y * C - 10, 4, gh + 20); g.fillRect(gx + gw + 1, gate.y * C - 10, 4, gh + 20);
  g.fillStyle = lin(g, gx, 0, gx + gw, 0, [[0, '#7a5530'], [.5, '#b08355'], [1, '#6c4a2a']]); rr(g, gx, gy, gw, gh, 2); g.fill();
  g.strokeStyle = 'rgba(60,35,15,.4)'; g.lineWidth = 1; for (let yy = gy + 8; yy < gy + gh - 2; yy += 10) { g.beginPath(); g.moveTo(gx + 2, yy); g.lineTo(gx + gw - 2, yy); g.stroke(); }
  g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(tx, gy + 4, 3, 0, 7); g.fill();
}

/* Pests and helpers: aphids on leaves, ladybirds in flight, the ladybird box, nets on levers, and paddle wheels. */
function drawCritters(g, w, now) {
  const Mesh = q => q.y * W + q.x;
  const t = w.t, M = G.M;
  if (w.aphids > 0) for (let i = 0; i < t.length; i++) if (t[i] === M.APHID) {
    const x = (i % W) * C + 2, y = ((i / W) | 0) * C + 2;
    g.fillStyle = '#2c3a12'; g.beginPath(); g.ellipse(x, y, 3.8, 3, .4, 0, 7); g.fill();
    g.fillStyle = '#d4ec7a'; g.beginPath(); g.ellipse(x, y, 2.9, 2.2, .4, 0, 7); g.fill();
    g.fillStyle = '#1a2208'; g.beginPath(); g.arc(x + 2, y - 1, .9, 0, 7); g.fill();
  }
  for (const b of w.boxes) {
    const x = b.x * C, y = b.y * C, open = b.open >= 0;
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(x, y + 1, 36, 5, 0, 0, 7); g.fill();
    g.fillStyle = lin(g, x - 32, 0, x + 32, 0, [[0, '#6b4424'], [.5, '#a5743f'], [1, '#5a3a1e']]); g.fillRect(x - 32, y - 40, 64, 40);
    g.strokeStyle = '#3e2814'; g.lineWidth = 2; g.strokeRect(x - 32, y - 40, 64, 40);
    g.fillStyle = 'rgba(20,10,5,.5)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(x + k * 11, y - 33, 1.6, 0, 7); g.fill(); }   // air holes
    g.fillStyle = '#efe4c8'; g.fillRect(x - 26, y - 27, 52, 18); g.fillStyle = '#9a1f22'; g.font = '700 9px Figtree, sans-serif'; g.textAlign = 'center'; g.fillText('LADYBIRDS', x, y - 15);
    g.fillStyle = '#c8202a'; g.beginPath(); g.arc(x, y - 4, 3.5, Math.PI, 0); g.fill();
    g.save(); g.translate(x - 33, y - 40); g.rotate(open ? -1.3 : 0); g.fillStyle = lin(g, 0, -7, 0, 0, [[0, '#8a5a34'], [1, '#5a3a1e']]); g.fillRect(0, -7, 66, 7); g.restore();
  }
  for (const b of w.bugs) {
    if (w.tick < b.start) continue;
    const x = b.x * C + 2, y = b.y * C + 2, fly = !b.dead && !b.full;
    if (b.dead) { g.fillStyle = 'rgba(60,20,20,.6)'; g.beginPath(); g.ellipse(x, y, 4, 2.5, 0, 0, 7); g.fill(); continue; }
    if (fly) { g.fillStyle = 'rgba(230,240,255,.55)'; const f = Math.sin(now / 30 + b.start) * 2; g.beginPath(); g.ellipse(x - 4, y - 3 + f, 4, 2, -.5, 0, 7); g.ellipse(x + 4, y - 3 - f, 4, 2, .5, 0, 7); g.fill(); }
    g.fillStyle = '#c8202a'; g.beginPath(); g.arc(x, y, 4.2, Math.PI, 0); g.lineTo(x + 4.2, y + 1.5); g.lineTo(x - 4.2, y + 1.5); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(x, y - 3.2, 1.8, 0, 7); g.fill(); g.fillRect(x - .3, y - 4, .8, 5.5);
    for (const [dx, dy] of [[-2.2, -1.2], [2.2, -1.2], [-2.6, .6], [2.6, .6]]) { g.beginPath(); g.arc(x + dx, y + dy, .9, 0, 7); g.fill(); }
  }
  for (const n of w.nets) {
    const p = w.level.pieces.find(q => q.type === 'netting' && q.id === n.id && Mesh(q) === n.cells[0]), k0 = n.up < 0 ? 0 : Math.min(1, (w.tick - n.up) / 40), k = n.rolled ? 1 - k0 : k0;
    const x = p.x * C, y = p.y * C, ww = p.w * C, h = Math.max(2, p.h || 2) * C;
    const vertical = h > ww, len = (vertical ? h : ww) * (1 - k);
    g.strokeStyle = 'rgba(46,96,52,.95)'; g.lineWidth = 1.3;
    if (vertical) { for (let yy = y; yy <= y + len; yy += 7) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + ww, yy + 4); g.moveTo(x + ww, yy); g.lineTo(x, yy + 4); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.moveTo(x + ww, y); g.lineTo(x + ww, y + len); g.stroke(); }
    else { for (let xx = x; xx <= x + len; xx += 7) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx + 4, y + h); g.moveTo(xx + 4, y); g.lineTo(xx, y + h); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.moveTo(x, y + h); g.lineTo(x + len, y + h); g.stroke(); }
    g.fillStyle = lin(g, 0, y - 10, 0, y + 20, [[0, '#6f9a5c'], [.5, '#3f6c3a'], [1, '#274526']]);
    if (vertical) { rr(g, x - 8, y - 12 + 0, ww + 16, 14 + k * 4, 6); } else { rr(g, x + len - 4, y - 9, 14 + k * 4, h + 18, 7); }
    g.fill();
  }
  for (const wh of w.wheels) {
    const x = wh.x * C, y = wh.y * C, r = wh.r * C;
    // a drive chain from the wheel's hub to the drum of whatever it drives, its links creeping while it turns
    const sc = w.screws.find(u => u.id === wh.drives), bt = w.belts.find(u => u.id === wh.drives);
    let dx = null, dy = null;
    if (sc) { dx = sc.x2 * C + (sc.x2 > sc.x1 ? 18 : -18); dy = sc.y2 * C - 14; }
    else if (bt) { dx = bt.dir > 0 ? (bt.x + bt.w) * C + 22 : bt.x * C - 22; dy = bt.y * C + 1.5 * C; }
    if (dx !== null) {
      g.save(); g.lineCap = 'round';
      g.strokeStyle = 'rgba(30,22,14,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(dx, dy); g.stroke();
      g.strokeStyle = '#b08a48'; g.lineWidth = 3; g.setLineDash([5, 4]); g.lineDashOffset = -wh.turn * r;
      g.beginPath(); g.moveTo(x, y); g.lineTo(dx, dy); g.stroke(); g.restore();
    }
    g.fillStyle = '#5a3a1e'; g.fillRect(x - 3, y, 6, r + 30);
    g.save(); g.translate(x, y); g.rotate(wh.turn);
    g.strokeStyle = '#7a5030'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = '#9a6a3c'; g.fillRect(r * .3, -3, r * .9, 6); g.fillStyle = '#6b4424'; g.fillRect(r * .95, -6, 4, 12); }
    g.restore(); g.fillStyle = '#c9a14f'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
  }
}
/* The brake weight that drives a screw or belt: an iron weight on a cord round a brass drum, sinking as it runs. */
function driveWeight(g, x, y, k) {
  const wy = y + 18 + k * 90;
  g.strokeStyle = '#3a2e22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 11, y); g.lineTo(x + 11, wy); g.stroke();
  g.fillStyle = lin(g, x - 14, 0, x + 14, 0, [[0, '#8a6a2a'], [.5, '#e2c06a'], [1, '#7a5a20']]); g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
  g.strokeStyle = '#5a4418'; g.lineWidth = 1.5; for (let a = 0; a < 3; a++) { const r = a * 2.1 + k * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 * Math.cos(r), y + 10 * Math.sin(r)); g.stroke(); }
  g.fillStyle = lin(g, x + 3, 0, x + 19, 0, [[0, '#2b2b2b'], [.5, '#5a5a5a'], [1, '#222']]); rr(g, x + 3, wy, 16, 20, 3); g.fill();
  g.fillStyle = '#c9a14f'; g.fillRect(x + 9, wy - 3, 4, 4);
}
/* An Archimedes screw in a glass-windowed copper tube. Its flights turn while the weight runs down, and what it
   has scooped up rides up inside it. */
function drawScrew(g, u, tick) {
  const x1 = u.x1 * C, y1 = u.y1 * C, x2 = u.x2 * C, y2 = u.y2 * C, L = Math.hypot(x2 - x1, y2 - y1), r = (u.r + 1.5) * C;
  const run = u.on >= 0 ? Math.min(1, (tick - u.on) / u.run) : 0, turning = u.on >= 0 && tick - u.on < u.run;
  g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1));
  g.fillStyle = 'rgba(30,20,12,.55)'; g.fillRect(0, -r, L, 2 * r);
  // the flights: slanted blades, sliding along while it turns
  const ph = turning ? ((tick - u.on) * u.speed * C) % 18 : (u.on >= 0 ? (u.run * u.speed * C) % 18 : 0);
  g.strokeStyle = '#c98a4a'; g.lineWidth = 3;
  for (let s = -18 + ph; s < L; s += 18) { if (s < 0) continue; g.beginPath(); g.moveTo(s, -r + 3); g.lineTo(Math.min(L, s + 9), r - 3); g.stroke(); }
  g.fillStyle = '#7a5a3a'; g.fillRect(0, -2, L, 4);   // the shaft
  // what is riding up inside
  for (const b of u.tube) { const col = LIQ[b.m] || (b.m === 8 ? [150, 144, 132] : [70, 50, 34]); g.fillStyle = `rgb(${col})`; g.beginPath(); g.arc(b.d * C, ((b.tone % 7) - 3) * 1.6, 3, 0, 7); g.fill(); }
  // copper casing with a long glass window
  g.strokeStyle = '#a2562c'; g.lineWidth = 7; g.strokeRect(0, -r, L, 2 * r);
  g.fillStyle = 'rgba(220,240,250,.10)'; g.fillRect(4, -r + 4, L - 8, 2 * r - 8);
  g.fillStyle = '#d9a35a'; for (let s = 10; s < L; s += 34) { g.beginPath(); g.arc(s, -r, 2, 0, 7); g.arc(s, r, 2, 0, 7); g.fill(); }
  g.restore();
  // the intake well and the drive at the top
  g.fillStyle = '#6b3a1e'; g.fillRect(x1 - (u.r + 2) * C, y1 + 4, (2 * u.r + 4) * C, 8);
  driveWeight(g, x2 + (x2 > x1 ? 18 : -18), y2 - 14, run);
}
function drawBelt(g, u, tick) {
  const x = u.x * C, y = u.y * C, w = u.w * C, h = 3 * C;
  const run = u.on >= 0 ? Math.min(1, (tick - u.on) / u.run) : 0, off = (u.moved * C * u.dir) % 16;
  g.fillStyle = '#2a2420'; rr(g, x - 6, y - 2, w + 12, h + 4, h / 2 + 2); g.fill();
  g.fillStyle = '#4a3a2c'; g.fillRect(x, y, w, h);
  g.fillStyle = '#6b5640'; for (let s = -16 + ((off % 16) + 16) % 16; s < w; s += 16) if (s >= 0) g.fillRect(x + s, y, 3, h);
  for (const cx of [x, x + w]) { g.fillStyle = lin(g, cx - 7, 0, cx + 7, 0, [[0, '#8a6a2a'], [.5, '#e2c06a'], [1, '#7a5a20']]); g.beginPath(); g.arc(cx, y + h / 2, h / 2 + 2, 0, 7); g.fill(); g.fillStyle = '#3a2e22'; g.beginPath(); g.arc(cx, y + h / 2, 2.5, 0, 7); g.fill(); }
  driveWeight(g, (u.dir > 0 ? x + w + 22 : x - 22), y + h / 2, run);
}
/* A loose wall on a slide, linked by a brass rod to its weighing plate: enough stones on the plate push it aside. */
function drawPush(g, u, tick, w) {
  const k = u.done ? Math.min(1, (tick - u.at) / 24) : 0, wl = u.wall, d = u.pad;
  const off = k * (wl.w + 3) * u.dir * C;
  const x = wl.x * C + off, y = wl.y * C, ww = wl.w * C, hh = wl.h * C;
  // the slot it slides into
  g.fillStyle = 'rgba(20,12,6,.55)'; g.fillRect(Math.min(wl.x, wl.x + (wl.w + 3) * u.dir) * C, y - 4, (wl.w * 2 + 3) * C, 4); g.fillRect(Math.min(wl.x, wl.x + (wl.w + 3) * u.dir) * C, y + hh, (wl.w * 2 + 3) * C, 4);
  g.fillStyle = lin(g, x, 0, x + ww, 0, [[0, '#5a3a1c'], [.5, '#8a5e34'], [1, '#4e3218']]); g.fillRect(x, y, ww, hh);
  g.fillStyle = '#2a2420'; for (let yy = y + 6; yy < y + hh - 4; yy += 22) g.fillRect(x - 1, yy, ww + 2, 5);
  g.fillStyle = '#c9a14f'; for (let yy = y + 8; yy < y + hh - 4; yy += 22) { g.beginPath(); g.arc(x + ww / 2, yy + 1, 2, 0, 7); g.fill(); }
  // the weighing plate and its link rod
  const px = (d.x + d.w / 2) * C, py = (d.y + d.h + 1) * C;
  g.fillStyle = lin(g, 0, py - 4, 0, py + 6, [[0, '#f0d890'], [1, '#7a5a1c']]); rr(g, d.x * C - 2, py - 3, d.w * C + 4, 10, 3); g.fill();
  if (d.lips) for (const [lx, lh] of [[d.x - 2, d.lips[0]], [d.x + d.w, d.lips[1]]]) {   // the pan's brass rim
    g.fillStyle = lin(g, lx * C, 0, lx * C + 8, 0, [[0, '#7a5a1c'], [.5, '#e8cc80'], [1, '#6b4c1a']]); rr(g, lx * C, py - lh * C, 8, lh * C + 4, 3); g.fill(); }
  let n = 0; if (w) for (let yy = d.y; yy < d.y + d.h; yy++) for (let xx = d.x; xx < d.x + d.w; xx++) if (w.t[yy * 320 + xx] === 8) n++;
  const f = u.done ? 1 : Math.min(1, n / u.need);
  // the link rod from the pan to the sluice: bold, outlined, with a brass knuckle at each bend, so it reads on a phone
  const ex = x + (u.dir > 0 ? 0 : ww), ey = y + hh / 2, ry = py + 18;
  const path = () => { g.beginPath(); g.moveTo(px, py + 6); g.lineTo(px, ry); g.lineTo(ex, ry); g.lineTo(ex, ey); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 11; path(); g.stroke();
  g.strokeStyle = '#d8b660'; g.lineWidth = 6; path(); g.stroke();
  g.strokeStyle = 'rgba(255,245,200,.8)'; g.lineWidth = 1.6; g.setLineDash([8, 10]); g.lineDashOffset = -k * 60; path(); g.stroke(); g.setLineDash([]);
  for (const [kx, ky] of [[px, ry], [ex, ry], [ex, ey]]) { g.fillStyle = '#6b4c1a'; g.beginPath(); g.arc(kx, ky, 6, 0, 7); g.fill(); g.fillStyle = '#e8cc80'; g.beginPath(); g.arc(kx, ky, 3.5, 0, 7); g.fill(); }
  // a dial on the pan shows how close it is to pushing (it always works: it counts the pebbles in the pan)
  const R = 14, dx = px, dy = ry;
  g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(dx, dy, R, 0, 7); g.fill(); g.strokeStyle = '#5e4212'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#a8321f'; g.lineWidth = 2.5; g.beginPath(); g.arc(dx, dy, R - 4, Math.PI * 2.1, Math.PI * 2.25); g.stroke();   // the red mark: enough
  g.strokeStyle = '#2a1e10'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(dx, dy); const a = Math.PI * (.75 + 1.5 * f); g.lineTo(dx + Math.cos(a) * (R - 3), dy + Math.sin(a) * (R - 3)); g.stroke();
  g.fillStyle = '#2a1e10'; g.beginPath(); g.arc(dx, dy, 2.5, 0, 7); g.fill();
}

/* A galvanised bin standing over a glasshouse drain: drawn in front of the matter so what falls in vanishes. */
function drawBins(g, level) {
  for (const p of level.pieces) {
    if (p.type !== 'drain') continue;
    const bh = G.binHeight(level, p); if (!bh) continue;
    const x0 = (p.x - 2) * C, x1 = (p.x + p.w + 2) * C, top = (FLOOR - bh) * C, bot = FLOOR * C, ins = 4;
    g.fillStyle = 'rgba(30,24,18,.25)'; g.beginPath(); g.ellipse((x0 + x1) / 2, bot + 2, (x1 - x0) / 2, 5, 0, 0, 7); g.fill();
    g.fillStyle = lin(g, x0, 0, x1, 0, [[0, '#7d827f'], [.3, '#c9ccc8'], [.55, '#e2e4e0'], [1, '#6f7471']]);
    g.beginPath(); g.moveTo(x0, top + 6); g.lineTo(x1, top + 6); g.lineTo(x1 - ins, bot); g.lineTo(x0 + ins, bot); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,74,72,.55)'; g.lineWidth = 2;
    for (const f of [.35, .7]) { const y = top + 6 + (bot - top - 6) * f, d = ins * f; g.beginPath(); g.moveTo(x0 + d, y); g.lineTo(x1 - d, y); g.stroke(); }
    g.fillStyle = lin(g, 0, top, 0, top + 8, [[0, '#eef0ec'], [1, '#8d928f']]); rr(g, x0 - 3, top, x1 - x0 + 6, 8, 3); g.fill();
    g.strokeStyle = '#5c605e'; g.lineWidth = 1.5; rr(g, x0 - 3, top, x1 - x0 + 6, 8, 3); g.stroke();
  }
}

function drawFlap(g, f, hover, now) {
  let k = f.open ? 1 : 0;
  if (f.at) { const t = Math.min(1, (now - f.at) / 320); k = f.open ? t : 1 - t; }
  const left = f.hinge === 'left', len = f.w * C, hx = left ? f.x * C : (f.x + f.w) * C, hy = f.y * C + 4;
  g.save();
  if (hover) { g.shadowColor = 'rgba(255,225,150,1)'; g.shadowBlur = 16; }
  g.translate(hx, hy); g.rotate((left ? 1 : -1) * k * Math.PI / 2 * .97);
  const x0 = left ? 0 : -len;
  g.fillStyle = lin(g, 0, -5, 0, 5, [[0, '#d2a874'], [.5, '#a8784b'], [1, '#6b4a2c']]);
  rr(g, x0, -5, len, 10, 2); g.fill();
  g.strokeStyle = 'rgba(70,40,20,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 4, 0); g.lineTo(x0 + len - 4, 0); g.stroke();
  g.fillStyle = '#c9a14f'; rr(g, left ? 0 : -24, -4, 24, 8, 2); g.fill();
  g.fillStyle = '#7a5a1e'; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill();
  // a brass pull with a red knob hanging from the free end, so the flap is easy to spot and tap
  const fx = left ? len - 6 : -len + 6;
  g.strokeStyle = '#6b4c1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(fx, 4); g.lineTo(fx, 20); g.stroke();
  g.strokeStyle = '#d4ad5c'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, 4); g.lineTo(fx, 20); g.stroke();
  g.fillStyle = '#5a1712'; g.beginPath(); g.arc(fx, 26, 11, 0, 7); g.fill();
  const kg = g.createRadialGradient(fx - 4, 22, 1.5, fx, 26, 10);
  kg.addColorStop(0, '#f07a62'); kg.addColorStop(.45, '#c23a28'); kg.addColorStop(1, '#7a1f16');
  g.fillStyle = kg; g.beginPath(); g.arc(fx, 26, 9.5, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,240,225,.8)'; g.beginPath(); g.ellipse(fx - 3.5, 22.5, 3, 2, -.6, 0, 7); g.fill();
  g.restore();
}

/* ================= The plant: a pelargonium ================= */
function drawPlant(g, w, L, now) {
  const p = w.plant, x = p.x * C, base = (p.y - p.h) * C + 14;
  const tall = p.tall * C, spread = p.spread * C, q = spread / 60;
  const thirst = Math.max(0, 1 - p.water / L.need);
  const bloom = !p.harm && p.water >= L.need ? Math.min(1, p.fed / (L.feed || 30)) : 0;
  const sway = Math.sin(now / 1500) * .02;
  if (p.harm === 'crushed') {
    for (let k = 0; k < 7; k++) leaf(g, x + (k - 3) * 15 * q, base - 6 + Math.abs(k - 3) * 2, 15 * q, (k - 3) * .5, [92, 110, 52], .6);
    g.strokeStyle = '#5c6a32'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 4, base); g.lineTo(x - 40 * q, base - 12); g.moveTo(x + 4, base); g.lineTo(x + 44 * q, base - 8); g.stroke();
    return;
  }
  const scorched = p.harm === 'scorched';
  const col = scorched ? [140, 96, 52] : mix([170, 162, 80], [66, 124, 52], 1 - thirst * .85);
  const droop = scorched ? .8 : thirst;
  // stems, each ending in a flower head
  const stems = [[-.62, .78], [-.18, 1], [.28, .94], [.7, .76]];
  const heads = [];
  for (const [dx, hh] of stems) {
    const tipx = x + dx * spread * (1 + droop * .5) + sway * tall * hh, tipy = base - tall * hh * (1 - droop * .5) + droop * 26;
    g.strokeStyle = `rgb(${col.map(v => v * .72 | 0)})`; g.lineWidth = 4.5 * q; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + dx * 10, base); g.bezierCurveTo(x + dx * spread * .2, base - tall * hh * .5, tipx - dx * 10, tipy + 30 * (1 - droop), tipx, tipy); g.stroke();
    heads.push([tipx, tipy]);
  }
  // round, scalloped leaves with the dark horseshoe band pelargoniums have, back ones darker
  const leaves = [[-1, .18, 20], [.98, .2, 19], [-.7, .36, 21], [.74, .4, 20], [-.32, .22, 22], [.34, .28, 22], [0, .5, 19], [-.45, .58, 17], [.5, .62, 16], [0, .12, 20], [-.85, .05, 17], [.85, .06, 17]];
  leaves.forEach(([lx, ly, sz], k) => {
    const px = x + lx * spread * (1 + droop * .25), py = base - tall * ly * (1 - droop * .45) + droop * 8;
    leaf(g, px, py, sz * q * (1 - droop * .18), lx * (.5 + droop * 1.3) + (k % 3 - 1) * .3, k < 9 ? mix(col, [40, 70, 35], .18) : col, scorched ? .3 : 1);
  });
  // flower heads: closed buds while hungry, opening into red umbels as it is fed
  for (const [tx, ty] of heads) {
    if (bloom > 0) {
      const n = 16, rad0 = (10 + 14 * bloom) * q;
      for (let k = 0; k < n; k++) {
        const a = k * 2.399, d = Math.sqrt((k + .5) / n) * rad0;
        floret(g, tx + Math.cos(a) * d, ty - rad0 * .5 + Math.sin(a) * d * .75, (3 + 4 * bloom) * q, k);
      }
    } else {
      g.strokeStyle = 'rgba(80,100,50,.9)'; g.lineWidth = 1.4;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * .38, l = 13 * q;
        g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * l, ty + Math.sin(a) * l); g.stroke();
        g.fillStyle = scorched ? '#6d4a2a' : '#b4483a'; g.beginPath(); g.ellipse(tx + Math.cos(a) * (l + 2), ty + Math.sin(a) * (l + 2), 2.8 * q, 4 * q, a + Math.PI / 2, 0, 7); g.fill();
      }
    }
  }
}
function leaf(g, x, y, s, rot, col, life) {
  g.save(); g.translate(x, y); g.rotate(rot * .4); g.scale(1, .82);
  g.fillStyle = `rgb(${col.map(v => v | 0)})`;
  g.beginPath();
  for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, rr0 = s * (1 + .09 * Math.sin(a * 7)); g.lineTo(Math.cos(a) * rr0, Math.sin(a) * rr0); }
  g.fill();
  g.strokeStyle = `rgba(${col.map(v => v * .55 | 0)},.55)`; g.lineWidth = s * .22; g.beginPath(); g.arc(0, 0, s * .55, 0, 7); g.stroke();
  g.strokeStyle = `rgba(${col.map(v => Math.min(255, v * 1.35) | 0)},.6)`; g.lineWidth = 1;
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * s * .85, Math.sin(a) * s * .85); g.stroke(); }
  if (life < 1) { g.fillStyle = 'rgba(90,55,25,.55)'; g.beginPath(); g.arc(s * .3, -s * .2, s * .5, 0, 7); g.fill(); }
  g.restore();
}
function floret(g, x, y, s, k) {
  g.fillStyle = k % 3 ? '#d23f2e' : '#e85a40';
  for (let a = 0; a < 5; a++) { const t = a * 1.2566 + k; g.beginPath(); g.ellipse(x + Math.cos(t) * s * .55, y + Math.sin(t) * s * .55, s * .55, s * .4, t, 0, 7); g.fill(); }
  g.fillStyle = '#f6d07a'; g.beginPath(); g.arc(x, y, s * .18, 0, 7); g.fill();
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/* ================= Water, feed and pebbles ================= */
const LIQ = { 5: [96, 156, 205], 6: [212, 38, 30], 7: [78, 170, 66],   // neat feed is bright red; plant food, once dilute enough, is green
  11: [128, 62, 150], 15: [70, 150, 140] };
const isLiq = m => (m >= 5 && m <= 7) || m === 11 || m === 15;
function makeSprites(dpr) {
  const out = { 8: [], 9: [], 10: [], 12: [], 13: [] };
  for (let k = 0; k < 6; k++) {
    const c = document.createElement('canvas'), s = 8 * dpr; c.width = c.height = s; const g = c.getContext('2d'); g.scale(dpr, dpr);
    const t = k / 6, base = [[140, 134, 122], [168, 158, 140], [110, 104, 96], [150, 128, 104], [124, 118, 110], [178, 170, 156]][k];
    g.fillStyle = rad(g, 3, 3, .5, 4.5, [[0, `rgb(${base.map(v => Math.min(255, v + 50))})`], [.6, `rgb(${base})`], [1, `rgb(${base.map(v => v * .6 | 0)})`]]);
    g.beginPath(); g.ellipse(4, 4, 3.6 + t * .4, 3.1, t * 3, 0, 7); g.fill();
    out[8].push(c);
    const d = document.createElement('canvas'); d.width = d.height = s; const h = d.getContext('2d'); h.scale(dpr, dpr);
    h.fillStyle = ['#3b2a1e', '#2f2118', '#4a3524', '#56402a', '#33261b', '#442f20'][k];
    h.beginPath(); h.ellipse(4, 4, 3.4, 2.8, k, 0, 7); h.fill();
    h.fillStyle = 'rgba(160,120,70,.5)'; h.fillRect(2 + k % 3, 3, 1.2, 1.2);
    out[9].push(d);
    const a = document.createElement('canvas'); a.width = a.height = s; const q = a.getContext('2d'); q.scale(dpr, dpr);   // ash: pale grey flakes
    q.fillStyle = ['#8d8a84', '#6f6c68', '#a7a39b', '#57544f', '#9a958c', '#7b7771'][k];
    q.beginPath(); q.moveTo(1, 4 + k % 2); q.lineTo(4, 1); q.lineTo(7, 3 + k % 3); q.lineTo(5, 7); q.lineTo(2, 6.5); q.closePath(); q.fill();
    q.fillStyle = 'rgba(40,30,25,.5)'; q.fillRect(3, 3, 1.5, 1.5);
    out[10].push(a);
    const wd = document.createElement('canvas'); wd.width = wd.height = s; const e = wd.getContext('2d'); e.scale(dpr, dpr);   // weeds: tangled leaf blades
    e.strokeStyle = ['#5c7a2a', '#6f8f30', '#4d6b22', '#7a9a36', '#587826', '#668a2c'][k]; e.lineWidth = 1.6; e.lineCap = 'round';
    e.beginPath(); e.moveTo(1 + k % 3, 8); e.quadraticCurveTo(3, 3, 6 - k % 2, 0.5); e.moveTo(5, 8); e.quadraticCurveTo(6.5, 5, 7.5, 2 + k % 3); e.stroke();
    if (k % 3 === 0) { e.fillStyle = '#e8c63a'; e.beginPath(); e.arc(6, 1.5, 1.4, 0, 7); e.fill(); }   // the odd dandelion flower
    out[12].push(wd);
    const wl = document.createElement('canvas'); wl.width = wl.height = s; const f = wl.getContext('2d'); f.scale(dpr, dpr);   // withering weeds: brown and limp
    f.strokeStyle = ['#7a6232', '#8a7040', '#6a5428', '#94784a', '#705a2e', '#806838'][k]; f.lineWidth = 1.5; f.lineCap = 'round';
    f.beginPath(); f.moveTo(1 + k % 3, 8); f.quadraticCurveTo(4, 5, 7, 6 - k % 2); f.moveTo(5, 8); f.quadraticCurveTo(6, 6, 8, 7); f.stroke();
    out[13].push(wl);
  }
  out.drop = {};
  for (const m of [5, 6, 7, 11, 15]) {
    const c = document.createElement('canvas'), s = 8 * dpr; c.width = c.height = s; const g = c.getContext('2d'); g.scale(dpr, dpr);
    const [R, Gc, B] = LIQ[m];
    g.fillStyle = rad(g, 3.5, 3.5, 0, 3.6, [[0, `rgba(${R + 30},${Gc + 30},${B + 30},.95)`], [.7, `rgba(${R},${Gc},${B},.85)`], [1, `rgba(${R},${Gc},${B},0)`]]);
    g.beginPath(); g.arc(3.5, 3.5, 3.6, 0, 7); g.fill();
    out.drop[m] = c;
  }
  return out;
}
// plant food still touching neat feed is only part-mixed: it shows orange until the feed around it is gone
const MIXING = [228, 124, 34];
const nearFeed = (t, k) => t[k - 1] === 6 || t[k + 1] === 6 || t[k - W] === 6 || t[k + W] === 6;
function drawMatter(g, w, buf, bctx, sprites) {
  const t = w.t, tone = w.tone;
  // liquids: a smooth surface sampled between cell centres, two pixels per cell, then scaled up
  const BW = W * 2, BH = H * 2, img = bctx.createImageData(BW, BH), d = img.data;
  for (let cy = 0; cy < H - 1; cy++) for (let cx = 0; cx < W - 1; cx++) {
    const i = cy * W + cx, a = t[i], b = t[i + 1], c = t[i + W], e = t[i + W + 1];
    const la = isLiq(a), lb = isLiq(b), lc = isLiq(c), le = isLiq(e);
    if (!(la || lb || lc || le)) continue;
    for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
      const fx = sx ? .75 : .25, fy = sy ? .75 : .25;
      const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, we = fx * fy;
      const v = (la ? wa : 0) + (lb ? wb : 0) + (lc ? wc : 0) + (le ? we : 0);
      if (v < .3) continue;
      let R = 0, Gc = 0, B = 0, ws = 0;
      for (const [on, m, ww, k] of [[la, a, wa, i], [lb, b, wb, i + 1], [lc, c, wc, i + W], [le, e, we, i + W + 1]]) if (on) { const col = m === 7 && nearFeed(t, k) ? MIXING : LIQ[m]; R += col[0] * ww; Gc += col[1] * ww; B += col[2] * ww; ws += ww; }
      const sh = (tone[i] - 128) / 128 * 6, rim = v < .6 ? 38 : 0;
      const o = ((cy * 2 + 1 + sy) * BW + cx * 2 + 1 + sx) * 4;
      d[o] = R / ws + sh + rim; d[o + 1] = Gc / ws + sh + rim; d[o + 2] = B / ws + sh + rim;
      d[o + 3] = Math.min(225, (v - .3) / .25 * 225);
    }
  }
  bctx.putImageData(img, 0, 0);
  // every drop also gets a small round body, so thin films and falling streams stay joined up
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = t[y * W + x];
    if (!isLiq(m)) continue;
    g.drawImage(sprites.drop[m], x * C - 1.5, y * C - 1.5, 7, 7);
  }
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(buf, 0, 0, BW, BH, -C / 2, -C / 2, SW, SH);
  // pebbles and compost, each drawn as its own little sprite
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = t[y * W + x];
    if (m < 8 || m === 11 || m >= 14) continue;
    const s = sprites[m][tone[y * W + x] % 6];
    g.drawImage(s, x * C - 2, y * C - 2, 8, 8);
  }
}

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
  g.fillStyle = 'rgba(25,16,6,.35)'; g.fill();
  g.fillStyle = lin(g, x, 0, x + w, 0, [[0, 'rgba(255,214,150,.22)'], [.35, 'rgba(255,236,200,.08)'], [.7, 'rgba(120,80,40,.06)'], [1, 'rgba(255,210,140,.24)']]);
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
function plaque(g, x, y, text) {   // an engraved brass name plate
  g.font = 'italic 19px "IM Fell English", Georgia, serif';
  const w = g.measureText(text).width + 30;
  g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x - w / 2 + 2, y - 13, w, 30, 4); g.fill();
  g.fillStyle = lin(g, 0, y - 15, 0, y + 15, [[0, '#f2d88e'], [.5, '#c9a14f'], [1, '#8a6a24']]); rr(g, x - w / 2, y - 15, w, 30, 4); g.fill();
  g.strokeStyle = '#5e4212'; g.lineWidth = 1.5; rr(g, x - w / 2 + 3, y - 12, w - 6, 24, 3); g.stroke();
  g.fillStyle = '#3a2a10'; g.textAlign = 'center'; g.fillText(text, x, y + 6);
  for (const dx of [-w / 2 + 8, w / 2 - 8]) { g.fillStyle = '#5e4212'; g.beginPath(); g.arc(x + dx, y, 2, 0, 7); g.fill(); }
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
}
/* The hands are drawn live, over the painted face: clocks keep the real time, gauges read how full their chamber is. */
function gaugeHands(g, x, y, R, kind, value, now) {
  g.strokeStyle = '#1e140a'; g.lineCap = 'round';
  const hand = (a, len, wd) => { g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * len, y + Math.sin(a) * R * len); g.stroke(); };
  if (kind === 'clock') {
    const d = new Date(now || Date.now()), m = d.getMinutes() + d.getSeconds() / 60, h = (d.getHours() % 12) + m / 60;
    hand(h / 12 * Math.PI * 2 - Math.PI / 2, .5, 3.5); hand(m / 60 * Math.PI * 2 - Math.PI / 2, .75, 2.5);
    if (R > 30) { g.strokeStyle = '#a8321f'; hand(d.getSeconds() / 60 * Math.PI * 2 - Math.PI / 2, .82, 1.2); }
  } else hand(Math.PI * .75 + Math.max(0, Math.min(1, value)) * Math.PI * 1.5, .75, 2.5);
  g.fillStyle = '#6a4a14'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - R * .35, y - R * .4, R * .35, R * .18, -.6, 0, 7); g.fill();
}
/* Where the gauges go: the big clock on the brass column is the only clock; every other gauge reads one glass
   chamber, and a chamber with no gauge of its own gets a small dial on its frame. */
function gaugeLayout(L) {
  if (L._gauges) return L._gauges;
  const ch = L.pieces.filter(p => p.type === 'chamber'), used = new Set();
  const out = [{ x: (L.spine || 160) * C, y: 66, R: 44, kind: 'clock', spine: true }];
  for (const p of L.pieces) if (p.type === 'gauge') {
    let best = null, bd = 1e9;
    for (const c of ch) { if (used.has(c)) continue; const d = Math.hypot(c.x + c.w / 2 - p.x, c.y + c.h / 2 - p.y); if (d < bd) { bd = d; best = c; } }
    if (best) used.add(best);
    out.push({ x: p.x * C, y: p.y * C, R: (p.r || 7) * C, kind: 'gauge', ch: best });
  }
  for (const c of ch) if (!used.has(c)) out.push({ x: (c.x + 14) * C, y: (c.y + c.h * .3) * C, R: 18, kind: 'gauge', ch: c });
  return (L._gauges = out);
}
function drawGauges(g, w, now) {
  const L = w.level, W = 320;
  if (!w.gauges) {   // the fullest chamber at the start sets full scale
    const count = c => { let n = 0; for (let y = Math.max(0, c.y); y < Math.min(212, c.y + c.h); y++) for (let x = c.x; x < c.x + c.w; x++) if (w.t[y * W + x] >= 5) n++; return n; };
    w.gauges = gaugeLayout(L).map(u => ({ ...u, v: u.ch ? count(u.ch) : 0 }));
    w.gaugeCount = count; w.gaugeScale = Math.max(1, ...w.gauges.filter(u => u.ch).map(u => u.v));
    for (const u of w.gauges) u.v /= w.gaugeScale;
  }
  const fresh = w.tick % 6 === 0;
  for (const u of w.gauges) {
    if (u.ch && fresh) u.target = w.gaugeCount(u.ch) / w.gaugeScale;
    if (u.ch && u.target !== undefined) u.v += (u.target - u.v) * .15;   // the needle swings rather than jumps
    if (!u.spine) gaugeHands(g, u.x, u.y, u.R, u.kind, u.v, now);
  }
  gaugeHands(g, w.gauges[0].x, w.gauges[0].y, w.gauges[0].R, 'clock', 0, now);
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
  // --- the machine's spine: a brass column far behind, topped by a great clock
  const cx = (level.spine || 160) * C;
  g.fillStyle = lin(g, cx - 30, 0, cx + 30, 0, [[0, '#3c2a0e'], [.3, '#a8823a'], [.5, '#e8cc80'], [.7, '#9a7430'], [1, '#3a280c']]);
  g.fillRect(cx - 22, 0, 44, FLOOR * C);
  for (let y = 40; y < FLOOR * C; y += 90) band(g, cx - 28, y, 56, 8);
  // haze so the back sits behind the machine
  g.fillStyle = 'rgba(40,26,10,.5)'; g.fillRect(0, 0, SW, SH);
  gaugeFace(g, cx, 66, 44, r, 'clock');
  // --- pipes and gauges listed by the level (decoration only)
  for (const p of level.pieces) if (p.type === 'pipe') {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); p.pts.forEach(([x, y], k) => k ? g.lineTo(x * C, y * C) : g.moveTo(x * C, y * C)); };
    g.strokeStyle = '#3a1c0c'; g.lineWidth = 20; path(); g.stroke();
    g.strokeStyle = '#b0683a'; g.lineWidth = 16; path(); g.stroke();
    g.strokeStyle = 'rgba(255,210,160,.55)'; g.lineWidth = 4; path(); g.stroke();
    for (const [x, y] of p.pts) { g.fillStyle = '#7a5a1c'; g.beginPath(); g.arc(x * C, y * C, 13, 0, 7); g.fill(); g.fillStyle = '#e2c06e'; g.beginPath(); g.arc(x * C, y * C, 9, 0, 7); g.fill(); }
  }
  // --- glass chambers behind the tanks
  for (const p of level.pieces) if (p.type === 'chamber') domedGlass(g, p.x * C, p.y * C, p.w * C, p.h * C, r);
  for (const u of gaugeLayout(level)) if (!u.spine) gaugeFace(g, u.x, u.y, u.R, r, 'gauge');
  for (const p of level.pieces) if (p.type === 'chamber' && p.label) plaque(g, (p.lx !== undefined ? p.lx : p.x + p.w / 2) * C, p.ly !== undefined ? p.ly * C : (p.y + p.w * .32) * C + 20, p.label);   // lx, ly move the plaque clear of what's inside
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
  if (j.hole) {   // the scorched hole that neat feed burnt through the bottom, with cracks running from it
    const hx = j.hole.x * C, hy = y + h - 4, age = Math.min(1, (w.tick - j.hole.at) / 30);
    g.fillStyle = '#2a1608'; g.beginPath(); g.ellipse(hx, hy, 22, 8, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,70,20,.9)'; g.lineWidth = 4; g.beginPath(); g.ellipse(hx, hy, 27, 11, 0, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(235,245,240,.85)'; g.lineWidth = 1.5; g.beginPath();
    for (const [dx, dy] of [[-48, -30], [-22, -56], [8, -48], [36, -34], [54, -10], [-56, -6]]) { g.moveTo(hx + dx * .3, hy - 3); g.lineTo(hx + dx * age, hy + dy * age); }
    g.stroke();
    if (age < 1) { g.fillStyle = `rgba(200,190,170,${.6 * (1 - age)})`; g.beginPath(); g.arc(hx, hy - 20 - 30 * age, 10 + 16 * age, 0, 7); g.fill(); }   // a puff of smoke
  }
  const c = w.jarCount(), L = w.level;
  // the label: cream card, copperplate lettering, and a fill line for "enough"
  const lw = Math.min(wd - 30, 120), lx = x + (wd - lw) / 2, ly = y + h * .42;
  g.fillStyle = 'rgba(239,230,207,.94)'; rr(g, lx, ly, lw, 34, 3); g.fill();
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; rr(g, lx + 3, ly + 3, lw - 6, 28, 2); g.stroke();
  g.fillStyle = '#3a2c1c'; g.font = 'italic 17px "IM Fell English", Georgia, serif'; g.textAlign = 'center';
  g.fillText(L.makes === 'COMPOST' ? 'Compost' : 'Plant food', lx + lw / 2, ly + 23);
  g.restore();
}

root.GlasshouseArt = { PIECE, PROP, drawCritters, drawScrew, drawBelt, C, SW, SH, paintScene, paintMachine, drawJar, drawGauges, drawPush, drawBins, drawSeesaw, drawPulley, drawVessel, drawPin, leverPose, drawFlap, flapKnob, drawPlant, drawMatter, makeSprites, VESSEL };
})(typeof window !== 'undefined' ? window : globalThis);
