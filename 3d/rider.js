function human(out,p,t,shirt,role,walk=0,heading=Math.PI,size=1,base=.05,far=false,talk=false){
 if(!far&&typeof role==="number"){citizenRig(out,p,t,heading,walk,0,talk,shirt,size,base-.05);return}
 rider(out,{talk,human:true,active:true,x:p.x,z:p.z,heading,lean:0,speed:0,turn:0,dive:0,shirt,role,walk,size,base,far},t);
}
// Model lokal. Sumbu Z ke depan, Y ke atas. Sudut dalam radian.
function rider(out,s,t){
 const {sin,cos,PI}=Math, tau=2*PI, v=s.speed, turn=s.turn, brake=s.dive;
 const yaw=!s.active?s.orbit:s.heading+turn*.045, lean=s.active?s.lean:0;
 const bob=.009*sin((s.travel||0)*3)*v+.005*sin((s.travel||0)*6.3)*v;
 const breath=.009*sin(t*.0036), shift=turn*.05;
 const black=[.065,.08,.105], graphite=[.17,.20,.24], gold=s.gear?.rim?[.79,.86,.91]:[.89,.66,.31],
 silver=[.68,.76,.81], lime=[.66,.98,.22], green=[.02,.72,.35],
 navy=[.10,.15,.22], glass=[.22,.37,.48], white=[.94,1,.97];
 let passengerSide=1;
 function world([x,y,z]){
  x*=passengerSide;
  if(s.human){x*=s.size;y=y*s.size+s.base;z*=s.size}
  let a=x*cos(lean)+y*sin(lean);
  return [s.x+a*cos(yaw)+z*sin(yaw),y*cos(lean)-x*sin(lean)-.05,s.z+z*cos(yaw)-a*sin(yaw)];
 }
 function face(a,b,c,d,color,k=1){
  out.push({pts:[a,b,c,a,c,d],c:color.map(x=>x*k)});
 }
 function skin(rows,color,n=10){
  let last;
  for(const row of rows){
   const next=Array.from({length:n},(_,i)=>world(row(tau*i/n)));
   if(last)for(let i=0;i<n;i++){
    let j=(i+1)%n;
    face(last[i],last[j],next[j],next[i],color,.83+.15*cos(tau*i/n+.8));
   }
   last=next;
  }
 }
 function shell(rows,col,n){
  skin(rows.map(([y,w,l,z,x=0])=>a=>[x+w*sin(a),y,z+l*cos(a)]),col,n);
 }
 function oval(x,y,z,w,h,l,col,n=10){
  shell([-1,-.72,0,.72,1].map(q=>[y+h*q,w*Math.sqrt(1-q*q),l*Math.sqrt(1-q*q),z,x]),col,n);
 }
 function rod(a,b,r,col,r2=r){
  let [x,y,z]=b.map((q,i)=>q-a[i]),m=Math.hypot(x,y,z)||1;
  x/=m;y/=m;z/=m;
  const h=Math.hypot(x,z),u=h?[z/h,0,-x/h]:[1,0,0];
  const w=[y*u[2],z*u[0]-x*u[2],-y*u[0]];
  skin([a,b].map((p,i)=>q=>p.map((k,j)=>k+(i?r2:r)*(u[j]*sin(q)+w[j]*cos(q)))),col,7);
 }
 if(s.human){
  const shirt=s.shirt,skinTone=[.79,.52,.36],hair=[.095,.065,.055],n=s.far?5:10;
  const swing=s.walk*sin(t*.011),hip=.89+.032*Math.abs(swing),top=hip+.49+breath;
  const ball=(x,y,z,a,b,c,color)=>oval(x,y,z,a,b,c,color,n);
  const seated=s.role==='bike';
  shell([[hip-.09,.16,.12,0],[hip+.08,.16,.124,0],[top-.09,.217,.14,.012],[top,.198,.112,0],[top+.055,.082,.081,0]],shirt,n);
  rod([0,top,0],[0,top+.15,0],.074,skinTone);
  ball(0,top+.223,.016,.125,.166,.14,skinTone);
  const helmet=seated||s.role==='driver'||s.role==='passenger',veil=s.role===1;
  const cap=helmet?(s.role==='passenger'?white:green):veil?shirt:hair;
  ball(0,top+.30,-.016,helmet?.163:.139,helmet?.15:.107,helmet?.18:.149,cap);
  if(veil||helmet)ball(0,top+.195,-.058,.15,.182,.121,cap);
  if(!s.far){
   for(const d of [-1,1]){
    ball(d*.047,top+.228,.147,.012,.015,.009,hair);
    ball(d*.123,top+.20,0,.022,.038,.025,skinTone);
    if(veil)ball(d*.126,top+.14,-.005,.035,.175,.124,shirt);
   }
   ball(0,top+.19,.152,.016,.024,.015,skinTone);
   ball(0,top+.146,.14,.034,s.talk?.015+.009*sin(t*.022):.006,.006,[.51,.19,.14]);
   if(helmet)ball(0,top+.276,.119,.16,.066,.077,glass);
   if(s.role==='driver'){
    ball(0,top-.135,-.129,.105,.105,.022,black);
    ball(0,top-.135,-.151,.061,.061,.012,lime);
   }
  }
  for(const d of [-1,1]){
   const k=swing*d,lift=Math.max(0,d*cos(t*.011)*s.walk);
   const knee=[d*.105,hip-.39+.09*lift,.046+k*.155],foot=[d*.11,.102+.11*lift,.29*k-.08*lift];
   if(!seated){
    rod([d*.09,hip,0],knee,.1,navy,.073);
    rod(knee,foot,.075,navy,.046);
    ball(...knee,.074,.08,.075,navy);
    ball(foot[0],foot[1]-.03,foot[2]+.047,.066,.065,.135,black);
   }
   const elbow=[d*.245,top-.235,-.045-k*.137],hand=[d*.234,top-.49+.065*Math.abs(k),.065-k*.265];
   if(seated){elbow[2]=.14;hand[2]=.45;hand[1]=top-.32}
   ball(d*.179,top-.045,0,.086,.086,.1,shirt);
   rod([d*.18,top-.04,0],elbow,.084,shirt,.064);
   rod(elbow,hand,.067,helmet?black:shirt,.04);
   ball(...hand,.049,.073,.05,skinTone);
  }
  return;
 }
 const steer=s.wheel||0;
 function pivot([x,y,z]){
  return [x*cos(steer)+(z-.51)*sin(steer),y,.51+(z-.51)*cos(steer)-x*sin(steer)];
 }
 for(const side of [-1,1]){
  const wheel=(x,y,z)=>side>0?pivot([x,y,.61+z]):[x,y,-.61+z];
  const circle=(x,r)=>a=>wheel(x,.265+r*cos(a),r*sin(a));
  skin([circle(-.04,.18),circle(-.054,.23),circle(0,.265),circle(.054,.23),circle(.04,.18)],black,18);
  skin([circle(-.04,.18),circle(-.04,.16),circle(.04,.16),circle(.04,.18)],gold,16);
  for(let i=0;i<6;i++){
   let a=(s.travel||0)/.265+i*tau/6;
   rod(wheel(0,.265,0),wheel(0,.265+.172*cos(a),.172*sin(a)),.023,gold,.011);
  }
  rod(wheel(-.075,.265,0),wheel(.075,.265,0),.047,graphite);
 }
 const b=bob+(s.suspension||0)-.034*brake;
 shell([[.23,.15,.37,.06],[.29,.19,.4,.06],[.32,.18,.39,.06]],black);
 shell([[.26,.13,.21,-.16],[.45,.195,.39,-.29],[.63,.225,.46,-.39],[.72,.185,.435,-.42],[.76,.16,.37,-.4]].map(([y,...r])=>[y+b,...r]),graphite);
 oval(0,.754+b,-.395,.195,.088,.45,black,14);
 shell([[.29,.14,.12,.39],[.54,.2,.125,.48],[.77,.219,.15,.53],[.9,.145,.09,.48],[.92,0,0,.48]].map(([y,...r])=>[y+b,...r]),graphite);
 oval(0,.55+b,.65,.105,.05,.224,graphite);
 oval(0,.76+b,.661,.158,.073,.046,white);
 oval(0,.645+b,-.835,.14,.054,.035,s.braking?[1,.18,.08]:[.79,.026,.055]);
 rod([0,.6,-.76],[0,.32,-.87],.065,black);
 oval(0,.458,-.856,.126,.061,.017,graphite);
 rod([.15,.26,-.27],[.175,.37,-.866],.079,black);
 rod([.21,.284,-.46],[.227,.37,-.819],.038,silver);
 oval(-.12,.28,-.45,.069,.096,.304,graphite);
 const hip=.86+b, shoulder=1.317+b+breath-.05*brake, reach=.025+brake*.096+v*.05;
 if(s.parked)rod([-.11,.4,0],[-.355,.016,-.16],.026,graphite);
 if(!s.parked){
 oval(0,hip,-.161,.181,.118,.176,navy);
 shell([[hip,.156,.14,-.16],[hip+.12,.17,.134,-.12],[shoulder-.08,.216,.15,reach-.07],[shoulder,.224,.13,reach-.05],[shoulder+.055,.095,.08,reach-.04]],green,12);
 oval(shift,shoulder-.147,reach-.19,.119,.126,.032,black);
 oval(shift,shoulder-.14,reach-.214,.071,.071,.014,lime);
 oval(shift,shoulder-.14,reach-.226,.034,.034,.01,black);
 const head=shoulder+.217, hx=turn*.053+.008*sin(t*.002), hz=reach+.019;
 rod([0,shoulder,reach],[hx,head,hz],.086,black);
 oval(hx,head,hz,.161,.177,.182,black,14);
 oval(hx,head+.026,hz-.01,.166,.166,.185,green,14);
 oval(hx,head+.02,hz+.11,.162,.113,.124,glass,14);
 oval(hx,head+.064,hz-.178,.066,.021,.017,white);
 }
 for(const d of [-1,1]){
  const a=d*.077;
  rod(pivot([a,.26,.61]),pivot([a,.815+b,.48]),.025,silver);
  rod([d*.19,.61+b,-.59],[d*.2,.56+b,-.29],.021,s.gear?.trim?[1,.09,.03]:gold);
  if(s.gear?.rack){
   rod([d*.16,.65,-.71],[d*.16,.79,-1.04],.024,graphite);
   rod([d*.16,.79,-1.04],[0,.79,-1.04],.024,silver);
   rod([d*.16,.74,-.9],[0,.74,-.9],.023,silver);
  }
  oval(d*.157,.632+b,-.81,.045,.03,.035,(s.hazard||s.signal===d)&&Math.floor(t/330)%2?[1,.71,.05]:[.51,.22,.043]);
  const grip=pivot([d*.316,1.015+b,.398]);
  rod([0,.97+b,.48],grip,.026,black);
  const mirror=pivot([d*.37,1.196+b,.465]);
  rod(grip,mirror,.01,graphite);
  oval(...mirror,.082,.048,.025,glass);
  if(s.parked)continue;
  const elbow=[d*.277+shift,shoulder-.219,.113+reach*.4];
  rod([d*.168,shoulder-.022,reach-.05],elbow,.09,green,.069);
  oval(...elbow,.071,.072,.075,black);
  rod(elbow,grip,.071,black,.044);
  rod(elbow,elbow.map((q,i)=>q+(grip[i]-q)*.2),.073,lime,.067);
  oval(...grip,.058,.057,.073,black);
  const down=s.reverse?.83+.17*d*sin(s.travel*5):d<0?s.foot:0;
  const knee=[d*(.17+.086*down),.67+b-.138*down,.178-.22*down];
  const ankle=[d*(.157+.154*down),.414-.318*down,.135-.265*down+(s.reverse?d*.18*sin(s.travel*5):0)];
  rod([d*.102,hip,-.17],knee,.098,navy,.078);
  oval(...knee,.08,.08,.08,navy);
  rod(knee,ankle,.078,navy,.049);
  oval(ankle[0],ankle[1]-.025,ankle[2]+.046,.064,.061,.136,black);
  oval(ankle[0],ankle[1]-.071,ankle[2]+.046,.065,.018,.135,white);
 }
 // Gerak lokal relatif ke jok. Turun menggunakan lintasan kebalikan.
 if(!s.active||!s.trip||(!s.exchange&&s.job.phase!=='delivery'))return;
 const f=s.exchange?Math.min(1,s.exchange.elapsed/s.exchange.duration):1;
 const progress=s.exchange&&s.job.phase==='delivery'?1-f:f;
 function ease(a,b){
  const q=Math.max(0,Math.min(1,(progress-a)/(b-a)));
  return q*q*(3-2*q);
 }
 if(s.job.kind!==0){
  const box=s.job.kind===2,x=-1.18*(1-ease(0,1)),y=.83+b+.35*sin(PI*progress);
  const cloth=box?[.84,.54,.26]:[.97,.21,.08];
  const parcel=(dy,w,l,c)=>skin([0,.125].map(h=>a=>[x+w*Math.sign(sin(a+.76)),y+dy+h,-.592+l*Math.sign(cos(a+.76))]),c,4);
  for(let i=0;i<3;i++)parcel(.124*i,.219,.189,cloth);
  const top=y+.372;
  face(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,z])=>world([x+a*.219,top,-.592+z*.189])),cloth);
  rod([x,top+.005,-.79],[x,top+.005,-.397],.023,box?gold:white);
  rod([x,top,-.79],[x,y,-.79],.023,white);
  if(!box)parcel(.12,.224,.194,white);
  return;
 }
 passengerSide=exitSign(s);
 const walk=ease(0,.4),seat=ease(.48,.98),swing=ease(.37,.88);
 const lift=sin(PI*swing),stride=sin(walk*4*PI)*(1-walk);
 const x=-1.83+1.36*walk+.47*seat,z=-.67+.105*seat;
 const y=.91+.025*Math.abs(stride)+.14*lift+seat*(b-.041);
 const coat=[.98,.49,.13],denim=[.15,.23,.33],skinColor=[.77,.49,.32];
 const top=y+.42+breath,neck=z+.11*lift+.047*seat;
 oval(x,y,z,.163,.114,.137,denim);
 shell([[y,.15,.13,z,x],[y+.18,.161,.124,z,x],[top,.207,.137,neck,x],[top+.063,.092,.085,neck,x]],coat);
 oval(x,top+.21,neck,.159,.179,.177,navy);
 oval(x,top+.24,neck,.164,.166,.18,[.9,.94,.99]);
 oval(x,top+.213,neck+.1,.164,.115,.127,glass);
 for(const d of [-1,1]){
  const up=d===1?swing:seat;
  const knee=[x+d*.156,y-.42+.23*up+.24*(d===1?lift:0),z+.07+.18*up+d*.092*stride];
  const foot=[d===1?(-1.69+1.36*walk+.58*swing):x-.18-.078*seat,
    .08+.055*Math.max(0,d*stride)+.246*up+(d===1 ? .94*lift:0),
    z+.03+.083*up+d*.14*stride-(d===1 ? .45*lift:0)];
  rod([x+d*.09,y,z],knee,.089,denim,.07);
  oval(...knee,.072,.075,.075,denim);
  rod(knee,foot,.069,denim,.045);
  oval(foot[0],foot[1],foot[2]+.038,.064,.06,.122,white);
  const elbow=[x+d*.212,top-.218,neck+.05-.06*d*stride];
  const hand=[x+d*.176,y+.034+.084*seat,z+.112+.214*seat-.11*d*stride];
  rod([x+d*.14,top,neck],elbow,.078,coat,.06);
  rod(elbow,hand,.06,coat,.044);oval(...hand,.046,.054,.054,skinColor);
 }
}

