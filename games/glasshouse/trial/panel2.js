/* Panel v2: random player with 5 tries vs an expert who reasons each move.
   node panel2.js <levels.js> [levels]  */
const G0 = '/home/user/puzzle-library/games/glasshouse/';
require(G0 + 'engine.js'); require(process.argv[2]);
const { World, LEVELS } = globalThis.Glasshouse;
const { check } = require(G0 + 'check-levels.js');
const quiet = f => { const l = console.log; console.log = () => {}; try { return f(); } finally { console.log = l; } };
for (const n of (process.argv[3] ? process.argv[3].split(',').map(Number) : LEVELS.map((_, i) => i + 1))) {
  const res = quiet(() => check(n)), outs = res.outcomes;
  const keyOf = o => Array.isArray(o.key) ? o.key.join('') : String(o.key);
  const best = new Map();   // best leaves reachable from each prefix
  for (const o of outs) { const k = keyOf(o); for (let i = 0; i <= k.length; i++) { const p = k.slice(0, i); best.set(p, Math.max(best.get(p) || 0, o.r.leaves)); } }
  const acts = [...new Set(outs.flatMap(o => [...keyOf(o)]))];
  // expert: along the best winning line, count the tempting wrong pulls they must rule out at each step
  const memo = new Map();
  const traps = p => { if (memo.has(p)) return memo.get(p); if (outs.some(o => !o.partial && keyOf(o) === p) || ![...acts].some(a => !p.includes(a) && best.has(p + a))) { memo.set(p, 0); return 0; }
    let t = Infinity, wrong = 0; for (const a of acts) { if (p.includes(a) || !best.has(p + a)) continue; if (best.get(p + a) === 3) t = Math.min(t, traps(p + a)); else wrong++; }
    const v = (t === Infinity ? 0 : t) + wrong; memo.set(p, v); return v; };
  // random: chance that one random order (stopping when done) gets 3 leaves, by exact enumeration over orders
  const perms = a => a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => x + r)) : [''];
  const all = perms(acts); let ok = 0;
  for (const o of all) { let got = false; for (let i = 1; i <= o.length; i++) { const p = o.slice(0, i); if (!best.has(p)) break; if (outs.some(x => keyOf(x) === p && x.r.leaves === 3)) { got = true; break; } if (best.get(p) < 3) break; } if (got) ok++; }
  const p1 = ok / all.length, p5 = 1 - Math.pow(1 - p1, 5);
  console.log(JSON.stringify({ n, name: LEVELS[n - 1].name, pins: acts.length, luck1: Math.round(100 * p1), luck5: Math.round(100 * p5), expertTraps: traps(''), score: +((1 - p5) * 5 + traps('') * 0.6).toFixed(1) }));
}
