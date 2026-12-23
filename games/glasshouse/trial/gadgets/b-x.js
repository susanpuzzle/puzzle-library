// Gadget B: a big X of two pins; water in the left pocket, feed in the right, compost below.
module.exports={name:'B',kind:'machine',makes:'COMPOST',need:60,well:80,rich:150,pieces:[
 {type:'plate',x:96,y:30,w:4,h:146},{type:'plate',x:164,y:30,w:4,h:146},
 {type:'pin',id:'A',x1:100,y1:40,x2:163,y2:100},{type:'pin',id:'B',x1:163,y1:40,x2:100,y2:100},
 {type:'fill',mat:'WATER',x:101,y:66,w:12,h:22},{type:'fill',mat:'FEED',x:151,y:72,w:12,h:14},
 {type:'fill',mat:'COMPOST',x:100,y:140,w:64,h:12},{type:'pin',id:'C',x:100,y:154,len:64},
 {type:'jar',x:108,y:182,w:48,h:30}]};
