/* Glasshouse engine: the falling-material simulation and the levels.
   No drawing here, so the same file runs in the browser and in the level checker (check-levels.js). */
(function (root) {
'use strict';

/* ---------- Materials ---------- */
const T = { EMPTY: 0, WALL: 1, PIN: 2, TRAP: 3, PLANT: 4, WATER: 5, SOIL: 6, STONE: 7, COMPOST: 8, FERT: 9, FEED: 10 };
const S = 3;                       // each letter of a level map is S x S cells
const solid = t => t >= 1 && t <= 4;
const grain = t => t >= 6 && t <= 9;
const liquid = t => t === 5 || t === 10;
const earthy = t => t === 6 || t === 8;   // soil and compost hold moisture
const CHAR = { '#': T.WALL, 'w': T.WATER, 's': T.SOIL, 'o': T.STONE, 'c': T.COMPOST, 'f': T.FERT };

function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---------- The world ---------- */
function World(level) {
  const map = level.map, cw = map[0].length, ch = map.length, W = cw * S, H = ch * S;
  map.forEach((row, y) => { if (row.length !== cw) throw new Error('Level "' + level.name + '" row ' + y + ' is ' + row.length + ' long, not ' + cw); });
  this.level = level; this.cw = cw; this.ch = ch; this.W = W; this.H = H;
  this.t = new Uint8Array(W * H);      // material
  this.wet = new Uint8Array(W * H);    // moisture in soil / compost: 1 plain, 2 rich (has passed through compost)
  this.tone = new Uint8Array(W * H);   // fixed colour variation that travels with a grain
  this.mv = new Uint32Array(W * H);    // tick a cell last moved, so nothing moves twice
  this.rand = rng(level.seed || 7);
  this.tick = 0; this.quiet = 0;
  this.pins = []; this.traps = [];
  const groups = {};
  let px0 = 1e9, py0 = 1e9, px1 = -1, py1 = -1;
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
    const c = map[cy][cx];
    let type = CHAR[c] || T.EMPTY;
    if (c >= '1' && c <= '9') { type = T.PIN; (groups[c] = groups[c] || []).push([cx, cy]); }
    if (c >= 'A' && c <= 'H') { type = T.TRAP; (groups[c] = groups[c] || []).push([cx, cy]); }
    if (c === 'P') { type = T.PLANT; px0 = Math.min(px0, cx); py0 = Math.min(py0, cy); px1 = Math.max(px1, cx); py1 = Math.max(py1, cy); }
    for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) {
      const i = (cy * S + dy) * W + cx * S + dx;
      this.t[i] = type; this.tone[i] = (this.rand() * 255) | 0;
    }
  }
  for (const k of Object.keys(groups).sort()) {
    const g = groups[k], xs = g.map(p => p[0]), ys = g.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const horiz = x1 - x0 >= y1 - y0;
    const cells = [];
    for (const [cx, cy] of g) for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) cells.push((cy * S + dy) * W + cx * S + dx);
    // The handle (or hinge) sits at the end that is closer to the frame.
    const at = (x, y) => (map[y] || '')[x];
    let end;
    if (horiz) end = at(x0 - 1, y0) === '#' && (at(x1 + 1, y0) !== '#' || x0 <= cw - 1 - x1) ? -1 : 1;
    else end = at(x0, y0 - 1) === '#' && (at(x0, y1 + 1) !== '#' || y0 <= ch - 1 - y1) ? -1 : 1;
    const item = { id: k, cells, x0, y0, x1, y1, horiz, end };
    if (k >= 'A') { item.open = false; this.traps.push(item); } else { item.pulled = false; this.pins.push(item); }
  }
  if (px1 < 0) throw new Error('Level "' + level.name + '" has no plant');
  this.plantBox = { x0: px0, y0: py0, x1: px1, y1: py1 };
  // Cells that touch the plant: anything here reaches it.
  const touch = new Set();
  for (let y = py0 * S; y < (py1 + 1) * S; y++) for (let x = px0 * S; x < (px1 + 1) * S; x++) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < W && ny >= 0 && this.t[ny * W + nx] !== T.PLANT) touch.add(ny * W + nx);
    }
  }
  this.touch = [...touch];
  this.plant = { water: 0, fed: 0, harm: null };
  this.lost = 0;
  this.totalWater = 0;
  for (let i = 0; i < W * H; i++) if (this.t[i] === T.WATER) this.totalWater++;
}

World.prototype.pull = function (id) {
  const p = this.pins.find(p => p.id === id);
  if (!p || p.pulled) return false;
  p.pulled = true;
  for (const i of p.cells) this.t[i] = T.EMPTY;
  this.quiet = 0;
  return true;
};

// Trapdoors swing open, and close again only if nothing is in the way.
World.prototype.toggle = function (id) {
  const d = this.traps.find(d => d.id === id);
  if (!d) return false;
  if (!d.open) { d.open = true; for (const i of d.cells) this.t[i] = T.EMPTY; this.quiet = 0; return true; }
  if (d.cells.some(i => this.t[i] !== T.EMPTY)) return false;
  d.open = false; for (const i of d.cells) this.t[i] = T.TRAP; this.quiet = 0; return true;
};

World.prototype.step = function () {
  const W = this.W, H = this.H, t = this.t, wet = this.wet, tone = this.tone, mv = this.mv, r = this.rand;
  const tk = ++this.tick;
  let act = 0;
  const move = (a, b) => {   // move or swap the contents of cells a and b
    const ta = t[a], wa = wet[a], na = tone[a];
    t[a] = t[b]; wet[a] = wet[b]; tone[a] = tone[b];
    t[b] = ta; wet[b] = wa; tone[b] = na;
    mv[a] = tk; mv[b] = tk; act++;
  };
  const drop = a => { if (liquid(t[a])) this.lost++; t[a] = T.EMPTY; wet[a] = 0; act++; };
  const flip = tk & 1;
  for (let y = H - 1; y >= 0; y--) {
    for (let k = 0; k < W; k++) {
      const x = flip ? k : W - 1 - k, i = y * W + x, m = t[i];
      if (m < 5 || mv[i] === tk) continue;
      if (y === H - 1) { drop(i); continue; }             // fell out through the floor
      const b = i + W, tb = t[b];
      if (grain(m)) {
        if (tb === T.EMPTY || liquid(tb)) { move(i, b); continue; }
        const d = r() < 0.5 ? -1 : 1;
        for (const s of [d, -d]) {
          const nx = x + s;
          if (nx < 0 || nx >= W) continue;
          const side = t[i + s], diag = t[b + s];
          if (!solid(side) && !grain(side) && (diag === T.EMPTY || liquid(diag))) { move(i, b + s); break; }
        }
      } else {          // liquid
        if (tb === T.EMPTY) { move(i, b); continue; }
        const d = r() < 0.5 ? -1 : 1;
        let done = false;
        for (const s of [d, -d]) {
          const nx = x + s;
          if (nx < 0 || nx >= W) continue;
          if (t[i + s] === T.EMPTY && t[b + s] === T.EMPTY) { move(i, b + s); done = true; break; }
        }
        if (done) continue;
        // Flow sideways towards somewhere lower.
        let best = 0;
        for (const s of [d, -d]) {
          for (let n = 1; n <= 24; n++) {
            const nx = x + s * n;
            if (nx < 0 || nx >= W || t[y * W + nx] !== T.EMPTY) break;
            if (t[(y + 1) * W + nx] === T.EMPTY) { if (!best || n < Math.abs(best)) best = s * n; break; }
          }
        }
        if (best) { const s = Math.sign(best), n = Math.min(Math.abs(best), 2); move(i, i + s * n); continue; }
        // otherwise it wanders along the surface, so pools level out and films spread
        const s = r() < 0.5 ? -1 : 1, nx = x + s;
        if (nx >= 0 && nx < W && t[i + s] === T.EMPTY) { move(i, i + s); act--; }
      }
    }
  }
  // Reactions
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, m = t[i];
    if (m === T.FERT) {
      for (const j of [i - W, i + W, x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1]) {
        if (j < 0 || j >= W * H) continue;
        if (liquid(t[j])) { t[i] = T.FEED; if (t[j] === T.WATER) t[j] = T.FEED; act++; break; }
        if (t[j] === T.SOIL || t[j] === T.COMPOST) { t[i] = T.COMPOST; t[j] = T.COMPOST; wet[i] = wet[j]; act++; break; }   // mixed into soil, it rots down to compost
      }
    } else if (liquid(m)) {
      for (const j of [i + W, x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W]) {   // soaks into dry soil or compost
        if (j < 0 || j >= W * H) continue;
        if (earthy(t[j]) && !wet[j]) { wet[j] = m === T.FEED || t[j] === T.COMPOST ? 2 : 1; t[i] = T.EMPTY; act++; break; }
      }
    } else if (earthy(m) && wet[i] && mv[i] !== tk) {
      // moisture seeps down through soil, straight or slantwise, never back up
      const d = r() < 0.5 ? -1 : 1;
      for (const j of [i + W, x + d >= 0 && x + d < W ? i + W + d : -1, x - d >= 0 && x - d < W ? i + W - d : -1]) {
        if (j < 0 || j >= W * H) continue;
        if (earthy(t[j]) && !wet[j]) { wet[j] = t[i] === T.COMPOST || t[j] === T.COMPOST ? 2 : wet[i]; wet[i] = 0; mv[j] = tk; act++; break; }
      }
    }
  }
  // The plant
  const p = this.plant;
  if (!p.harm) for (const i of this.touch) {
    const m = t[i];
    if (m === T.STONE) { p.harm = 'crushed'; act++; break; }
    if (m === T.FERT) { p.harm = 'scorched'; act++; break; }
    if (m === T.WATER) { t[i] = T.EMPTY; p.water++; act++; }
    else if (m === T.FEED) { t[i] = T.EMPTY; p.water++; p.fed++; act++; }
    else if (earthy(m)) {
      if (m === T.COMPOST && !wet[i] && p.fed < 1) { p.fed = 1; act++; }
      if (wet[i]) { if (wet[i] === 2 || m === T.COMPOST) p.fed++; wet[i] = 0; p.water++; act++; }
    }
  }
  this.quiet = act ? 0 : this.quiet + 1;
  return act;
};

// Settled: nothing has fallen, reacted or been drunk for a while (surface ripples don't count).
World.prototype.settled = function () { return this.quiet >= 60; };
World.prototype.settle = function (max) { for (let n = 0; n < (max || 4000) && !this.settled(); n++) this.step(); return this.settled(); };
World.prototype.pinsLeft = function () { return this.pins.filter(p => !p.pulled).length; };

/* Leaves: one for saving the plant (watered, unharmed), one for watering it well, one for a bloom (fed). */
World.prototype.result = function () {
  const L = this.level, p = this.plant;
  if (p.harm) return { state: 'lost', leaves: 0 };
  if (p.water < L.need) return { state: 'thirsty', leaves: 0 };
  const leaves = 1 + (p.water >= L.well ? 1 : 0) + (p.fed >= 1 ? 1 : 0);
  return { state: 'saved', leaves };
};



root.Glasshouse = { T, S, World, LEVELS: [], solid, grain, liquid, earthy };
})(typeof window !== 'undefined' ? window : globalThis);
