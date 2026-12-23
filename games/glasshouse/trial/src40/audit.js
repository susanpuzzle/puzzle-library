const path='/home/user/puzzle-library/games/glasshouse/';require(path+'engine.js');require('/tmp/gh/v40/levels.js');const G=globalThis.Glasshouse;
const sol={1:['123'],2:['231',540],3:['123'],4:['123',110],5:['214'],6:['12',620],7:['2431'],8:['2134',118],9:['3214'],10:['2341',590],11:['1A23'],12:['1A23',460],13:['2341'],14:['A1A23',150],15:['312'],16:['1423',574],17:['213'],18:['123',500],23:['143'],24:['123',170],25:['314'],26:['231',700],27:['2341'],28:['2143',180],29:['31A2'],30:['1A423',648],31:['23145'],32:['1A4523',163],33:['213'],34:['A12A3',620],35:['21345'],36:['21345',140],37:['3214'],38:['A1A4B3',600],39:['2341'],40:['A12A345',163],19:['2341'],20:['1A32',246],21:['314'],22:['13A24',600]};
for(const n of (process.argv[2]||Object.keys(sol).join(',')).split(',').map(Number)){
 const [seq,amt]=sol[n]; const L=G.LEVELS[n-1]; if(amt) for(const p of L.pieces) if(p.carry) p.amount=amt;
 const w=new G.World(L); w.settle(); for(const c of seq){ if(w.flaps.find(f=>f.id===c)) w.toggle(c); else w.pull(c); w.settle(8000);}
 const left={}; const inJar=new Set(w.jar?w.jar.cells:[]);
 for(let i=0;i<w.t.length;i++){const m=w.t[i]; if(m>=5&&m!==8&&!inJar.has(i)) left[m]=(left[m]||0)+1;}
 const r=w.result(); console.log(n, L.name.padEnd(22), JSON.stringify(r), w.plant?('water '+w.plant.water+' fed '+w.plant.fed):'', 'drained '+w.drained, 'left '+JSON.stringify(left));
}
