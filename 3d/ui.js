document.body.insertAdjacentHTML('afterbegin', `<main class="game"><canvas id="world" aria-label="Kota 3D Jakarta dan Bekasi"></canvas><div class="shade"></div>
<div class="top"><div class="brand">NARIK! JAKARTA <small>3D • JAKARTA — BEKASI</small></div><div class="stats"><div class="stat">SALDO<b id="cash">Rp 120.000</b></div><div class="stat">BENSIN<b id="fuel">82%</b></div><div class="stat">RATING<b id="rating">★ 5.0</b></div><div class="stat">JAM<b id="clock">08:00</b></div></div></div>
<div class="mapcard"><canvas id="minimap"></canvas></div><div class="loc" id="location">Kampung Melayu</div>
<div class="right"><div class="panel"><h3>Driver</h3><div class="muted">Level 1 • Online</div><div class="muted" style="margin-top:5px">Energi <b id="energy" style="color:#fff">94%</b></div></div><div class="panel order" id="order"><h3>Order masuk</h3><div class="muted" id="ordertype">Antar penumpang</div><div class="money" id="fare">Rp 18.500</div><div class="muted" id="route">Ke arah Bekasi • 2,4 km</div><div class="row"><button class="action alt" id="decline">Tolak</button><button class="action" id="accept">Ambil</button></div></div><div class="panel hidden" id="fuelPanel"><h3>Pom bensin</h3><div class="muted">Pertalite • Rp 10.000/liter</div><div class="row"><button class="action" id="refuel">Isi Rp 20rb</button></div></div></div>
<div class="controls" id="controls"><div class="stick" id="stick"><div class="knob" id="knob"></div></div><div class="pedals"><button class="ctrl" id="left"><span>↶</span>SEIN KIRI</button><button class="ctrl" id="rightBtn"><span>↷</span>SEIN KANAN</button><button class="ctrl" id="horn"><span>♫</span>KLAKSON</button><button class="ctrl" id="brake"><span>▰</span>REM</button></div></div><div class="ride" id="ride"><button id="rideBtn">MULAI JALAN ▶</button></div><div class="watermark">WebGL • Narik! Jakarta</div><div class="toast" id="toast"></div>
<div id="showroom" class="hidden"><b>Honda BeAT Deluxe<small>Geser untuk memutar</small></b><button id="back">Kembali</button></div><section class="modal" id="lobby"><div class="box"><div class="eyebrow">SIMULATOR DRIVER ONLINE</div><h1>Jalanan<br>menunggu.</h1><p>Jelajahi Jakarta dan Bekasi, ambil order, isi bensin di pom, dan cari rezeki di jalan.</p><div class="menuBtns"><button class="primary" id="start">MULAI MAIN<small>Masuk ke jalanan kota</small></button><button id="inspect">LIHAT MOTOR 360°<small>Honda BeAT Deluxe • Hitam doff</small></button><button id="openSettings">SETTING<small>Atur kualitas grafis dan suara</small></button><button id="openAbout">TENTANG APLIKASI<small>Info game dan sumber peta</small></button></div></div></section>
<section class="modal hidden" id="settings"><div class="box settings"><div class="eyebrow">PREFERENSI</div><h1 style="font-size:34px">Setting</h1><label>Kualitas grafis <select id="quality"><option value="low">Low · Ringan</option><option value="medium">Medium · Sedang</option><option value="high">High · HD</option><option value="ultra">Ultra</option></select></label><label>Suara <input id="sound" type="checkbox" checked></label><label>Kontrol getar <input id="vibrate" type="checkbox"></label><button class="close" id="closeSettings">Selesai</button></div></section>
<section class="info hidden" id="about"><div class="eyebrow">TENTANG</div><h2>Narik! Jakarta</h2><p>Simulator WebGL dengan kemudi bebas di koridor Jakarta Timur–Bekasi.</p><p>Data/peta dasar belum memakai extract OpenStreetMap. Atribusi OpenStreetMap tidak berlaku untuk geometri procedural pada prototype ini. Untuk versi map-data, kontribusi OSM tersedia di <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" style="color:#a9f05b">openstreetmap.org/copyright</a>.</p><button class="close" id="closeAbout">Kembali</button></section></main>
`);
const byId=id=>document.getElementById(id);
document.body.insertAdjacentHTML('beforeend',`
<style>
#world{background:linear-gradient(#398eda,#c7ebfc 25%,#e6f2ec 36%,#acd5d1)}
#gate{position:fixed;inset:0;z-index:80;background:radial-gradient(ellipse at 60% 10%,#165649,#071820 70%);display:grid;place-content:center;text-align:center;padding:24px}
#gate h1,#lobby h1{font:italic 1000 clamp(38px,7vw,85px)/.91 system-ui;letter-spacing:-.055em;text-shadow:0 4px #06281f;margin:16px 0}
#gate strong,#lobby strong{color:#baff45}
#gate button,#lobby #start{background:#baff45;color:#102116;font-weight:950;border-radius:12px;padding:16px;box-shadow:0 4px #62a42a}
#gate p{color:#c3ded8}
.game.menu>:is(.top,.right,.mapcard,.loc,.controls,.ride,.watermark,#findGas,#pauseGame){display:none}
#lobby{place-items:center start;padding:4vw;background:linear-gradient(90deg,#041921f5,#071b26b3 35%,transparent 79%),linear-gradient(0deg,#061622a6,transparent 45%)}
#lobby .box{width:min(42vw,430px);background:none;border:none;box-shadow:none;padding:0;margin:0}
#lobby .menuBtns{display:grid;grid-template-columns:1fr 1fr}
#lobby .menuBtns button{background:#10272be8;text-align:center;font-size:12px}
#lobby .menuBtns #start,#inspect{grid-column:span 2}
#lobby .menuBtns #start{font-size:18px}
#lobby .menuBtns small{display:none}
#lobby p{color:white;font-weight:700}
#pauseGame,#findGas{position:absolute;left:12px;top:262px;background:#10272ce6;padding:10px;border-radius:10px;font-size:11px}
#pauseGame{left:100px}#location{max-width:52vw;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.mapcard.big{position:fixed;inset:7vh 3vw;width:94vw;height:84dvh;z-index:26}
#osm{position:absolute;right:6px;bottom:0;color:white;background:#0a1d23b8;font-size:10px;z-index:12;padding:2px 6px}
#about{z-index:19;max-height:87dvh;overflow:auto}
#device #phone{border:5px solid #11171b;box-shadow:0 0 0 2px #949ba7,0 16px 50px #04151ba6;height:min(94dvh,716px);border-radius:34px}
#phone #status{display:flex;justify-content:space-between;background:#094b40;color:white;padding:7px 19px;font-size:12px}
#status:after{content:'';position:absolute;left:50%;margin-left:-6px;width:12px;height:12px;border-radius:50%;background:black}
#phone.home{background:radial-gradient(ellipse at 70% 55%,#73e7ee 1%,#467bc2 31%,#362979 54%,#101438 93%);color:white}
#phone.home :is(header,nav){display:none}#phone.home #status{background:none}
#phone #android{display:flex;justify-content:space-around;padding:3px;margin-top:auto;background:#13213b80}
#phone #android button{background:none;color:#fff;font-size:19px;padding:6px 22px}
#phone .apps{display:flex;justify-content:space-around;margin:32px 0}
#phone .apps button{background:none;color:white;font-size:12px}
.apps svg{display:block;border-radius:19px;width:54px;height:54px;margin:auto auto 7px;padding:12px}
@media(max-width:600px) and (orientation:portrait){
 #lobby{background:linear-gradient(#051828de,transparent 42%,#051828bb);align-items:stretch}
 #lobby .box{width:100%;display:flex;flex-direction:column;align-items:center;text-align:center}
 #lobby .menuBtns{width:100%;margin-top:auto}#lobby p{margin:0;font-size:12px}
 #lobby h1{font-size:46px}#findGas,#pauseGame{top:228px}
}
@media(max-height:500px){
 #lobby{padding:3vh 5vw}#lobby h1{font-size:10vh;margin:9px 0}
 #lobby #start{padding:9px}.mapcard{top:67px;height:82px;width:82px}.loc{top:152px}
 #findGas,#pauseGame{top:70px;left:101px}#pauseGame{top:110px}
 .right{top:65px}.right>.panel:first-child{display:none}.stick{width:86px;height:86px}
 #phone .apps{margin:3px 0}#phone.home #screen h1{font-size:30px!important}
 #phone #status{padding:4px 18px}#phone #android button{padding:1px 20px}
}
</style>
<div id="gate"><div class="eyebrow">JAKARTA • BEKASI</div><h1>NARIK!<br><strong>JAKARTA</strong></h1><p id="gateInfo">v3.5.1 · Simulator 3D · Layar penuh</p><button id="enter">KETUK UNTUK MASUK ▶</button></div>`);
document.querySelector('.game').classList.add('menu');
byId('lobby').querySelector('h1').innerHTML='NARIK!<br><strong>JAKARTA</strong>';
byId('lobby').querySelector('p').textContent='Jakarta Timur  /  Bekasi    •    Hidup sebagai driver';
byId('start').textContent='▶  MULAI MAIN';
byId('openSettings').textContent='PENGATURAN';
byId('openAbout').textContent='TENTANG';
byId('about').querySelectorAll('p')[1].innerHTML='Jalan dan SPBU © OpenStreetMap contributors, ODbL 1.0. Jalan utama disederhanakan untuk permainan. Gedung, lalu lintas, dan pedagang adalah simulasi. Aset KayKit City Builder Bits oleh Kay Lousberg (CC0). Ketuk minimap untuk memilih tujuan. Gunakan joystick atau WASD untuk mengemudi.';
byId('sound').parentElement.insertAdjacentHTML('afterend','<label>Musik latar<input type="checkbox" checked id="music"></label>');
document.querySelector('.game').insertAdjacentHTML('beforeend','<button id="findGas">Cari SPBU</button><button id="pauseGame">Ⅱ Lobi</button><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" id="osm">© OpenStreetMap contributors · ODbL</a>');
document.body.insertAdjacentHTML('beforeend',`<style>
#device #phone{position:relative;width:min(94vw,356px);height:min(94dvh,735px);border:5px solid #090b0e;border-radius:35px;box-shadow:0 0 0 2px #9ba8b6,0 0 0 4px #28323c,0 20px 70px #0009}
#device #phone.home{background:radial-gradient(ellipse 90% 57% at 92% 78%,#082878 24%,#3264ca 49%,#92eafa 52%,#76bfe7 54%,transparent 55%),radial-gradient(ellipse at 20% 84%,#9275eb 8%,#424eb6 45%,#0e2149 76%);color:white}
#device #phone.home.sunset{background:radial-gradient(ellipse at 100% 90%,#ffb353 20%,#f4606a 47%,#7d437e 48%,#231742 75%)}
#device #phone nav{display:none}
#phone #status{cursor:pointer;padding:10px 20px}
#phone #screen{min-height:0;padding:15px}
#phone.home #screen{display:flex;flex-direction:column;gap:14px;text-align:center;align-items:stretch}
#phone.home #screen>*{flex-shrink:0}
#phone #screen .wallclock{margin:9% 0 6%;letter-spacing:.04em;color:white}
.wallclock b{display:block;font:300 57px/1.3 system-ui;letter-spacing:-3px}
#device #phone .phoneNotice{width:100%;text-align:left;padding:16px;border-radius:22px;background:#ffffffde;color:#183345;line-height:1.5}
#device #phone .apps{margin:auto 0 4px;background:#ffffff22;border-radius:25px;padding:12px 3px}
#device #phone .apps button{color:white;background:none;font-size:11px;padding:2px;font-weight:500}
#phone .apps svg{width:clamp(40px,13vw,54px);height:clamp(40px,13vw,54px);border-radius:34%;box-shadow:inset 0 1px 3px #ffffff60,0 3px 8px #10164844}
#phone #screen .quick{display:flex;gap:6px;justify-content:space-around;margin:8px 0}
#phone #screen button{margin:3px 2px}
#phone #screen .quick button{flex:1;margin:0;padding:11px 4px}
#phone #screen #lum{width:100%;accent-color:#2783e0;padding:12px 0}
#phone #android{background:#0002}#phone:not(.home) #android button{color:#173537}
#phone.home #screen>button:not(.phoneNotice){background:#102456aa;color:white}
#mobile.waiting:after{content:"1";border-radius:50%;background:#ff5144;position:absolute;top:-6px;right:-4px;font-size:11px;padding:2px 6px}
#jobHint{position:absolute;top:24%;left:50%;transform:translateX(-50%);border-radius:16px;padding:9px 13px;font-size:12px;font-weight:750;background:#10292fee;color:white;max-width:43vw}
#jobHint.ready{background:#c2ff56;color:#11291b;box-shadow:0 4px 0 #649b2a;min-height:46px}
.handover #cockpit,.handover #dash,.handover #signalInfo,.handover #cameraMode,.handover .controls,.handover .ride,.handover #pauseGame,.handover .mapcard,.handover #findGas{display:none!important}
.handover #jobHint{top:17%}
#route{overflow-wrap:anywhere}
@media(max-height:500px){#phone #screen .wallclock{margin:0}#phone .wallclock b{font-size:28px}#phone.home #screen{gap:4px;padding:5px 15px}#device #phone .apps{padding:3px}#phone .apps svg{height:36px;width:36px;padding:7px}#device #phone .phoneNotice{padding:7px 12px}#phone #screen .quick{margin:0}#jobHint{top:32%}#order #route{max-height:32px;overflow:auto}.right .order{max-height:calc(100dvh - 181px);overflow:auto}}
@media(max-width:560px) and (orientation:portrait){#jobHint{top:34%}#order #route{max-height:58px;overflow:auto}}
</style>`);

