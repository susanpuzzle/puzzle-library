// gadget harness: node g.js file.js [seq|all] [show]
const P='/home/user/puzzle-library/games/glasshouse/'; require(P+'engine.js');
const G=globalThis.Glasshouse; const {draw}=require(P+'check-levels.js');
const L=require(require('path').resolve(process.argv[2]));
const perms=a=>a.length?a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>x+r)):[''];
const subs=a=>{const out=[];for(const p of perms(a)) for(let i=1;i<=p.length;i++) out.push(p.slice(0,i));return [...new Set(out)];};
function run(seq,gap){const w=new G.World(L); w.settle(); for(const c of seq){ if(w.flaps.find(f=>f.id===c)) w.toggle(c); else if(!w.pull(c)) continue; if(gap) for(let k=0;k<gap;k++) w.step(); else w.settle(8000);} w.settle(12000); return w;}
const arg=process.argv[3]||'all', gap=+process.env.GAP||0;
if(arg==='all'){ const ids=new G.World(L).pins.map(p=>p.id).concat(new G.World(L).flaps.map(f=>f.id));
  const tally={}; for(const s of subs(ids)){const w=run(s,gap); const r=w.result(); const k=r.state+(r.leaves||''); (tally[k]=tally[k]||[]).push(s+(r.made!=null?':'+r.made+(r.food!=null?'/'+r.food:''):''));}
  for(const k in tally) console.log(k.padEnd(10), tally[k].join(' '));
} else { const w=run(arg,gap); if(process.argv[4]!=='q') console.log(draw(w).split('\n').filter((l,i)=>l.trim()||0).join('\n')); console.log(w.result(), 'drained',w.drained, w.jar?w.jarCount():''); }
