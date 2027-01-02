// Biaya awal penumpang, makanan, paket. Motor mempertahankan rumus lama.
const tariffs={
 motor:{base:[8000,9500,10500],step:100},
 car:{base:[15000,17000,19000],step:200}
};
function quoteFare(vehicle,kind,leg,direct){
 const price=tariffs[vehicle];
 return price.base[kind]+Math.round((vehicle==='car'?leg:direct)/25)*price.step;
}
function changeVehicle(s,next){
 if(s.explore||s.road?.e?.toll||s.order||s.trip||s.job||s.ped||s.fueling||s.exchange||!tariffs[next])return false;
 if(s.vehicle===next)return true;
 s.fleet[s.vehicle]={fuel:s.fuel,damage:s.damage};
 const data=s.fleet[next]||{fuel:82,damage:0};
 Object.assign(s,{vehicle:next,fuel:data.fuel,damage:data.damage,engine:true,turn:0,wheel:0,lean:0,speed:0,reverse:false,signal:0,hazard:false,backHeld:false});
 return true;
}
function garage(s,save,update){
 const $=id=>document.getElementById(id),room=$('showroom');
 room.insertAdjacentHTML('afterbegin',`<style>
 #showroom:not(.hidden){display:grid;grid-template-columns:1fr auto;gap:8px;background:linear-gradient(transparent,#021914e8 28%);padding:30px 16px max(12px,env(safe-area-inset-bottom))}
 #garageTypes{grid-column:1/-1;display:flex;gap:6px;justify-content:center}
 #garageTypes button{background:#0b3029;color:white;border:1px solid #b4f9db70;min-height:42px;padding:9px 17px}
 #garageTypes button[aria-pressed=true]{background:#69f6b3;color:#033c2a}
 #showroom b{font:700 16px system-ui;color:white}
 #showroom small{font:12px/1.45 system-ui;color:#defff0}
 .carMode #cockpit{display:none}
 #wheelDash{position:absolute;bottom:0;left:0;width:100%;height:22%;pointer-events:none;display:none;background:linear-gradient(transparent 18%,#14202a 20%,#060d14)}
 .carMode:not(.menu):not(.walking):not(.inside):not(.handover):not(.preview) #cockpit:not([hidden])~#wheelDash{display:block}
 #wheelDash:before{content:"";position:absolute;inset:19% 0 auto;height:5px;background:linear-gradient(90deg,#324651,#83c6b4,#324651);box-shadow:0 4px 15px #000}
 #gear37{position:absolute;left:26%;top:30%;color:#b8ffed;background:#08141c;border:2px solid #344954;padding:6px;border-radius:9px;font:bold clamp(10px,1.6vw,16px) monospace}
 #wheelDash:after{content:"";position:absolute;right:23%;top:33%;width:12%;height:22%;background:repeating-linear-gradient(#071016 0 4px,#49575e 4px 6px);border:3px solid #304450;border-radius:6px}
 #wheelDash svg{position:relative;display:block;margin:auto;width:200px;max-width:55vw}
 @media(max-height:480px){#showroom:not(.hidden){grid-template-columns:auto 1fr auto;align-items:center;padding:8px;gap:9px}#garageTypes{grid-column:auto}#showroom small{font-size:10px}#garageTypes button{padding:7px}}
 </style><div id="garageTypes"><button id="pickBike">Motor</button><button id="pickCar">Mobil MPV</button></div>`);
 $('cockpit').insertAdjacentHTML('afterend','<div id="wheelDash"><span id="gear37"></span><svg viewBox="0 0 200 200"><g fill="none" stroke="#455862" stroke-width="15"><circle cx="100" cy="100" r="88"/><path d="M13 85L100 103 187 85M100 103V188"/></g><circle cx="100" cy="100" r="33" fill="#152532"/></svg></div>');
 function paint(){
  const car=s.vehicle==='car',locked=!!(s.job||s.trip||s.order||s.fueling);
  document.querySelector('.game').classList.toggle('carMode',car);
  $('pickCar').setAttribute('aria-pressed',String(car));$('pickBike').setAttribute('aria-pressed',String(!car));
  $('pickCar').disabled=$('pickBike').disabled=locked;
  $('pickBike').disabled=locked||s.explore||!!s.road?.e?.toll;
  $('pickBike').textContent=s.explore?'Khusus MPV':s.road?.e?.toll?'Keluar tol dulu':'Motor';
  $('getOff').textContent=car?'Keluar mobil':'Turun motor';
  const fmt=n=>'Rp'+n.toLocaleString('id-ID');
  const fare=tariffs[s.vehicle];
  room.querySelector('b').innerHTML=(car?'MPV Kota':'Honda BeAT Deluxe')+' · '+Math.round(s.fuel)+'% BBM<small>Penumpang / makanan / paket<br>'+fare.base.map(fmt).join(' / ')+' · +'+fmt(fare.step)+' per 25 m</small><small>'+(locked?'Selesaikan order atau pengisian sebelum berganti.':'Geser untuk memutar · Pilihan otomatis disimpan')+'</small>';
  $('inspect').querySelector('span').textContent='Garasi · '+(car?'Mobil':'Motor');
 }
 function pick(v){if(changeVehicle(s,v)){paint();save();update()}}
 $('pickBike').onclick=()=>pick('motor');$('pickCar').onclick=()=>pick('car');
 $('inspect').addEventListener('click',paint);paint();
}
function mpv(out,s,t){
 const yaw=s.active?s.heading:s.orbit,sn=Math.sin(yaw),cs=Math.cos(yaw),body=[.82,.9,.88],rubber=[.047,.066,.078],metal=[.53,.65,.7],glass=[.074,.17,.21],green=[.02,.61,.33];
 const red=s.braking?[1,.04,.01]:[.67,.055,.043],lamp=s.engine&&s.beam?[1,.97,.79]:metal;
 const world=([x,y,z])=>[s.x+x*cs+z*sn,y-.045+(s.suspension||0)*.45,s.z+z*cs-x*sn];
 const quad=(a,b,c,d,color)=>out.push({pts:[a,b,c,a,c,d].map(world),c:color});
 function box(x,y,z,w,h,l,c){
  const i=out.length;cube(out,x,y,z,w,h,l,c);
  for(let j=i;j<out.length;j++)out[j].pts=out[j].pts.map(world);
 }
 // Profil bodi dengan sudut terpotong dan kaca depan miring.
 const row=(y,w,f,b,r)=>[[-w+r,y,f],[w-r,y,f],[w,y,f-r],[w,y,b+r],[w-r,y,b],[-w+r,y,b],[-w,y,b+r],[-w,y,f-r]];
 const rows=[row(.18,.83,2.02,-2.02,.2),row(.41,.92,2.14,-2.12,.22),row(.8,.9,2.09,-2.1,.18),row(.97,.87,1.38,-2.06,.16),row(1.58,.73,.61,-1.78,.12),row(1.69,.68,.48,-1.68,.15)];
 for(let k=0;k<5;k++)for(let i=0;i<8;i++){
  if(k===3&&i%2===0)continue;
  const a=rows[k],b=rows[k+1],j=(i+1)%8;
  quad(a[i],a[j],b[j],b[i],k===0?rubber:k===3?glass:body);
 }
 box(0,1.64,-.6,1.3,.055,2.12,body);
 box(0,.94,-.49,1.68,.04,2.76,rubber);
 box(0,1.49,-1.91,1.34,.07,.19,rubber);
 box(0,1.65,-1.85,1.46,.065,.23,body);
 box(0,.46,2.09,1.32,.25,.12,rubber);
 box(0,.74,2.07,.83,.1,.08,glass);
 box(0,.73,-2.1,1.55,.085,.065,red);
 box(0,.48,-2.135,.62,.18,.06,rubber);
 for(let i=-3;i<=3;i++)box(i*.067,.53,-2.17,.037,.073,.012,body);
 box(0,1.71,-.13,.57,.12,.29,green);
 box(0,1.72,-.286,.38,.066,.018,[.9,1,.9]);
 const phase=s.exchange?Math.min(1,s.exchange.elapsed/s.exchange.duration):0;
 const loading=s.exchange&&s.job?.kind===0;
 const side=exitSign(s);
 const open=loading?Math.min(1,Math.sin(Math.PI*phase)*1.8):0;
 for(const d of [-1,1]){
  box(d*.61,.66,2.087,.44,.13,.081,lamp);
  box(d*.68,.78,-2.09,.31,.19,.085,red);
  box(d*.68,.86,-2.093,.31,.055,.09,(s.hazard||s.signal===d)&&Math.floor(t/330)%2?[1,.63,.04]:metal);
  box(d*.84,1.06,.71,.33,.14,.21,body);
  box(d*.796,1.22,-.31,.08,.64,.105,rubber);
  box(d*.795,1.22,-1.54,.075,.64,.12,rubber);
  box(d*.9,.51,-.26,.05,.204,3.04,green);
  for(const z of [.02,-1.22])box(d*.9,.86,z,.04,.042,.2,metal);
  for(const z of [1.38,-1.38]){
   const a=z>0?s.wheel:0;
   function wheel(x,r,i){
    const q=i*Math.PI/8+(s.travel||0)/.333;
    const f=r*Math.cos(q);
    return [d*.84+x*Math.cos(a)+f*Math.sin(a),.34+r*Math.sin(q),z+f*Math.cos(a)-x*Math.sin(a)];
   }
   for(let i=0;i<16;i++){
    const x=d*.118;
    quad(wheel(x,.34,i),wheel(x,.34,i+1),wheel(-x,.34,i+1),wheel(-x,.34,i),rubber);
    quad(wheel(x,.34,i),wheel(x,.34,i+1),wheel(x,.211,i+1),wheel(x,.211,i),rubber);
    quad(wheel(x,.211,i),wheel(x,.211,i+1),wheel(x,0,i),wheel(x,0,i),i%2?metal:glass);
   }
  }
  for(const z of [.23,-.93]){
   box(d*.398,.97,z, .5,.32,.21,rubber);box(d*.398,1.28,z,.31,.19,.16,rubber);
  }
 }
 if(open){
  const x=side*(-.92-Math.sin(open)*1.01),z=-.34-Math.cos(open);
  quad([-.93*side,.32,-.34],[x,.32,z],[x,.96,z],[-.93*side,.96,-.34],body);
  quad([-.93*side,.96,-.34],[x,.96,z],[x,1.47,z],[-.93*side,1.47,-.34],glass);
 }
 function seated(x,z,c){
  box(x,1.0,z,.38,.29,.29,c);
  for(let i=0;i<10;i++){
   const pt=(a,h,r)=>[x+Math.sin(a*.62832)*r,h,z+Math.cos(a*.62832)*r];
   quad(pt(i,1.27,.094),pt(i+1,1.27,.094),pt(i+1,1.47,.136),pt(i,1.47,.136),colors.skin);
   quad(pt(i,1.47,.14),pt(i+1,1.47,.14),pt(i+1,1.58,.05),pt(i,1.58,.05),rubber);
  }
 }
 if(!s.ped)seated(.4,.46,green);
 if(s.trip&&s.job){
  const progress=s.exchange?(s.job.phase==='pickup'?phase:1-phase):s.job.phase==='delivery'?1:0;
  if(s.job.kind===0){
   if(progress>=.72)seated(-.4*side,-.73,[1,.48,.14]);
   else if(loading){
    const pt=world([(progress*2.38-2.75)*side,0,-1.29]);
    citizenRig(out,{x:pt[0],z:pt[2]},t,yaw+1.57*side,1,Math.max(0,progress-.37)*2,false,[.98,.46,.13]);
   }
  }else if(progress>.01)box(0,.97,-1.51,.62*progress,.41,.42,s.job.kind===1?green:[.83,.54,.22]);
 }
}
