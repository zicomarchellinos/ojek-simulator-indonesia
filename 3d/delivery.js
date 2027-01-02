// Posisi lokal dengan sumbu maju sepanjang ruas dan sumbu samping ke kiri.
function curbPoint(stop,left,forward=0){
 return {x:stop.cx-stop.dz*left+stop.dx*forward,z:stop.cz+stop.dx*left+stop.dz*forward};
}
function planStop(a,b,kind,legacy=false){
 if(!a||!b)return null;
 const len=city.dist(a,b);
 if(!legacy&&len<16)return null;
 const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 const back=Math.min(8,len*.45);
 const stop={cx:b.x-dx*back,cz:b.z-dz*back,dx,dz,back,kind,number:1+Math.abs(b.id)%97};
 Object.assign(stop,curbPoint(stop,4.22));
 const plot=curbPoint(stop,12.5);
 if(!legacy){
  const list=city.around(plot,35);
  if(city.nearest(curbPoint(stop,6.4),list).d<6.05||city.nearest(plot,list).d<10.8)return null;
  if(city.dist(plot,city.house)<22||places.some(p=>city.dist(p,plot)<13)||stalls.some(p=>city.dist(p,plot)<10)||jakarta.some(p=>city.dist(p.site,plot)<35)||city.stations.some(p=>city.dist(p,plot)<16))return null;
 }
 return stop;
}
function deliveryTarget(s){
 const node=city.nodes.get(s.target),j=s.job;
 if(j?.phase!=='delivery'||!j.stop)return node;
 return {...j.stop,node};
}
function atCurb(s){
 const stop=s.job?.stop;
 if(!stop||s.job.phase!=='delivery')return city.dist(s,city.nodes.get(s.target))<=15;
 const x=s.x-stop.x,z=s.z-stop.z;
 return Math.abs(x*stop.dx+z*stop.dz)<4.2&&Math.abs(z*stop.dx-x*stop.dz)<1.18;
}
function drawDelivery(out,s,t){
 const live=s.trip&&s.job?.phase==='delivery',p=live?s.job.stop:s.lastCurb;
 if(!p||city.dist(p,s)>88)return;
 const q=(a,f=0)=>curbPoint(p,a,f);
 function part(a,f,y,w,h,d,c){
  const start=out.length;
  cube(out,f,y,a,w,h,d,c);
  for(let i=start;i<out.length;i++)for(const v of new Set(out[i].pts)){
   const pos=q(v[2],v[0]);v[0]=pos.x;v[2]=pos.z;
  }
 }
 const green=[.08,.94,.53],cream=[.99,.87,.66],wood=[.39,.21,.12];
 if(live&&!s.exchange){
  for(const d of [-1,1]){
   part(4.18+d*1.1,0,-.016,8.4,.018,.113,green);
   part(4.18,d*4.19,-.016,.1,.018,2.3,green);
  }
 }
 if(!p.kind){
  if(!live&&t<s.exitTime+4000){
   const seconds=Math.max(0,(t-s.exitTime)/1000);
   const end=q(6.55,Math.min(3.5,seconds)*1.3);
   const k=Math.min(1,seconds*2);
   citizenRig(out,{x:p.exit.x+(end.x-p.exit.x)*k,z:p.exit.z+(end.z-p.exit.z)*k},t,Math.atan2(p.dx,p.dz),1,0,false,[1,.48,.14]);
  }
  return;
 }
 const wall=p.kind===1?[.91,.72,.39]:[.24,.64,.65];
 part(12.5,0,-.12,8,.26,8,cream);
 part(13,0,.14,7.7,3.35,5.8,wall);
 for(let i=0;i<7;i++)part(13,0,3.48+i*.18,8.9-.54*i,.2,7.8-.74*i,[.64,.18,.09]);
 part(10,0,.15,1.45,2.44,.22,wood);
 part(9.87,-.46,1.28,.1,.13,.13,colors.yellow);
 for(const d of [-1,1]){
  part(10,d*2.33,1,1.62,1.54,.24,cream);
  part(9.84,d*2.33,1.1,1.43,1.29,.09,colors.glass);
  part(9.76,d*2.33,1.1,.06,1.29,.07,cream);
  part(8.76,d*3.18,0,.29,3.25,.29,cream);
  part(7.62,d*2.95,0,2,.52,.9,wood);
  part(7.62,d*2.95,.52,1.98,.51,.92,colors.green);
 }
 part(9,0,3.13,7.9,.2,2.7,wood);
 part(9.65,0,2.75,.46,.25,.28,[1,.91,.53]);
 const rec=q(8.22),angle=Math.atan2(p.dz,-p.dx);
 const handing=live&&s.exchange;
 part(7.96,0,-.1,3.4,.17,2.46,[.68,.64,.55]);
 const f=handing?Math.min(1,s.exchange.elapsed/s.exchange.duration):0;
 citizenRig(out,rec,t,angle,0,0,!!handing,p.kind===1?[.3,.36,.87]:[.97,.56,.15],1,.08,live?Math.min(1,f*3):1);
 if(handing||!live){
  const a=q(7.29),k=Math.min(1,Math.min(f,1-f)/.37);
  const driver={x:s.x+(a.x-s.x)*k,z:s.z+(a.z-s.z)*k};
  if(handing)citizenRig(out,driver,t,angle+(f<.62?Math.PI:0),k<1?1:0,0,k===1,[.02,.65,.35]);
  const give=live?Math.min(1,Math.max(0,(f-.36)*4)):1;
  const x=driver.x+(rec.x-driver.x)*give+p.dz*(give-.5)*.65;
  const z=driver.z+(rec.z-driver.z)*give-p.dx*(give-.5)*.65;
  cube(out,x,.87,z,.44,.31,.36,p.kind===1?[.94,.27,.07]:[.84,.58,.34]);
  cube(out,x,1.18,z,.09,.024,.38,cream);
 }
}
function exitSign(s){
 const p=s.job?.stop;
 return p&&s.job.phase==='delivery'&&p.dx*Math.sin(s.heading)+p.dz*Math.cos(s.heading)<0?-1:1;
}
