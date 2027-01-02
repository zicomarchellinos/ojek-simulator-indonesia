// Satu tawaran atau perjalanan pada satu waktu. Animasi tidak mengubah saldo sampai selesai.
function installOrders(s,save,update,toast,record){
 const el=id=>document.getElementById(id),money=n=>'Rp'+n.toLocaleString('id-ID');
 const types=['Penumpang','Makanan','Paket'];
 const goods=[['Tari','Dimas','Budi','Sinta'],['Nasi goreng • 2 porsi','Bakso • 1 porsi','Sate ayam • 2 bungkus'],['Dokumen • 0,5 kg','Buku • 2 kg','Pakaian • 1 kg']];
 const places=['Titik jemput','Warung Sari','Loket kirim'];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const street=p=>city.nearest(p,city.around(p,55)).e.name||'Simpang '+(p.x>9600?'Bekasi':'Jakarta Timur');
 function nearby(start,min,max){
  // Pilih di jaringan terhubung dengan batas jarak perjalanan.
  const seen=new Map([[start,0]]),pending=[start],pool=[];
  while(pending.length){
   const node=pending.shift();
   for(const [next,len] of node.links){
    const cost=seen.get(node)+len;
    if(cost>max||seen.has(next))continue;
    seen.set(next,cost);pending.push(next);
    if(city.dist(start,next)>=min)pool.push(next);
   }
  }
  if(pool.length)return pick(pool);
  // Di ujung ruas panjang, pilih simpul terdekat di luar radius minimum.
  let best=null,range=Infinity;
  for(const p of city.nodes.values()){
   const d=city.dist(start,p);
   if(d>=min&&d<range){best=p;range=d}
  }
  return best;
 }
 function offer(){
  const k=s.nextType||0;s.nextType=(k+1)%3;
  const a=nearby(s.road.node,40,185),b=nearby(a,230,730);
  const fare=[8000,9500,10500][k]+Math.round(city.dist(a,b)/25)*100;
  s.job={kind:k,type:types[k],detail:pick(goods[k]),from:a.id,to:b.id,origin:places[k]+' · '+street(a),end:street(b),fare,phase:'offer'};
  s.order=true;s.fare=fare;paint();motorAudio.tone(740,.32);save();
 }
 function routeTo(id){
  s.target=id;s.distance=city.dist(s,city.nodes.get(id));s.tripDist=0;
  city.navigate(s,city.nodes.get(id));
 }
 function paint(){
  const j=s.job;
  el('order').classList.toggle('show',!!s.order);
  el('mobile').classList.toggle('waiting',!!s.order);
  el('jobHint').hidden=!s.trip;
  if(!j)return;
  el('ordertype').textContent=j.type+' · '+j.detail;
  el('fare').textContent=money(j.fare);
  el('route').textContent=j.origin+' → '+j.end;
  if(s.trip)hint();
 }
 function accept(){
  if(!s.order)return;
  s.job.phase='pickup';s.order=false;s.trip=true;
  routeTo(s.job.from);paint();save();toast('Ikuti rute hijau dan berhenti di titik ambil');
 }
 function clear(){
  s.job=null;s.trip=s.order=false;s.lastOrder=Date.now();s.tripDist=0;
  city.navigate(s,null);paint();save();
 }
 el('accept').onclick=accept;
 el('decline').onclick=()=>{if(s.order){clear();toast('Order dilewati')}};
 document.querySelector('.game').insertAdjacentHTML('beforeend','<button class="driving" id="jobHint" hidden></button>');
 const prompt=el('jobHint');
 function hint(){
  const j=s.job,first=j.phase==='pickup',dist=Math.ceil(city.dist(s,city.nodes.get(s.target)));
  const ready=dist<=15&&s.speed<.025;
  prompt.classList.toggle('ready',ready&&!s.exchange);
  prompt.disabled=!ready||!!s.exchange;
  const text=s.exchange?(first?['Naik motor…','Mengambil makanan…','Memuat paket…']:['Turun motor…','Menyerahkan makanan…','Menyerahkan paket…'])[j.kind]:
   ready?(first?['Naikkan penumpang','Ambil makanan','Ambil paket']:['Turunkan penumpang','Serahkan makanan','Serahkan paket'])[j.kind]:
   dist<=15?'Rem hingga berhenti':(first?'Jemput':'Antar')+' · '+j.type+' · '+dist+' m';
  if(prompt.textContent!==text)prompt.textContent=text;
 }
 prompt.onclick=()=>{
  if(!s.trip||s.exchange||s.speed>=.025||city.dist(s,city.nodes.get(s.target))>15)return;
  s.speed=0;s.turn=s.wheel=s.lean=s.yawRate=0;s.throttle=false;
  s.exchange={elapsed:0,duration:s.job.kind===0?2.65:1.15};
  document.querySelector('.game').classList.add('handover');
  hint();
 };
 function tick(dt){
  if(!s.trip)return;
  const j=s.job;
  if(s.exchange){
   s.exchange.elapsed+=dt;
   if(s.exchange.elapsed>=s.exchange.duration){
    s.exchange=null;document.querySelector('.game').classList.remove('handover');
    if(j.phase==='pickup'){
     j.phase='delivery';routeTo(j.to);save();motorAudio.tone(570,.21);toast('Antar ke '+j.end);
    }else{
     s.cash+=j.fare;record(j.type+' · '+j.detail,j.fare);
     s.rating=Math.min(5,s.rating+.01);s.completed=(s.completed||0)+1;
     clear();update();motorAudio.tone(930,.46);toast(j.type+' selesai · +'+money(j.fare));return;
    }
   }
  }
  hint();
 }
 // Order v2.1 yang telah diterima tetap bisa diselesaikan tanpa menjemput ulang.
 if(s.trip&&!s.job)s.job={kind:0,type:types[0],detail:'Penumpang',phase:'delivery',to:s.target,origin:'Sudah dijemput',end:s.destination||'Tujuan',fare:s.fare};
 if(s.job?.phase==='offer')s.order=true;
 paint();
 return {tick,offer};
}
