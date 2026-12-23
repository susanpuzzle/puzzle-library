// Gadget C: a chamber whose side wall is pushed out once it holds enough weight.
module.exports={name:'C',kind:'machine',makes:'FOOD',need:200,well:300,best:400,pieces:[
 {type:'plate',x:120,y:10,w:4,h:60},{type:'plate',x:180,y:10,w:4,h:60},
 {type:'fill',mat:'WATER',x:124,y:30,w:56,h:12},{type:'pin',id:'1',x:124,y:44,len:56},
 {type:'plate',x:120,y:70,w:4,h:56},{type:'plate',x:180,y:70,w:4,h:30},
 {type:'push',id:'P',wall:{x:180,y:100,w:4,h:24},pad:{x:124,y:80,w:56,h:44},need:500,any:true,dir:1},
 {type:'fill',mat:'FEED',x:124,y:60,w:56,h:2},
 {type:'plate',x:184,y:124,w:30,h:3},
 {type:'jar',x:196,y:182,w:48,h:30}]};
