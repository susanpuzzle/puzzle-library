process.env.N=1; require('./lv.js'); const G=globalThis.Glasshouse, M=G.M, W=320;
for (const n of (process.env.LV||"1,3,5,7,9,11,13,15").split(",").map(Number)) { const L=G.LEVELS[n-1]; const w=new G.World(L); w.settle();
  for(const ch of L.solution){ if(w.flaps.find(f=>f.id===ch)) w.toggle(ch); else w.pull(ch); for(let k=0;k<120;k++) w.step(); }
  w.settle(12000); const j=w.jar; const out={};
  w.t.forEach((m,i)=>{ if(![M.WATER,M.FEED,M.FOOD,M.STONE,M.COMPOST,M.ASH].includes(m)) return; const x=i%W,y=(i/W)|0;
    if(j && x>=j.x && x<j.x+j.w && y>=j.y) return; const k=Object.keys(M).find(k=>M[k]===m)+'@'+(x>>3<<3)+','+(y>>3<<3); out[k]=(out[k]||0)+1;});
  const big=Object.entries(out).filter(([k,v])=>v>=3).map(([k,v])=>k+'x'+v);
  console.log(n, L.name, big.join(' ')||'clean');
}
