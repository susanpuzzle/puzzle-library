/* Glasshouse engine: the falling-material simulation and the greenhouse pieces.
   No drawing here, so the same file runs in the browser and in the level checker (check-levels.js).
   The world is a grid of small cells, 320 wide and 220 tall (one cell is 4 pixels on screen).
   Scenery such as shelves, tables, trays and gutters is solid; water, plant feed and pebbles move
   through the empty cells. Gratings let liquids through but stop pebbles and compost; a bed of pebbles
   on a grating or in a flowerpot lets water through but keeps back the feed.
   Seesaws tip when their raised end is loaded, and a pulley's bucket sinks and lifts a gate when heavy. */
(function (root) {
'use strict';

const W = 320, H = 220;
const M = { EMPTY: 0, SOLID: 1, PIN: 2, FLAP: 3, POT: 4, WATER: 5, FEED: 6, FOOD: 7, STONE: 8, COMPOST: 9, ASH: 10, WEEDKILLER: 11, WEED: 12, WILT: 13, APHID: 14, INSECTICIDE: 15 };
const solid = m => m >= 1 && m <= 4;
const liquid = m => (m >= 5 && m <= 7) || m === 11 || m === 15;   // water, neat feed, plant food, weedkiller, insecticide
const grain = m => m >= 8 && m <= 10;                  // pebbles, compost, ash
const rooted = m => m >= 12 && m <= 14;               // weeds and aphids stay where they are
const FLOOR = H - 8;          // top of the stone floor
const VESSELS = ['can', 'bottle', 'bucket', 'sack', 'jug'];
/* How each vessel tips, in screen pixels before scaling: it rocks over its front foot (pivot) by ang radians,
   and pours from tip. The drawing in art.js uses the same numbers, so the stream leaves the real spout. */
const GEOM = {
  can:    { s: 1.5, pivot: 22, tip: [98, -88], ang: 0.8 },
  jug:    { s: 1.4, pivot: 14, tip: [18, -44], ang: 1.5 },
  bottle: { s: 1.4, pivot: 12, tip: [0, -58], ang: 1.75 },
  bucket: { s: 1.4, pivot: 17, tip: [21, -40], ang: 1.55 },
  sack:   { s: 1.5, pivot: 20, tip: [16, -42], ang: 1.45 }
};
function spoutOf(v) {
  const g = GEOM[v.kind], d = v.dir, px = v.x * 4 + d * g.pivot * g.s, py = v.y * 4;
  const cx = d * g.tip[0] * g.s - d * g.pivot * g.s, cy = g.tip[1] * g.s, a = d * g.ang;
  const x = px + cx * Math.cos(a) - cy * Math.sin(a), y = py + cx * Math.sin(a) + cy * Math.cos(a);
  return [Math.round(x / 4), Math.round(y / 4) + 1];
}

function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---------- Shapes, in cells ---------- */
const Shapes = {
  rect(x, y, w, h) { const out = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([x + i, y + j]); return out; },
  line(x1, y1, x2, y2, t) {   // a sloping line t cells thick, like a gutter, cane or spade handle
    const out = [], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x1 + (x2 - x1) * k / n), y = Math.round(y1 + (y2 - y1) * k / n);
      for (let j = 0; j < t; j++) out.push([x, y + j]);
    }
    return out;
  },
  pot(x, y, r, h) {           // a flowerpot standing at (x, y): wall cells, and the open inside
    const wall = [], inside = [];
    for (let j = 0; j < h; j++) {
      const half = Math.round(r - (j / h) * r * 0.3), yy = y - h + j;
      for (let i = -half; i <= half; i++) (Math.abs(i) >= half - 1 ? wall : inside).push([x + i, yy]);
    }
    const bottom = Math.round(r * 0.7);
    for (let i = -bottom; i <= bottom; i++) wall.push([x + i, y]);
    for (let i = -r - 2; i <= r + 2; i++) if (Math.abs(i) >= r - 1) wall.push([x + i, y - h], [x + i, y - h + 1]);   // rim
    return { wall, inside };
  }
};

/* Clutter on the staging, in cells: each stands on its y and is solid (it blocks and divides, nothing more). */
const PROPS = { pots: { w: 12, h: 21 }, seedling: { w: 9, h: 8 }, gloves: { w: 12, h: 8 }, trowel: { w: 21, h: 3 }, seedtray: { w: 24, h: 5 }, twine: { w: 8, h: 8 }, labels: { w: 9, h: 7 }, secateurs: { w: 16, h: 4 } };

/* What the solid pieces occupy. p is the piece from the level. */
const Pieces = {
  shelf: p => Shapes.rect(p.x, p.y, p.w, 3),
  table: p => [...Shapes.rect(p.x, p.y, p.w, 5), ...Shapes.rect(p.x + 4, p.y + 5, 4, FLOOR - p.y - 5), ...Shapes.rect(p.x + p.w - 8, p.y + 5, 4, FLOOR - p.y - 5)],
  tray: p => {   // a watering tray or trough: two ends and a bottom, with an optional hole
    const h = p.h || 6, hole = p.hole || [0, 0];
    return [...Shapes.rect(p.x, p.y, 2, h), ...Shapes.rect(p.x + p.w - 2, p.y, 2, h),
      ...Shapes.rect(p.x, p.y + h - 2, p.w, 2).filter(([x]) => !(x >= p.x + hole[0] && x < p.x + hole[0] + hole[1]))];
  },
  gutter: p => [...Shapes.line(p.x1, p.y1, p.x2, p.y2, 2), ...(p.cap === false ? [] : Shapes.rect(p.x2 > p.x1 ? p.x1 - 2 : p.x1 + 1, p.y1 - 6, 2, 8))],
  funnel: p => {   // two sloping copper sides, thick enough that nothing slips between the steps
    const out = [];
    for (const [x, y] of [...Shapes.line(p.x - p.top, p.y, p.x - p.neck - 1, p.y + p.h, 2), ...Shapes.line(p.x + p.top, p.y, p.x + p.neck + 1, p.y + p.h, 2)])
      out.push([x, y], [x + (x < p.x ? -1 : 1), y]);
    return out;
  },
  post: p => Shapes.rect(p.x, p.y, p.w || 5, p.h),
  // the fertiliser machine: riveted copper plates, sloping chutes, and the glass jar that collects what is made
  plate: p => Shapes.rect(p.x, p.y, p.w, p.h),
  chute: p => Shapes.line(p.x1, p.y1, p.x2, p.y2, p.t || 3),
  jar: p => [...Shapes.rect(p.x, p.y, 2, p.h), ...Shapes.rect(p.x + p.w - 2, p.y, 2, p.h), ...Shapes.rect(p.x, p.y + p.h - 2, p.w, 2)],
  wall: p => Shapes.rect(p.x, p.y, p.w, p.h),
  stake: p => Shapes.line(p.x1, p.y1, p.x2, p.y2, 1),
  spade: p => [...Shapes.line(p.x1, p.y1, p.x2, p.y2, 2), ...Shapes.line(p.x2, p.y2, p.x2 + (p.blade || 14) * Math.sign(p.x2 - p.x1 || 1), p.y2 + Math.round((p.blade || 14) * (p.y2 - p.y1) / Math.max(1, Math.abs(p.x2 - p.x1))), 3)],
  rose: p => Shapes.pot(p.x, p.y, 8, 14).wall.concat(Shapes.pot(p.x, p.y, 8, 14).inside),
  // tiered staging: slatted boards on timber legs (the legs are only scenery), and the clutter left on them
  board: p => Shapes.rect(p.x, p.y, p.w, 3),
  trug: p => {   // a shallow wooden trug: catches whatever lands in it
    const h = p.h || 8;
    return [...Shapes.rect(p.x, p.y - h, 2, h), ...Shapes.rect(p.x + p.w - 2, p.y - h, 2, h), ...Shapes.rect(p.x + 1, p.y - 2, p.w - 2, 2)];
  },
  butt: p => {   // an oak water butt: thick staves and a base, open at the top; its sluice (a push wall) fills the gap low in one side
    const gap = p.gap || 0, side = p.side || -1;
    const lx = p.x, rx = p.x + p.w - 3, top = p.y - p.h;
    return [...Shapes.rect(lx, top, 3, p.h - (side < 0 ? gap : 0)), ...Shapes.rect(rx, top, 3, p.h - (side > 0 ? gap : 0)), ...Shapes.rect(p.x, p.y - 3, p.w, 3)];
  },
  prop: p => Shapes.rect(p.x, p.y - PROPS[p.kind].h, PROPS[p.kind].w, PROPS[p.kind].h),
  flowerpot: p => Shapes.pot(p.x, p.y, p.r || 9, p.h || 16).wall.filter(([x, y]) => !(y === p.y && Math.abs(x - p.x) <= ((p.hole || 3) >> 1)))
};
// Pieces that are a mesh: liquids pass, pebbles and compost don't.
const Mesh = {
  netting: p => Shapes.rect(p.x, p.y, p.w, p.h || 2),
  fork: p => Shapes.rect(p.x, p.y, p.w, 2),
  grate: p => Shapes.rect(p.x, p.y, p.w, 2),
  flowerpot: p => Shapes.rect(p.x - ((p.hole || 3) >> 1), p.y, p.hole || 3, 1),   // the drainage hole
  gutter: p => p.sieve ? Shapes.line(p.x1, p.y1, p.x2, p.y2, 2).filter(([x]) => x >= p.sieve[0] && x < p.sieve[1]) : []   // a perforated stretch
};

function World(level) {
  this.level = level;
  this.t = new Uint8Array(W * H);       // material in each cell
  this.net = new Uint8Array(W * H);     // 1 where netting stops pebbles
  this.tone = new Uint8Array(W * H);    // a fixed shade that travels with each drop or pebble
  this.mv = new Uint32Array(W * H);     // last tick a cell moved, so nothing moves twice
  this.rand = rng(level.seed || 11);
  this.tick = 0; this.quiet = 0; this.drained = 0;
  this.pins = []; this.flaps = []; this.vessels = []; this.seesaws = []; this.pulleys = []; this.pushers = []; this.screws = []; this.belts = []; this.bugs = []; this.boxes = []; this.nets = []; this.wheels = [];
  this.plant = { water: 0, fed: 0, harm: null };
  const put = (cells, m) => { for (const [x, y] of cells) if (x >= 0 && x < W && y >= 0 && y < H) this.t[y * W + x] = m; };
  put(Shapes.rect(0, FLOOR, W, H - FLOOR), M.SOLID);
  put(Shapes.rect(0, 0, 2, H), M.SOLID); put(Shapes.rect(W - 2, 0, 2, H), M.SOLID);
  let pot = null;
  for (const p of level.pieces) {
    if (p.type === 'drain') {
      // in the glasshouse a drain has a zinc bin over it, so whatever goes down it, pebbles too, drops neatly out of sight
      const bh = binHeight(level, p);
      put(Shapes.rect(p.x, FLOOR, p.w, H - FLOOR), M.EMPTY); if (!bh) for (const [x, y] of Shapes.rect(p.x, FLOOR, p.w, 1)) this.net[y * W + x] = 1;
      if (bh) { put(Shapes.rect(p.x - 2, FLOOR - bh, 2, bh), M.SOLID); put(Shapes.rect(p.x + p.w, FLOOR - bh, 2, bh), M.SOLID); }
    }
    else if (p.type === 'plant') pot = p;
    else if (Pieces[p.type]) put(Pieces[p.type](p), M.SOLID);
    if (Mesh[p.type]) for (const [x, y] of Mesh[p.type](p)) { this.net[y * W + x] = 1; if (this.t[y * W + x] === M.SOLID && p.type !== 'flowerpot') this.t[y * W + x] = M.EMPTY; }
  }
  this.machine = level.kind === 'machine';
  if (this.machine) {   // a machine level: what lands in the jar is counted instead of a plant
    const j = level.pieces.find(p => p.type === 'jar');
    if (!j) throw new Error('Machine level "' + level.name + '" has no jar');
    this.jar = { ...j, cells: Shapes.rect(j.x + 2, j.y - 6, j.w - 4, j.h - 2 + 6).map(([x, y]) => y * W + x), neat: 0 };
    this.jarMask = new Uint8Array(W * H); for (const i of this.jar.cells) this.jarMask[i] = 1;
    // the jar's glass: neat feed that touches it bare burns a hole through the bottom, and the jar leaks
    this.jarGlass = new Uint8Array(W * H); for (const [x, y] of Pieces.jar(j)) this.jarGlass[y * W + x] = 1;
    this.mouth = []; this.leaf = []; this.saucer = [];
  } else if (!pot) throw new Error('Level "' + level.name + '" has no plant');
  if (pot) {   // the plant in its pot: the soil surface takes in whatever lands on it; the foliage is fragile
    const r = pot.r || 18, h = pot.h || 28, shape = Shapes.pot(pot.x, pot.y, r, h);
    put(shape.wall, M.POT);
    const soil = pot.y - h + 5;
    put(shape.inside.filter(([, y]) => y >= soil), M.POT);
    this.mouth = shape.inside.filter(([, y]) => y < soil).map(([x, y]) => y * W + x);
    const tall = pot.tall || 46, spread = pot.spread || 22, top = pot.y - h - tall;
    this.leaf = [];
    for (let y = top; y < pot.y - h - 1; y++) {
      const s = Math.round(spread * Math.sin(Math.PI * Math.min(1, (y - top) / tall * 1.15)) + 2);
      for (let x = pot.x - s; x <= pot.x + s; x++) this.leaf.push(y * W + x);
    }
    // a saucer under the pot: whatever splashes off the rim is caught and soaks up into the pot
    this.saucer = [];
    if (pot.y === FLOOR && pot.saucer !== 0) {
      const sr = r + 5;
      put([[pot.x - sr - 1, FLOOR - 1], [pot.x - sr - 1, FLOOR - 2], [pot.x - sr - 1, FLOOR - 3], [pot.x + sr, FLOOR - 1], [pot.x + sr, FLOOR - 2], [pot.x + sr, FLOOR - 3]], M.SOLID);
      for (let y = FLOOR - 3; y < FLOOR; y++) for (let x = pot.x - sr; x < pot.x + sr; x++) if (this.t[y * W + x] === M.EMPTY) this.saucer.push(y * W + x);
    }
    if (pot.aphids) {   // aphids feeding on the plant's leaves
      let k = 0;
      for (const i of this.leaf) { const x = i % W, y = (i / W) | 0; if (y > top + 6 && ((x * 13 + y * 7) % 11 === 0) && k < pot.aphids) { this.t[i] = M.APHID; k++; } }
    }
    Object.assign(this.plant, { x: pot.x, y: pot.y, r, h, tall, spread });
  }
  for (const p of level.pieces) {
    if (p.type === 'flowerpot' && p.fill) {   // a pot filled with pebbles (or compost) up to just below the rim, or fillH cells deep
      const sh = Shapes.pot(p.x, p.y, p.r || 9, p.h || 16);
      for (const [x, y] of sh.inside) { const i = y * W + x; if (y > p.y - (p.fillH || (p.h || 16) - 1) && this.t[i] === M.EMPTY) this.t[i] = M[p.fill]; }
    }
    if (p.type === 'fill') {
      for (const [x, y] of Shapes.rect(p.x, p.y, p.w, p.h)) { const i = y * W + x; if (this.t[i] === M.EMPTY) this.t[i] = M[p.mat]; }
    } else if (p.type === 'pin' && p.x2 !== undefined) {   // a sloping pin from (x1, y1) to (x2, y2), pulled out towards its ring end
      const cells = Shapes.line(p.x1, p.y1, p.x2, p.y2, 2).map(([x, y]) => y * W + x);
      for (const i of cells) this.t[i] = M.PIN;
      this.pins.push({ id: p.id, tool: p.tool, x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, x: p.x2, y: p.y2, sloped: true, end: p.end || 1, cells, holds: null, side: 0, pulled: false });
    } else if (p.type === 'pin') {
      const cells = p.holds ? [] : (p.vertical ? Shapes.rect(p.x, p.y, 2, p.len) : Shapes.rect(p.x, p.y, p.len, 2)).map(([x, y]) => y * W + x);
      for (const i of cells) this.t[i] = M.PIN;
      this.pins.push({ id: p.id, x: p.x, y: p.y, len: p.len || 0, vertical: !!p.vertical, end: p.end || 1, cells, holds: p.holds || null, side: p.side || 0, pulled: false });
    } else if (p.type === 'flap') {
      const cells = Shapes.rect(p.x, p.y, p.w, 2).map(([x, y]) => y * W + x);
      for (const i of cells) this.t[i] = M.FLAP;
      this.flaps.push({ id: p.id, x: p.x, y: p.y, w: p.w, hinge: p.hinge || 'left', cells, open: false });
    } else if (p.type === 'seesaw') {   // a plank on a pivot; tips over when the raised end is loaded
      const s = { id: p.id, x: p.x, y: p.y, len: p.len, tilt: p.tilt || -1, need: p.need || 40, cells: [], flipped: 0, at: 0 };
      this.seesaws.push(s); this.placeSeesaw(s);
      put(Shapes.rect(p.x - 1, p.y + 2, 3, 3), M.SOLID);   // the fulcrum block under the pivot
    } else if (p.type === 'push') {   // a loose wall on a slide, pushed aside when enough stones land on its weighing plate
      const u = { id: p.id, wall: { ...p.wall }, pad: { ...p.pad }, need: p.need || 60, dir: p.dir || 1, any: !!p.any, done: false, at: 0 };   // any: liquid and compost weigh too (pebbles count three)
      put(Shapes.rect(u.wall.x, u.wall.y, u.wall.w, u.wall.h), M.PIN);
      put(Shapes.rect(u.pad.x, u.pad.y + u.pad.h, u.pad.w, 2), M.SOLID);   // the weighing plate
      if (u.pad.lips) { const [a, b] = u.pad.lips;   // a pan rim at each end, a and b cells high, so nothing rolls off
        put(Shapes.rect(u.pad.x - 2, u.pad.y + u.pad.h - a, 2, a), M.SOLID); put(Shapes.rect(u.pad.x + u.pad.w, u.pad.y + u.pad.h - b, 2, b), M.SOLID); }
      this.pushers.push(u);
    } else if (p.type === 'screw') {   // an Archimedes screw in a copper tube: lifts whatever reaches its intake while its weight runs down
      const u = { id: p.id, x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, r: p.r || 3, run: p.run || 900, rate: p.rate || 2, on: -1, tube: [], cap: p.cap || 80 };
      u.len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1); u.speed = p.speed || 0.6;   // cells a tick along the tube
      // the tube is solid from just above its intake to just short of its outlet: things only get in at the foot
      const ux = (p.x2 - p.x1) / u.len, uy = (p.y2 - p.y1) / u.len, nx = -uy, ny = ux, rr = u.r + 1;
      for (let d = u.r + 1; d <= u.len - 2; d += 0.5) for (let k = -rr; k <= rr; k += 0.5)
        put([[Math.round(p.x1 + ux * d + nx * k), Math.round(p.y1 + uy * d + ny * k)]], M.SOLID);
      // the intake: a well at the foot of the tube, open at the sides and top, with a floor
      u.intake = Shapes.rect(p.x1 - u.r, p.y1 - u.r, 2 * u.r + 1, u.r + 1).map(([x, y]) => y * W + x);
      for (const i of u.intake) this.t[i] = M.EMPTY;
      put(Shapes.rect(p.x1 - u.r - 1, p.y1 + 1, 2 * u.r + 3, 2), M.SOLID);
      this.t[p.y2 * W + p.x2] = M.EMPTY;
      this.screws.push(u);
    } else if (p.type === 'belt') {   // a conveyor belt: carries what lies on it along while its weight runs down
      const u = { id: p.id, x: p.x, y: p.y, w: p.w, dir: p.dir || 1, run: p.run || 900, pace: p.pace || 3, on: -1, moved: 0 };
      put(Shapes.rect(p.x, p.y, p.w, 3), M.SOLID);
      this.belts.push(u);
    } else if (p.type === 'aphids' || p.type === 'rose') {   // a colony of aphids (on a rose bush, if it is one)
      const a = p.type === 'rose' ? { x: p.x - 7, y: p.y - 40, w: 15, h: 14 } : p;
      for (const [x, y] of Shapes.rect(a.x, a.y, a.w, a.h)) { const i = y * W + x; if (this.t[i] === M.EMPTY && ((x * 7 + y * 5) % 4 === 0)) this.t[i] = M.APHID; }
    } else if (p.type === 'bugbox') {   // a box of ladybirds; its lever opens the lid
      this.boxes.push({ id: p.id, x: p.x, y: p.y, n: p.n || 6, open: -1 });
    } else if (p.type === 'netting' && p.id) {   // netting rolled down on a cane; its lever rolls it up
      const n = { id: p.id, cells: Mesh.netting(p).map(([x, y]) => y * W + x), up: -1, rolled: !!p.rolled };
      if (n.rolled) for (const i of n.cells) this.net[i] = 0;   // rolled up for now; its lever lets it down
      this.nets.push(n);
    } else if (p.type === 'wheel') {   // a paddle wheel: water pouring over it turns it, and it drives a screw or belt
      this.wheels.push({ id: p.id, x: p.x, y: p.y, r: p.r || 6, drives: p.drives, gear: p.gear || 3, charge: 0, last: -999, turn: 0 });
    } else if (p.type === 'weeds') {   // a clump of weeds: they choke whatever they grow in until weedkiller clears them
      // they grow from the top of the clump down to whatever they are rooted in
      for (let x = p.x; x < p.x + p.w; x++) for (let y = p.y; y < p.y + p.h + 30; y++) {
        const i = y * W + x; if (this.t[i] !== M.EMPTY) break;
        if (y >= p.y + p.h && this.t[i + W] === M.EMPTY && y > p.y + p.h + 28) break;
        this.t[i] = M.WEED;
      }
    } else if (p.type === 'pulley') {   // a bucket on a rope over two wheels; when heavy enough it sinks and lifts a gate
      const b = p.bucket, g = p.gate;
      const u = { id: p.id, bucket: { ...b }, gate: { ...g }, need: p.need || 60, drop: p.drop || 12, done: false, at: 0,
        wheels: p.wheels || [[b.x + b.w / 2, Math.min(b.y - b.h, g.y) - 14], [g.x + g.w / 2, Math.min(b.y - b.h, g.y) - 14]] };
      put(Pieces.tray({ x: b.x, y: b.y - b.h, w: b.w, h: b.h }), M.SOLID);
      put(Shapes.rect(g.x, g.y, g.w, g.h), M.PIN);
      this.pulleys.push(u);
    } else if (VESSELS.includes(p.type)) {
      const v = { id: p.id, kind: p.type, x: p.x, y: p.y, dir: p.dir || 1, mat: M[p.mat], amount: p.amount, left: p.amount,
        rate: p.rate || { can: 3, jug: 3, bottle: 2, bucket: 2, sack: 3 }[p.type], tipped: false };
      v.spout = spoutOf(v);   // where the stream comes out once tipped over
      this.vessels.push(v);
    }
  }
  // a tipping lever leans away from what it holds (unless the level says which way)
  for (const p of this.pins) if (p.holds && !p.side) {
    const v = this.vessels.find(v => [].concat(p.holds).includes(v.id));
    p.side = v && v.x < p.x ? 1 : -1;
  }
  for (let i = 0; i < W * H; i++) this.tone[i] = (this.rand() * 255) | 0;
  this.weeds = 0; this.aphids = 0; for (let i = 0; i < W * H; i++) { if (this.t[i] === M.WEED) this.weeds++; if (this.t[i] === M.APHID) this.aphids++; }
  this.totalWater = 0;
  for (let i = 0; i < W * H; i++) if (this.t[i] === M.WATER) this.totalWater++;
  for (const v of this.vessels) if (v.mat === M.WATER) this.totalWater += v.left;
}

World.prototype.pull = function (id) {
  const p = this.pins.find(p => p.id === id);
  if (!p || p.pulled) return false;
  p.pulled = true;
  // where two pins cross, the one still in place keeps its share of the crossing
  const kept = new Set(); for (const q of this.pins) if (!q.pulled) for (const i of q.cells) kept.add(i);
  for (const i of p.cells) if (!kept.has(i)) this.t[i] = M.EMPTY;
  if (p.holds) for (const vid of [].concat(p.holds)) {
    const v = this.vessels.find(v => v.id === vid); if (v) v.tipped = this.tick;
    for (const u of this.screws.concat(this.belts)) if (u.id === vid && u.on < 0) u.on = this.tick;   // the brake is off: the weight starts to fall
    for (const b of this.boxes) if (b.id === vid && b.open < 0) {   // out fly the ladybirds
      b.open = this.tick;
      for (let k = 0; k < b.n; k++) this.bugs.push({ x: b.x - 3 + (k % 4) * 2, y: b.y - 6 - (k >> 2) * 2, start: this.tick + k * 12, eaten: 0, dead: false, full: false });
    }
    for (const n of this.nets) if (n.id === vid && n.up < 0) { n.up = this.tick; for (const i of n.cells) this.net[i] = n.rolled ? 1 : 0; this.fieldAt = -99; }
  }
  this.quiet = 0;
  return true;
};

// Flaps swing down when opened, and close again only if nothing is in the way.
World.prototype.toggle = function (id) {
  const f = this.flaps.find(f => f.id === id);
  if (!f) return false;
  if (!f.open) { f.open = true; for (const i of f.cells) this.t[i] = M.EMPTY; this.quiet = 0; return true; }
  if (f.cells.some(i => this.t[i] !== M.EMPTY)) return false;
  f.open = false; for (const i of f.cells) this.t[i] = M.FLAP; this.quiet = 0; return true;
};

const PULLEY_PACE = 40;   // about two and a half seconds for the whole drop   // ticks for each cell the bucket sinks
const binHeight = (level, p) => level.kind === 'machine' || p.bin === 0 ? 0 : (p.bin || 16);
const weightOf = m => m === M.STONE ? 3 : (m >= 5 ? 1 : 0);   // pebbles are heavy

// A seesaw's plank: a sloping line through the pivot, low at the end given by tilt (-1 left, 1 right).
World.prototype.placeSeesaw = function (s) {
  const t = this.t;
  for (const i of s.cells) if (t[i] === M.FLAP) t[i] = M.EMPTY;
  const drop = Math.round(s.len * 0.32);
  const pts = Shapes.line(s.x - s.len, s.y + (s.tilt < 0 ? drop : -drop), s.x + s.len, s.y + (s.tilt < 0 ? -drop : drop), 2);
  s.cells = [];
  for (const [x, y] of pts) {
    const i = y * W + x;
    if (t[i] !== M.EMPTY && t[i] !== M.FLAP) {   // lift whatever is in the way just above the plank
      if (t[i] < 5) continue;
      let j = i - W; for (let n = 0; n < 8 && t[j] !== M.EMPTY; n++) j -= W;
      if (t[j] === M.EMPTY) { t[j] = t[i]; this.tone[j] = this.tone[i]; }
    }
    t[i] = M.FLAP; s.cells.push(i);
  }
};
// Weight resting on a seesaw's raised half: pebbles piled up to 16 cells above the plank (water runs off too fast to count).
World.prototype.seesawLoad = function (s) {
  let w = 0;
  const seen = new Set();
  for (const i of s.cells) {
    const x = i % W;
    if (s.tilt < 0 ? x <= s.x + 2 : x >= s.x - 2) continue;   // only the raised half counts
    if (seen.has(x)) continue; seen.add(x);
    let j = i - W; while (this.t[j] === M.FLAP) j -= W;
    for (let n = 0; n < 16 && this.t[j] !== M.EMPTY && !solid(this.t[j]); n++, j -= W) if (this.t[j] === M.STONE) w += 3;   // water just runs off; pebbles pile up
  }
  return w;
};
/* Ladybirds fly by the shortest open way to the nearest aphids and eat them, a few each, then settle.
   They can't get through netting or anything solid, and insecticide kills them. */
const LADYBIRD_APPETITE = 14;
World.prototype.ladybirds = function () {
  const t = this.t, tk = this.tick, net = this.net;
  const flying = this.bugs.filter(b => !b.dead && !b.full && tk >= b.start);
  if (!flying.length) return this.bugs.some(b => !b.dead && !b.full) ? 1 : 0;
  const open = i => (t[i] === M.EMPTY || (liquid(t[i]) && t[i] !== M.INSECTICIDE)) && !net[i];
  if (!this.field || tk - this.fieldAt >= 8) {   // distance to the nearest aphid, through open air
    const d = this.field || (this.field = new Int32Array(W * H));
    d.fill(-1); const q = new Int32Array(W * H); let qh = 0, qt = 0;
    for (let i = 0; i < W * H; i++) if (t[i] === M.APHID) { d[i] = 0; q[qt++] = i; }
    while (qh < qt) { const i = q[qh++], x = i % W; for (const j of [i - W, i + W, x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1]) if (j >= 0 && j < W * H && d[j] < 0 && open(j)) { d[j] = d[i] + 1; q[qt++] = j; } }
    this.fieldAt = tk;
  }
  const d = this.field;
  let act = 0;
  for (const b of flying) {
    const i = b.y * W + b.x;
    if (t[i] === M.INSECTICIDE || [i - W, i + W, i - 1, i + 1].some(j => t[j] === M.INSECTICIDE)) { b.dead = true; act++; continue; }
    if ((tk + b.start) % 2) { act++; continue; }
    // next to an aphid? eat it
    const prey = [i - W, i + W, i - 1, i + 1, i - W - 1, i - W + 1, i + W - 1, i + W + 1].find(j => t[j] === M.APHID);
    if (prey !== undefined) { t[prey] = M.EMPTY; this.aphids--; b.eaten++; if (b.eaten >= LADYBIRD_APPETITE) b.full = true; this.fieldAt = -99; act++; continue; }
    // otherwise fly one cell downhill on the distance map (no way through: hover)
    let best = -1, bd = d[i] >= 0 ? d[i] : 1e9;
    for (const j of [i - W, i + W, i - 1, i + 1, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) if (d[j] >= 0 && d[j] < bd && (open(j) || t[j] === M.APHID)) { bd = d[j]; best = j; }
    if (best >= 0 && t[best] !== M.APHID) { b.x = best % W; b.y = (best / W) | 0; act++; }
    else if (best < 0) b.stuck = (b.stuck || 0) + 1;
    if (!this.aphids) b.full = true;
  }
  return act && flying.some(b => !b.stuck || b.stuck < 200) ? act : 0;
};
World.prototype.machines = function () {
  let act = 0;
  const t = this.t, tk = this.tick;
  // paddle wheels turn while water pours over them, and drive what they are linked to
  for (const wh of this.wheels) {
    let f = 0;
    for (let y = wh.y - wh.r; y <= wh.y + wh.r; y++) for (let x = wh.x - wh.r; x <= wh.x + wh.r; x++) { const i = y * W + x; if (liquid(t[i]) && this.mv[i] === tk) f++; }
    // the water winds up the wheel's weight: each drop that turns it keeps the machine going a little longer
    if (f) { wh.last = tk; wh.charge = (wh.charge || 0) + f / (2 * wh.r + 1) * (wh.gear || 3); }   // about one turn's worth per drop
    const on = (wh.charge || 0) > 0;
    if (on) { wh.charge--; wh.turn += 0.04; }
    for (const u of this.screws.concat(this.belts)) if (u.id === wh.drives) { u.powered = on; if (on && u.on < 0) u.on = tk; }
  }
  for (const u of this.screws) {
    const running = u.powered !== undefined ? u.powered : u.on >= 0 && tk - u.on < u.run;
    if (running) {
      act++;
      // scoop from the intake, lowest first
      let got = 0;
      for (let k = u.intake.length - 1; k >= 0 && got < u.rate && u.tube.length < u.cap; k--) {
        const i = u.intake[k], m = t[i];
        if (liquid(m) || grain(m)) { u.tube.push({ m, tone: this.tone[i], d: 0 }); t[i] = M.EMPTY; got++; }
      }
    }
    // what is in the tube rides up the flights (only while the screw turns) and drops out of the top
    if (running) for (const b of u.tube) b.d = Math.min(u.len, b.d + u.speed);
    const o = u.y2 * W + u.x2;
    for (let n = 0; n < 3 && u.tube.length && u.tube[0].d >= u.len; n++) {
      const spot = [o, o + 1, o - 1].find(i => t[i] === M.EMPTY);
      if (spot === undefined) break;
      const b = u.tube.shift(); t[spot] = b.m; this.tone[spot] = b.tone; act++;
    }
  }
  for (const u of this.belts) {
    if (u.powered !== undefined ? !u.powered : (u.on < 0 || tk - u.on >= u.run)) continue;
    act++;
    if ((tk - u.on) % u.pace) continue;
    u.moved++;
    // whatever rests on the belt, the whole heap, moves one cell along; the leading end goes first
    const xs = [];
    for (let x = u.x; x < u.x + u.w; x++) xs.push(x);
    if (u.dir > 0) xs.reverse();
    for (const x of xs) for (let y = u.y - 1; y > u.y - 40; y--) {
      const i = y * W + x, m = t[i], j = i + u.dir;
      if (!(liquid(m) || grain(m))) break;
      if (t[j] === M.EMPTY) { t[j] = m; this.tone[j] = this.tone[i]; t[i] = M.EMPTY; this.mv[j] = tk; }
    }
  }
  for (const s of this.seesaws) {
    if (this.tick - s.at < 30) continue;
    if (this.seesawLoad(s) >= s.need) { s.tilt = -s.tilt; s.at = this.tick; s.flipped++; this.placeSeesaw(s); act++; }
  }
  for (const u of this.pushers) {
    if (u.done) continue;
    const d = u.pad; let w = 0;
    for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) { const m = this.t[y * W + x]; if (u.any) w += weightOf(m); else if (m === M.STONE) w++; }
    if (w < u.need) continue;
    u.done = true; u.at = this.tick; act++;
    for (let y = u.wall.y; y < u.wall.y + u.wall.h; y++) for (let x = u.wall.x; x < u.wall.x + u.wall.w; x++) if (this.t[y * W + x] === M.PIN) this.t[y * W + x] = M.EMPTY;
  }
  for (const u of this.pulleys) {
    const b = u.bucket;
    if (!u.done) {
      let w = 0;
      for (let y = b.y - b.h; y < b.y - 2; y++) for (let x = b.x + 2; x < b.x + b.w - 2; x++) w += weightOf(this.t[y * W + x]);
      if (w < u.need) continue;
      u.done = true; u.at = this.tick; u.sunk = 0; u.pace = PULLEY_PACE; act++;
    }
    // the bucket sinks one cell at a time and the gate rises with it, so the two are plainly linked
    if (u.sunk >= u.drop || (this.tick - u.at) % PULLEY_PACE) { if (u.sunk < u.drop) act++; continue; }
    u.sunk++; act++;
    const x0 = b.x, x1 = b.x + b.w, y0 = b.y - b.h - 30, y1 = b.y;
    for (let y = y1 - 1; y >= y0; y--) for (let x = x0; x < x1; x++) {
      const i = y * W + x, m = this.t[i];
      if (m === M.EMPTY || m === M.POT || m === M.PIN || m === M.FLAP) continue;
      if (m === M.SOLID && !(y >= b.y - b.h)) continue;   // only the bucket itself, not scenery above it
      const j = i + W;
      if (this.t[j] === M.EMPTY) { this.t[j] = m; this.tone[j] = this.tone[i]; this.t[i] = M.EMPTY; }
    }
    b.y += 1;
    // the gate: lift it by a share of its height each step, clearing its bottom rows
    const g = u.gate, rows = Math.ceil((g.h + 1) * u.sunk / Math.min(u.drop, g.h + 1));
    for (let y = g.y + g.h - rows; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) if (y >= g.y && this.t[y * W + x] === M.PIN) this.t[y * W + x] = M.EMPTY;
  }
  return act;
};

World.prototype.step = function () {
  const t = this.t, net = this.net, tone = this.tone, mv = this.mv, r = this.rand;
  const tk = ++this.tick;
  let act = 0;
  const swap = (a, b) => { const m = t[a], n = tone[a]; t[a] = t[b]; tone[a] = tone[b]; t[b] = m; tone[b] = n; mv[a] = tk; mv[b] = tk; act++; };
  // Tipped vessels pour a steady stream from the spout, after a moment to swing over.
  for (const v of this.vessels) {
    if (v.tipped === false || v.left <= 0 || tk - v.tipped < 14) continue;
    const [sx, sy] = v.spout;
    for (let k = 0; k < v.rate && v.left > 0; k++) {
      const i = sy * W + sx + (k === 1 ? v.dir : k === 2 ? -v.dir : 0);
      if (t[i] === M.EMPTY) { t[i] = v.mat; tone[i] = (r() * 255) | 0; v.left--; act++; }
    }
  }
  const flip = tk & 1;
  const freeFor = (m, j) => { const n = t[j]; return (n === M.EMPTY || (grain(m) && liquid(n))) && !(grain(m) && net[j]); };
  for (let y = H - 1; y >= 0; y--) {
    for (let k = 0; k < W; k++) {
      const x = flip ? k : W - 1 - k, i = y * W + x, m = t[i];
      if (m < 5 || rooted(m) || mv[i] === tk) continue;
      if (y === H - 1) { if (liquid(m)) this.drained++; t[i] = M.EMPTY; act++; continue; }   // gone down the drain
      const b = i + W;
      if (grain(m)) {
        if (freeFor(m, b)) { swap(i, b); continue; }
        const d = r() < 0.5 ? -1 : 1;
        let moved = false;
        for (const s of [d, -d]) if (freeFor(m, i + s) && freeFor(m, b + s) && (m !== M.COMPOST || freeFor(m, b + s + W))) { swap(i, b + s); moved = true; break; }   // compost is clumpy: it only tumbles off a steep edge
        // A pebble lying on a sloping gutter, cane or spade rolls downhill to the next step.
        // It is on a slope when the surface steps up just behind it (a low step, not a wall or post);
        // on a flat shelf it stays put. Pebbles on other pebbles only tumble diagonally, so heaps keep their shape.
        if (!moved && m !== M.COMPOST && (t[b] === M.SOLID || t[b] === M.PIN || t[b] === M.FLAP || net[b])) {   // only on a surface: a heap keeps its slope and doesn't flatten out
          for (const s of [d, -d]) {
            let n = 1;
            for (; n <= 40 && freeFor(m, i + s * n) && !freeFor(m, b + s * n); n++);
            if (!(n <= 40 && freeFor(m, i + s * n) && freeFor(m, b + s * n))) continue;
            let uphill = false;
            for (let k = 1; k <= 40 && !uphill; k++) { const q = t[i - s * k];
              if (q === M.SOLID || q === M.PIN || q === M.FLAP) { const open = c => c === M.EMPTY || grain(c) || liquid(c); uphill = open(t[i - s * k - W]) || open(t[i - s * k - 2 * W]); break; }
              if (q !== M.EMPTY && !grain(q)) break;
            }
            // ...or when the drop ahead is only a small step down
            if (!freeFor(m, b + s * n + W) || !freeFor(m, b + s * n + 2 * W)) uphill = true;
            if (uphill) { swap(i, i + s * Math.min(n, 3)); break; }
          }
        }
      } else {
        if (t[b] === M.EMPTY) { swap(i, b); continue; }
        // Liquid seeps down through a bed of pebbles or compost only where the bed rests on a grating
        // or a pot's drainage hole. Pebbles keep back the feed: plant food comes out as plain water,
        // and neat feed soaks into them. A heap of pebbles over a plain hole plugs it.
        if (grain(t[b]) && r() < 0.5) {
          let j = b + W, stones = t[b] === M.STONE;
          for (let n = 0; n < 24 && j < W * H && grain(t[j]); n++) { if (t[j] === M.STONE) stones = true; j += W; }
          if (j < W * H && t[j] === M.EMPTY && net[j]) {
            if (stones && m === M.FEED) { t[i] = M.EMPTY; act++; continue; }
            swap(i, j);
            if (stones && m === M.FOOD) t[j] = M.WATER;
            continue;
          }
        }
        const d = r() < 0.5 ? -1 : 1;
        if (t[i + d] === M.EMPTY && t[b + d] === M.EMPTY) { swap(i, b + d); continue; }
        if (t[i - d] === M.EMPTY && t[b - d] === M.EMPTY) { swap(i, b - d); continue; }
        // Run sideways towards the nearest drop within reach, looking through other liquid, so a
        // stream keeps flowing along a gutter instead of stacking up (the moved drop leaves a gap
        // that the liquid behind it fills on the next tick).
        let best = 0, open = 0;
        for (const s of [d, -d]) {
          for (let n = 1; n <= 40; n++) {
            const j = i + s * n, q = t[j];
            if (q === M.EMPTY) {
              if (t[j + W] === M.EMPTY) { if (!best || n < Math.abs(best)) best = s * n; break; }
              if (!open && n > 1) open = s * n;
              // a lone drop on a bare step keeps looking along it, so it runs off instead of lingering
              if (!liquid(t[i - W]) && !liquid(t[j + W]) && n < 24) continue;
              break;
            }
            if (!liquid(q)) break;
          }
        }
        if (best) {
          const n = Math.abs(best);
          swap(i, n <= 5 || liquid(t[i + Math.sign(best)]) ? i + best : i + Math.sign(best) * 5);
          continue;
        }
        // water with more water on top is pushed out to the edge of its pool, so pools level out
        if (open && liquid(t[i - W])) { swap(i, i + open); continue; }
        if (liquid(t[i - W])) {
          if (t[i + d] === M.EMPTY) { swap(i, i + d); continue; }
          if (t[i - d] === M.EMPTY) { swap(i, i - d); continue; }
        }
        // different liquids slowly stir into each other (not counted as activity)
        if (r() < 0.3) {
          const j = [i - W, b, i + d][(r() * 3) | 0];
          if (liquid(t[j]) && t[j] !== m) { swap(i, j); act--; continue; }
        }
        // otherwise drift along the surface, so pools level out (ripples, not counted as activity)
        if (r() < 0.4 && t[i + d] === M.EMPTY) { swap(i, i + d); act--; }
      }
    }
  }
  act += this.machines();
  // Neat feed mixed into water becomes plant food: each drop of feed takes one drop of water (found next to it,
  // or a little way off through plant food). Feed with no water left to take stays neat.
  for (let i = W; i < W * (H - 1); i++) {
    if (t[i] !== M.FEED) continue;
    // in the machine, neat feed touching the jar's bare glass burns a hole in it (feed landing in liquid just mixes)
    if (this.machine && !this.jar.hole && t[i + W] === M.SOLID && this.jarGlass[i + W]) { this.burnJar(i % W); t[i] = M.EMPTY; act++; }   // neat feed landing on the bare bottom of the jar
    if (t[i] !== M.FEED) continue;
    // in the machine, neat feed burns compost into useless ash
    if (this.machine) { let burnt = false; for (const j of [i + W, i - W, i + 1, i - 1]) if (t[j] === M.COMPOST) { t[j] = M.ASH; t[i] = M.ASH; act++; burnt = true; break; } if (burnt) continue; }
    // it needs a drop of water close by: next to it, or a short way off through plant food
    let near = false;
    for (const j of [i + W, i - W, i + 1, i - 1]) { if (t[j] === M.WATER) { t[i] = M.FOOD; t[j] = M.FOOD; act++; near = true; break; } }
    if (near) continue;
    let touchesFood = false;
    for (const j of [i + W, i - W, i + 1, i - 1]) if (t[j] === M.FOOD) touchesFood = true;
    if (!touchesFood) continue;
    search: for (let rr = 2; rr <= 12; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue;
      const j = i + dy * W + dx;
      if (j > 0 && j < W * H && t[j] === M.WATER) { t[i] = M.FOOD; t[j] = M.FOOD; act++; break search; }
    }
  }
  // Weedkiller is taken in by any weed it touches and kills the whole clump, which withers away.
  if (this.weeds) for (let i = W; i < W * (H - 1); i++) {
    if (t[i] !== M.WEEDKILLER) continue;
    const touch = [i + W, i - 1, i + 1, i - W].find(j => t[j] === M.WEED);
    if (touch === undefined) continue;
    t[i] = M.EMPTY; act++;
    const clump = [], seen = new Set([touch]);
    for (let q = [touch]; q.length;) { const j = q.pop(); clump.push(j); for (const k of [j + W, j - 1, j + 1, j - W]) if (!seen.has(k) && t[k] === M.WEED) { seen.add(k); q.push(k); } }
    for (const j of clump) t[j] = M.WILT;
    clump.sort((a, b) => a - b);   // they wither from the top down
    (this.wilting = this.wilting || []).push(clump);
  }
  if (this.wilting) for (const c of this.wilting) for (let n = 0; n < 2 && c.length; n++) { const j = c.shift(); if (t[j] === M.WILT) t[j] = M.EMPTY; this.weeds--; act++; }
  if (this.wilting) this.wilting = this.wilting.filter(c => c.length);
  // Insecticide kills the aphids it touches, and any ladybird that lands in it
  if (this.aphids) for (let i = W; i < W * (H - 1); i++) {
    if (t[i] !== M.INSECTICIDE) continue;
    let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (t[i + dy * W + dx] === M.APHID) { near = true; break; }
    if (!near) continue;
    let hit = false;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = i + dy * W + dx; if (j > 0 && j < W * H && t[j] === M.APHID) { t[j] = M.EMPTY; this.aphids--; hit = true; } }   // a fine mist kills all round about
    if (hit) { t[i] = M.EMPTY; act++; }
  }
  if (this.bugs.length) act += this.ladybirds();
  // The plant
  const p = this.plant;
  if (!p.harm) {
    for (const i of this.mouth) {
      const m = t[i];
      if (m === M.EMPTY) continue;
      if (m === M.WATER) { p.water++; t[i] = M.EMPTY; act++; }
      else if (m === M.FOOD) { p.water++; p.fed++; t[i] = M.EMPTY; act++; }
      else if (m === M.COMPOST) { p.fed += 2; t[i] = M.EMPTY; act++; }
      else if (m === M.FEED) { p.harm = 'scorched'; act++; break; }
      else if (m === M.WEEDKILLER || m === M.INSECTICIDE) { p.harm = 'poisoned'; act++; break; }
      else if (m === M.STONE) { p.harm = 'crushed'; act++; break; }
    }
    if (!p.harm && this.saucer) for (const i of this.saucer) {
      const m = t[i];
      if (m === M.WATER) { p.water++; t[i] = M.EMPTY; act++; }
      else if (m === M.FOOD) { p.water++; p.fed++; t[i] = M.EMPTY; act++; }
      else if (m === M.WEEDKILLER || m === M.INSECTICIDE) { p.harm = 'poisoned'; act++; break; }
    }
    if (!p.harm) for (const i of this.leaf) {
      const m = t[i];
      if (m === M.STONE) { p.harm = 'crushed'; act++; break; }
      if (m === M.FEED) { p.harm = 'scorched'; act++; break; }
      if (m === M.WEEDKILLER || m === M.INSECTICIDE) { p.harm = 'poisoned'; act++; break; }
    }
  }
  this.quiet = act ? 0 : this.quiet + 1;
  return act;
};

// Settled: nothing has fallen, poured, mixed or been drunk for a while (surface ripples don't count).
World.prototype.settled = function () { return this.quiet >= 50; };
World.prototype.settle = function (max) { for (let n = 0; n < (max || 8000) && !this.settled(); n++) this.step(); return this.settled(); };
World.prototype.pinsLeft = function () { return this.pins.filter(p => !p.pulled).length; };

/* Leaves: one for saving the plant (watered, unharmed), one for watering it well, one for a bloom (fed). */
World.prototype.result = function () {
  const L = this.level, p = this.plant;
  if (this.machine) {   // what is in the jar: the thing to make, anything that spoils it, and plain water
    const want = M[L.makes || 'FOOD'], c = this.jarCount();
    if (this.jar.hole) return { state: 'holed', leaves: 0, made: c.good };   // neat feed burnt through the glass
    if (c.bad > 4) return { state: 'spoiled', leaves: 0, made: c.good, bad: c.bad };
    if (c.good < L.need) return { state: 'short', leaves: 0, made: c.good };
    const third = L.rich ? c.food >= L.rich : c.good >= L.best;   // rich compost: soaked in plant food
    return { state: 'saved', leaves: 1 + (c.good >= L.well ? 1 : 0) + (third ? 1 : 0), made: c.good, food: c.food };
  }
  if (p.harm) return { state: 'lost', leaves: 0 };
  if (this.weeds > 0) return { state: 'weedy', leaves: 0, weeds: this.weeds };   // weeds left would choke it
  const bugs = this.aphids > 0 ? this.leaf.filter(i => this.t[i] === M.APHID).length : 0;
  if (bugs > 0) return { state: 'infested', leaves: 0, aphids: bugs };   // aphids on its leaves would eat it
  if (p.water < L.need) return { state: 'thirsty', leaves: 0 };
  return { state: 'saved', leaves: 1 + (p.water >= L.well ? 1 : 0) + (p.fed >= (L.feed || 30) ? 1 : 0) };
};

// A hole burnt through the jar's bottom: the glass and the floor under it open, and what is inside leaks away.
World.prototype.burnJar = function (x) {
  const j = this.jar, cx = Math.round(j.x + j.w / 2);   // it burns through the middle of the bottom
  j.hole = { x: cx, at: this.tick };
  for (let xx = cx - 2; xx <= cx + 2; xx++) for (let y = j.y + j.h - 2; y < H; y++) { const i = y * W + xx; if (this.t[i] === M.SOLID) this.t[i] = M.EMPTY; this.jarGlass[i] = 0; }
};
World.prototype.jarCount = function () {
  const want = M[this.level.makes || 'FOOD'];
  let good = 0, water = 0, food = 0;
  const wet = want === M.COMPOST;   // compost may be wet with water or plant food
  let bad = 0;
  for (const i of this.jar.cells) { const m = this.t[i]; if (m === want) good++; else if (m === M.WATER) water++; else if (m === M.FOOD && wet) food++; else if (m >= 5 && m !== M.FEED) bad++; }
  if (wet) good = Math.round(good / 4);   // compost is counted in scoops of four cells
  return { good, bad, water, food };
};

root.Glasshouse = { PROPS, binHeight, W, H, M, FLOOR, GEOM, spoutOf, World, Pieces, Mesh, Shapes, VESSELS, LEVELS: [], solid, liquid, grain, rooted, weightOf };
})(typeof window !== 'undefined' ? window : globalThis);
