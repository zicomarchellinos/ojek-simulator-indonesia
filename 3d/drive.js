// Kecepatan internal 0..1 = 0..18 m/s. Jarak antarsumbu dalam meter.
function installDrive(s,save){
 const el=id=>document.getElementById(id);
 const root=document.querySelector('.game');
 root.insertAdjacentHTML('beforeend',`
 <style>
 .game.menu .driving,.game.preview .driving,.driving[hidden]{display:none!important}
 #cameraMode{position:absolute;top:307px;left:12px;display:flex;gap:7px;align-items:center;
 color:white;background:#0b232bee;border:1px solid #ffffff4d;border-radius:12px;padding:10px 12px;font-size:12px;font-weight:850;min-height:44px}
 #cameraMode svg{width:19px;stroke:#b6fc71;fill:none;stroke-width:1.8}
 #dash{position:absolute;bottom:max(76px,calc(env(safe-area-inset-bottom) + 69px));left:50%;transform:translateX(-50%);
 background:linear-gradient(165deg,#182f39f5,#07131bef);width:154px;max-width:calc(100vw - 238px);border:1px solid #9ab7bd88;border-radius:21px 21px 13px 13px;padding:7px 12px 9px;
 text-align:center;pointer-events:none;box-shadow:0 3px 0 #071619,0 6px 20px #00101850}
 #digits{font:bold italic 35px/1 monospace;color:#f0fff7;letter-spacing:-2px}
 #dash small{color:#bed7d9;font:bold 10px system-ui}
 #dash .scale{height:5px;border-radius:3px;background:#3d535b;margin-bottom:4px;overflow:hidden}
 #rpm{display:block;height:100%;transform-origin:left;background:linear-gradient(90deg,#52d5ba,#c0f954,#ff9e3c)}
 #odo{display:block;font:10px monospace;color:#bee6e7;letter-spacing:1px}
 #signalInfo{position:absolute;top:15%;left:50%;transform:translateX(-50%);padding:7px 12px;border-radius:25px;background:#051a22ec;font-weight:bold;font-size:12px;white-space:nowrap;pointer-events:none}
 #signalInfo i{display:inline-block;width:11px;height:11px;border-radius:100%;background:currentColor;margin-right:5px}
 #cockpit{position:absolute;inset:auto 0 0;width:100%;height:24%;pointer-events:none;transform-origin:center bottom}
 #rideBtn{touch-action:none;min-width:85px;user-select:none}
 .game #ride{display:flex;align-items:center;gap:5px}
 .game #reverseBtn{padding:0 8px;min-height:44px;background:#093f32;color:white;border:1px solid #95f5c3;font-size:11px;touch-action:none;user-select:none}
 .game #reverseBtn:active{background:#dfefab;color:#003c23}
 @media(max-width:480px){.game #rideBtn{padding:6px;min-width:64px;font-size:11px}.game #reverseBtn{padding:0 5px;font-size:10px}}
 #rideBtn:active{background:white}
 .game .ride{left:50%;bottom:max(21px,env(safe-area-inset-bottom))}
 @media(max-width:560px){#cameraMode{top:274px}#dash{width:116px;padding:6px 7px}#digits{font-size:28px}#odo{font-size:9px;letter-spacing:0}#signalInfo{top:102px;font-size:10px;padding:6px}#dash small{font-size:9px}}
 @media(max-width:340px){#dash{max-width:88px}#odo{display:none}#signalInfo{top:187px}#rideBtn{padding:11px 4px}}
 @media(max-height:500px){#cameraMode{top:72px;left:196px}#dash{bottom:62px;padding:4px 10px;width:125px}#digits{font-size:26px}#signalInfo{top:70px}#cockpit{height:32%}.game .ride{bottom:13px}}
 </style>
 <svg class="driving" id="cockpit" viewBox="0 0 700 170" preserveAspectRatio="none" hidden>
 <path d="M0 113L125 80L275 114H425L575 80L700 113" fill="none" stroke="#121e26" stroke-width="26"/>
 <path d="M0 106L125 73L275 107H425L575 73L700 106" fill="none" stroke="#546773" stroke-width="4"/>
 <path fill="#15232d" stroke="#455766" stroke-width="5" d="M94 176L175 114L231 91L271 51Q350 35 429 51L469 91L525 114L606 176Z"/>
 <path fill="#070f16" d="M213 175L258 92Q350 67 442 92L487 175Z"/>
 <path d="M139 166L233 111M561 166L467 111" stroke="#bb944c" stroke-width="5"/>
 </svg>
 <div class="driving" id="dash"><div class="scale"><i id="rpm"></i></div><b id="digits">00</b> <small>km/j</small><span id="odo">TRIP 0,0 km</span></div>
 <button class="driving" id="cameraMode" aria-label="Ganti kamera"><svg viewBox="0 0 24 24"><path d="M2 7h5l2-3h6l2 3h5v14H2Z"/><circle cx="12" cy="14" r="4"/></svg><span id="viewName"></span></button>
 <div class="driving" id="signalInfo" hidden><i></i><span id="lightText"></span></div>`);
 root.querySelector('.eyebrow').textContent='V3.4   /   SIMULATOR DRIVER';
 el('about').querySelector('p').textContent='v3.4 • Tahan GAS lalu arahkan joystick. Gunakan REM sebelum berbelok. Ketuk ikon kamera atau tekan C untuk beralih antara posisi pengemudi (FPS) dan belakang motor (TPS). Titik biru pada minimap adalah kendaraan. Lampu simpang mengikuti waktu simulasi.';
 Object.assign(s,{lean:0,wheel:0,yawRate:0,suspension:0,chase:s.heading,travel:s.travel||0});
 function camera(){
  el('viewName').textContent=s.fps?'FPS':'TPS';
  el('cockpit').hidden=!s.fps;
  s.chase=s.heading;
 }
 function toggle(){s.fps=!s.fps;camera();save()}
 camera();
 el('cameraMode').onclick=toggle;
 addEventListener('keydown',e=>{if(s.active&&!s.indoor&&!s.exchange&&!s.phone&&!s.mapOpen&&!e.repeat&&e.code==='KeyC')toggle()});
 const gas=el('rideBtn');
 gas.onpointerdown=e=>{gas.setPointerCapture(e.pointerId);s.throttle=true};
 gas.onlostpointercapture=()=>s.throttle=false;
 gas.oncontextmenu=e=>e.preventDefault();
 const back=document.createElement('button');
 back.id='reverseBtn';back.textContent='MUNDUR';gas.before(back);
 const allowed=()=>!s.ped&&s.active&&!s.indoor&&!s.exchange&&!s.phone&&!s.mapOpen&&!s.paused&&!s.breakOpen;
 const stop=()=>{s.backHeld=false;if(s.reverse)s.speed=0;s.reverse=false};
 back.onpointerdown=e=>{if(allowed()){back.setPointerCapture(e.pointerId);s.backHeld=true}};
 back.onlostpointercapture=stop;back.oncontextmenu=e=>e.preventDefault();
 addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&allowed())s.backHeld=true});
 addEventListener('keyup',e=>{if(e.code==='KeyR')stop()});
 for(const event of ['blur','fullscreenchange','visibilitychange'])addEventListener(event,stop,true);
 let elapsed=0;
 function hud(dt){
  elapsed+=dt;if(elapsed<.075)return;elapsed=0;
  const km=Math.round(s.speed*64.8);
  el('digits').textContent=(s.reverse?'R ':'')+String(km).padStart(2,'0');
  el('rpm').style.transform='scaleX('+s.speed+')';
  el('odo').textContent='TRIP '+(s.travel/1000).toFixed(1).replace('.',',')+' km';
  el('cockpit').style.transform='rotate('+(-s.lean*14)+'deg) translateY('+(s.dive*6)+'px)';
  if(s.vehicle==='car')el('gear37').textContent=(s.reverse?'R':!s.engine?(km?'N':'P'):'D'+(s.autoGear||1))+'  ·  '+km+' km/j';
  if(s.vehicle==='car')el('wheelDash').querySelector('svg').style.transform='rotate('+(s.wheel*175)+'deg)';
  const light=s.light;
  el('signalInfo').hidden=!light;
  if(light){
   el('signalInfo').style.color=['#ff8a7e','#ffcf52','#73f5b3'][light.value];
   el('lightText').textContent=['Merah','Kuning','Hijau'][light.value]+' '+Math.ceil(light.d)+' m';
  }
  gas.textContent=s.trip?'GAS · '+Math.max(0,Math.ceil(s.distance-s.tripDist))+' m':'GAS';
 }
 return (dt,input,steer,brake)=>{
  const smooth=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));
  const throttle=s.engine!==false&&s.fuel>0?Math.max(0,s.throttle?1:input):0;
  if(s.reverse&&(!s.backHeld||throttle||brake||input<-.14))stop();
  const backing=s.backHeld&&!throttle&&!brake&&input>=-.14;
  s.reverse=!!(backing&&(s.reverse||s.speed<.001));
  s.braking=!!(brake||input<-.14||(backing&&!s.reverse));
  const v=s.speed*18;
  const car=s.vehicle==='car';
  const ratios=[1.14,1,.86,.76];
  if(car){
   s.autoGear=s.autoGear||1;
   if(s.autoGear<4&&v>[0,4,8,13][s.autoGear])s.autoGear++;
   else if(s.autoGear>1&&v<[0,0,3,7,12][s.autoGear])s.autoGear--;
  }
  const drag=.47+.0045*v*v;
  const traction=1-.24*s.wet;
  const accel=s.braking?-7.6*traction:throttle*(car?3.35*ratios[s.autoGear-1]:4.45)*(1-.55*s.speed)*traction-drag-(s.tired&&s.speed>.55?3:0);
  s.speed=s.reverse?Math.min(.075,s.speed+dt*.09):Math.min(1,Math.max(0,(v+dt*accel)/18));
  if(!s.reverse&&s.fuel<=0&&s.speed<.01)s.speed=0;
  s.turn=smooth(s.turn,Math.abs(steer)<.065?0:steer,steer?7:10);
  if(!s.reverse)s.speed=Math.min(s.speed,1-(s.damage||0)*.006);
  traffic.tick(s,dt);
  const velocity=(s.reverse?-1:1)*s.speed*18;
  const wheelbase=car?2.76:1.25;
  const lock=Math.min(car?.52:.56,Math.atan(wheelbase*(car?5.7:7.6)/(velocity*velocity+1)));
  s.wheel=s.turn*lock;
  s.yawRate=velocity*Math.tan(s.wheel)/wheelbase;
  s.lean=car?0:smooth(s.lean,Math.atan(velocity*s.yawRate/9.81)*.72,6.8);
  s.suspension=smooth(s.suspension,Math.sin(s.travel*1.3)*s.speed*.019+.009*throttle,11);
  city.step(s,dt,throttle);
  s.chase=smooth(s.chase,s.heading,8);
  hud(dt);
 };
}

