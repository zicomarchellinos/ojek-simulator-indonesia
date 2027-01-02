
(()=>{'use strict';const $=s=>document.querySelector(s),cv=$('#world'),gl=cv.getContext('webgl',{antialias:false,alpha:true,powerPreference:'low-power'});if(!gl){$('#gateInfo').textContent='Browser ini belum mendukung WebGL. Coba Chrome atau browser yang lebih baru.';return}const state={x:0,z:0,speed:0,active:false,order:false,trip:false,cash:120000,fuel:82,energy:94,rating:5,hour:8,min:0,turn:0,signal:0,quality:'low',sound:true,lastOrder:0,tripDist:0};
const explore=new URLSearchParams(location.search).get('mode')==='jelajah';
const saveKey=explore?'narik-explore-car':'ojol3d-save';
if(explore)Object.assign(state,{explore:true,vehicle:'car',world:1,x:2871,z:-21,heading:Math.PI,offline:true,fuel:100,energy:100});
const draw=createRenderer(gl,cv);
function resize(){draw.resize(state.quality)}
window.addEventListener('resize',resize);
resize();

Object.assign(state,{foot:1,dive:0,braking:false,preview:false,orbit:2.22});
let last=0,drag=null,manual=false;
function inspect(show){
 state.preview=show;
 manual=false;
 $('.game').classList.toggle('preview',show);
 $('#showroom').classList.toggle('hidden',!show);
 resize();
}
$('#inspect').onclick=()=>inspect(true);
$('#back').onclick=()=>inspect(false);
cv.onpointerdown=e=>{
 if(state.active&&!state.indoor&&!state.ped){cv.setPointerCapture(e.pointerId);drag=e.clientX;return}
 if(!state.preview)return;
 cv.setPointerCapture(e.pointerId);
 manual=true;
 drag=e.clientX;
};
cv.onpointermove=e=>{
 if(drag===null)return;
 if(state.active)state.look=(state.look||0)-(e.clientX-drag)*.011;else state.orbit-=(e.clientX-drag)*.013;
 drag=e.clientX;
};
cv.onlostpointercapture=()=>drag=null;
function frame(t){
 if((!state.active&&!state.preview)||state.paused||state.breakOpen||document.hidden||state.phone||state.mapOpen){
  last=t;
  if(state.mapOpen)mini(t);
  motorAudio.tick(state,t);
  requestAnimationFrame(frame);return;
 }
 if(state.quality==='low'&&t-last<31){requestAnimationFrame(frame);return}
 const dt=Math.min(.055,(t-last)/1000);
 last=t;
 if(!state.active&&!state.preview)state.orbit=2.35+.2*Math.sin(t*.0004);
 if(state.preview&&!manual)state.orbit+=dt*.32;
 weather.frame(t,dt);
 if(state.active)tour.tick(dt,drag!==null);
 if(state.active&&state.indoor){
  life.walk(dt,axisX||Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),axisY||Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)));
  }else if(state.active&&state.ped){
  street.walk(dt,axisX||Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),axisY||Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)));
 }else if(state.active)drive(dt);
 state.foot+=(Math.max(0,1-state.speed*8)-state.foot)*(1-Math.exp(-dt*9));
 state.dive+=((state.braking?Math.min(1,state.speed*5):0)-state.dive)*(1-Math.exp(-dt*12));

 draw(state.active&&state.indoor?houseScene(state,t):buildScene(state,t),state.active&&state.ped?{...state,...state.ped,chase:0,fps:false}:state);
 gpsTick(state,t,toast);if(!state.indoor)mini(t);motorAudio.tick(state,t);
 requestAnimationFrame(frame);
}
const mini=setupMap(state,save);
function update(){ $('.right .panel h3').textContent=state.explore?'Jelajah MPV':state.vehicle==='car'?'Driver Mobil':'Driver Motor';$('.right .panel .muted').textContent='Level '+(1+Math.floor((state.completed||0)/10))+(state.offline?' • Offline':' • Online'); $('#cash').textContent='Rp '+Math.round(state.cash).toLocaleString('id-ID');$('#fuel').textContent=Math.round(state.fuel)+'%';$('#energy').textContent=Math.round(state.energy)+'%';$('#rating').textContent='★ '+state.rating.toFixed(1);$('#clock').textContent=String(state.hour).padStart(2,'0')+':'+String(state.min).padStart(2,'0');$('#location').textContent=jakarta.find(p=>city.dist(state,p)<55)?.name||city.goal?.name||state.road.e.name||'Simpang '+(state.x>9600?'Bekasi':'Jakarta Timur')}
function toast(s){let e=$('#toast');e.textContent=s;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1900)}
function simulate(){
 if(state.active&&!state.phone&&!state.mapOpen&&!state.breakOpen&&!state.paused){
  life.advance(3);weather.change();life.paint();
  if(!state.ped&&!state.indoor&&!state.trip&&!state.order&&Date.now()-state.lastOrder>1800&&state.fuel>0)orders.offer();
 }
 update();save();
}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({etoll:state.etoll,pass37:state.pass37,wiper:state.wiper,vehicle:state.vehicle,fleet:state.fleet,gear:state.gear,track:state.track===2?1:state.track,radioVolume:state.radioVolume,offline:state.offline,navVoice:state.navVoice,quality:state.quality,damage:state.damage,life:state.life,job:state.job,nextType:state.nextType,completed:state.completed,theme:state.theme,brightness:state.brightness,fps:!!state.fps,travel:state.travel,world:state.world,x:state.x,heading:state.heading,destination:state.destination,target:state.target,bank:state.bank,wallet:state.wallet,cash:state.cash,fuel:state.fuel,energy:state.energy,rating:state.rating,z:state.z,hour:state.hour,min:state.min,trip:state.trip,tripDist:state.tripDist,fare:state.fare,distance:state.distance}))}catch{}}try{let s=JSON.parse(localStorage.getItem(saveKey));if(s)Object.assign(state,s)}catch{}state.vehicle=(state.job?.vehicle||state.vehicle)==='car'?'car':'motor';state.fleet??={};city.init(state);$('#quality').value=state.quality;resize();const physics=installDrive(state,save);setInterval(simulate,1000);
$('#start').onclick=()=>{$('#lobby').classList.add('hidden');state.chase=state.heading;state.active=true;$('.game').classList.remove('menu');$('#mobile').hidden=false;musicMode();toast(state.indoor?'Selamat datang di rumah':state.trip?'Lanjutkan order':'Berkendara untuk mencari order');save()};$('#openSettings').onclick=()=>$('#settings').classList.remove('hidden');$('#closeSettings').onclick=()=>$('#settings').classList.add('hidden');$('#quality').onchange=e=>{state.quality=e.target.value;resize();save()};$('#sound').onchange=e=>state.sound=e.target.checked;$('#openAbout').onclick=()=>$('#about').classList.remove('hidden');$('#closeAbout').onclick=()=>$('#about').classList.add('hidden');$('#rideBtn').onclick=()=>{if(state.fuel<=0)toast('Bensin habis • gunakan isi bensin')};$('#refuel').onclick=()=>{if(state.fuel>=99){toast('Tangki penuh');return}if(state.cash<20000){toast('Saldo belum cukup');return}state.cash-=20000;record('Bensin',-20000);state.fuel=Math.min(100,state.fuel+45);update();save();toast('Bensin terisi • -Rp20.000')};
let axisX=0,axisY=0;function attachStick(){let s=$('#stick'),k=$('#knob'),rect;function set(e){rect=s.getBoundingClientRect();let dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2),r=rect.width*.34,m=Math.hypot(dx,dy);if(m>r){dx*=r/m;dy*=r/m}k.style.transform=`translate(${dx}px,${dy}px)`;axisX=dx/r;axisY=-dy/r}function stop(){axisX=axisY=0;k.style.transform=''}s.addEventListener('pointerdown',e=>{s.setPointerCapture(e.pointerId);set(e)});s.addEventListener('pointermove',e=>{if(s.hasPointerCapture(e.pointerId))set(e)});s.addEventListener('pointerup',stop);s.addEventListener('pointercancel',stop)}attachStick();let keys={};window.addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('blur',()=>{state.throttle=false;state.held=false;keys={};axisX=axisY=0;state.speed=0});
function drive(dt){
 
 const gas=axisY || Number(Boolean(keys.w||keys.arrowup));
 if(gas>.1&&!state.engine&&!state.fueling&&state.fuel)tour.start();
 const steer=axisX || Number(Boolean(keys.d||keys.arrowright))-Number(Boolean(keys.a||keys.arrowleft));
 if(state.fueling){state.speed=0;state.backHeld=false;state.throttle=false}
 if(state.reverse&&!state.backHeld)state.speed=0;
 if(!state.exchange)physics(dt,gas,steer,state.held||keys.s||keys.arrowdown);
 if(state.returning&&city.goal!==city.house&&city.dist(state,city.house)>17)state.returning=false;
 orders.tick(dt);
 $('#fuelPanel').classList.toggle('hidden',!state.station && state.fuel>0);

}
function signal(el,d){el.onpointerdown=()=>{state.signal=state.signal===d?0:d;$('#left').classList.toggle('active',state.signal===-1);$('#rightBtn').classList.toggle('active',state.signal===1);toast(state.signal?'Sein dinyalakan':'Sein dimatikan')};el.onpointerup=()=>{};el.onpointercancel=()=>{}}signal($('#left'),-1);signal($('#rightBtn'),1);const brakeButton=$('#brake');
brakeButton.onpointerdown=e=>{brakeButton.setPointerCapture(e.pointerId);state.held=true};
brakeButton.onlostpointercapture=()=>state.held=false;
$('#horn').onpointerdown=()=>{toast('Tiiin!');if($('#vibrate').checked)navigator.vibrate?.(60);if(state.sound){motorAudio.tone(440,.34,.13);motorAudio.tone(552,.32,.08)}};
const tracks=['lobby','ride'].map(name=>{const a=new Audio(name+'.mp3');a.loop=true;a.volume=name==='ride'?.19:.33;return a});
state.paused=false;
let localTitle='',radioIndex=1;
const chosenTrack=()=>state.track===3?radioIndex:(state.track??1);
for(const a of tracks)a.onended=()=>{
 if(state.active&&state.track===3){radioIndex=1-radioIndex;musicMode()}
};
function musicMode(){
 tracks.forEach((a,i)=>{
  a.loop=!state.active||state.track!==3;
  a.volume=state.active?(state.radioVolume??.22):.33;
  if(!state.paused&&!document.hidden&&$('#music').checked&&i===(state.active?chosenTrack():0))a.play().catch(()=>{});
  else a.pause();
 });
}
$('#music').onchange=musicMode;
document.addEventListener('visibilitychange',musicMode);
function fullscreenChanged(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement||matchMedia('(display-mode: fullscreen)').matches);
 state.paused=state.active&&!full;$('#gate').classList.toggle('hidden',!state.paused);
 if(!full){state.throttle=false;state.speed=0;state.held=false;axisX=axisY=0;keys={};$('#enter').textContent='LANJUT LAYAR PENUH';save()}
 musicMode();resize();
}
document.addEventListener('fullscreenchange',fullscreenChanged);
document.addEventListener('webkitfullscreenchange',fullscreenChanged);
$('#enter').onclick=async()=>{
 const root=document.documentElement;
 motorAudio.start();
 try{
  const ask=root.requestFullscreen||root.webkitRequestFullscreen;
  if(!ask)throw Error();
  await ask.call(root);
  fullscreenChanged();
 }catch{state.paused=true;$('#gate').classList.remove('hidden');$('#gateInfo').textContent='Layar penuh diperlukan. Buka tautan di Chrome Android atau komputer.'}
};
$('#pauseGame').onclick=()=>{
 street.mount(true);state.active=false;state.throttle=false;state.speed=0;state.held=false;state.turn=state.lean=state.wheel=0;$('#mobile').hidden=true;
 $('.game').classList.add('menu');$('#lobby').classList.remove('hidden');
 musicMode();save();
};
state.gear??={};
const media={
 title:()=>localTitle,
 volume(v){state.radioVolume=v;musicMode();save()},
 file(file){
  if(!file)return;
  if(tracks[2]){tracks[2].pause();URL.revokeObjectURL(tracks[2].src)}
  localTitle=file.name;
  const song=tracks[2]=new Audio(URL.createObjectURL(file));
  song.onerror=()=>{if(song===tracks[2]){media.music(1);toast('Format audio tidak didukung')}};
  media.music(2);
 },
 music(i){$('#music').checked=i>=0;if(i>=0)state.track=i;musicMode();save()},
 current(){return $('#music').checked?(state.track??1):-1},
 capture(selfie){
  const t=performance.now(),s=state;
  const view={...s,...s.ped,mirror:false,chase:s.ped?s.ped.heading:s.heading,look:selfie?Math.PI:0,fps:!selfie&&!s.indoor};
  const faces=s.indoor?houseScene(s,t):buildScene({...s,fps:!selfie},t);
  draw(faces,view);
  const photo=document.createElement('canvas'),k=Math.min(1,720/Math.max(cv.width,cv.height));
  photo.width=Math.round(cv.width*k);photo.height=Math.round(cv.height*k);
  const c=photo.getContext('2d'),sky=c.createLinearGradient(0,0,0,photo.height*.4);
  sky.addColorStop(0,s.sun>.4?'#3777b5':'#06142b');sky.addColorStop(1,s.sun>.4?'#f0e7d4':'#354662');
  c.fillStyle=sky;c.fillRect(0,0,photo.width,photo.height);
  c.drawImage(cv,0,0,photo.width,photo.height);
  if(!s.indoor&&!$('#rain').hidden)c.drawImage($('#rain'),0,0,photo.width,photo.height);
  return photo.toDataURL('image/jpeg',.8);
 }
};
const record=installPhone(state,save,update,media);const orders=installOrders(state,save,update,toast,record);
const life=installLife(state,save,update,toast,record);
const street=installStreet(state,save,update,toast,record,life);
const weather=installWeather(state);
tol37.init(state,record,toast,save,update);
const tour=installTour(state,record,toast,save,update);
life.paint();
installLobby(state,musicMode);garage(state,save,update);
$('#fuelPanel').style.opacity='.78';requestAnimationFrame(frame);update();
})();

