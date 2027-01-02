function installPhone(s,save,update,media){
 const bank=s.bank??={history:[],chat:[[],[]]};
 const names=['Istri','Anak'];
 const rp=n=>'Rp'+n.toLocaleString('id-ID');
 const clock=()=>[s.hour,s.min].map(x=>String(x).padStart(2,'0')).join(':');
 function record(label,n){
  bank.history.unshift({label,n,time:clock()});
  bank.history.length=Math.min(60,bank.history.length);
 }
 document.body.insertAdjacentHTML('beforeend',`
 <style>
 #mobile{position:fixed;right:14px;bottom:132px;background:#10272c;color:white;border:1px solid #ffffff70;padding:12px 16px;border-radius:16px;font-weight:bold;z-index:4}
 #mobile[hidden],#device[hidden]{display:none}
 #device{position:fixed;inset:0;background:#00141699;display:grid;place-items:center;z-index:30}
 #phone{background:#eff5f1;color:#123632;width:min(94vw,370px);height:min(94dvh,620px);border:6px solid #142827;border-radius:30px;overflow:hidden;display:flex;flex-direction:column}
 #phone header,#phone nav,#phone form,#contacts{display:flex;align-items:center;gap:6px;padding:9px}
 #phone header{background:#094b40;color:white;padding-left:18px;justify-content:space-between}
 #phone button{background:#dbe8e2;color:#104e42;font-weight:700;padding:11px 9px;border-radius:13px;font-size:13px}
 #phone nav button,#contacts button{flex:1}
 #phone .on{background:#087658;color:white}
 #screen{overflow:auto;padding:12px;flex:1}
 #screen article,#screen p{background:white;padding:13px;border-radius:16px;margin:7px 0;overflow-wrap:anywhere}
 #screen .mine{background:#c4f3ca;margin-left:30px}
 #screen small{display:block;opacity:.75;margin-top:3px}
 #screen h2{margin:5px 0 15px}
 #phone input{width:0;flex:1;padding:11px;border:1px solid #bfd3ca;border-radius:13px;font-size:16px}
 #phone form{padding:7px 0}
 @media(max-height:500px){#mobile{right:125px;bottom:9px}#phone header,#phone nav{padding:4px}}
 #device #phone .apps{display:grid;grid-template-columns:repeat(4,1fr);gap:13px 4px;margin:19px 0}
 #device #phone .apps button{padding:0;font-size:11px;min-width:0}
 #device #phone .apps svg{width:45px;height:45px;padding:9px;border-radius:15px}
 #screen img{width:100%;max-height:54vh;object-fit:contain;background:#122530;border-radius:18px}
 #screen>button{margin:4px 3px}#screen{touch-action:pan-y;overscroll-behavior:contain}
 </style>
 <button id="mobile" hidden>▣ HP</button>
 <div id="device" hidden><section id="phone"><header><b id="phoneTime"></b><button id="shut">Tutup ×</button></header><nav></nav><div id="screen"></div></section></div>`);
 const el=id=>document.getElementById(id),screen=el('screen');
 let tab=-1,who=0;

 function button(parent,title,action,active=false){
  const b=document.createElement('button');b.textContent=title;b.onclick=action;
  if(active)b.className='on';parent.append(b);
 }
 const apps=['Driver','Rekening','WhatsApp','Setelan'];
 const paths=['M12 22Q4 13 4 9a8 8 0 1 1 16 0Q20 13 12 22M9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M2 8L12 2L22 8ZM5 11V19M12 11V19M19 11V19M2 22H22','M4 17A10 10 0 1 1 8 21L2 22ZM8 7Q9 15 17 16L18 13L15 12L13 13L10 10L11 8Z','M3 6H21M3 12H21M3 18H21M7 3V9M16 9V15M9 15V21'];
 const icons=['#00ae72','#3675f5','#10bd58','#747f94'];
 apps.push('Maps','Kamera','Galeri','Cuaca','Radio','Toko','Telepon');
 paths.push('M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22','M2 6H7L9 3H15L17 6H22V21H2ZM7 13A5 5 0 1 0 17 13A5 5 0 1 0 7 13','M3 3H21V21H3ZM3 17L10 10L15 15L18 12L21 15M16 7H18','M6 11A5 5 0 1 1 15 7M6 20A4 4 0 0 1 6 12A6 6 0 0 1 18 12A4 4 0 0 1 18 20Z','M8 18V5L20 2V15M8 18A3 3 0 1 1 2 18A3 3 0 0 1 8 18M20 15A3 3 0 1 1 14 15A3 3 0 1 1 20 15','M3 7H21L22 22H2ZM8 10V6A4 4 0 1 1 16 6V10','M4 3H9L10 8L7 10Q9 15 14 17L16 14L21 15V20Q5 22 3 4Z');
 paths[8]='M3 8L19 2M3 8H21V21H3ZM6 12H18M6 16H10M6 18H10M15 17a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0';
 icons.push('#238268','#344359','#db487a','#2f94e9','#7948c4','#de762b','#17b557');
 const extra=installApps(s,screen,show,close,button,save,record,update,media,rp,clock);
 const phone=el('phone');
 let recent=[],locked=true,startY=null;
 function show(n){
  if(tab===10)window.speechSynthesis?.cancel();
  tab=n;
  if(n>=0)recent=[n,...recent.filter(i=>i!==n)];
  render();
 }
 function open(){
  if(s.exchange)return;
  s.phone=true;s.speed=0;s.held=s.throttle=false;
  el('device').hidden=false;show(locked?-2:-1);
 }
 function close(){if(tab===10)window.speechSynthesis?.cancel();s.phone=false;el('device').hidden=true;save()}
 el('mobile').onclick=open;el('shut').onclick=close;
 el('start').addEventListener('click',()=>el('mobile').hidden=false);
 phone.insertAdjacentHTML('afterbegin','<div id="status" role="button" aria-label="Panel cepat"></div>');
 phone.insertAdjacentHTML('beforeend','<div id="android"></div>');
 const unlock=()=>{locked=false;show(-1)};
 button(el('android'),'Ⅲ',()=>locked?unlock():show(-3));
 button(el('android'),'▢',unlock);
 button(el('android'),'‹',()=>{if(tab===-1||locked)close();else show(-1)});
 el('status').onclick=()=>{if(!locked)show(tab===-4?-1:-4)};
 phone.addEventListener('touchstart',e=>{startY=e.touches[0].clientY},{passive:true});
 phone.addEventListener('touchend',e=>{
  const dy=e.changedTouches[0].clientY-startY;
  if(tab===-2&&dy< -36)unlock();
  else if(tab===-1&&dy>48)show(-4);
  else if(tab===-4&&dy< -50)show(-1);
 },{passive:true});
 function notification(){
  const notice=document.createElement('button');
  notice.className='phoneNotice';
  const j=s.job;
  notice.textContent=j?(s.order?'Order masuk':j.phase==='pickup'?'Pengambilan':'Pengantaran')+' · '+j.type+' · '+rp(j.fare):(s.offline?'Driver offline · ':'Driver online · ')+(s.completed||0)+' order selesai';
  notice.onclick=()=>{locked=false;show(0)};screen.append(notice);
 }
 function openApp(i){
  if(s.sound)motorAudio.tone(600,.1);show(i);
 }
 function appIcon(i){
  const app=document.createElement('button');
  app.innerHTML='<svg viewBox="0 0 24 24" style="background:'+icons[i]+'" stroke="white" stroke-width="1.8" fill="none"><path d="'+paths[i]+'"/></svg>'+apps[i];
  app.onclick=()=>openApp(i);return app;
 }
 function render(){
  phone.style.filter='brightness('+(s.brightness||1)+')';
  phone.classList.toggle('sunset',!!s.theme);
  phone.classList.toggle('home',tab<0);
  el('status').innerHTML='<span>'+clock()+'</span><span>▂▄▆  5G  ▰ 87%</span>';
  el('phoneTime').textContent=apps[tab]||'Samsung';
  screen.replaceChildren();screen.scrollTop=0;
  if(tab===-2||tab===-1){
   screen.innerHTML='<div class="wallclock"><small>SAMSUNG</small><b>'+clock()+'</b><span>'+(s.x>9600?'Bekasi':s.x<0?'Jakarta':'Jakarta Timur')+' · WIB</span></div>';
   notification();
   if(locked){
    button(screen,'↑ Geser atau ketuk untuk membuka',unlock);
   }else{
    const dock=document.createElement('div');dock.className='apps';
    apps.forEach((_,i)=>dock.append(appIcon(i)));screen.append(dock);
    const quick=document.createElement('div');quick.className='quick';
    button(quick,'Peta',()=>{close();el('minimap').click()});
    button(quick,'Kunci',()=>{locked=true;show(-2)});
    button(quick,'Simpan HP',close);screen.append(quick);
   }
   return;
  }
  if(tab===-3){
   screen.innerHTML='<h2>Aplikasi terbaru</h2>';
   for(const i of recent)button(screen,apps[i]+'   ›',()=>show(i));
   if(!recent.length)screen.append('Belum ada aplikasi terbuka.');
   button(screen,'Kembali ke beranda',unlock);return;
  }
  if(tab===-4||tab===3){
   screen.innerHTML='<h2>Panel cepat</h2><div class="quick"></div><label>Kecerahan layar HP<input id="lum" type="range" min="55" max="110" value="'+Math.round((s.brightness||1)*100)+'"></label>';
   const row=screen.querySelector('.quick');
   for(const [id,label] of [['sound','Suara'],['music','Musik'],['vibrate','Getar']]){
    button(row,label,()=>{el(id).click();render()},el(id).checked);
   }
   el('lum').oninput=e=>{s.brightness=Number(e.target.value)/100;phone.style.filter='brightness('+s.brightness+')'};
   button(screen,'Ganti wallpaper',()=>{s.theme=!s.theme;save();show(-1)});
   notification();return;
  }
  if(tab>=4){extra.app(tab);return}
  if(tab===0){
   const j=s.job;
   screen.innerHTML='<small>MITRA '+(s.offline?'OFFLINE':'ONLINE')+'</small><h2>'+(s.trip?(j.phase==='pickup'?'Menuju titik ambil':'Sedang mengantar'):s.order?'Order baru':s.offline?'Istirahat':'Menunggu order')+'</h2>';
   if(j){
    const card=document.createElement('article');
    const distance=Math.ceil(city.dist(s,s.trip?deliveryTarget(s):city.nodes.get(j.from)));
    for(const line of [j.type+' · '+j.detail,'A   '+j.origin,'B   '+j.end,distance+' m ke titik '+(s.trip&&j.phase==='delivery'?'antar':'ambil'),rp(j.fare)]){
     const item=document.createElement('div');item.textContent=line;item.style.padding='7px 0';card.append(item);
    }
    screen.append(card);
    if(s.order)for(const id of ['accept','decline'])button(screen,id==='accept'?'Ambil order':'Tolak',()=>{el(id).click();render()},id==='accept');
    if(s.trip)button(screen,'Lihat rute',()=>{close();el('minimap').click()},true);
   }else{
    if(s.explore)screen.append('Jelajah Bebas • Kembali ke karier dari lobi untuk menerima order.');else button(screen,s.offline?'Mulai online':'Jeda order',()=>{s.offline=!s.offline;s.searchMeters=0;save();render()},true);
    if(!s.offline)screen.append('Berkendara 60–100 m untuk mencari order sekitar.');
   }
   const stats=document.createElement('article');
   stats.textContent='★ '+s.rating.toFixed(1)+' · '+(s.completed||0)+' selesai · '+(5-(s.completed||0)%5)+' order lagi untuk bonus Rp5.000';screen.append(stats);
   button(screen,'Kembali berkendara',close);
  }else if(tab===1){
   screen.innerHTML='<b>Rekening</b><h2>'+rp(s.cash)+'</h2>Tunai '+rp(s.wallet||0)+'<br>Kirim uang ke keluarga<div id="contacts"></div><h3>Mutasi terakhir</h3>';
   names.forEach((n,i)=>button(el('contacts'),n,()=>{who=i;transfer()}));
   const deposit=document.createElement('div');screen.querySelector('h3').before(deposit);
   button(deposit,'Deposito virtual',extra.deposit,true);
   if(!bank.history.length)screen.append('Belum ada transaksi.');
   for(const h of bank.history){
    const row=document.createElement('article');
    row.textContent=h.time+' · '+h.label+'  '+(h.n>0?'+':'−')+rp(Math.abs(h.n));screen.append(row);
   }
  }else{
   screen.innerHTML='<b>WhatsApp · Chat simulasi</b><div id="contacts"></div>';
   names.forEach((n,i)=>button(el('contacts'),n,()=>{who=i;render()},who===i));
   if(s.trip)button(screen,'Chat pelanggan',()=>extra.customer(),true);
   button(screen,'Kirim uang ke '+names[who],transfer);
   function bubble(text,mine,time){
    const p=document.createElement('p');p.textContent=text;
    if(mine)p.className='mine';
    const stamp=document.createElement('small');stamp.textContent=time;p.append(stamp);screen.append(p);
   }
   bubble(who?'Ayah, nanti cerita soal motor ya!':'Hati-hati di jalan ya, Yah.',false,'');
   for(const msg of bank.chat[who])bubble(...msg);
   screen.insertAdjacentHTML('beforeend','<form><input maxlength="240" required placeholder="Tulis pesan"><button class="on">Kirim</button></form>');
   screen.querySelector('form').onsubmit=e=>{
    e.preventDefault();const msg=e.target.elements[0].value.trim();if(!msg)return;
    pair(msg,/pulang/i.test(msg)?'Kami tunggu di rumah, Yah!':who?'Iya, Ayah! Semangat ya!':'Iya, Yah. Jangan lupa makan ya.');
    render();
   };
   screen.scrollTop=screen.scrollHeight;
  }
 }
 function pair(msg,reply){
  bank.chat[who].push([msg,true,clock()],[reply,false,clock()]);
  bank.chat[who]=bank.chat[who].slice(-40);save();
 }
 function transfer(){
  screen.innerHTML='<b>Kirim ke '+names[who]+'</b><h2>Saldo '+rp(s.cash)+'</h2>Nominal dalam rupiah<form><input type="number" min="1" step="1" required placeholder="10000"><button class="on">Lanjut</button></form><div id="notice"></div>';
  screen.querySelector('form').onsubmit=e=>{
   e.preventDefault();const n=Number(e.target.elements[0].value);
   if(!Number.isSafeInteger(n)||n<1||n>s.cash){el('notice').textContent='Periksa nominal dan saldo.';return}
   screen.textContent='Kirim '+rp(n)+' kepada '+names[who]+'? Sisa saldo '+rp(s.cash-n)+'. ';
   button(screen,'Konfirmasi',()=>{
    if(n>s.cash)return;
    s.cash-=n;if(s.life)s.life.bond=Math.min(100,s.life.bond+3);record('Kirim ke '+names[who],-n);
    pair('Uang terkirim · '+rp(n),who?'Makasih, Ayah! Uangnya sudah masuk.':'Sudah masuk, Yah. Terima kasih!');
    update();tab=2;render();
   },true);
   button(screen,'Batal',render);
  };
  button(screen,'Kembali',render);
 }
 return record;
}

