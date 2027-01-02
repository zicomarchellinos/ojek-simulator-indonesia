
(()=>{'use strict';const $=s=>document.querySelector(s),cv=$('#world'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl){$('#lobby .box p').textContent='Browser ini belum mendukung WebGL. Coba Chrome atau browser yang lebih baru.';return}const state={x:0,z:0,speed:0,active:false,order:false,trip:false,cash:120000,fuel:82,energy:94,rating:5,hour:8,min:0,turn:0,signal:0,quality:'low',sound:true,lastOrder:0,tripDist:0};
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
 if(!state.preview)return;
 cv.setPointerCapture(e.pointerId);
 manual=true;
 drag=e.clientX;
};
cv.onpointermove=e=>{
 if(drag===null)return;
 state.orbit-=(e.clientX-drag)*.013;
 drag=e.clientX;
};
cv.onlostpointercapture=()=>drag=null;
function frame(t){
 const dt=Math.min(.055,(t-last)/1000);
 last=t;
 if(state.preview&&!manual)state.orbit+=dt*.32;
 if(state.active&&!state.phone)drive(dt);
 state.foot+=(Math.max(0,1-state.speed*8)-state.foot)*(1-Math.exp(-dt*9));
 state.dive+=((state.braking?Math.min(1,state.speed*5):0)-state.dive)*(1-Math.exp(-dt*12));

 draw(buildScene(state,t),state);
 mini();
 requestAnimationFrame(frame);
}
const miniC=$('#minimap'),mg=miniC.getContext('2d');function mini(){let d=window.devicePixelRatio||1,w=miniC.clientWidth,h=miniC.clientHeight;if(miniC.width!==w*d||miniC.height!==h*d){miniC.width=w*d;miniC.height=h*d}mg.setTransform(d,0,0,d,0,0);mg.fillStyle='#1c3032';mg.fillRect(0,0,w,h);mg.strokeStyle='#8a9987';mg.lineWidth=5;mg.beginPath();mg.moveTo(w*.44,0);mg.lineTo(w*.44,h);mg.moveTo(w*.74,0);mg.lineTo(w*.74,h);mg.moveTo(0,h*.26);mg.lineTo(w,h*.26);mg.moveTo(0,h*.68);mg.lineTo(w,h*.68);mg.stroke();mg.strokeStyle='#d0bd87';mg.lineWidth=2;mg.beginPath();mg.moveTo(w*.44,h*.68);mg.lineTo(w*.44,h*.26);mg.lineTo(w*.74,h*.26);mg.stroke();mg.fillStyle='#a9f05b';mg.beginPath();mg.arc(w*.44+state.x*2,h*(.9-.8*(state.z%100)/100),4,0,7);mg.fill();mg.fillStyle='#fff';mg.font='8px system-ui';mg.fillText('BEKASI ↑',3,11);mg.fillText('SPBU',3,h*.53);mg.fillText('JAKARTA',w-42,h-3)}
function update(){ $('#cash').textContent='Rp '+Math.round(state.cash).toLocaleString('id-ID');$('#fuel').textContent=Math.round(state.fuel)+'%';$('#energy').textContent=Math.round(state.energy)+'%';$('#rating').textContent='★ '+state.rating.toFixed(1);$('#clock').textContent=String(state.hour).padStart(2,'0')+':'+String(state.min).padStart(2,'0');let names=['Kampung Melayu','Jatinegara','Cakung','Kranji','Bekasi Barat'];$('#location').textContent=names[Math.min(4,Math.floor(Math.max(0,state.z)/24))]}
function toast(s){let e=$('#toast');e.textContent=s;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1900)}let tick=0;function simulate(){if(state.active&&!state.phone){state.min+=1;if(state.min>=60){state.min=0;state.hour=(state.hour+1)%24}if(state.speed>.02){if(state.fuel<0)state.fuel=0}if(state.trip&&state.tripDist>=state.distance){state.trip=false;state.cash+=state.fare;record('Order selesai',state.fare);state.rating=Math.min(5,state.rating+.01);state.tripDist=0;toast('Order selesai! +Rp'+state.fare.toLocaleString('id-ID'));$('#order').classList.remove('show');state.order=false;save()}if(!state.trip&&!state.order&&Date.now()-state.lastOrder>12000&&state.fuel>8){state.distance=60+Math.floor(Math.random()*120);state.fare=6000+state.distance*100;$("#fare").textContent="Rp "+state.fare.toLocaleString("id-ID");state.order=true;state.lastOrder=Date.now();$('#order').classList.add('show');$('#route').textContent='Ke arah '+'Bekasi'+' • '+(state.distance/50).toFixed(1)+' km';toast('Ada order baru masuk')}}update();save()}
function save(){try{localStorage.setItem('ojol3d-save',JSON.stringify({bank:state.bank,cash:state.cash,fuel:state.fuel,energy:state.energy,rating:state.rating,z:state.z,hour:state.hour,min:state.min,trip:state.trip,tripDist:state.tripDist,fare:state.fare,distance:state.distance}))}catch{}}try{let s=JSON.parse(localStorage.getItem('ojol3d-save'));if(s)Object.assign(state,s)}catch{}setInterval(simulate,1000);
$('#start').onclick=()=>{$('#lobby').classList.add('hidden');state.active=true;toast('Gas pelan-pelan, Bang!');save()};$('#openSettings').onclick=()=>$('#settings').classList.remove('hidden');$('#closeSettings').onclick=()=>$('#settings').classList.add('hidden');$('#quality').onchange=e=>{state.quality=e.target.value;resize()};$('#sound').onchange=e=>state.sound=e.target.checked;$('#openAbout').onclick=()=>$('#about').classList.remove('hidden');$('#closeAbout').onclick=()=>$('#about').classList.add('hidden');$('#accept').onclick=()=>{state.trip=true;state.order=false;state.tripDist=0;$('#order').classList.remove('show');toast('Order diterima • ikuti jalan ke depan')};$('#decline').onclick=()=>{state.order=false;state.lastOrder=Date.now();$('#order').classList.remove('show');toast('Order ditolak')};$('#rideBtn').onclick=()=>{if(state.fuel<=0){toast('Bensin habis • cari pom bensin');return}state.speed=Math.max(state.speed,.22);toast('Motor mulai melaju')};$('#refuel').onclick=()=>{if(state.fuel>=99){toast('Tangki penuh');return}if(state.cash<20000){toast('Saldo belum cukup');return}state.cash-=20000;record('Bensin',-20000);state.fuel=Math.min(100,state.fuel+45);update();save();toast('Bensin terisi • -Rp20.000')};
let axisX=0,axisY=0;function attachStick(){let s=$('#stick'),k=$('#knob'),rect;function set(e){rect=s.getBoundingClientRect();let dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2),r=rect.width*.34,m=Math.hypot(dx,dy);if(m>r){dx*=r/m;dy*=r/m}k.style.transform=`translate(${dx}px,${dy}px)`;axisX=dx/r;axisY=-dy/r}function stop(){axisX=axisY=0;k.style.transform=''}s.addEventListener('pointerdown',e=>{s.setPointerCapture(e.pointerId);set(e)});s.addEventListener('pointermove',e=>{if(s.hasPointerCapture(e.pointerId))set(e)});s.addEventListener('pointerup',stop);s.addEventListener('pointercancel',stop)}attachStick();let keys={};window.addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('blur',()=>{keys={};axisX=axisY=0;state.speed=0});
function drive(dt){
 const scale=dt*25;
 const gas=axisY || Number(Boolean(keys.w||keys.arrowup));
 const steer=axisX || Number(Boolean(keys.d||keys.arrowright))-Number(Boolean(keys.a||keys.arrowleft));
 state.braking=Boolean(state.held||keys.s||keys.arrowdown||gas<-.15);
 state.turn+=(steer-state.turn)*(1-Math.exp(-dt*8));
 state.speed=Math.max(0,Math.min(.95,state.speed+scale*(state.braking?-.085:gas*.035-.006)));
 if(state.fuel<=0)state.speed=0;
 const delta=state.speed*.42*scale;
 state.z+=delta;
 state.fuel=Math.max(0,state.fuel-delta*.032);
 state.energy=Math.max(0,state.energy-delta*.018);
 if(state.trip)state.tripDist+=delta;
 state.x=Math.max(-2.8,Math.min(2.8,state.x+state.turn*.095*scale*Math.min(1,state.speed*4)));
 $('#fuelPanel').classList.toggle('hidden',Math.abs(state.z%100-46)>8 && state.fuel>0);
 $('#rideBtn').textContent=state.trip?Math.max(0,Math.ceil((state.distance-state.tripDist)*20))+' m ↑':Math.round(state.speed*65)+' km/j • Gas';
}
function signal(el,d){el.onpointerdown=()=>{state.signal=state.signal===d?0:d;$('#left').classList.toggle('active',state.signal===-1);$('#rightBtn').classList.toggle('active',state.signal===1);toast(state.signal?'Sein dinyalakan':'Sein dimatikan')};el.onpointerup=()=>{};el.onpointercancel=()=>{}}signal($('#left'),-1);signal($('#rightBtn'),1);const brakeButton=$('#brake');
brakeButton.onpointerdown=e=>{brakeButton.setPointerCapture(e.pointerId);state.held=true};
brakeButton.onlostpointercapture=()=>state.held=false;
$('#horn').onpointerdown=()=>{toast('Tiiin!');if($('#vibrate').checked)navigator.vibrate?.(60);if(state.sound){try{let ac=new(window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=480;g.gain.value=.04;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}catch{}}};const record=installPhone(state,save,update);$('#fuelPanel').style.opacity='.78';requestAnimationFrame(frame);update();
})();
