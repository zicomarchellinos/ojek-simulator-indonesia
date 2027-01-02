// Model lokal. Sumbu Z ke depan, Y ke atas. Sudut dalam radian.
function rider(out,s,t){
 const {sin,cos,PI}=Math, tau=2*PI, v=s.speed, turn=s.turn, brake=s.dive;
 const yaw=!s.active?s.orbit:s.heading+turn*.045, lean=s.active?s.lean:0;
 const bob=.009*sin((s.travel||0)*3)*v+.005*sin((s.travel||0)*6.3)*v;
 const breath=.009*sin(t*.0036), shift=turn*.05;
 const black=[.065,.08,.105], graphite=[.17,.20,.24], gold=[.89,.66,.31],
 silver=[.68,.76,.81], lime=[.66,.98,.22], green=[.02,.72,.35],
 navy=[.10,.15,.22], glass=[.22,.37,.48], white=[.94,1,.97];
 function world([x,y,z]){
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
 for(const d of [-1,1]){
  const a=d*.077;
  rod(pivot([a,.26,.61]),pivot([a,.815+b,.48]),.025,silver);
  rod([d*.19,.61+b,-.59],[d*.2,.56+b,-.29],.012,gold);
  oval(d*.157,.632+b,-.81,.045,.03,.035,s.signal===d&&Math.floor(t/330)%2?[1,.71,.05]:[.51,.22,.043]);
  const grip=pivot([d*.316,1.015+b,.398]);
  rod([0,.97+b,.48],grip,.026,black);
  const mirror=pivot([d*.37,1.196+b,.465]);
  rod(grip,mirror,.01,graphite);
  oval(...mirror,.082,.048,.025,glass);
  const elbow=[d*.277+shift,shoulder-.219,.113+reach*.4];
  rod([d*.168,shoulder-.022,reach-.05],elbow,.09,green,.069);
  oval(...elbow,.071,.072,.075,black);
  rod(elbow,grip,.071,black,.044);
  rod(elbow,elbow.map((q,i)=>q+(grip[i]-q)*.2),.073,lime,.067);
  oval(...grip,.058,.057,.073,black);
  const down=d<0?s.foot:0;
  const knee=[d*(.17+.086*down),.67+b-.138*down,.178-.22*down];
  const ankle=[d*(.157+.154*down),.414-.318*down,.135-.265*down];
  rod([d*.102,hip,-.17],knee,.098,navy,.078);
  oval(...knee,.08,.08,.08,navy);
  rod(knee,ankle,.078,navy,.049);
  oval(ankle[0],ankle[1]-.025,ankle[2]+.046,.064,.061,.136,black);
  oval(ankle[0],ankle[1]-.071,ankle[2]+.046,.065,.018,.135,white);
 }
}
