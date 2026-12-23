// Gadget D: a floor of two pins meeting in the middle; pebbles on the left half, compost on the right, over a ridge.
module.exports={name:'D',kind:'machine',makes:'COMPOST',need:30,well:40,rich:999,pieces:[
 {type:'plate',x:116,y:30,w:4,h:80},{type:'plate',x:200,y:30,w:4,h:80},
 {type:'plate',x:158,y:50,w:4,h:40},
 {type:'fill',mat:'STONE',x:120,y:70,w:38,h:16},{type:'fill',mat:'COMPOST',x:162,y:70,w:38,h:16},
 {type:'pin',id:'1',x:120,y:90,len:40},{type:'pin',id:'2',x:160,y:90,len:40,end:-1},
 {type:'plate',x:158,y:92,w:4,h:84},
 {type:'drain',x:118,w:40},{type:'jar',x:164,y:182,w:36,h:30}]};
