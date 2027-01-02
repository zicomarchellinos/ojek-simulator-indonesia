// Simulasi tarif per lintasan. Rekening (cash) dan kartu disimpan terpisah.
const tol37=(()=>{
 const gates37=[...gates.map(([x,,name],i)=>({x,z:-70,name:'GT '+name,fee:[5000,7500,10000][i]})),{x:17900,z:-120,name:'GT Cikampek',east:true,fee:15000}];
 const rest={x:9900,z:-262,name:'Rest Area Bekasi',east:true};
 const rp=n=>'Rp'+n.toLocaleString('id-ID');
 let notify,commit,refresh,log;
 function init(s,record,toast,save,update){
  notify=toast;commit=save;refresh=update;log=record;
  if(!Number.isSafeInteger(s.etoll)||s.etoll<0)s.etoll=0;
  if(s.pass37)s.arm37=1;
  s.wiper??='Auto';
 }
 function message(s,msg){s.tolMsg=msg;notify(msg)}
 function buy(s){
  if(s.cash<25000)return message(s,'Rekening kurang dari Rp25.000');
  s.cash-=25000;s.etoll+=25000;log('Isi E-Toll',-25000);commit();refresh();
  message(s,'Saldo E-Toll '+rp(s.etoll));
 }
 function jump(s,p){
  if(!canToll(s)||s.ped||s.indoor||s.job||s.exchange||s.fueling)return false;
  const x=p===rest?p.x:p.east?p.x+22:p.x+3,z=p===rest?p.z:p.east?p.z-4:p.z+22;
  if(Math.hypot(s.x-x,s.z-z)<4){message(s,'Sudah di titik ini');return false}
  if(!(s.cash>=10000)){message(s,'Rekening kurang dari Rp10.000');return false}
  const heading=p===rest?Math.PI/2:p.east?-Math.PI/2:Math.PI;
  city.navigate(s,null);
  Object.assign(s,{x,z,heading,chase:heading,speed:0,turn:0,look:0,yawRate:0,reverse:false,backHeld:false,throttle:false,returning:false,pass37:null,arm37:0});
  city.refresh(s);s.cash-=10000;log('Respawn '+p.name,-10000);commit();refresh();message(s,p.name+' · −Rp10.000');return true;
 }
 function step(s,dt,ox,oz){
  if(s.vehicle!=='car')return;
  const p=gates37.find(g=>Math.abs(s.x-g.x)<=12&&Math.abs(s.z-g.z)<=12);
  if(!p){s.pass37=null;s.arm37=0;s.warn37=false;return}
  const k=p.east?'x':'z',prior=(p.east?ox:oz)-p[k],d=s[k]-p[k];
  if(s.pass37!==p.name){
   s.arm37=0;
   if(Math.abs(d)>8||Math.abs(d)>=Math.abs(prior))return;
   if(s.etoll>=p.fee){
    s.etoll-=p.fee;s.pass37=p.name;log(p.name+' · E-Toll',-p.fee);commit();refresh();
    notify(p.name+' −'+rp(p.fee)+' · Sisa '+rp(s.etoll));
   }else if(!s.warn37){notify('Perlu '+rp(p.fee)+' · Isi E-Toll di peta');s.warn37=true}
  }
  if(s.pass37===p.name)s.arm37=Math.min(1,(s.arm37||0)+dt*1.6);
  if(s.arm37<.95&&Math.abs(d)<3.3&&Math.abs(d)<Math.abs(prior)){
   s[k]=p[k]+Math.sign(prior)*Math.min(3.3,Math.abs(prior));s.speed=0;s.braking=true;
  }
 }
 function paint(out,s){
  for(const p of gates37){
   if(city.dist(s,p)>105)continue;
   const a=(s.pass37===p.name?s.arm37??1:0)*1.53;
   for(const side of [-1,1])for(let i=0;i<12;i++){
    const u=side*(8-(i+.5)*.67*Math.cos(a));
    cube(out,p.x+(p.east?0:u),1+i*.22*Math.sin(a),p.z+(p.east?u:0),p.east?.18:.69,.24,p.east?.69:.18,i%2?colors.red:colors.white);
   }
  }
  if(city.dist(s,rest)<120){
   cube(out,9900,0,-275,28,4,9,colors.white);cube(out,9900,4,-275,30,.7,11,colors.green);
   for(let i=-2;i<=2;i++)cube(out,9900+i*5,.2,-270.4,4,3,.3,colors.glass);
   gantry(out,9900,-262,true,'REST AREA','REST AREA');
  }
 }
 function menu(s,panel,close){
  const btn=(label,fn)=>{const b=document.createElement('button');b.style.cssText='border:1px solid #79caff;border-radius:10px;background:#123e60;color:white;padding:8px;font:bold 12px system-ui';b.textContent=label;b.onclick=fn;panel.append(b);return b};
  const all=[],status=document.createElement('div');status.style.cssText='width:100%;background:#062f32;color:white;font: bold 12px system-ui;padding:6px;text-align:center';
  panel.append(status);all.push(status);
  const show=()=>status.textContent='Rekening '+rp(s.cash)+' • E-Toll '+rp(s.etoll)+(s.tolMsg?' • '+s.tolMsg:'');
  all.push(btn('Isi E-Toll +Rp25.000',()=>{buy(s);show()}));
  for(const p of [...gates37,rest]){
   all.push(btn('Rute · '+p.name+(p.fee?' ('+rp(p.fee)+')':''),()=>{s.returning=false;city.navigate(s,city.nearest(p));close()}));
   const b=btn('Respawn '+p.name+' −Rp10.000',()=>{if(jump(s,p))close();else show()});b.style.background='#046548';all.push(b);
  }
  return big=>{const visible=big&&canToll(s)&&!s.ped&&!s.indoor;for(const b of all)b.hidden=!visible;if(visible)show();else s.tolMsg=''};
 }
 return {init,step,paint,menu,jump,buy,rest,gates37}
})();
