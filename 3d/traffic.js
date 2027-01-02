// Jalur kiri. Setiap simpang berbagi satu jam simulasi untuk lampu dan pengendara.
const traffic=(()=>{
 const {dist,at}=city, fleet=[], signals=new Map(), lanes=new Map();
 let time=0,near=[],lastCenter=null,serial=0,replenish=0;
 for(const e of city.edges){
  for(const dir of [1,-1]){
   const from=dir===1?e.a:e.b,to=dir===1?e.b:e.a;
   if(!lanes.has(from))lanes.set(from,[]);
   lanes.get(from).push({e,dir,from,to,x:e.dx*dir,z:e.dz*dir,len:e.len});
  }
 }
 const cells=new Map();
 for(const [p,ways] of lanes){
  if(ways.some(l=>l.e.toll)||ways.length<3)continue;
  const key=Math.floor(p.x/65)*1000+Math.floor(p.z/65);
  if(cells.has(key))continue;
  if(!ways.some(a=>ways.some(b=>Math.abs(a.x*b.z-a.z*b.x)>.63)))continue;
  cells.set(key,p);signals.set(p,{p,ways,offset:(p.id%24+24)%24});
 }
 function lamp(p,x,z){
  const l=signals.get(p),axis=l.ways[0];
  const phase=(time+l.offset+(Math.abs(axis.x*x+axis.z*z)<.707?12:0))%24;
  return phase<9?2:phase<11?1:0;
 }
 function position(l,t,w=-2.5){
  return at(l.e,l.dir===1?t:l.len-t,l.dir*w);
 }
 function choose(l,id){
  const options=lanes.get(l.to).filter(o=>o.to!==l.from);
  if(!options.length)return lanes.get(l.to)[0];
  options.sort((a,b)=>(b.x-a.x)*l.x+(b.z-a.z)*l.z);
  return options[(id+l.to.id)%4===0?options.length-1:0];
 }
 function populate(s){
  const cap=({low:7,medium:10,high:14,ultra:18})[s.quality]||8;
  const options=city.roads.filter(e=>e.len>16&&city.nearest(s,[e]).d<90);
  if(!options.length)return;
  for(let i=0;i<32&&fleet.length<cap;i++){
   const e=options[(i+serial*7)%options.length];
   const l=lanes.get((i+serial)%2?e.a:e.b).find(a=>a.e===e);
   const t=5+Math.random()*(l.len-10),p=position(l,t);
   if(dist(p,s)<(time<1?11:43)||dist(p,s)>102||fleet.some(c=>dist(c,p)<11))continue;
   const type=serial%(e.toll?3:4);
   fleet.push({...p,l,t,type,id:serial++,speed:3,max:[8,10,7,11][type],angle:Math.atan2(l.x,l.z)});
  }
 }
 // Lihat beberapa segmen ke depan karena satu tikungan OSM bisa terdiri dari banyak ruas pendek.
 function approach(c){
  let l=c.l,d=l.len-c.t;
  for(let i=0;i<10&&d<38;i++){
   if(signals.has(l.to)&&d>6){
    const light=lamp(l.to,l.x,l.z);
    if(light!==2&&!(light===1&&d-9<c.speed*.65))return Math.max(0,d-9);
    break;
   }
   l=choose(l,c.id);d+=l.len;
  }
  return Infinity;
 }
 function advance(c,dt,s){
  let gap=approach(c);
  const l=c.l;
  function follow(other){
   const dx=other.x-c.x,dz=other.z-c.z,f=dx*l.x+dz*l.z;
   if(f>0&&f<23&&Math.abs(dx*l.z-dz*l.x)<1.55)
    gap=Math.min(gap,Math.max(0,f-(other===s?3.7:5.5)));
  }
  follow(s);for(const o of fleet)if(o!==c)follow(o);
  const goal=Math.min(c.max,Math.sqrt(6*gap));
  c.stopping=goal<c.speed||goal<.1;
  c.speed+=Math.max(-5*dt,Math.min(2.3*dt,goal-c.speed));
  c.t+=Math.min(gap,c.speed*dt);
  while(c.t>=c.l.len){c.t-=c.l.len;c.l=choose(c.l,c.id)}
  if(c.l.e.toll&&c.type===3)c.type=0;
  const q=position(c.l,c.t),factor=1-Math.exp(-dt*10);
  c.x+=(q.x-c.x)*factor;c.z+=(q.z-c.z)*factor;
  const diff=Math.atan2(c.l.x,c.l.z)-c.angle;
  c.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*factor;
 }
 function tick(s,dt){
  time+=dt;replenish-=dt;
  if(!lastCenter||dist(lastCenter,s)>25){
   lastCenter={x:s.x,z:s.z};
   near=[...new Set(city.roads.flatMap(e=>[e.a,e.b]))].filter(p=>signals.has(p)&&dist(p,s)<125);
  }
  if(replenish<=0){
   replenish=1.1;
   for(let i=fleet.length-1;i>=0;i--)if(dist(fleet[i],s)>120)fleet.splice(i,1);
   populate(s);
  }
  for(const c of fleet)advance(c,dt,s);
  const dx=Math.sin(s.heading),dz=Math.cos(s.heading);
  s.light=null;
  for(const p of near){
   const x=p.x-s.x,z=p.z-s.z,d=x*dx+z*dz;
   if(d<5||d>65||Math.abs(x*dz-z*dx)>7||d>=(s.light?.d??Infinity))continue;
   s.light={junction:p,value:lamp(p,dx,dz),d};
  }
  // Rem bantuan jika kendaraan tepat di depan.
  for(const c of fleet){
   const x=c.x-s.x,z=c.z-s.z,f=(s.reverse?-1:1)*(x*dx+z*dz);
   if(f<=0||f>16||Math.abs(x*dz-z*dx)>((c.type===3 ? .77 : 1.22)+(s.vehicle==='car'?.54:0)))continue;
   const limit=Math.sqrt(Math.max(0,11*(f-(c.type===3?1.7:3.1)-(s.vehicle==='car'?1.38:0))))/18;
   if(!s.ped&&s.speed>.42&&f<(s.vehicle==='car'?4.6:3.3))s.impact=true;
   if(s.speed>limit){s.speed=limit;s.braking=true}
  }
 }
 function paint(out,s){
  const lights=[[1,.055,.03],[1,.75,.02],[.03,1,.35]];
  for(const p of near){
   if(dist(s,p)>78)continue;
   const lanesHere=signals.get(p).ways;
   if(dist(s,p)<40){
    const l=lanesHere[0],phase=(time+signals.get(p).offset)%24;
    const cop=position(l,11,-6.45);
    human(out,cop,0,[.7,.72,.59],3,0,Math.atan2(l.z,-l.x),1,.05,true);
    if(phase>=12&&phase<21){
     const q=position(l,7,(phase-12)*1.45-6.5);
     human(out,q,time*1000,colors.yellow,3,1,Math.atan2(l.z,-l.x),1,.05,true);
    }
   }
   for(const lane of lanesHere){
    const q=position(lane,7,5.55),active=lamp(p,lane.x,lane.z);
    cube(out,q.x,-.05,q.z,.115,3.6,.115,colors.dark);
    cube(out,q.x-.32*lane.z,3.37,q.z+.32*lane.x,.75,.12,.75,colors.dark);
    const x=q.x-.77*lane.z,z=q.z+.77*lane.x;
    cube(out,x,2.15,z,.48,1.44,.48,[.035,.05,.07]);
    for(let i=0;i<3;i++)cube(out,x+.24*lane.x,3.12-.43*i,z+.24*lane.z,.325,.33,.325,i===active?lights[i]:[.11,.14,.15]);
    const a=lane.dir===1?9:lane.len-9;
    strip(out,lane.e,a,a+.34,lane.dir*2.7,2.53,-.012,colors.white);
    for(let j=-4;j<=4;j++)strip(out,lane.e,a-2.3*lane.dir,a-.85*lane.dir,j*1.12,.27,-.016,colors.white);
   }
  }
  for(const c of fleet){
   const range=dist(c,s);
   if(range>({low:45,medium:60,high:80,ultra:99})[s.quality])continue;
   const sn=Math.sin(c.angle),cs=Math.cos(c.angle);
   function part(x,y,z,w,h,d,color){
    const start=out.length;
    cube(out,0,y,0,w,h,d,color);
    for(let i=start;i<out.length;i++)for(const p of new Set(out[i].pts)){
     const a=p[0],b=p[2];p[0]=c.x+(a+x)*cs+(b+z)*sn;p[2]=c.z+(b+z)*cs-(a+x)*sn;
    }
   }
   if(range>(s.quality==='low'?24:44)){
    const bike=c.type===3;
    part(0,.1,0,bike?.48:1.87,bike?.78:1,bike?1.4:4,colors.blue);
    part(0,1,0,bike?.39:1.68,.53,bike?.4:2,colors.glass);
    if(s.sun<.65)part(0,.55,bike?.75:2.06,bike?.25:1.3,.15,.12,[1,.89,.58]);
    continue;
   }
   if(s.sun<.65){
    if(c.type===3)part(0,.69,.78,.22,.19,.12,[1,.94,.62]);
    for(const x of [-.58,.58])if(c.type!==3)part(x,.59,2.06,.37,.17,.11,[1,.96,.7]);
   }
   if(c.type===3){
    for(const z of [-.55,.55])part(0,0,z,.15,.48,.49,colors.dark);
    part(0,.35,0,.43,.43,1.48,colors.blue);
    human(out,c,0,colors.green,'bike',0,c.angle,1,-.08,true);
    part(0,.57,-.75,.22,.1,.045,[1,.1,.07]);
    continue;
   }
   const bus=c.type===2;
   if(!bus&&dist(c,s)<(s.quality==='low'?31:54)){
    const type=c.type===0?3:[10,11,12][c.id%3];
    model(out,type,c,type===11?4.65:4.25,c.angle);
   }
   else{
    const paint=bus?[.09,.69,.7]:c.type===1?[.82,.9,.94]:colors.yellow;
    part(0,.21,0,1.83,.75,4,paint);
    part(0,.95,0,1.67,bus ? .91 : .5,bus?3.73:2.28,colors.dark);
    part(0,bus?1.86:1.45,0,1.72,.1,bus?3.8:2.3,paint);
    for(const x of [-.87,.87])for(const z of [-1.27,1.27])part(x,0,z,.23,.52,.58,colors.dark);
   }
   for(const x of [-.63,.63]){
    part(x,.62,-2,.33,.18,.09,c.stopping?[1,.07,.03]:[.6,.06,.04]);
    part(x,.62,2,.35,.16,.08,colors.white);
   }
  }
 }
 return {tick,paint,get cars(){return fleet}};
})();

