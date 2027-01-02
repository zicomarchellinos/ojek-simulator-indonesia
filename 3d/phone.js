function installPhone(s,save,update){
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
 </style>
 <button id="mobile" hidden>▣ HP</button>
 <div id="device" hidden><section id="phone"><header><b id="phoneTime"></b><button id="shut">Tutup ×</button></header><nav></nav><div id="screen"></div></section></div>`);
 const el=id=>document.getElementById(id),screen=el('screen');
 let tab=0,who=0;
 const tabs=['Order','Rekening','WhatsApp'];
 function button(parent,title,action,active=false){
  const b=document.createElement('button');b.textContent=title;b.onclick=action;
  if(active)b.className='on';parent.append(b);
 }
 function open(){
  s.phone=true;s.speed=0;s.held=false;
  el('device').hidden=false;
  el('phoneTime').textContent=clock()+' WIB  ·  Simulasi';
  render();
 }
 function close(){s.phone=false;el('device').hidden=true;save()}
 el('mobile').onclick=open;el('shut').onclick=close;
 el('start').addEventListener('click',()=>el('mobile').hidden=false);
 function render(){
  const nav=document.querySelector('#phone nav');nav.replaceChildren();
  tabs.forEach((title,i)=>button(nav,title,()=>{tab=i;render()},i===tab));
  screen.replaceChildren();
  if(tab===0){
   screen.innerHTML='<b>Order saya</b><h2>'+(s.trip?'Dalam perjalanan':s.order?'Order masuk':'Menunggu order')+'</h2>';
   if(s.order||s.trip){
    screen.insertAdjacentHTML('beforeend','<article>Penumpang · arah Bekasi<h2>'+rp(s.fare)+'</h2>'+Math.ceil((s.distance-(s.trip?s.tripDist:0))*20)+' m lagi</article>');
    if(s.order)for(const id of ['accept','decline'])button(screen,id==='accept'?'Ambil order':'Tolak',()=>{el(id).click();save();render()},id==='accept');
   }else screen.append('Tutup HP untuk kembali mencari order.');
   button(screen,'Kembali berkendara',close);
  }else if(tab===1){
   screen.innerHTML='<b>Saldo game</b><h2>'+rp(s.cash)+'</h2>Kirim uang ke keluarga<div id="contacts"></div><h3>Mutasi terakhir</h3>';
   names.forEach((n,i)=>button(el('contacts'),n,()=>{who=i;transfer()}));
   if(!bank.history.length)screen.append('Belum ada transaksi.');
   for(const h of bank.history){
    const row=document.createElement('article');
    row.textContent=h.time+' · '+h.label+'  '+(h.n>0?'+':'−')+rp(Math.abs(h.n));screen.append(row);
   }
  }else{
   screen.innerHTML='<b>WhatsApp · Chat simulasi</b><div id="contacts"></div>';
   names.forEach((n,i)=>button(el('contacts'),n,()=>{who=i;render()},who===i));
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
    s.cash-=n;record('Kirim ke '+names[who],-n);
    pair('Uang terkirim · '+rp(n),who?'Makasih, Ayah! Uangnya sudah masuk.':'Sudah masuk, Yah. Terima kasih!');
    update();tab=2;render();
   },true);
   button(screen,'Batal',render);
  };
  button(screen,'Kembali',render);
 }
 return record;
}
