// Titik layanan di tepi jalan, termasuk satu deret dekat rumah.
const places=[
 ['Minimarket',2365,3785],['Bengkel',2380,3784],['Warteg',2394,3784],
 ['Halte TransJakarta',-810,5100],['MRT Senayan',-1069,4140],['Masjid',-310,4660],
 ['Angkringan',-1180,6050],['Minimarket',-810,4780],['Bengkel',-1300,4490]
].map(([name,x,z],i)=>{
 const road=city.nearest({x,z});
 return {name,x,z,i,road:{...road,name,site:{x,z}}};
});
function capital(out,p,i){
 const white=[.97,.94,.82],gold=[1,.69,.14],blue=[.16,.4,.49],red=[.72,.21,.12];
 const b=(x,y,z,w,h,l,c)=>cube(out,p.x+x,y,p.z+z,w,h,l,c);
 if(i===5){
  for(let j=0;j<5;j++)b(0,j,0,28-j*3,1,28-j*3,white);
  b(0,5,0,9,5,9,white);b(0,10,0,20,2,20,white);
  for(let j=0;j<9;j++)b(0,12+j*4,0,5-j*.23,4,5-j*.23,white);
  b(0,48,0,9,2,9,white);b(0,50,0,5,1,5,blue);
  for(let j=0;j<9;j++)b(Math.sin(j*.83)*.6,51+j*.67,0,4-j*.4,.69,4-j*.4,gold);
 }else if(i===6){
  for(let j=0;j<44;j++){
   const a=j*Math.PI/22,x=26*Math.sin(a),z=22*Math.cos(a);
   b(x,0,z,5,13,5,blue);b(x,13,z,9,1.7,9,white);
   b(x*1.105,0,z*1.13,1,13,1,white);b(x,9,z,6,1,6,red);
  }
 }else if(i===7){
  b(0,0,0,41,11,14,white);
  for(let j=-5;j<=5;j++)for(const y of [1,6])b(j*3.5,y,-7,1.8,3,.4,blue);
  for(let j=0;j<6;j++)b(0,11+j*.6,0,42-j*2,.66,16-j*2,red);
  b(0,13,0,6,8,6,white);b(0,21,0,7,1,7,red);b(0,22,0,.2,5,.2,white);
 }else{
  for(const x of [-9,9]){
   b(x,0,0,15,42+x,19,blue);
   for(let j=1;j<42+x;j+=3)b(x,j,0,15.6,.36,19.6,white);
  }
  b(0,15,0,16,4,6,gold);
 }
}
function cityProps(out,s){
 for(const p of places){
  if(city.dist(s,p)>130)continue;
  const b=(x,y,z,w,h,d,c)=>cube(out,p.x+x,y,p.z+z,w,h,d,c);
  const store=p.name==='Minimarket',transit=p.i===3||p.i===4,accent=store?colors.green:transit?colors.blue:colors.red;
  b(0,-.11,0,10,.13,7,colors.concrete);
  b(0,0,3,10,3.8,.22,colors.white);
  for(const x of [-4.9,4.9])b(x,0,0,.17,3.8,6,transit?colors.glass:colors.white);
  b(0,3.6,0,10.4,.58,7,accent);b(0,3.44,0,10.4,.16,7,colors.yellow);
  if(store){
   for(const x of [-3.4,3.4])for(let y=.3;y<2.2;y+=.55){
    b(x,y,0,1,.08,4,colors.white);
    for(let j=0;j<7;j++)b(x,y+.08,j*.54-1.6,.43,.37,.33,[colors.red,colors.blue,colors.yellow][j%3]);
   }
   b(0,0,1.1,3,1,.7,accent);b(.5,1,1,.48,.4,.22,colors.dark);
  }else if(transit){
   b(0,.55,0,7,.14,1,colors.blue);b(0,.55,.43,7,.92,.13,colors.blue);
  }else if(p.i===5){
   for(let j=0;j<9;j++)b(0,4+j*.39,0,6*Math.sqrt(1-(j/9)**2),.4,6*Math.sqrt(1-(j/9)**2),colors.green);
   b(4,0,2,1.2,12,1.2,colors.white);b(4,12,2,2,1,2,colors.yellow);
  }else if(p.name==='Bengkel'){
   b(-2,0,0,2,.35,4,colors.red);b(2,0,2,3,1.5,.9,colors.dark);
   for(const z of [-1,1])ring(out,p.x-2,.82,p.z+z,.45,.16,colors.dark);
  }else b(0,0,0,5,1,1,colors.yellow);
 }
}
function urbanActors(out,s,t){
 for(const p of places)if(city.dist(s,p)<37){
  const moving=p.i===5||p.i===3;
  human(out,{x:p.x+(moving?2*Math.sin(t*.0009):0),z:p.z+(p.name==='Minimarket'?2:.8)},t,colors.blue,3,moving?.7:0,Math.PI,1,.08);
 }
 const vendor={x:2338+13*Math.sin(t*.00023),z:3769};
 if(city.dist(s,vendor)<42){
  human(out,vendor,t,colors.red,3,.7,Math.cos(t*.00023)>0?1.57:-1.57);
  cube(out,vendor.x,.33,vendor.z-1,1.5,.9,.76,colors.yellow);
  cube(out,vendor.x,1.85,vendor.z-1,1.7,.16,1,colors.red);
  for(const d of [-1,1])cube(out,vendor.x+d*.67,1,vendor.z-1,.08,.9,.08,colors.dark);
 }
}
function installTour(s,record,toast,save,update){
 const el=id=>document.getElementById(id),root=document.querySelector('.game');
 Object.assign(s,{engine:true,helmet:true,damage:s.damage||0,beam:1,look:0,mirror:false});
 root.insertAdjacentHTML('beforeend',`<style>
 #tourTools{position:absolute;right:10px;bottom:38%;display:grid;gap:5px;z-index:4}
 #tourTools button,#tourMenu button{border-radius:13px;border:1px solid #8edabc;background:#053e31ef;color:white;padding:10px;font:bold 12px system-ui}
 #tourTools #service{background:#ecfff5;color:#064932}
 #tourMenu{margin:auto;background:#eefbf4;color:#073c31;border:0;border-radius:24px;padding:19px;width:min(365px,93vw);max-height:86dvh;font:14px system-ui}
 #tourMenu::backdrop{background:#041c1ab8}#tourMenu h2{margin:0 0 5px}
 #tourGrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:14px 0}
 #tourGrid button{background:#007449;min-height:46px}#tourMenu .off{background:#d6e9e1;color:#063e31}
 #tourMenu #doneTour{width:100%}.menu #tourTools,.inside #tourTools,.handover #tourTools,.preview #tourTools{display:none}
 @media(max-height:500px){#tourTools{right:110px;bottom:8px}#tourTools button{padding:6px}}
 </style><div id="tourTools"><button id="service" hidden></button><button id="bikeMenu">Motor</button></div>
 <dialog id="tourMenu"><h2>Kendaraan & kota</h2><div id="bikeStat"></div><div id="tourGrid"></div><button id="doneTour">Kembali</button></dialog>`);
 const dlg=el('tourMenu'),grid=el('tourGrid'),service=el('service');
 function add(name,fn,on=true){
  const b=document.createElement('button');b.textContent=name;b.className=on?'':'off';b.onclick=fn;grid.append(b);
 }
 function start(){
  if(s.ped||s.indoor||s.fueling)return;
  if(s.fuel<=0)return toast('Isi bensin dulu');
  s.engine=true;motorAudio.tone(86,.29);toast('Mesin menyala');
 }
 function menu(){
  el('bikeStat').textContent='Kondisi '+(100-s.damage)+'% · '+(s.engine?'Mesin hidup':'Mesin mati');
  grid.replaceChildren();
  if(!s.ped){
   add(s.engine?'Matikan mesin':'Starter',()=>{if(s.engine)s.engine=false;else start();menu()},s.engine);
   add(['Lampu mati','Lampu dekat','Lampu jauh'][s.beam],()=>{s.beam=(s.beam+1)%3;menu()},s.beam);
   add('Hazard '+(s.hazard?'ON':'OFF'),()=>{s.hazard=!s.hazard;menu()},s.hazard);
   if(s.vehicle==='car'){
    add('Wiper · '+s.wiper,()=>{s.wiper=({Auto:'Aktif',Aktif:'Mati',Mati:'Auto'})[s.wiper];save();menu()});
    if(city.dist(s,tol37.rest)<28)add('Istirahat · 30 menit',()=>{
     if(s.speed>.005){el('bikeStat').textContent='Berhenti dulu';return}
     s.energy=100;s.min+=30;if(s.min>=60){s.hour=(s.hour+1)%24;s.min-=60}
     s.engine=false;save();update();dlg.close();toast('Energi pulih · 30 menit berlalu')
    });
   }
   add('Spion '+(s.mirror?'ON':'OFF'),()=>{s.mirror=!s.mirror;menu()},s.mirror);
   for(const name of new Set(places.map(p=>p.name))){
    add(name,()=>{
     if(s.trip||s.order){el('bikeStat').textContent='Selesaikan order terlebih dahulu';return}
     const p=places.filter(p=>p.name===name).sort((a,b)=>city.dist(a,s)-city.dist(b,s))[0];
     s.returning=false;city.navigate(s,p.road);dlg.close();toast('Ikuti rute ke '+name);
    },false);
   }
  }else{
   if(s.vehicle!=='car')add(s.helmet?'Lepas helm':'Pakai helm',()=>{s.helmet=!s.helmet;menu()},s.helmet);
   add(s.run?'Jalan santai':'Lari',()=>{s.run=!s.run;menu()},s.run);
  }
 }
 el('bikeMenu').onclick=()=>{
  if(s.fueling)return;
  s.breakOpen=true;s.throttle=false;s.backHeld=false;menu();dlg.showModal();
 };
 el('doneTour').onclick=()=>dlg.close();dlg.onclose=()=>s.breakOpen=false;
 el('rideBtn').addEventListener('pointerdown',()=>{if(!s.engine)start()});
 const fill=el('refuel').onclick;
 el('refuel').onclick=()=>{
  if(s.fueling||s.speed>.005||s.ped||s.exchange)return toast('Berhenti dulu');
  if(s.fuel>=99||s.cash<20000)return fill();
  s.engine=false;s.fueling=3;s.throttle=false;
 };
 let lastLight=null,penalty=0,near,oldName='',lock=0;
 service.onclick=()=>{
  if(!near)return;
  if(!s.ped)return toast('Turun lalu dekati '+near.name);
  if(near.name==='Bengkel'){
   if(city.dist(s,near)>19)return toast('Parkir kendaraan lebih dekat');
   const fee=s.damage*500;if(!fee)return toast('Kendaraan masih prima');
   if(s.cash<fee)return toast('Saldo kurang');
   s.cash-=fee;s.damage=0;record('Servis bengkel',-fee);toast('Kendaraan selesai diservis');
  }else if(near.i===5||near.i===3||near.i===4){
   if(performance.now()<s.restUntil)return;
   s.restUntil=performance.now()+3200;s.ped.heading=Math.PI;
   s.energy=Math.min(100,s.energy+10);s.life.day+=Math.floor((s.hour*60+s.min+15)/1440);s.hour=(s.hour+Math.floor((s.min+15)/60))%24;s.min=(s.min+15)%60;toast('Istirahat 15 menit');
  }else{s.market=true;el('snack').onclick()}
  update();save();
 };
 function tick(dt,drag){
  if(!drag)s.look*=Math.exp(-dt*5);
  if(s.indoor)return;
  if(s.fueling){
   s.fueling=Math.max(0,s.fueling-dt);
   el('refuel').textContent='Mengisi '+Math.round(100-s.fueling*100/3)+'%';
   if(!s.fueling){fill();el('refuel').textContent='Isi Rp20.000';start()}
  }
  if(s.ped||s.fueling)s.backHeld=false;
  if(s.ped&&s.ped.walk>.1)s.restUntil=0;
  penalty-=dt;lock-=dt;
  if(s.impact){
   s.impact=false;
   if(lock<=0){s.speed=0;s.damage=Math.min(100,s.damage+12);lock=3;toast('Benturan • Kondisi '+(100-s.damage)+'%')}
  }
  if(!s.ped&&!s.reverse&&s.light?.value===0&&s.light.d<10&&s.light.d>7&&s.speed>.08)lastLight=s.light.junction;
  if(lastLight){
   const d=city.dist(lastLight,s);
   if(d>13||s.reverse||s.light?.value!==0&&d>6)lastLight=null;
   else if(d<6){
    lastLight=null;
    if(penalty<=0){const fine=Math.min(10000,s.cash);s.cash-=fine;record('Tilang lampu merah',-fine);penalty=8;toast('Lampu merah • Tilang Rp'+fine.toLocaleString('id-ID'));save()}
   }
  }
  const u=s.ped||s;
  near=places.find(p=>city.dist(p,u)<(s.ped?4:15));
  const label=near?(near.name==='Bengkel'&&s.ped?'Servis Rp'+s.damage*500:near.name):'';
  if(label!==oldName){service.hidden=!label;service.textContent=oldName=label}
  const labelVehicle=s.vehicle==='car'?'Mobil':'Motor';
  el('bikeMenu').textContent=s.ped?(s.vehicle==='car'?'Mode · ':'Helm · ')+(s.run?'Lari':'Jalan'):labelVehicle+(s.engine?'':' · OFF');
 }
 return {tick,start};
}
