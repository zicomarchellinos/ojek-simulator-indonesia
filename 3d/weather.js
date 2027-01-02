function installWeather(s){
 const sky=document.getElementById('world'),canvas=document.getElementById('rain'),ctx=canvas.getContext('2d');
 let previous='',last=0;
 const drops=Array.from({length:185},()=>[Math.random(),Math.random(),.35+Math.random()*.65]);
 const clamp=v=>Math.min(1,Math.max(0,v));
 const blend=(a,b,v)=>a.map((n,i)=>Math.round(n+(b[i]-n)*v));
 s.rain=0;s.wet=0;
 function change(){
  const minute=s.hour*60+s.min,absolute=s.life.day*1440+minute;
  const sun=clamp((Math.sin((minute-360)*Math.PI/720)+.14)*3.8);
  const amber=clamp(1-Math.min(Math.abs(minute-360),Math.abs(minute-1080))/96);
  const slot=Math.floor(absolute/210),phase=absolute%210;
  const storm=Math.sin(slot*27.81)>.1;
  const clouds=clamp(Math.min((phase-35)/40,(192-phase)/38));
  const rain=clamp(Math.min((phase-72)/19,(166-phase)/22))*(storm ? .98:.46);
  s.amber=amber;s.sun=sun;s.cloud=clouds;s.targetRain=rain;
  s.weatherName=rain>.69?'Hujan deras':rain>.04?'Hujan':clouds>.26?'Berawan':sun<.25?'Malam':amber>.2?'Temaram':'Cerah';
  const high=blend(blend([5,11,29],[41,103,164],sun),[79,100,123],clouds*.76*sun);
  const low=blend(blend(blend([35,47,76],[249,228,199],sun),[255,153,90],amber*.87),[133,157,177],clouds*.9*sun);
  const bg='radial-gradient(ellipse at 72% 28%,rgba(255,186,108,'+(.68*amber*(1-clouds))+'),transparent 34%),linear-gradient(rgb('+high+') 0%,rgb('+low+') 34%,rgb('+low+') 100%)';
  if(bg!==previous){sky.style.background=bg;previous=bg}
 }
 function frame(t,dt){
  s.rain+=(s.targetRain-s.rain)*Math.min(1,dt*.8);
  s.wet+=(s.rain-s.wet)*dt*(s.rain>s.wet ? .42:.049);
  if(t-last<40)return;last=t;
  const wiping=s.active&&s.vehicle==='car'&&s.fps&&!s.ped&&!s.exchange&&(s.wiper==='Aktif'||s.wiper==='Auto'&&s.rain>.04);
  if(s.indoor||(!wiping&&s.rain<.018)||s.preview){canvas.hidden=true;return}
  canvas.hidden=false;
  const w=sky.clientWidth,h=sky.clientHeight;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h);ctx.lineWidth=1.1;
  const count=Math.round((s.quality==='low'?76:180)*s.rain);
  const wind=5*Math.sin(t*.00053)+s.turn*7;
  ctx.strokeStyle='rgba(210,236,255,'+(.24+.26*s.rain)+')';ctx.beginPath();
  for(let i=0;i<count;i++){
   const [u,v,k]=drops[i],y=((v+t*.00165*k)%1)*(h+30)-15;
   const x=((u*w+wind*y*.17+w*3)%w+w)%w;
   ctx.moveTo(x,y);ctx.lineTo(x+(wind+(x/w-.5)*26*s.speed)*k,y+(13+13*s.speed)*k);
  }
  ctx.stroke();ctx.strokeStyle='rgba(195,224,247,.32)';
  for(let i=0;i<count/6;i++){
   const [u,v,k]=drops[i],r=(t*.013+v*8)%8;
   ctx.beginPath();ctx.ellipse(u*w,(.54+k*.43)*h,r*1.6,r*.38,0,0,Math.PI*2);ctx.stroke();
  }
  if(wiping){
   const a=.17+1.05*(1-Math.cos(t*(.004+s.rain*.003))),r=Math.min(w*.4,h*.68);
   ctx.save();
   for(const x of [w*.42,w*.83]){
    ctx.save();ctx.translate(x,h*.85);ctx.rotate(a);
    ctx.clearRect(-r,-12,r*.8,24);
    ctx.fillStyle='#1b272c';ctx.fillRect(-r*.7,-2,r*.7,4);
    ctx.fillStyle='#080f13';ctx.fillRect(-r,-4,r*.68,8);ctx.restore()
   }
   ctx.restore()
  }
 }
 s.refreshWeather=change;change();return {change,frame};
}

