// Fitur HP hanya menggunakan waktu, kamera dan rupiah virtual permainan.
function forecastAt(m){
 const phase=m%210,storm=Math.sin(Math.floor(m/210)*27.81)>.1;
 const rain=Math.max(0,Math.min(1,(phase-72)/19,(166-phase)/22))*(storm?.98:.46);
 return rain>.69?'Hujan deras':rain>.04?'Hujan':phase>45&&phase<182?'Berawan':m%1440>=1080||m%1440<360?'Malam':'Cerah';
}
function guidance(s){
 const r=city.route;
 if(!r.length)return '';
 let d=city.dist(s,r[0]);
 for(let i=1;i<r.length;i++){
  const a=r[i-1],b=r[i],c=r[i+1];
  d+=city.dist(a,b);
  if(!c)break;
  const delta=Math.atan2(c.x-b.x,c.z-b.z)-Math.atan2(b.x-a.x,b.z-a.z);
  if(Math.cos(delta)<.8&&d<70&&city.dist(c,b)>1)return 'Belok '+(Math.sin(delta)>0?'kanan':'kiri')+' dalam '+Math.round(d)+' meter';
  if(d>70)return 'Ikuti garis hijau';
 }
 return 'Tujuan dalam '+Math.round(d)+' meter';
}
function speakGame(s,text){
 if(!s.sound||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const voice=new SpeechSynthesisUtterance(text);
 voice.lang='id-ID';voice.rate=.96;window.speechSynthesis.cancel();window.speechSynthesis.speak(voice);
}
function gpsTick(s,t,toast){
 if(!s.navVoice||!s.active||s.indoor||s.ped||!city.goal||s.speed<.015||t<(s.nextVoice||0))return;
 const line=guidance(s);
 if(!line)return;
 const key=line.replace(/[0-9]+/,'')+city.goal.x;
 if(s.voiceKey===key&&t<s.nextVoice+9000)return;
 s.voiceKey=key;s.nextVoice=t+4200;toast(line);speakGame(s,line);
}
function installApps(s,screen,show,close,button,save,record,update,media,rp,clock){
 const add=(title,fn,on=false)=>button(screen,title,fn,on);
 function card(text,tag='article'){
  const row=document.createElement(tag);row.textContent=text;screen.append(row);return row;
 }
 const galleryKey='ojol3d-gallery';
 function gallery(){try{return JSON.parse(localStorage.getItem(galleryKey)||'[]')}catch{return []}}
 function store(items){try{localStorage.setItem(galleryKey,JSON.stringify(items));return true}catch{return false}}
 const bank=s.bank;
 function transaction(label,amount){
  if(s.cash+amount<0)return false;
  s.cash+=amount;record(label,amount);save();update();return true;
 }
 function deposit(){
  screen.replaceChildren();card('Deposito simulasi','h2');card('Rekening '+rp(s.cash));
  if(bank.term){
   const {amount,end}=bank.term,ready=s.life.day>=end;
   card(rp(amount)+' · Jatuh tempo hari '+end);
   if(ready)add('Cairkan '+rp(amount+500),()=>{if(!bank.term)return;bank.term=null;transaction('Pencairan deposito',amount+500);deposit()},true);
   else card('Dana terkunci selama tiga hari game.');
  }else{
   card('Simpan Rp50.000 selama tiga hari game dengan bonus virtual Rp500 saat dicairkan.');
   add('Simpan Rp50.000',()=>{
    if(bank.term||s.cash<50000)return card('Saldo tidak cukup');
    bank.term={amount:50000,end:s.life.day+3};transaction('Deposito',-50000);deposit();
   },true);
  }
  add('Kembali',()=>show(1));
 }
 function customer(phone=false){
  const j=s.job;
  if(!s.trip||!j)return card('Kontak tersedia setelah kamu menerima order.');
  const who=j.kind===0?j.detail:'Pelanggan '+j.type;
  const reply=j.phase==='pickup'?'Saya tunggu di '+j.origin+'.':'Tolong antar ke '+j.end+'.';
  card(who,'h2');
  if(phone){
   add('Hubungi pelanggan',()=>{
    screen.replaceChildren();card('Tersambung · simulasi','small');card(who,'h2');card(reply);
    speakGame(s,reply);
    add('Akhiri panggilan',()=>{window.speechSynthesis?.cancel();show(10)},true);
   },true);return;
  }
  screen.replaceChildren();card(who+' · Chat simulasi','h2');
  for(const msg of j.messages||[])card(msg);
  for(const [text,answer] of [['Saya di perjalanan','Baik, hati-hati ya.'],['Konfirmasi lokasi',reply],['Mohon tunggu sebentar','Siap, saya tunggu.']]){
   add(text,()=>{j.messages=[...(j.messages||[]),'Anda · '+text,who+' · '+answer].slice(-12);save();customer()});
  }
  add('Kembali',()=>show(2));
 }
 let selfie=false;
 function app(tab){
  if(tab===4){
   card('Navigasi','h2');card(guidance(s)||'Pilih tujuan di peta kota.');
   add(s.navVoice?'Matikan panduan suara':'Aktifkan panduan suara',()=>{
    s.navVoice=!s.navVoice;
    if(s.navVoice)speakGame(s,'Navigasi aktif');else window.speechSynthesis?.cancel();
    save();show(4);
   },s.navVoice);
   card('Suara memakai dukungan bahasa dari browser. Petunjuk teks tetap tersedia saat suara diaktifkan.');
   add('Buka peta kota',()=>{close();document.getElementById('minimap').click()},true);
  }else if(tab===5){
   const photo=media.capture(selfie),img=card('','img');img.src=photo;img.alt='Pratinjau dunia game';
   add('Simpan foto',()=>{
    const items=gallery();
    if(items.length>=12)return card('Galeri penuh. Hapus satu foto dulu.');
    if(store([{photo,stamp:'Hari '+s.life.day+' · '+clock()},...items]))show(6);else card('Penyimpanan penuh.');
   },true);
   if(!s.indoor)add(selfie?'Kamera belakang':'Selfie',()=>{selfie=!selfie;show(5)});
  }else if(tab===6){
   const items=gallery();card('Galeri · '+items.length+'/12','h2');
   if(!items.length)card('Belum ada foto game.');
   items.forEach((v,i)=>{
    const img=card('','img');img.src=v.photo;img.alt=v.stamp;card(v.stamp,'small');
    add('Hapus foto',()=>{if(confirm('Hapus foto ini dari galeri game?')){items.splice(i,1);store(items);show(6)}});
   });
   add('Kamera',()=>show(5),true);
  }else if(tab===7){
   card('Cuaca sekitar','h2');card(clock()+' · '+s.weatherName);
   for(let i=1;i<=5;i++){
    const m=s.life.day*1440+s.hour*60+s.min+60*i;
    card(String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+' · '+forecastAt(m));
   }
  }else if(tab===8){
   card('Radio','h2');
   const badge=document.createElement('a');
   badge.href='https://www.radioindonesia.org/?utm_source=widget&utm_medium=player';
   badge.target='_blank';badge.rel='noopener noreferrer';
   badge.style.cssText='display:flex;align-items:center;gap:10px;background:#455a64;color:white;padding:10px;border-radius:14px;text-decoration:none;margin-bottom:12px';
   badge.innerHTML='<img width="48" height="48" style="border-radius:9px" alt="" src="https://static.mytuner.mobi/media/radios-150px/443/gen-fm-987.86862967.png"><span><b>Gen FM 98.7 ↗</b><br><small>Radio Indonesia · tab baru</small></span>';
   badge.onclick=()=>media.music(-1);
   screen.append(badge);
   card('Stasiun simulasi · Musik bawaan','small');
   add('98.5 • Kota FM',()=>{media.music(3);show(8)},media.current()===3);
   const volume=document.createElement('input');
   volume.type='range';volume.min=0;volume.max=100;volume.value=(s.radioVolume??.22)*100;
   volume.setAttribute('aria-label','Volume musik');volume.style.width='100%';
   volume.oninput=()=>media.volume(volume.value/100);
   screen.append(volume);
   ['Suasana lobi','Jalan Nusantara'].forEach((title,i)=>add(title,()=>{media.music(i);show(8)},media.current()===i));
   if(media.title())add(media.title(),()=>{media.music(2);show(8)},media.current()===2);
   add('Pilih lagu dari perangkat',()=>{
    const input=document.createElement('input');input.type='file';input.accept='audio/*';
    input.onchange=()=>{media.file(input.files[0]);show(8)};input.click();
   });
   add('Jeda musik',()=>{media.music(-1);show(8)});
  }else if(tab===9){
   if(s.vehicle==='car')return card('Aksesori hanya tersedia untuk motor. Ganti kendaraan di Garasi.');
   card('Aksesori motor','h2');card('Saldo '+rp(s.cash));
   for(const [key,name,price] of [['rim','Pelek perak',18000],['trim','Lis merah',9000],['rack','Rak belakang',15000]]){
    const owned=s.gear[key]!=null;
    add((owned?(s.gear[key]?'Lepas ':'Pasang '):'Beli ')+name+(owned?'':' · '+rp(price)),()=>{
     if(!owned&&!transaction(name,-price))return card('Saldo tidak cukup.');
     s.gear[key]=!s.gear[key];save();show(9);
    },!!s.gear[key]);
   }
  }else if(tab===10){card('Telepon','h2');customer(true)}
 }
 return {app,deposit,customer};
}
