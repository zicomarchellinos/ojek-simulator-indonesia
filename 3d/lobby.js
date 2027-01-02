function installLobby(s,musicMode){
 const el=id=>document.getElementById(id),lobby=el('lobby'),box=lobby.querySelector('.box');
 const svg=d=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+d+'"/></svg>';
 const art={
  start:'M6 4L20 12 6 20Z',
  inspect:'M3 21V8L12 3 21 8V21H17V11H7V21ZM7 15H17M7 18H17',
  openSettings:'M3 7H7M12 7H21M3 17H13M18 17H21M7 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  openAbout:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20'
 };
 const titles=['Mulai narik','Garasi','Pengaturan','Panduan & kredit'];
 for(const [i,id] of Object.keys(art).entries()){
  el(id).innerHTML=svg(art[id])+'<span>'+titles[i]+'</span>'+(i?'':'<b>›</b>');
 }
 const pin=svg('M12 22C8 17 4 13 4 9a8 8 0 1 1 16 0c0 4-4 8-8 13ZM9 9a3 3 0 1 1 6 0a3 3 0 1 1-6 0');
 lobby.insertAdjacentHTML('afterbegin','<div class="cinema"></div><header class="studio">'+pin+' SIMULATOR <em>OJOL</em></header><div class="utilities"><button id="tune"></button><button id="expand" aria-label="Layar penuh">'+svg('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')+'</button></div>');
 lobby.insertAdjacentHTML('beforeend','<footer><span>V 3.7.0</span><span id="shift"></span></footer>');
 const mode=document.createElement('button');
 mode.style.cssText='border-radius:20px;background:#006541;color:white;border:1px solid #a6ffce;padding:9px 16px;font:bold 13px system-ui;cursor:pointer;position:relative;z-index:2';
 mode.textContent=s.explore?'← Kembali ke Karier':'Jelajah Bebas · MPV →';
 mode.onclick=()=>{const u=new URL(location.href);if(s.explore)u.searchParams.delete('mode');else u.searchParams.set('mode','jelajah');location.assign(u)};
 box.querySelector('.eyebrow').replaceWith(mode);
 box.querySelector('h1').innerHTML='NARIK!<br><strong>JAKARTA</strong>';
 box.querySelector('p').remove();
 const tune=el('tune');
 let enabled=false;
 function label(){tune.textContent=enabled&&el('music').checked?'♫  Musik aktif':'♫  Aktifkan musik'}
 function badge(){
  el('shift').textContent=(s.x>9600?'BEKASI':'JAKARTA')+'   /   '+[s.hour,s.min].map(x=>String(x).padStart(2,'0')).join('.')+' WIB';
  el('start').querySelector('span').textContent=s.explore?'Mulai jelajah':s.indoor?'Masuk rumah':s.trip?'Lanjut order':s.travel>0?'Lanjut narik':'Mulai narik';
  label();
 }
 badge();
 tune.onclick=()=>{el('music').checked=!(enabled&&el('music').checked);enabled=true;motorAudio.start();musicMode();label()};
 el('music').addEventListener('change',()=>{enabled=true;label()});
 el('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():el('enter').click();
 const run=el('start').onclick;
 el('start').onclick=async()=>{
  enabled=true;motorAudio.start();
  if(!document.fullscreenElement&&!document.webkitFullscreenElement&&!matchMedia('(display-mode: fullscreen)').matches){
   await el('enter').onclick();
   if(s.paused||!(document.fullscreenElement||document.webkitFullscreenElement||matchMedia('(display-mode: fullscreen)').matches)){
    el('gate').classList.remove('hidden');return
   }
  }
  run();
 };
 el('pauseGame').addEventListener('click',()=>{enabled=true;badge()});
 for(const id of ['inspect','openSettings','openAbout']){
  el(id).addEventListener('click',()=>{enabled=true;musicMode();label()});
 }
 el('about').innerHTML='<div class="eyebrow">NARIK! JAKARTA · 3.7.0</div><h2>Panduan & kredit</h2><p>Jelajah Bebas khusus MPV tanpa order dengan bensin tak terbatas. Buka peta untuk kembali ke GT Jakarta atau memilih arah GT Cikampek. Jalur biru khusus mobil tanpa order. Rute gratis, Respawn Rp10.000 dari rekening. Isi E-Toll lewat peta sebelum melewati palang. Biaya gerbang Rp5.000–15.000 per lintasan. Berhenti di Rest Area Bekasi dan buka menu mobil untuk istirahat. Mode FPS menampilkan kabin. Atur wiper dan spion lewat menu mobil. Tahan GAS dan arahkan joystick, atau gunakan WASD. Ketuk kamera untuk berpindah sudut pandang. Tahan MUNDUR atau R saat berhenti. Ketuk minimap lalu pilih tujuan Jakarta. Jalur baru di pusat dan selatan Jakarta dibuat dalam skala ringkas untuk game.</p><p>Berkendara 60–100 m untuk mencari order. Ikuti garis hijau, berhenti dalam 15 m dari penjemputan dan tekan tombol ambil. Saat mengantar, berhenti di kotak hijau di tepi jalan atau di depan rumah penerima. Tekan tombol untuk menyelesaikan order.</p><p>Pilih Motor atau Mobil MPV di Garasi sebelum narik. Tarif mobil mengikuti panjang rute antar, dibulatkan ke 25 meter terdekat. Buka menu kendaraan untuk starter, spion, lampu, hazard, dan navigasi layanan. Geser layar untuk melihat sekitar. Saat berjalan, buka Helm untuk berlari atau melepas helm. Ketuk minimap → ATM + Warung. Berhenti dan turun dari motor, lalu jalan dengan joystick ke mesin ATM atau warung. Kembali ke motor untuk naik. Ketuk Pulang untuk kembali ke keluarga. Buka Kondisi untuk makan, minum, atau istirahat.</p><p>Jalan dan SPBU © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · ODbL. Aset kota KayKit City Builder Bits, Kay Lousberg · CC0. Kota, keluarga, dan transaksi disimulasikan.</p><button id="closeGuide" class="close">Kembali</button>';
 el('closeGuide').onclick=()=>el('about').classList.add('hidden');
 el('gate').classList.add('hidden');
}

