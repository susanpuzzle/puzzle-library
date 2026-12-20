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

function check(n) {
  const level = LEVELS[n - 1];
  const base = new World(level);
  const ids = base.pins.map(p => ['pull', p.id]).concat(base.traps.map(d => ['toggle', d.id]));
  const maxLen = base.pins.length + base.traps.length * 2;
  const outcomes = [];
  const seen = new Set();
  // depth-first over move sequences; each pin is pulled at most once, trapdoors may be toggled twice
  (function walk(seq) {
    const w = replay(level, seq);
    const r = w.result();
    const key = seq.map(a => a[1]).join('');
    if (r.state === 'lost' || seq.length >= maxLen) { outcomes.push({ key, r, w }); return; }
    outcomes.push({ key, r, w, partial: true });
    for (const a of ids) {
      const used = seq.filter(b => b[1] === a[1]).length;
      if (a[0] === 'pull' ? used : used >= 2) continue;
      walk(seq.concat([a]));
    }
  })([]);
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
  const ch = { 0: ' ', 1: '#', 2: '=', 3: '_', 4: 'P', 5: '~', 6: 's', 7: 'o', 8: 'c', 9: 'f', 10: '%' };
  const out = [];
  for (let y = 0; y < w.H; y += 1) {
    let row = '';
    for (let x = 0; x < w.W; x++) row += ch[w.t[y * w.W + x]];
    out.push(row);
  }
  return out.join('\n');
}

if (require.main === module) {
  const arg = process.argv[2];
  const seqArg = process.argv[3];
  if (arg && seqArg) {   // show the board after a sequence, e.g. node check-levels.js 3 21A
    const level = LEVELS[arg - 1];
    const w = new World(level);
    const traps = new Set(w.traps.map(d => d.id));
    const seq = [...seqArg].map(c => traps.has(c) ? ['toggle', c] : ['pull', c]);
    const r = replay(level, seq);
    console.log(draw(r)); console.log(r.plant, r.result(), 'lost', r.lost, 'ticks', r.tick);
  } else {
    const list = arg ? [Number(arg)] : LEVELS.map((_, i) => i + 1);
    for (const n of list) check(n);
  }
}
module.exports = { check, replay, draw };
