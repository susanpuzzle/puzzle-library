// fast every-order check using check-levels' DFS: node vet.js N
process.env.N = process.argv[2]; require('./lv.js');
const { check } = require('/home/user/puzzle-library/games/glasshouse/check-levels.js');
const q = console.log; console.log = () => {}; const res = check(+process.argv[2]); console.log = q;
const ends = res.outcomes; const win = [...new Set(ends.filter(o => o.r.leaves === 3).map(o => o.key))];
const minimal = win.filter(k => !win.some(j => j !== k && k.startsWith(j)));
const pins = new Set(ends.flatMap(o => [...o.key]));
const full = ends.filter(o => !o.partial);
console.log(`best ${res.best}; 3-leaf orders (shortest): ${minimal.join(' ')}; full orders tried ${full.length}, 3-leaf ${full.filter(o => o.r.leaves === 3).length}`);
for (const p of pins) if (minimal.every(k => k.includes(p))) ; else console.log('  pin', p, 'is not needed in some winning order');
