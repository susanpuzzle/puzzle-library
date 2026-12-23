process.env.N=1; require('./lv.js');
for (const n of (process.env.LV||"1,3,5,7,9,11,13,15").split(",").map(Number)) {
  const G=globalThis.Glasshouse; const L=G.LEVELS[n-1];
  const w=new G.World(L); w.settle(); const M=G.M;
  const cnt=()=>{const c={};for(const m of w.t) c[m]=(c[m]||0)+1;return c;};
  const c0=cnt(); const liq0=(c0[M.WATER]||0)+(c0[M.FEED]||0);
  const lost=[]; for(const ch of L.solution){ const d=w.drained; if(w.flaps.find(f=>f.id===ch)) w.toggle(ch); else w.pull(ch); (process.env.GAP? (()=>{for(let k=0;k<+process.env.GAP;k++) w.step();})() : w.settle(8000)); lost.push(ch+':'+(w.drained-d)); }
  w.settle(12000); const r=w.result(); const c1=cnt();
  const j=w.jarCount(); console.log(n, JSON.stringify(j), L.name, 'liquid at start', liq0, 'drained', w.drained, `(${Math.round(100*w.drained/liq0)}%)`, lost.join(' '), 'made', r.made, 'need/well/best', L.need, L.well, L.best||L.rich, 'compost start/end', c0[M.COMPOST]||0, c1[M.COMPOST]||0);
}
