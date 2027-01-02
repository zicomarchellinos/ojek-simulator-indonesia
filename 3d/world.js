// Proyeksi lokal dalam meter. +Z utara dan +X timur.
// Koridor permainan berskala ringkas. Pertahankan urutan ruas OSM untuk ID save lama.
const jakarta=[
 ['Bundaran HI',-820,4876,0,24],['Blok M',-1080,3900,0,-23],
 ['Gedung DPR/MPR',-1390,4480,0,25],['Istana Merdeka',-820,5500,0,23],
 ['RSCM',-300,4970,0,22],
 ['Monas',-820,5200,33,0],['GBK',-1200,4200,0,39],
 ['Kota Tua',-1100,6060,0,25],['Senayan',-1080,4200,32,0]
].map(([name,x,z,dx,dz],i)=>({name,x,z,i,site:{x:x+dx,z:z+dz}}));
const gates=[[2868,8,'Jakarta'],[9828,6,'Bekasi'],[15522,1,'Cikarang']];
const canToll=s=>s.vehicle==='car'&&!s.order&&!s.trip;
function extendCity(names,paths,pumps){
 const id=([x,z])=>z<0?1e9+x*10000-z:x*10000+z;
 const street=(name,...points)=>paths.push([names.push(name)-1,...points.map(id)]);
 const circle=Array.from({length:16},(_,i)=>[-820+Math.round(24*Math.sin(i*Math.PI/8)),4900+Math.round(24*Math.cos(i*Math.PI/8))]);
 street('Bundaran HI',...circle,circle[0]);
 street('Jalan MH Thamrin',circle[0],[-820,5200],[-820,5420],[-820,5500]);
 street('Jalan Medan Merdeka Utara',[-1390,5500],[-820,5500],[-300,5500],[-100,5300]);
 street('Jalan Jenderal Sudirman',circle[8],[-820,4650],[-940,4480],[-1080,4200],[-1080,3900]);
 street('Jalan Asia Afrika',[-1080,3900],[-1390,3900],[-1390,4480],[-1390,4900],[-1390,5500]);
 street('Jalan Gatot Subroto',[-1390,4480],[-940,4480],[-300,4480],[2,4507]);
 street('Jalan Imam Bonjol',circle[4],[-570,4900],[-450,4970],[-300,4970],[-100,4970]);
 street('Jalan Diponegoro',[-300,5500],[-300,4970],[-300,4480],[-300,3900],[-1080,3900]);
 street('Jalan Kebon Kacang',circle[12],[-1390,4900]);
 street('Koridor Salemba',[-100,5300],[-100,4970],[2,4507]);
 street('Jalan Pintu Satu Senayan',[-1080,4200],[-1200,4200],[-1390,4200],[-1390,4480]);
 street('Jalan Gajah Mada',[-1390,5500],[-1390,6060],[-1100,6060],[-820,6060],[-820,5500]);
 // Jalur simulasi, ditambahkan setelah ruas kota agar ID lama tetap stabil.
 for(const [x,z,name] of gates)street('Tol GT '+name,[x,z],[x,-70],[x,-170],...(x===2868?[[2880,-200],[2910,-220]]:[[x,-220]]));
 street('Tol Jakarta–Cikampek',[2910,-220],[9828,-220],[15522,-220],[17900,-220],[17945,-205],[17960,-170],[17945,-135],[17900,-120],[17855,-135],[17840,-170],[17855,-205],[17900,-220]);
 pumps.push([-570,4900],[-1080,4200]);
}
const city=(()=>{
 const [names,paths,pumps]=streets, nodes=new Map(),edges=[],bins=new Map();
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 extendCity(names,paths,pumps);
 function point(id){
  if(!nodes.has(id))nodes.set(id,{id,x:Math.floor((id>=1e9?id-1e9:id)/10000),z:id>=1e9?-(id%10000):((id%10000)+10000)%10000,links:[]});
  return nodes.get(id);
 }
 let nextId=-1;
 for(const row of paths)for(let i=2;i<row.length;i++){
  const first=point(row[i-1]),end=point(row[i]),parts=Math.ceil(dist(first,end)/34);
  let a=first;
  for(let j=1;j<=parts;j++){
  const b=j===parts?end:{id:nextId--,x:first.x+(end.x-first.x)*j/parts,z:first.z+(end.z-first.z)*j/parts,links:[]};
  if(j!==parts)nodes.set(b.id,b);
  const len=dist(a,b);
  if(!len)continue;
  const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
  const e={a,b,len,dx,dz,name:names[row[0]],i:edges.length};
  e.toll=e.name.startsWith('Tol ');
  edges.push(e);a.links.push([b,len,e.toll]);b.links.push([a,len,e.toll]);
  for(let k=0;k<=Math.ceil(len/28);k++){
   const f=Math.min(len,k*28),key=Math.floor((a.x+dx*f)/80)*1000+Math.floor((a.z+dz*f)/80);
   if(!bins.has(key))bins.set(key,new Set());
   bins.get(key).add(e);
  }
  a=b;
  }
 }
 function around(p,r=110){
  let set=new Set();
  for(let i=Math.floor((p.x-r-20)/80);i<=Math.floor((p.x+r+20)/80);i++)
   for(let j=Math.floor((p.z-r-20)/80);j<=Math.floor((p.z+r+20)/80);j++){
    const list=bins.get(i*1000+j);if(list)for(const e of list)set.add(e);
   }
  return [...set];
 }
 function at(e,t,w=0){return {x:e.a.x+e.dx*t+e.dz*w,z:e.a.z+e.dz*t-e.dx*w}}
 function nearest(p,list=edges){
  let best={d:Infinity};
  for(const e of list){
   const t=clamp((p.x-e.a.x)*e.dx+(p.z-e.a.z)*e.dz,0,e.len);
   const q=at(e,t),d=dist(p,q);
   if(d<best.d)best={...q,e,t,d,node:t<e.len/2?e.a:e.b};
  }
  return best;
 }
 for(const p of jakarta)p.node=nodes.get(p.x*10000+p.z);
 const stations=pumps.map(([x,z])=>{const n=nearest({x,z},around({x,z},320));return {...n,site:{x,z}}}).filter(p=>p.d<300);
 const house=nearest({x:2330,z:3776});
 let route=[],goal=null,cache=[],center={x:-500,z:-500};
 function navigate(s,target){
  goal=target;route=[];
  if(!target)return;
  const from=s.road.node,to=target.node||target;
  const queue=[from],cost=new Map([[from,0]]),prev=new Map();
  while(queue.length){
   queue.sort((a,b)=>cost.get(b)-cost.get(a));
   const u=queue.pop();if(u===to)break;
   for(const [v,len,toll] of u.links){if(toll&&!canToll(s))continue;
    const d=cost.get(u)+len;
    if(d<(cost.get(v)??Infinity)){cost.set(v,d);prev.set(v,u);queue.push(v)}
   }
  }
  for(let n=to;n;n=prev.get(n))route.unshift(n);
  if(target.node)route.push(target);
 }
 function refresh(s){
  if(dist(s,center)>38){center={x:s.x,z:s.z};cache=around(s,185)}
  s.road=nearest(s,canToll(s)?cache:cache.filter(e=>!e.toll));
  const edge=s.road.e.toll?7:s.vehicle==='car'?4.62:5.1;
  if(s.road.d>edge){
   if(s.speed>.53&&Math.abs(s.road.dx*Math.cos(s.heading)-s.road.dz*Math.sin(s.heading))>.5)s.impact=true;
   s.x=s.road.x+(s.x-s.road.x)*edge/s.road.d;s.z=s.road.z+(s.z-s.road.z)*edge/s.road.d;
   s.speed*=.89;
  }
  s.station=stations.find(p=>dist(s,p)<20);
  if(goal&&s.node!==s.road.node){if(route[1]===s.road.node)route.shift();else navigate(s,goal)}
  s.node=s.road.node;
 }
 function init(s){
  if(!s.world||nearest(s).d>7){s.x=2330;s.z=3776;s.heading=1.53;s.trip=false;s.world=1}
  refresh(s);
  if(s.trip&&nodes.has(s.target))navigate(s,nodes.get(s.target));else s.trip=false;
 }
 function step(s,dt,gas){
  const startX=s.x,startZ=s.z,delta=(s.reverse?-1:1)*s.speed*18*dt;
  s.heading+=s.yawRate*dt;
  s.x+=Math.sin(s.heading)*delta;s.z+=Math.cos(s.heading)*delta;
  refresh(s);
  const moved=Math.hypot(s.x-startX,s.z-startZ);
  s.travel=(s.travel||0)+moved;
  if(!s.reverse&&!s.trip&&!s.order&&!s.returning&&s.speed>.07)s.searchMeters+=moved;
  if(s.explore){s.fuel=s.energy=100}else {s.fuel=Math.max(0,s.fuel-moved*(s.vehicle==='car'?.005:.003));s.energy=Math.max(0,s.energy-moved*.001);}
  if(s.trip)s.tripDist=s.distance-dist(s,goal||nodes.get(s.target));
  else if(goal&&dist(s,goal)<15)navigate(s,null);
 }
 return {house,at,dist,edges,nodes,stations,refresh,init,navigate,step,nearest,around,
 get roads(){return cache},get route(){return route},get goal(){return goal}};
})();
function setupMap(s,save){
 const c=document.querySelector('#minimap'),ctx=c.getContext('2d'),box=c.parentNode;
 let big=false,scale=1,cx,cz;
 const panel=document.createElement('div');
 panel.style.cssText='max-height:38%;overflow:auto;position:absolute;top:5px;left:6px;right:6px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center';
 for(const p of jakarta){
  const b=document.createElement('button');
  b.style.cssText='background:#006445;color:white;border:1px solid #85edbc;border-radius:12px;padding:7px;font:bold 12px system-ui';
  b.textContent=(p.i+1)+' · '+p.name;
  b.onclick=()=>{
   if(s.trip||s.order){b.textContent='Selesaikan order dulu';setTimeout(()=>b.textContent=(p.i+1)+' · '+p.name,1400);return}
   s.returning=false;city.navigate(s,p);big=s.mapOpen=false;box.classList.remove('big');
  };
  panel.append(b);
 }
 const tollButtons=[];
 for(const [x,z,name] of [...gates,[17900,-120,'Cikampek']]){
  const b=document.createElement('button');
  b.textContent='GT '+name;
  b.style.cssText='background:#164e85;color:white;border:1px solid #81caff;border-radius:12px;padding:7px;font:bold 12px system-ui';
  b.onclick=()=>{
   if(!canToll(s)||s.ped||s.indoor)return;
   s.returning=false;
   if(s.explore&&x===2868){
    city.navigate(s,null);
    Object.assign(s,{x:2871,z:-21,heading:Math.PI,chase:Math.PI,speed:0,yawRate:0});
    city.refresh(s);save();
   }else city.navigate(s,city.nearest({x,z:z<0?z:-70}));
   big=s.mapOpen=false;box.classList.remove('big');
  };
  panel.append(b);tollButtons.push(b);
 }
 panel.style.display='none';box.append(panel);
 box.title='Ketuk untuk melihat peta kota';
 c.onclick=e=>{
  if(big&&!s.trip&&e.detail!==0){
   const r=c.getBoundingClientRect();
   const p=city.nearest({x:cx+(e.clientX-r.left-r.width/2)/scale,z:cz-(e.clientY-r.top-r.height/2)/scale});
   if(p.d<550&&(!p.e.toll||canToll(s)))city.navigate(s,p);
  }
  big=!big;s.mapOpen=big;box.classList.toggle('big',big);s.speed=0;
 };
 const gas=document.querySelector('#findGas');
 gas.onclick=()=>{
  if(s.trip){gas.textContent='Selesaikan order';setTimeout(()=>gas.textContent='Cari SPBU',1400);return}
  const target=city.stations.reduce((a,b)=>city.dist(a,s)<city.dist(b,s)?a:b);
  city.navigate(s,target);gas.textContent='SPBU '+Math.round(city.dist(target,s))+' m';
  setTimeout(()=>gas.textContent='Cari SPBU',2200);
 };
 let last=-100;
 return t=>{
  if(!s.active||t-last<90)return;last=t;
  const w=c.clientWidth,h=c.clientHeight;
  if(!w||!h)return;
  if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2}
  const g=ctx;g.setTransform(2,0,0,2,0,0);
  g.fillStyle='#142e33';g.fillRect(0,0,w,h);
  scale=big?Math.min(w/21600,h/11800):w/(s.ped?65:440);
  cx=big?8250:(s.ped||s).x;cz=big?4250:(s.ped||s).z;
  const x=p=>w/2+(p.x-cx)*scale,y=p=>h/2-(p.z-cz)*scale;
  g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(const e of big?city.edges:city.around(s,340)){
   g.moveTo(x(e.a),y(e.a));g.lineTo(x(e.b),y(e.b));
  }
  g.lineWidth=big?1.3:4;g.strokeStyle='#77939a';g.stroke();
  if(big){
   for(const b of tollButtons)b.hidden=!canToll(s)||!!s.ped||!!s.indoor;
   tollButtons[0].textContent=s.explore?'Pindah ke GT Jakarta':'GT Jakarta';
  }
  g.beginPath();
  for(const e of big?city.edges:city.roads)if(e.toll){g.moveTo(x(e.a),y(e.a));g.lineTo(x(e.b),y(e.b))}
  g.strokeStyle='#49c8ff';g.lineWidth=big?3:6;g.stroke();
  panel.style.display=big?'flex':'none';
  for(const p of jakarta){
   const a=x(p),b=y(p);
   g.fillStyle='#85ffbb';g.beginPath();g.arc(a,b,big?4:5,0,7);g.fill();
   g.fillStyle='#fff';g.font='bold 10px system-ui';
   const label=big?String(p.i+1):p.name;
   g.fillText(label,Math.max(1,Math.min(w-g.measureText(label).width,a-4)),b-7);
  }
  if(city.goal){
   g.beginPath();g.moveTo(x(s),y(s));
   for(const p of city.route)g.lineTo(x(p),y(p));
   g.lineWidth=3;g.strokeStyle='#b6fb47';g.stroke();
   g.fillStyle='#ffca45';g.beginPath();g.arc(x(city.goal),y(city.goal),5,0,7);g.fill();
  }
  if(!big){
   g.fillStyle='#91ddfc';
   for(const a of traffic.cars)g.fillRect(x(a)-1.5,y(a)-1.5,3,3);
  }
  g.fillStyle='#ff7967';
  for(const p of city.stations)g.fillRect(x(p)-2,y(p)-2,4,4);
  g.fillStyle='#ffd089';g.font='bold 16px system-ui';g.fillText('⌂',x(city.house)-6,y(city.house)-6);
  const viewer=s.ped||s;
  if(!big)for(const p of stalls){
   if(city.dist(viewer,p)>(s.ped?36:260))continue;
   g.fillStyle='#7fffd3';g.font='bold 10px system-ui';
   g.fillText('ATM + Warung',x(p)-28,y(p)-8);
   g.fillRect(x(p)-2,y(p)-2,5,5);
  }
  if(s.ped){g.fillStyle='#ffd155';g.beginPath();g.arc(x(s),y(s),4,0,7);g.fill()}
  g.save();g.translate(x(viewer),y(viewer));g.rotate(viewer.heading);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-9);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath();g.fill();g.restore();
  g.fillStyle='white';g.font='bold 11px system-ui';
  if(big){
   g.fillText('JAKARTA',8,h-28);g.fillText('BEKASI',w-62,h-28);
   g.fillText(s.trip?'Ketuk untuk tutup':'Biru = Tol mobil • Merah = SPBU',9,h-10);
  }else g.fillText('U ↑',6,13);
 };
}

