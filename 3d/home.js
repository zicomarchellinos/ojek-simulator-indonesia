// Koordinat interior terpisah dari koordinat jalan. Motor tetap di luar.
const houseScene=(()=>{
 const warm=[1,.86,.63],wood=[.58,.31,.18],cream=[.97,.92,.8],mint=[.18,.63,.57],
 navy=[.09,.16,.24],coral=[.97,.38,.28],skin=[.89,.61,.41],hair=[.16,.105,.09];
 const furniture=[];
 function box(...v){cube(furniture,...v)}
 box(0,-.16,0,7.4,.16,5.9,wood);
 for(let z=-2.8;z<3;z+=.43)box(0,0,z,7.4,.013,.417,[.86,.62,.39]);
 box(0,0,2.9,7.45,3.45,.14,[.91,.84,.69]);
 for(const side of [-1,1]){
  box(3.67*side,0,.05,.12,2.75,5.8,[.77,.82,.73]);
  box(3.6*side,0,0,.09,.15,5.78,wood);
 }
 box(0,.02,-.4,4,.026,2.65,[.22,.37,.48]);
 box(0,.05,-.4,3.74,.01,2.39,[.43,.67,.69]);
 for(let x=-1.4;x<=1.5;x+=.7)box(x,.063,-.4,.12,.01,2.23,cream);
 // Jendela, gorden dan rak foto
 box(0,1.12,2.78,2.2,1.74,.12,wood);
 for(const d of [-1,1]){
  box(d*.52,1.23,2.68,.94,1.51,.08,[.52,.82,.98]);
  box(d*1.06,1.04,2.58,.36,1.9,.18,mint);
 }
 box(-2.33,1.39,2.78,1.03,.99,.12,wood);
 box(-2.33,1.49,2.7,.85,.8,.06,cream);
 box(-2.33,1.55,2.65,.66,.33,.05,mint);
 box(-2.1,1.98,2.65,.19,.19,.05,coral);
 // Sofa, tempat tidur dan meja makan
 box(-2.65,.04,1.84,1.75,.39,1.22,mint);
 box(-2.65,.4,2.35,1.75,.64,.24,mint);
 box(-2.65,.44,1.76,1.63,.12,.98,[.36,.79,.7]);
 box(-2.99,.58,2.05,.52,.4,.24,warm);
 box(2.5,.04,1.79,1.94,.35,1.9,wood);
 box(2.5,.39,1.79,1.9,.23,1.86,cream);
 box(2.5,.62,1.44,1.92,.1,1.13,[.33,.52,.77]);
 box(2.5,.63,2.37,1.14,.15,.42,warm);
 box(-2.95,.05,-1.65,1.13,.71,1.23,wood);
 box(-2.95,.76,-1.65,1.19,.075,1.28,warm);
 box(-3.14,.84,-1.65,.24,.31,.24,[.36,.7,.96]);
 box(-2.7,.84,-1.7,.43,.04,.43,cream);
 box(-2.7,.89,-1.7,.24,.12,.24,[.99,.61,.14]);
 box(3.04,0,-1.95,.55,.57,.55,coral);
 for(const d of [-1,1])box(3.04+d*.14,.42,-1.95,.26,1+d*.22,.37,mint);
 function person(out,x,z,scale,shirt,role,t,walk){
  const wave=Math.sin(t*.004+role),bob=.014*wave,step=walk*.12*Math.sin(t*.015);
  function part(a,y,c,w,h,l,col){cube(out,x+a*scale,y*scale+.08,z+c*scale,w*scale,h*scale,l*scale,col)}
  for(const d of [-1,1]){
   part(d*.114,.055,d*step,.18,.59,.22,navy);
   part(d*.114,0,d*step-.047,.194,.09,.32,hair);
   part(d*.289,.79+bob,d*step,.124,.39,.216,shirt);
   part(d*.289,.63+bob+(role&&d===1 ? .07*wave:0),d*step-.04,.115,.21,.15,skin);
  }
  part(0,.58+bob,0,.48,.64,.32,shirt);
  part(0,1.22+bob,0,.398,.4,.385,skin);
  part(0,1.56+bob,.01,.43,.143,.407,role===1?shirt:hair);
  if(role===1)for(const d of [-1,1])part(.214*d,1.17+bob,0,.078,.44,.44,shirt);
  for(const d of [-1,1])part(d*.09,1.41+bob,-.202,.043,.049,.036,hair);
  part(0,1.318+bob,-.203,.09,.019,.031,coral);
 }
 return (s,t)=>{
  const out=[],u=s.walker;
  out.staticFaces=furniture;
  person(out,-1.14+.17*Math.sin(t*.00085),.64,1,[.66,.36,.63],1,t,0);
  person(out,1.17+.46*Math.sin(t*.0012),.44,.68,[1,.66,.05],2,t,.45);
  person(out,u.x,u.z,1,mint,0,t,u.moving);
  for(const d of [-1,1])cube(out,d*.52,1.23,2.616,.94,1.5,.04,[.1+s.sun*.45,.17+s.sun*.58,.29+s.sun*.57]);
  return out;
 };
})();
function exterior(arr){
 const x=2330,z=3788;
 const timber=[.48,.254,.14],roof=[.77,.26,.15];
 cube(arr,x,-.16,z,7.9,3.55,5.6,[.99,.86,.64]);
 for(let i=0;i<7;i++)cube(arr,x,3.37+i*.21,z,8.7-i*.51,.24,6.65-i*.82,roof);
 cube(arr,x,0,z-2.85,1.36,2.52,.12,timber);
 cube(arr,x+.45,1.2,z-2.95,.1,.11,.1,colors.yellow);
 for(const d of [-1,1]){
  cube(arr,x+d*2.31,.94,z-2.85,1.65,1.44,.14,timber);
  cube(arr,x+d*2.31,1.04,z-2.94,1.47,1.24,.06,[.52,.82,.9]);
  cube(arr,x+d*2.31,1.04,z-3,.07,1.24,.04,timber);
  cube(arr,x+d*3.52,0,z-3.73,.19,2.94,.19,timber);
 }
 cube(arr,x,2.91,z-3.25,8.36,.18,1.95,roof);
 cube(arr,x,-.11,z-3.41,8,.24,2,[.75,.72,.6]);
}
function installLife(s,save,update,toast,record){
 const root=document.querySelector('.game'),el=id=>document.getElementById(id);
 const life=s.life??={day:1,food:82,water:91,bond:72,meals:3,paid:0};
 s.indoor=!!life.inside&&!s.trip;
 s.walker={x:0,z:-1.86,moving:0};
 el('world').insertAdjacentHTML('afterend','<canvas id="rain"></canvas>');
 root.insertAdjacentHTML('beforeend',`
 <style>
 #rain{pointer-events:none}#rain[hidden]{display:none!important}
 #lifeUI{position:absolute;bottom:146px;left:12px;display:grid;gap:4px;z-index:3;max-width:142px}
 #lifeUI button,#room button{border-radius:12px;background:#11282ef2;color:white;font-size:12px;font-weight:700;padding:11px}
 #lifeUI button:first-child{background:#dcfbb3;color:#173220}
 #needs{border:0;border-radius:21px;color:#fff;background:#11282f;padding:20px;width:min(90vw,358px);max-height:85dvh}
 #needs::backdrop{background:#081119a8}
 #needs button{background:#b7f66a;color:#122624;border-radius:12px;padding:12px;margin:4px;font-weight:bold}
 #needs h2{margin:2px 0 10px}
 .menu #room,.game:not(.inside) #room,.inside:not(.menu)>:not(#world):not(#controls):not(#room):not(#toast):not(#needs),.inside .pedals,.handover #lifeUI,.menu #lifeUI,.preview #lifeUI{display:none!important}
 .inside #world{background:linear-gradient(#27464a,#102329)}
 #room{position:absolute;inset:12px 10px 15px;pointer-events:none;text-align:center}
 #room button{pointer-events:auto}
 #roomInfo,#familyLine{margin:0 auto;background:#0c242ee8;color:white;width:fit-content;max-width:95%;padding:8px 13px;font-size:12px;border-radius:14px}
 #familyLine{margin-top:6px;color:#d8fdb7}
 #roomButtons{position:absolute;right:2px;bottom:0;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100% - 117px)}
 #roomButtons button{background:#193539f5;border:1px solid #ffffff29}
 #roomButtons #exitHouse{background:#b5ee76;color:#162c29}
 .inside .toast{z-index:30}
 @media(max-height:520px){#lifeUI{bottom:10px;left:110px;max-width:116px}#lifeUI button{font-size:10px;padding:7px}#roomButtons button{padding:7px}#room{top:3px;bottom:5px}#familyLine,#roomInfo{font-size:11px;padding:4px 9px}}
 @media(max-height:400px){#lifeUI{bottom:5px;gap:2px}#lifeUI button{padding:5px 8px}}
 @media(max-height:630px) and (orientation:portrait){#lifeUI{bottom:120px}}
 </style>
 <div id="lifeUI"><button id="house"></button><button id="lifeStatus"></button></div>
 <dialog id="needs"><h2>Kondisi driver</h2><p id="report"></p><button id="water">Minum</button><button id="snack">Makan Rp8.000</button><button id="rest">Rehat 30 menit</button><button id="resume">Tutup</button></dialog>
 <div id="room"><div id="roomInfo"></div><div id="familyLine"></div><div id="roomButtons">
 <button id="wife">Ngobrol dengan istri</button><button id="child">Main dengan anak</button>
 <button id="eat">Makan</button><button id="drink">Minum</button><button id="sleep">Tidur 8 jam</button>
 <button id="bills">Tagihan</button><button id="shop">Belanja</button><button id="exitHouse">Keluar rumah</button></div></div>`);

 const status=document.querySelector('.right .panel .muted');
 const clamp=v=>Math.min(100,Math.max(0,v));
 const clock=()=>[s.hour,s.min].map(n=>String(n).padStart(2,'0')).join(':');
 function advance(n){
  const total=s.hour*60+s.min+n;
  if(total>=1440&&life.paid!==life.day)life.bond=clamp(life.bond-4);
  life.day+=Math.floor(total/1440);s.hour=Math.floor(total/60)%24;s.min=total%60;
  life.food=clamp(life.food-n*.104);life.water=clamp(life.water-n*.15);
  s.energy=clamp(s.energy-n*(s.indoor ? .044:.091));life.bond=clamp(life.bond-n*.018);
  s.tired=Math.min(life.water,life.food,s.energy)<15;
 }
 function paint(){
  const d=Math.ceil(city.dist(s,city.house));
  el("house").hidden=s.trip;
  el('house').textContent=d<=17?'Masuk rumah':s.returning?'Batal pulang · '+d+' m':'⌂ Pulang';
  el('lifeStatus').textContent=(s.tired?'! ':'')+(s.weatherName||'Cerah')+' · Kondisi';
  status.textContent=s.trip?'Menjalankan order':s.order?'Order masuk':s.returning?'Pulang':city.goal?'Navigasi aktif':'Cari order · '+Math.min(100,Math.floor(100*s.searchMeters/s.searchGoal))+'%';
  el('roomInfo').textContent='Hari '+life.day+' · '+clock()+'  |  Kenyang '+Math.round(life.food)+'% · Minum '+Math.round(life.water)+'% · Energi '+Math.round(s.energy)+'% · Keluarga '+Math.round(life.bond)+'%';
  el('bills').disabled=life.paid===life.day;
  el('bills').textContent=life.paid===life.day?'Tagihan lunas':'Listrik & air Rp5.000';
  el('eat').textContent='Makan ('+life.meals+')';
  el('report').textContent='Hari '+life.day+' • '+clock()+' WIB • '+s.weatherName+' · Kenyang '+Math.round(life.food)+'%, hidrasi '+Math.round(life.water)+'%, energi '+Math.round(s.energy)+'%, keakraban keluarga '+Math.round(life.bond)+'%.'+(s.tired?' Kondisi rendah membatasi kecepatan.':'');
 }
 function arrive(){
  root.classList.toggle('inside',s.indoor);
  life.inside=s.indoor;
  el('familyLine').textContent='Istri: Selamat pulang, Yah! Sudah makan?';
  s.speed=0;s.held=s.throttle=false;s.signal=0;
  el('left').classList.remove('active');el('rightBtn').classList.remove('active');
  s.walker.x=0;s.walker.z=-1.86;
  paint();save();
 }
 el('house').onclick=()=>{
  if(s.trip)return toast('Selesaikan pengantaran dulu');
  if(s.order)el('decline').click();
  if(city.dist(s,city.house)<=17){
   if(s.speed>.03)return toast('Berhenti dulu di depan rumah');
   s.indoor=true;s.returning=false;city.navigate(s,null);arrive();return;
  }
  s.returning=!s.returning;city.navigate(s,s.returning?city.house:null);
  paint();toast(s.returning?'Ikuti garis hijau menuju rumah':'Kembali mencari order');
 };
 el('exitHouse').onclick=()=>{s.indoor=false;s.searchMeters=0;arrive()};
 el('lifeStatus').onclick=()=>{s.speed=0;s.throttle=false;s.breakOpen=true;paint();el('needs').showModal()};
 el('needs').onclose=()=>{s.breakOpen=false;s.held=false};
 el('resume').onclick=()=>el('needs').close();
 function action(id,minutes,fn){
  el(id).onclick=()=>{
   const result=fn();
   if(result===false)return;
   advance(minutes);s.refreshWeather?.();paint();update();save();
   if(s.indoor)el('familyLine').textContent=result;
   else el('report').textContent=result+' '+el('report').textContent;
  };
 }
 function spend(sum,label){
  if(s.cash<sum){if(s.indoor)el('familyLine').textContent='Saldo belum cukup.';else el('report').textContent='Saldo belum cukup.';return false}
  s.cash-=sum;record(label,-sum);return true;
 }
 action('wife',12,()=>{life.bond=clamp(life.bond+9);return life.meals<2?'Istri: Persediaan nasi tinggal sedikit, Yah.':s.energy<40?'Istri: Istirahat dulu, ya. Aku buatkan teh.':'Istri: Senang bisa ngobrol bareng lagi, Yah.'});
 action('child',20,()=>{life.bond=clamp(life.bond+14);s.energy=clamp(s.energy-3);return 'Anak: Seru main mobil-mobilan sama Ayah!'});
 action('bills',0,()=>{
  if(life.paid===life.day||!spend(5000,'Listrik dan air'))return false;
  life.paid=life.day;life.bond=clamp(life.bond+4);return 'Tagihan listrik dan air hari ini sudah lunas.';
 });
 action('shop',10,()=>{if(!spend(18000,'Belanja rumah'))return false;life.meals+=4;life.bond=clamp(life.bond+5);return 'Istri: Terima kasih! Empat porsi untuk di rumah. Saldo Rp'+s.cash.toLocaleString('id-ID')});
 el('shop').textContent='Belanja Rp18.000';
 action('sleep',480,()=>{s.energy=122;life.food=clamp(life.food+18);life.water=clamp(life.water+30);return 'Bangun setelah tidur 8 jam. Jangan lupa minum.'});
 action('eat',12,()=>{if(!life.meals){el('familyLine').textContent='Stok habis. Belanja dulu, ya.';return false}life.meals--;life.food=clamp(life.food+60);return 'Makan bersama keluarga.'});
 for(const id of ['drink','water'])action(id,1,()=>{life.water=100;return 'Sudah minum.'});
 action('snack',10,()=>{if(!spend(8000,'Makan di warung'))return false;life.food=clamp(life.food+55);return 'Makan di warung.'});
 action('rest',30,()=>{s.energy=clamp(s.energy+29);return 'Rehat selesai.'});
 if(s.indoor)arrive();
 return {advance,paint,walk(dt,x,z){
  const u=s.walker;u.moving=Math.min(1,Math.hypot(x,z));
  u.x=Math.min(2.22,Math.max(-2.02,u.x+dt*2.6*x));
  u.z=Math.min(u.x>1.25 ? .44:1.96,Math.max(-2.36,u.z+dt*2.6*z));
 }};
}
