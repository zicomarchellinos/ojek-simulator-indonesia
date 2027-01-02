// Saldo lama s.cash tetap rekening. Dompet fisik mulai kosong.
const stalls=[{x:2340,z:3784},...jakarta.map(p=>({x:p.x+36,z:p.z+(p.i===0?15:9)})),...city.stations.map(p=>city.at(p.e,p.t,10))]
 .filter((p,i,a)=>!i||a.slice(0,i).every(q=>city.dist(p,q)>22)&&city.nearest(p,city.around(p,35)).d>7)
 .map(p=>({...p,atm:{x:p.x-3.5,z:p.z},road:city.nearest(p,city.around(p,110))}));
const snacks=[['Air mineral',3000,0,32,0],['Es teh manis',5000,0,25,6],['Gorengan',2000,9,0,2],['Nasi uduk',12000,38,0,12]];
function payStreet(s,method,value,record){
 if(method==='atm'){
  if(![10000,20000,50000,100000].includes(value)||s.cash<value)return false;
  s.cash-=value;s.wallet+=value;record('Tarik tunai ATM',-value);return true;
 }
 const item=snacks[value],key=method==='cash'?'wallet':'cash';
 if(!['cash','qris'].includes(method)||!item||s[key]<item[1])return false;
 const [name,price,food,water,energy]=item;
 s[key]-=price;
 if(method==='qris')record('QRIS · '+name,-price);
 s.life.food=Math.min(100,s.life.food+food);s.life.water=Math.min(100,s.life.water+water);
 s.energy=Math.min(100,s.energy+energy);return true;
}
function drawStalls(out,s){
 for(const p of stalls){
  if(city.dist(p,s)>110)continue;
  const box=(x,y,z,w,h,d,c)=>cube(out,p.x+x,y,p.z+z,w,h,d,c);
  const green=[.02,.47,.25],milk=[1,.93,.76],blue=[.05,.26,.53];
  shopSign(out,p,"WARUNG",2.73,4.3,green);shopSign(out,p.atm,"ATM",2.23,1.65,blue);
  box(-1,-.12,0,7,.13,4,colors.concrete);
  box(0,0,1.35,4,2.6,.18,green);
  for(const a of [-1,1])box(a*1.92,0,0,.12,2.6,2.7,milk);
  box(0,0,-.9,4,1,.7,green);box(0,1,-.9,4.2,.08,.9,milk);
  for(let j=-4;j<=4;j++){
   box(.48*j,2.48,0,.48,.24,3.4,j%2?green:milk);
   box(.37*j,1.08,-.9,.21,.21+.09*(j%3),.25,j%2?colors.yellow:colors.red);
  }
  human(out,p,0,[.91,.43,.14],3,0,Math.PI,1,.07,true);
  box(-3.5,0,0,1.33,2.24,1,blue);
  box(-3.5,1.2,-.53,.94,.55,.07,[.36,.95,1]);
  box(-3.5,.98,-.66,1,.14,.44,milk);
  box(-3.5,.73,-.52,.57,.07,.08,colors.dark);
  box(-3.5,1.96,0,1.44,.16,1.25,milk);
 }
}
function installStreet(s,save,update,toast,record,life){
 const el=id=>document.getElementById(id),root=document.querySelector('.game');
 s.wallet??=0;
 const rp=n=>'Rp'+n.toLocaleString('id-ID');
 el('lifeUI').insertAdjacentHTML('beforeend','<button id="getOff">Turun motor</button>');
 root.insertAdjacentHTML('beforeend',`<style>
 .game.walking :is(.pedals,#ride,#dash,#cameraMode,#cockpit,#house,#signalInfo,#fuelPanel,#findGas){display:none!important}
 .game #getOff{background:#007245;color:white;border:1px solid #87f7bc}
 #counter{position:absolute;right:12px;bottom:26px;display:grid;gap:6px;z-index:4}
 #counter button,#streetDialog button{background:#007949;color:white;border-radius:13px;padding:12px;font-weight:bold}
 #counter button:disabled{background:#10352fee;color:#ddffef}
 .game:not(.walking) #counter,.menu #counter{display:none}
 #streetDialog{margin:auto;width:min(92vw,370px);max-height:90dvh;padding:20px;border:none;border-radius:22px;background:#f0fff7;color:#103c30;font:15px system-ui}
 #streetDialog::backdrop{background:#011e19aa}
 #streetDialog h2{margin:0 0 12px}#streetDialog button{display:block;width:100%;margin-top:8px}
 #streetDialog button:last-child{background:#d7efe4;color:#064e39}
 #streetDialog p{margin:12px 0;line-height:1.5}
 </style><div id="counter"><button id="atm"></button><button id="snack"></button></div><dialog id="streetDialog"></dialog>`);
 const dialog=el('streetDialog'),toggle=el('getOff');
 const near=(p,atm=false)=>stalls.reduce((a,b)=>city.dist(p,atm?a.atm:a)<city.dist(p,atm?b.atm:b)?a:b);
 const range=(atm)=>{const p=near(s.ped,atm);return city.dist(s.ped,atm?p.atm:p)};
 const find=document.createElement('button');
 find.textContent='ATM + Warung';find.style.cssText='background:#fff;color:#064831;border-radius:12px;padding:7px;font-weight:bold';
 el('minimap').parentNode.querySelector('div').append(find);
 find.onclick=()=>{
  if(s.trip||s.order||s.ped){find.textContent='Naik kendaraan tanpa order';setTimeout(()=>find.textContent='ATM + Warung',1600);return}
  const p=near(s);s.returning=false;city.navigate(s,{...p.road,site:p,name:'ATM + Warung'});
  el('minimap').click();
 };
 function mount(force=false){
  if(s.ped&&!force){s.ped.mounting=true;s.ped.walk=0;return}
  s.helmet=true;
  s.ped=null;s.throttle=s.backHeld=s.reverse=false;s.chase=s.heading;
  root.classList.remove('walking');toggle.textContent=s.vehicle==='car'?'Keluar mobil':'Turun motor';
 }
 toggle.onclick=()=>{
  if(s.ped){
   if(s.ped.mounting)return;
   if(city.dist(s,s.ped)>2.6)return toast('Dekati kendaraan di titik kuning');
   if(s.vehicle!=='car'&&s.helmet===false)return toast('Pakai helm di menu Motor');
   mount();return;
  }
  if(s.fueling)return toast('Tunggu pengisian selesai');if(s.trip||s.order||s.exchange)return toast('Selesaikan atau tolak order dulu');
  if(s.speed>.005)return toast('Berhenti dulu untuk turun');
  s.speed=0;s.throttle=s.backHeld=s.reverse=false;
  s.engine=false;s.signal=0;s.look=0;const side=s.vehicle==='car'?1.65:-1;s.ped={blend:0,x:s.x+side*Math.cos(s.heading),z:s.z-side*Math.sin(s.heading),heading:s.heading,walk:0};
  root.classList.add('walking');toast('Jalan dengan joystick • Kendaraan ditandai kuning');
 };
 dialog.onclose=()=>{s.market=false;s.breakOpen=false};
 function show(atm,item=-1,message=''){
  if(!s.ped||(!s.market&&range(atm)>3.2))return;
  s.breakOpen=true;dialog.replaceChildren();
  const line=(tag,text,fn)=>{const b=document.createElement(tag);b.textContent=text;if(fn)b.onclick=fn;dialog.append(b)};
  const btn=(text,fn)=>line('button',text,fn);
  line('h2',atm?'ATM Nusantara':s.market?'Kios Nusantara':'Warung Bu Sri');
  line('div','Rekening '+rp(s.cash)+' · Tunai '+rp(s.wallet));
  if(message)line('p',message);
  function pay(method,n){
   if(!dialog.open||!s.ped||(!s.market&&range(atm)>3.2))return;
   if(!payStreet(s,method,n,record))return show(atm,item,'Saldo '+(method==='cash'?'tunai':'rekening')+' kurang.');
   save();update();life.paint();
   show(atm,-1,atm?rp(n)+' masuk dompet tunai.':snacks[n][0]+' dibayar dengan '+method.toUpperCase()+'.');
  }
  if(atm){
   line('p','Pilih nominal tarik tunai • Simulasi');
   for(const n of [10000,20000,50000,100000])btn(rp(n),()=>pay('atm',n));
  }else if(item<0){
   snacks.forEach(([name,n],i)=>btn(name+' · '+rp(n),()=>show(false,i)));
  }else{
   const [name,n,f,w,e]=snacks[item];
   line('p',name+' • '+rp(n)+' — '+['Kenyang +'+f,'Minum +'+w,'Energi +'+e].filter((_,i)=>[f,w,e][i]).join(' · '));
   btn('Bayar tunai',()=>pay('cash',item));btn('Bayar QRIS (simulasi)',()=>pay('qris',item));btn('Kembali',()=>show(false));
  }
  btn('Tutup',()=>dialog.close());if(!dialog.open)dialog.showModal();
 }
 el('atm').onclick=()=>show(true);el('snack').onclick=()=>show(false);
 function walk(dt,x,z){
  const u=s.ped,m=Math.hypot(x,z),step=dt*(s.run?4.6:2.55)/Math.max(1,m);
  if(u.mounting){u.blend-=dt*2;if(u.blend<=0)mount(true);return}
  u.blend=Math.min(1,u.blend+dt*2);
  if(u.blend<1)return;
  u.walk=Math.min(1,m)*(s.run?1.28:1);
  if(m>.08){
   u.heading=Math.atan2(x,z);
   const q={x:u.x+x*step,z:u.z+z*step};
   const dx=q.x-s.x,dz=q.z-s.z,sn=Math.sin(s.heading),cs=Math.cos(s.heading);
   const clear=s.vehicle!=='car'||Math.abs(dx*cs-dz*sn)>1.12||Math.abs(dx*sn+dz*cs)>2.35;
   if(clear&&!places.some(p=>p.name==='Minimarket'&&((Math.abs(q.x-p.x)>4.6&&Math.abs(q.x-p.x)<5.22&&Math.abs(q.z-p.z)<3.3)||(Math.abs(q.x-p.x)<5&&Math.abs(q.z-p.z-3)<.28)))&&city.dist(q,s)<45&&city.dist(q,s)>.64&&city.nearest(q,city.roads).d<14&&
     !stalls.some(p=>Math.abs(q.x-p.x)<2.18&&Math.abs(q.z-p.z)<1.52||city.dist(q,p.atm)<.97)){
    u.x=q.x;u.z=q.z;
   }
  }
  traffic.tick(s,dt);
  const d=city.dist(u,s);
  toggle.textContent=d<=2.6?(s.vehicle==='car'?'Masuk mobil':'Naik motor'):(s.vehicle==='car'?'Mobil':'Motor')+' · '+Math.ceil(d)+' m';
  for(const id of ['atm','snack']){
   const b=el(id),r=range(id==='atm');
   b.disabled=r>3.2;b.textContent=(id==='atm'?'ATM':'Warung')+(b.disabled?' · '+Math.ceil(r)+' m':' • Buka');
  }
 }
 return {walk,mount};
}
