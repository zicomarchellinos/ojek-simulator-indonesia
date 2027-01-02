const colors={road:[.16,.19,.19],side:[.65,.65,.56],grass:[.31,.51,.31],white:[.9,.89,.76],yellow:[.93,.7,.24],red:[.75,.2,.13],blue:[.24,.48,.69],green:[.19,.52,.31],dark:[.08,.13,.14],concrete:[.48,.49,.43],glass:[.29,.52,.56],roof:[.36,.27,.22],skin:[.68,.42,.26],shirt:[.2,.49,.33]};
function cube(arr,x,y,z,w,h,l,c){let x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-l/2,z1=z+l/2;let faces=[[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]]];faces.forEach((f,i)=>{let shade=[.68,.82,.58,.72,1,.55][i];arr.push({pts:[f[0],f[1],f[2],f[0],f[2],f[3]],c:c.map(v=>v*shade)})})}
function ring(arr,x,y,z,r,thick,c){for(let i=0;i<10;i++){let a=i*Math.PI/5,b=(i+1)*Math.PI/5;let p=[x,y+Math.cos(a)*r,z+Math.sin(a)*r],q=[x,y+Math.cos(b)*r,z+Math.sin(b)*r],p2=[x+thick,y+Math.cos(a)*r,z+Math.sin(a)*r],q2=[x+thick,y+Math.cos(b)*r,z+Math.sin(b)*r];arr.push({pts:[p,q,q2,p,q2,p2],c:c.map(v=>v*.55)});arr.push({pts:[[x-thick,y+Math.cos(a)*r,z+Math.sin(a)*r],[x-thick,y+Math.cos(b)*r,z+Math.sin(b)*r],q,p,[x-thick,y+Math.cos(b)*r,z+Math.sin(b)*r],q],c})}}
function model(out,id,p,scale,angle){
 const [verts,palette,faces]=kit[id],u=Math.cos(angle)*scale,v=Math.sin(angle)*scale;
 const points=verts.map(([x,y,z])=>[p.x+x*u+z*v,y*scale-.035+(p.base||0),p.z+z*u-x*v]);
 for(const [i,a,b,c,d] of faces)out.push({pts:d==null?[points[a],points[b],points[c]]:[points[a],points[b],points[c],points[a],points[c],points[d]],c:palette[i]});
}
function strip(out,e,t,end,offset,w,h,c){
 const v=(l,x)=>{const p=city.at(e,l,x);return [p.x,h,p.z]};
 const a=v(t,offset-w),b=v(t,offset+w),d=v(end,offset-w),f=v(end,offset+w);
 out.push({pts:[a,b,d,b,d,f],c});
}
let scenery=[],anchor,actors=[];
function drawJakarta(arr,s){
 const ivory=[.96,.94,.84],glass=[.14,.39,.49],green=[.05,.49,.32],gold=[.84,.55,.19],red=[.89,.11,.12];
 for(const {site:p,i} of jakarta){
  if(city.dist(s,p)>175)continue;
  const block=(x,y,z,w,h,d,c)=>cube(arr,p.x+x,y,p.z+z,w,h,d,c);
  if(i>=5){capital(arr,p,i);continue}
  if(!i){
   for(let j=0;j<19;j++){
    const w=Math.sqrt(100-(j-9)**2)*2;
    block(0,0,j-9,w,.54,1,ivory);block(0,.54,j-9,w-1,.1,1,[.15,.69,.86]);
   }
   for(let j=0;j<16;j++)block(7*Math.cos(j*Math.PI/8),.64,7*Math.sin(j*Math.PI/8),.16,1+j%2,.16,[.76,.95,1]);
   block(0,.6,0,5,1,5,glass);
   for(const k of [-1,1]){
    block(k,1.6,0,1,9,1,ivory);block(k,10.6,0,.85,2.8,.8,gold);block(k,13.4,0,.65,.65,.65,gold);
    for(let a=0;a<6;a++)block(k*(1.5+a*.22),13+a*.23,0,.35,.4,.35,gold);
   }
   continue;
  }
  block(0,0,0,39,.4,24,ivory);
  if(i===2){
   block(0,.4,0,31,7,14,glass);
   for(let j=-16;j<=16;j++)block(j,7,0,1.02,2+6*Math.sin(Math.abs(j)*.16),19,green);
  }else if(i===3){
   block(0,.4,2,32,8,13,ivory);
   block(0,.5,-5,25,6,1,glass);
   for(let a=-12;a<=12;a+=4)block(a,.4,-8,1,7,1,ivory);
   for(let a=0;a<6;a++)block(0,7.4+a*.6,-8,30-a*5,.65,4,ivory);
   block(0,9,0,.16,9,.16,ivory);block(2,17,0,4,1,.12,red);block(2,16,0,4,1,.12,ivory);
  }else{
   const h=i===4?25:13;
   block(0,.4,0,32,h,15,ivory);
   for(let y=2;y<h;y+=3)block(0,y,0,31,1.6,15.3,glass);
   block(0,4,0,36,.6,21,i===4?green:gold);
   if(i===4){block(0,0,-8,7,h+2,2,green);block(0,19,-9.1,5,1.4,.3,ivory);block(0,17.2,-9.1,1.4,5,.3,ivory)}
   else for(let a=-12;a<=12;a+=6){block(a,0,9,1,4,1,red);block(a,6,8,3,5,1,a%12?red:gold)}
  }
 }
}
function rebuild(s){
 const arr=[],plots=[],lamps=[],hd=['high','ultra'].includes(s.quality);
 actors=[];anchor={x:s.x,z:s.z,quality:s.quality};
 cube(arr,s.x,-.26,s.z,600,.12,600,[.4,.57,.36]);
 const lod=({low:0,medium:1,high:2,ultra:3})[s.quality]||0;
 const list=city.around(s,[94,125,155,182][lod]);
 let complex=0,props=0;
 for(const e of list){
  if(e.toll){expressway(arr,e);continue}
  let angle=Math.atan2(e.dx,e.dz);
  strip(arr,e,-4,e.len+4,0,7,-.11,[.65,.66,.63]);
  strip(arr,e,-3.4,e.len+3.4,0,5.7,-.05,[.26,.28,.31]);
  for(let t=2;t<e.len-2;t+=7)strip(arr,e,t,Math.min(t+3,e.len),0,.085,-.025,[1,.87,.49]);
  for(const side of [-1,1]){
   strip(arr,e,0,e.len,side*5.31,.075,-.028,colors.white);
   for(let j=1;j<e.len-1;j+=1.55){
    const v=city.at(e,j,side*5.84);
    if(city.dist(s,v)<(hd?83:49)&&city.nearest(v,list).d>5.7){
     const tone=(Math.floor(j/1.55)%2===0)?[.16,.19,.22]:[.78,.78,.72];
     strip(arr,e,j-.77,j+.77,side*5.84,.16,.055,tone);
    }
   }
   for(let i=0;i<e.len;i+=16){
    const l=Math.min(i+8,e.len*.98),p=city.at(e,l,side*15),k=(e.i*17+i+side+1)%13;
    const d=city.dist(p,s);if(d>[76,100,135,158][lod])continue;
    if(l>6&&side===1&&i%48===0&&d<83){
     const lamp=city.at(e,l,6.35);
     if(city.nearest(lamp,list).d>5.9&&lamps.every(a=>city.dist(a,lamp)>16)){
      lamps.push(lamp);model(arr,2,lamp,6,angle);cube(arr,lamp.x,5.02,lamp.z,.48,.19,.48,[1,.86,.52]);
     }
    }
    if(s.frontage&&city.dist(s.frontage,p)<13||places.some(a=>city.dist(a,p)<14)||stalls.some(a=>city.dist(a,p)<12)||jakarta.some(j=>city.dist(j.site,p)<32)||city.dist(p,{x:2330,z:3788})<12||plots.some(a=>city.dist(a,p)<13)||city.nearest(p,list).d<13)continue;
    plots.push(p);
    const q=city.at(e,l,side*7.6);
    strip(arr,e,l-6,l+8,side*14,6.8,-.104,[.28,.34,.32]);
    if((k<5||k===7||k===10)&&d<[42,64,86,108][lod]&&complex++<[6,10,17,23][lod]){
     const id=[0,1,4,5,6,7][(e.i+i+k)%6];
     model(arr,id,p,id>=5?6.35:7.7,angle-side*Math.PI/2);
    }
    else if(k===5||k===8){
     cube(arr,p.x,0,p.z,7,3.4,7,[.95,.77,.46]);
     cube(arr,p.x,3.4,p.z,8,.45,8,colors.red);
     cube(arr,q.x,0,q.z,1.6,1.1,1.25,colors.yellow);
     cube(arr,q.x,1.93,q.z,2,.18,1.7,colors.red);
     cube(arr,q.x,.95,q.z,.09,1,.09,colors.dark);
     human(arr,{x:q.x+.61,z:q.z+.9},0,colors.green,3,0,Math.PI,1,.05,true);
    }else{
     const height=6+k*2.7;
     cube(arr,p.x,-.2,p.z,10,height,10,[[.64,.74,.82],[.85,.78,.67],[.46,.64,.73]][k%3]);
     for(let y=2;y<height-1;y+=3.3)cube(arr,p.x,y,p.z,10.1,1.43,10.1,[.23,.4,.51]);
     cube(arr,p.x,height-.2,p.z,6,1.45,5,colors.concrete);
     if(k===6&&d<69)model(arr,13,{x:p.x,z:p.z,base:height+1.25},7,angle);
     if(d<[26,40,55,74][lod])for(const m of [-3.3,0,3.3]){
      cube(arr,p.x+m,0,p.z, .27,height,10.2,[.83,.81,.72]);
      cube(arr,p.x,0,p.z+m,10.2,height,.27,[.83,.81,.72]);
     }
    }
    if(k%2===1&&k!==5&&d<58&&city.nearest(q,list).d>7&&props++<12){
     const id=[9,14,15][e.i%3];model(arr,id,q,id===9?5:4,angle-side*Math.PI/2);
    }
    if(k%2===0&&city.nearest(q,list).d>7){
     cube(arr,q.x,0,q.z,.37,3,.37,colors.roof);
     if(d<[34,48,70,90][lod])model(arr,8,{x:q.x,z:q.z,base:1.98},15,angle);
     else cube(arr,q.x,2.7,q.z,3.4,3,3.4,[.18,.53,.28]);
    }
   }
  }
  if(e.len>22)actors.push(e);
 }
 for(const station of city.stations)if(city.dist(station,s)<155){
  const p=city.at(station.e,station.t,-9);
  human(arr,{x:p.x+1.5,z:p.z},0,colors.red,3,0,Math.PI,1,.05,true);
  cube(arr,p.x,3.9,p.z,6,.48,6,[.95,.14,.12]);
  cube(arr,p.x,3.52,p.z,6,.38,6,colors.white);
  cube(arr,p.x,0,p.z,.54,3.6,.54,colors.white);
  cube(arr,p.x,0,p.z,1.5,1.6,1.5,colors.red);
 }
 if(city.dist(s,city.house)<150)exterior(arr);
 cityProps(arr,s);drawStalls(arr,s);drawJakarta(arr,s);
 roadside(arr,s,list,plots);arr.lamps=lamps;scenery=arr;
}
function buildScene(s,t){
 const curb=s.job?.phase==='delivery'?s.job.stop:s.lastCurb;
 if(curb!==s.frontStop){s.frontStop=curb;s.frontage=curb?.kind?curbPoint(curb,12.5):null;anchor=null}
 if(!anchor||city.dist(anchor,s)>22||anchor.quality!==s.quality)rebuild(s);
 const out=[];
 if(s.active)tol37.paint(out,s);
 if(s.active)drawDelivery(out,s,t);
 if(s.active){traffic.paint(out,s);urbanActors(out,s,t)}
 let count=0;
 if(!s.preview)for(const e of actors){
  const q=city.at(e,(t*.0013+e.i*3)%e.len,6.1);
  if(s.frontage&&city.dist(q,s.frontage)<8)continue;
  if(city.dist(q,s)<55){
   if(city.dist(q,s)<(s.quality==='low'?23:38)&&count++<(s.quality==='low'?4:9))
    human(out,q,t,e.i%2?colors.blue:colors.red,3,1,Math.atan2(e.dx,e.dz),1,.05,city.dist(q,s)>12);
  }
 }
 if(!s.exchange&&city.goal&&city.dist(s,city.goal)<100){
  const {x,z}=city.goal;
  cube(out,x,2.15,z,.23,4,.23,[.58,1,.16]);
  cube(out,x,.005,z,1.15,.02,1.15,[.46,.89,.2]);
  if(s.trip&&s.job.phase==='pickup'&&s.job.kind===0){
   human(out,{x:x+1,z},t,[.98,.49,.13],'passenger',0,Math.atan2(s.x-x,s.z-z));
  }
 }
 const car=s.vehicle==='car';
 const handoff=s.exchange&&s.job.phase==='delivery'&&s.job.kind&&s.job.stop;
 if(handoff){
  if(car)mpv(out,{...s,ped:true,trip:false},t);else rider(out,{...s,parked:true,trip:false},t);
 }else if(s.ped&&s.active){
  if(car)mpv(out,s,t);else rider(out,{...s,parked:true,turn:0,lean:-.115,wheel:0},t);
  const u=s.ped,k=u.blend??1;
  const body={x:s.x+(u.x-s.x)*k,z:s.z+(u.z-s.z)*k};
  if(car)citizenRig(out,body,t,u.heading,u.walk,t<s.restUntil?1:1-k,false,[.02,.72,.35]);else if(s.helmet!==false)driverRig(out,body,t,u.heading,u.walk,t<s.restUntil?1:1-k,t<s.restUntil);else human(out,body,t,[.02,.72,.35],s.helmet===false?0:'driver',u.walk,u.heading,1,.05+.14*Math.sin(k*Math.PI));
 }else if(!s.active||!s.fps||s.exchange)(car?mpv:rider)(out,s,t);
 out.staticFaces=scenery;
 return out;
}

function shadow(out,p,w,l,a){
 const sn=Math.sin(a),cs=Math.cos(a);
 const center=[p.x,-.034,p.z];
 let old;
 for(let j=0;j<=12;j++){
  const x=w*Math.cos(j*Math.PI/6),z=l*Math.sin(j*Math.PI/6);
  const v=[p.x+x*cs+z*sn,-.034,p.z+z*cs-x*sn];
  if(j)out.push({pts:[center,old,v],c:[.11,.13,.15]});
  old=v;
 }
}

function roadside(out,s,list,plots){
 const simple=s.quality==='low';
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  const x=(Math.round(s.x/15)+i)*15,z=(Math.round(s.z/15)+j)*15,p={x,z};
  const seed=Math.abs(Math.sin(x*1.53+z*.29));
  if(seed<.38||city.dist(s,p)>(simple?51:76)||plots.some(q=>city.dist(q,p)<9)||places.some(q=>city.dist(q,p)<9)||stalls.some(q=>city.dist(q,p)<8)||jakarta.some(q=>city.dist(q.site,p)<32)||city.dist(p,city.house)<18)continue;
  const d=city.nearest(p,list).d;
  if(d<8.5||d>30)continue;
  const h=4+seed*3;
  cube(out,x,-.2,z,.46,h,.46,[.34,.23,.15]);
  for(let k=0;k<5;k++){
   const a=k*2.41,r=k===4?0:1.65,cx=x+r*Math.cos(a),cz=z+r*Math.sin(a),cy=h+k*.43;
   const c=[.12+.036*k,.32+.037*k,.2+.013*k];
   for(let m=0;m<7;m++){
    const pt=t=>[cx+2.12*Math.cos(t),cy,cz+2.12*Math.sin(t)];
    const u=pt(m*.898),v=pt((m+1)*.898);
    out.push({pts:[u,v,[cx,cy+1.95,cz],u,[cx,cy-1.22,cz],v],c});
   }
  }
 }
}
function shopSign(out,p,word,h,w,bg){
 const chars={A:[14,17,31,17,17],T:[31,4,4,4,4],M:[17,27,21,17,17],W:[17,17,21,21,10],R:[30,17,30,18,17],U:[17,17,17,17,14],N:[17,25,21,19,17],G:[15,16,23,17,15]};
 const unit=w/(6*word.length+2);
 cube(out,p.x,h,p.z,w,7*unit,.14,bg);
 for(const [i,ch] of [...word].entries())chars[ch].forEach((row,k)=>{
  for(let x=0;x<5;x++)if(row&(16>>x)){
   const offset=(i*6+x+2)*unit-w/2;
   for(const side of [-1,1]){
    const a=p.x-offset*side,b=h+(5-k)*unit,z=p.z+side*.076;
    const u=[a,b,z],v=[a+unit,b,z],l=[a,b+unit,z],r=[a+unit,b+unit,z];
    out.push({pts:[u,v,l,v,l,r],c:[1,.98,.83]});
   }
  }
 });
}

// Papan dua muka. Huruf berupa bidang kecil tanpa tekstur eksternal.
const tolFont={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',G:'34553',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',R:'65655',S:'34216',T:'72222',U:'55552',V:'55552',Y:'55222','>':'42124','<':'12421'};
function gantry(out,x,z,east,label,back,gate=false){
 const first=out.length;
 const white=[1,1,1],metal=[.64,.72,.77],green=[.015,.44,.28];
 const part=(u,y,v,w,h,d,c)=>east?cube(out,x+v,y,z-u,d,h,w,c):cube(out,x-u,y,z-v,w,h,d,c);
 for(const side of [-1,1]){
  part(side*8.65,0,0,.36,6.4,.36,metal);
  if(gate){
   part(side*8.6,0,0,1,2.5,3,colors.blue);
   part(side*8.6,1,0,1.1,1,3.1,colors.glass);
   part(side*4,3.7,0,.8,.24,.8,[.1,1,.35]);
  }
 }
 if(gate)part(0,4,0,19,.42,6,colors.yellow);
 part(0,4.42,0,17.9,2.4,.08,white);
 part(0,4.52,0,17.7,2.2,.55,green);
 for(const dir of [1,-1]){
  const str=dir===1?label:back,size=Math.min(.35,16.7/(str.length*4));
  const pt=(i,j)=>{const u=dir*(i-str.length*2+.5)*size,y=5.62+(2.5-j)*size,v=-dir*.52;return east?[x+v,y,z-u]:[x-u,y,z-v]};
  [...str].forEach((ch,i)=>[...(tolFont[ch]||'')].forEach((row,j)=>{
   for(let k=0;k<3;k++)if(row&(4>>k)){
    const a=i*4+k,b=pt(a,j),c=pt(a+1,j),d=pt(a,j+1),f=pt(a+1,j+1);
    out.push({pts:[b,c,d,c,d,f],c:white});
   }
  }));
 }
 for(let i=first;i<out.length;i++)out[i].sign=true;
}
 
function expressway(arr,e){
 strip(arr,e,-2,e.len+2,0,9,-.09,colors.concrete);
 strip(arr,e,-1,e.len+1,0,8.3,-.04,[.22,.25,.28]);
 strip(arr,e,0,e.len,0,.13,-.02,colors.yellow);
 for(const side of [-1,1]){
  strip(arr,e,0,e.len,side*7.95,.09,-.02,colors.white);
  for(let t=2;t<e.len;t+=8)strip(arr,e,t,Math.min(t+4,e.len),side*4,.1,-.02,colors.white);
  if(e.dx===1&&e.a.z===-220){
   const m=city.at(e,e.len/2,side*9);
   if(m.x>9800&&m.x<10000)continue;
   if(![9828,15522,17900].some(x=>Math.abs(x-m.x)<28))
    cube(arr,m.x,0,m.z,e.len,.7,.38,colors.concrete);
   const h=3+e.i%6;
   cube(arr,m.x,0,m.z+side*13,.45,3,.45,colors.roof);
   cube(arr,m.x,2,m.z+side*13,5,h,5,colors.green);
   cube(arr,m.x,0,m.z+side*48,21,h*2,18,e.i%2?colors.side:colors.glass);
  }
 }
 if(e.a.z===-70)gantry(arr,e.a.x,-70,false,'TOL JAKARTA CIKAMPEK','KELUAR '+e.name.slice(7).toUpperCase(),true);
 if(e.a.x===17900&&e.a.z===-120)gantry(arr,17900,-120,true,'GT CIKAMPEK','GT CIKAMPEK',true);
 if(e.dx===1&&e.a.z===-220){
  const x=e.a.x;
  const exit=gates.find(([a])=>a-x>40&&a-x<75),rev=gates.find(([a])=>x-a>40&&x-a<75);
  if(exit||rev||e.i%10===0||x===2910)
   gantry(arr,x,-220,true,exit?'< '+exit[2].toUpperCase():'CIKAMPEK',rev?rev[2].toUpperCase()+' >':'JAKARTA');
 }
}
