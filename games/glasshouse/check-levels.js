/* Level checker for Glasshouse. Run with:  node games/glasshouse/check-levels.js [level number]
   It tries every order of moves (waiting for things to settle after each one) and reports
   whether the level can be solved, the best number of leaves, and how many ways go wrong. */
'use strict';
require('./engine.js');
require('./levels.js');
const { World, LEVELS } = globalThis.Glasshouse;

function replay(level, seq) {
  const w = new World(level);
  for (const a of seq) {
    w.settle();
    if (w.plant.harm) break;
    if (a[0] === 'pull') w.pull(a[1]); else w.toggle(a[1]);
  }
  w.settle(8000);
  return w;
}

function clone(w) {
  const c = Object.create(World.prototype);
  for (const k of Object.keys(w)) {
    const v = w[k];
    c[k] = ArrayBuffer.isView(v) ? v.slice() : (k === 'level' || typeof v === 'function' ? v : structuredClone(v));
  }
  let s = (w.tick * 2654435761) >>> 0 || 1;   // a fresh random stream for the copy
  c.rand = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return c;
}
function stateKey(w) {   // a quick fingerprint of the board and of what has been used
  let h = 2166136261;
  for (let i = 0; i < w.t.length; i++) { h ^= w.t[i]; h = Math.imul(h, 16777619); }
  return h + '|' + w.pins.map(p => +p.pulled).join('') + w.flaps.map(f => +f.open).join('') + w.vessels.map(v => +!!v.tipped).join('') + '|' + w.plant.water + ',' + w.plant.fed;
}

function check(n) {
  const level = LEVELS[n - 1];
  const base = new World(level);
  for (const v of base.vessels) { const [x, y] = v.spout; if (base.t[y * 320 + x]) console.log(`  WARNING: ${v.kind} ${v.id}'s spout is inside something at ${x},${y}`); }
  const ids = base.pins.map(p => ['pull', p.id]).concat(base.flaps.map(d => ['toggle', d.id]));
  const maxLen = base.pins.length + base.flaps.length * 2;
  const outcomes = [];
  const seen = new Set();
  // Depth-first over move sequences; each pin is pulled at most once, flaps may be toggled twice.
  // Each branch carries on from a copy of the settled world, and identical states are explored once.
  const start = new World(level); start.settle();
  (function walk(w, seq) {
    const r = w.result();
    const key = seq.map(a => a[1]).join('');
    if (r.state === 'lost' || seq.length >= maxLen) { outcomes.push({ key, r }); return; }
    outcomes.push({ key, r, partial: true });
    const h = stateKey(w);
    if (seen.has(h)) return;
    seen.add(h);
    for (const a of ids) {
      const used = seq.filter(b => b[1] === a[1]).length;
      if (a[0] === 'pull' ? used : used >= 2) continue;
      const c = clone(w);
      if (a[0] === 'pull' ? !c.pull(a[1]) : !c.toggle(a[1])) continue;
      c.settle(8000);
      walk(c, seq.concat([a]));
    }
  })(start, []);
  const best = outcomes.reduce((m, o) => Math.max(m, o.r.leaves), 0);
  const ends = outcomes.filter(o => !o.partial);
  const lost = ends.filter(o => o.r.state === 'lost').length;
  const bestWays = outcomes.filter(o => o.r.leaves === best && best > 0).map(o => o.key);
  console.log(`Level ${n} "${level.name}": best ${best} leaves; ${lost}/${ends.length} finished orders harm the plant; total water ${base.totalWater}`);
  console.log('  best by: ' + [...new Set(bestWays)].slice(0, 6).join(', '));
  const byLeaves = {};
  for (const o of outcomes) { const k = o.r.state + o.r.leaves; byLeaves[k] = (byLeaves[k] || 0) + 1; }
  console.log('  ' + JSON.stringify(byLeaves));
  return { best, outcomes };
}

function draw(w) {
  const ch = { 0: ' ', 1: '#', 2: '=', 3: '_', 4: 'P', 5: '~', 6: '!', 7: '%', 8: 'o', 9: 'c' };
  const out = [];
  for (let y = 0; y < 220; y += 2) {
    let row = '';
    for (let x = 0; x < 320; x += 2) { const m = w.t[y * 320 + x]; row += m === 0 && w.net[y * 320 + x] ? ':' : ch[m]; }
    out.push(row.split(''));
  }
  const mark = (x, y, c) => { const r = out[Math.round(y / 2)]; if (r && x >= 0 && x < 320) r[Math.round(x / 2)] = c; };
  for (const i of w.leaf) if (w.t[i] === 0) mark(i % 320, Math.floor(i / 320), '.');
  for (const v of w.vessels) if (!v.tipped) { mark(v.x, v.y - 1, 'V'); mark(v.spout[0], v.spout[1], '>'); }
  for (const p of w.pins) if (!p.pulled) mark(p.x, p.y, p.id);
  for (const f of w.flaps) mark(f.x, f.y - 1, f.id);
  return out.map(r => r.join('')).join('\n');
}

if (require.main === module) {
  const arg = process.argv[2];
  const seqArg = process.argv[3];
  if (arg && seqArg) {   // show the board after a sequence, e.g. node check-levels.js 3 21A
    const level = LEVELS[arg - 1];
    const w = new World(level);
    const traps = new Set(w.flaps.map(d => d.id));
    const seq = [...seqArg.replace('-', '')].map(c => traps.has(c) ? ['toggle', c] : ['pull', c]);
    const r = replay(level, seq);
    console.log(draw(r)); console.log(r.plant, r.result(), 'lost', r.lost, 'ticks', r.tick);
  } else {
    const list = arg ? [Number(arg)] : LEVELS.map((_, i) => i + 1);
    for (const n of list) check(n);
  }
}
module.exports = { check, replay, draw };
