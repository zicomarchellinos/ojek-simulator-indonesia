// Satu tawaran atau perjalanan pada satu waktu. Animasi tidak mengubah saldo sampai selesai.
function installOrders(s,save,update,toast,record){
 const el=id=>document.getElementById(id),money=n=>'Rp'+n.toLocaleString('id-ID');
 const types=['Penumpang','Makanan','Paket'];
 const goods=[['Tari','Dimas','Budi','Sinta'],['Nasi goreng • 2 porsi','Bakso • 1 porsi','Sate ayam • 2 bungkus'],['Dokumen • 0,5 kg','Buku • 2 kg','Pakaian • 1 kg']];
 const places=['Titik jemput','Warung Sari','Loket kirim'];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const street=p=>city.nearest(p,city.around(p,55)).e.name||'Simpang '+(p.x>9600?'Bekasi':'Jakarta Timur');
 function nearby(start,min,max,heading,kind=null){
  const prev=new Map();
  const costs=new Map([[start,0]]),pending=[start],pool=[];
  while(pending.length){
   pending.sort((a,b)=>costs.get(b)-costs.get(a));
   const node=pending.pop(),length=costs.get(node);
   if(length>=min&&city.dist(start,node)>=min*.8)pool.push(node);
   for(const [next,len,toll] of node.links){if(toll)continue;
    const cost=length+len;
    if(cost>max||cost>=(costs.get(next)??Infinity))continue;
    costs.set(next,cost);prev.set(next,node);
    if(!pending.includes(next))pending.push(next);
   }
  }
  const forward=pool.filter(p=>(p.x-start.x)*Math.sin(heading)+(p.z-start.z)*Math.cos(heading)>0);
  if(kind!==null){
   for(const list of [forward,pool]){
    const offset=Math.floor(Math.random()*list.length);
    for(let i=0;i<list.length;i++){
     const b=list[(offset+i)%list.length],stop=planStop(prev.get(b),b,kind);
     if(stop)return {node:b,meters:Math.round(costs.get(b)-stop.back),stop};
    }
   }
   return null;
  }
  const node=pick(forward.length?forward:pool);
  return node&&{node,meters:Math.round(costs.get(node))};
 }
 function resetSearch(){
  s.searchMeters=0;s.searchGoal=60+Math.floor(Math.random()*41);
 }
 resetSearch();
 function offer(){
  if(s.explore||s.road?.e?.toll||s.offline||s.reverse||city.goal?.site&&city.goal?.name||s.returning||s.indoor||s.speed<.07||s.searchMeters<s.searchGoal)return;
  const first=nearby(s.road.node,51,85,s.heading);
  if(!first)return;
  const a=first.node,k=s.nextType||0,second=nearby(a,128,235,Math.atan2(a.x-s.x,a.z-s.z),k);
  if(!second)return;
  const b=second.node;s.nextType=(k+1)%3;
  const pickup=Math.round(city.dist(s,s.road.node))+first.meters;
  const vehicle=s.vehicle==='car'?'car':'motor';
  const fare=quoteFare(vehicle,k,second.meters,city.dist(a,b));
  s.job={stop:second.stop,vehicle,pickup,leg:second.meters,kind:k,type:(vehicle==='car'?'Mobil':'Motor')+' · '+types[k],detail:pick(goods[k]),from:a.id,to:b.id,origin:places[k]+' · '+street(a),end:street(b)+(k?' · Rumah No. '+second.stop.number:' · Tepi jalan'),fare,phase:'offer'};
  s.order=true;s.fare=fare;paint();motorAudio.tone(740,.32);save();
 }
 function routeTo(id){
  s.target=id;s.distance=city.dist(s,deliveryTarget(s));s.tripDist=0;
  city.navigate(s,deliveryTarget(s));
 }
 function paint(){
  const j=s.job;
  el('order').classList.toggle('show',!!s.order);
  el('mobile').classList.toggle('waiting',!!s.order);
  el('jobHint').hidden=!s.trip;
  if(!j)return;
  el('ordertype').textContent=j.type+' · '+j.detail;
  el('fare').textContent=money(j.fare);
  el('route').textContent=(j.pickup?j.pickup+' m jemput · '+j.leg+' m antar · ':'')+j.origin+' → '+j.end;
  if(s.trip)hint();
 }
 function accept(){
  if(!s.order)return;
  s.job.phase='pickup';s.order=false;s.trip=true;
  routeTo(s.job.from);paint();save();toast('Ikuti rute hijau dan berhenti di titik ambil');
 }
 function clear(){
  resetSearch();s.job=null;s.trip=s.order=false;s.lastOrder=Date.now();s.tripDist=0;
  city.navigate(s,null);paint();save();
 }
 el('accept').onclick=accept;
 el('decline').onclick=()=>{if(s.order){clear();toast('Order dilewati')}};
 document.querySelector('.game').insertAdjacentHTML('beforeend','<button class="driving" id="jobHint" hidden></button>');
 const prompt=el('jobHint');
 function hint(){
  const j=s.job,first=j.phase==='pickup',dist=Math.ceil(city.dist(s,deliveryTarget(s)));
  const ready=atCurb(s)&&s.speed<.005;
  prompt.classList.toggle('ready',ready&&!s.exchange);
  prompt.disabled=!ready||!!s.exchange;
  const text=s.exchange?(first?[s.vehicle==='car'?'Masuk mobil…':'Naik motor…','Mengambil makanan…','Memuat paket…']:[s.vehicle==='car'?'Keluar mobil…':'Turun motor…','Menyerahkan makanan…','Menyerahkan paket…'])[j.kind]:
   ready?(first?['Naikkan penumpang','Ambil makanan','Ambil paket']:['Turunkan penumpang','Serahkan makanan','Serahkan paket'])[j.kind]:
   !first&&dist<=19&&!atCurb(s)?(j.kind?'Parkir di kotak depan rumah':'Menepi ke kotak hijau'):dist<=15?'Rem hingga berhenti':(first?'Jemput':'Antar')+' · '+j.type+' · '+dist+' m';
  if(prompt.textContent!==text)prompt.textContent=text;
 }
 prompt.onclick=()=>{
  if(!s.trip||s.exchange||s.speed>=.005||!atCurb(s))return;
  s.speed=0;s.turn=s.wheel=s.lean=s.yawRate=0;s.throttle=false;
  s.exchange={elapsed:0,duration:s.job.kind===0?2.65:s.job.phase==='delivery'?3.6:1.15};
  document.querySelector('.game').classList.add('handover');
  hint();
 };
 function tick(dt){
  if(s.order&&city.dist(s,city.nodes.get(s.job.from))>105){clear();toast('Titik ambil terlewat. Mencari order dekat…');return}
  if(!s.trip)return;
  const j=s.job;
  if(s.exchange){
   s.exchange.elapsed+=dt;
   if(s.exchange.elapsed>=s.exchange.duration){
    s.exchange=null;document.querySelector('.game').classList.remove('handover');
    if(j.phase==='pickup'){
     j.phase='delivery';routeTo(j.to);save();motorAudio.tone(570,.21);toast('Antar ke '+j.end);
    }else{
     if(j.stop){
      s.exitTime=performance.now();
      const side=exitSign(s)*(s.vehicle==="car"?2.75:1.83);
      s.lastCurb={...j.stop,exit:{x:s.x-side*Math.cos(s.heading),z:s.z+side*Math.sin(s.heading)}};
     }
     s.cash+=j.fare;record(j.type+' · '+j.detail,j.fare);
     s.rating=Math.min(5,s.rating+.01);s.completed=(s.completed||0)+1;
     const bonus=s.completed%5===0?5000:0;
     if(bonus){s.cash+=bonus;record('Bonus 5 order',bonus)}
     clear();update();motorAudio.tone(930,.46);toast(j.type+' selesai · +'+money(j.fare+bonus)+(bonus?' termasuk bonus':''));return;
    }
   }
  }
  hint();
 }
 // Order v2.1 yang telah diterima tetap bisa diselesaikan tanpa menjemput ulang.
 if(s.trip&&!s.job)s.job={kind:0,type:types[0],detail:'Penumpang',phase:'delivery',to:s.target,origin:'Sudah dijemput',end:s.destination||'Tujuan',fare:s.fare};
 if(s.trip&&s.job.phase==='delivery'){
  if(!s.job.stop){
   const b=city.nodes.get(s.target),a=b.links[0]?.[0];
   if(a)s.job.stop=planStop(a,b,s.job.kind,true);
  }
  routeTo(s.target);
 }
 if(s.job?.phase==='offer')s.order=true;
 paint();
 return {tick,offer};
}

