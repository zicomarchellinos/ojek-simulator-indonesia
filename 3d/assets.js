const colors={road:[.16,.19,.19],side:[.65,.65,.56],grass:[.31,.51,.31],white:[.9,.89,.76],yellow:[.93,.7,.24],red:[.75,.2,.13],blue:[.24,.48,.69],green:[.19,.52,.31],dark:[.08,.13,.14],concrete:[.48,.49,.43],glass:[.29,.52,.56],roof:[.36,.27,.22],skin:[.68,.42,.26],shirt:[.2,.49,.33]};
function cube(arr,x,y,z,w,h,l,c){let x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-l/2,z1=z+l/2;let faces=[[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]]];faces.forEach((f,i)=>{let shade=[.68,.82,.58,.72,1,.55][i];arr.push({pts:[f[0],f[1],f[2],f[0],f[2],f[3]],c:c.map(v=>v*shade)})})}
function ring(arr,x,y,z,r,thick,c){for(let i=0;i<10;i++){let a=i*Math.PI/5,b=(i+1)*Math.PI/5;let p=[x,y+Math.cos(a)*r,z+Math.sin(a)*r],q=[x,y+Math.cos(b)*r,z+Math.sin(b)*r],p2=[x+thick,y+Math.cos(a)*r,z+Math.sin(a)*r],q2=[x+thick,y+Math.cos(b)*r,z+Math.sin(b)*r];arr.push({pts:[p,q,q2,p,q2,p2],c:c.map(v=>v*.55)});arr.push({pts:[[x-thick,y+Math.cos(a)*r,z+Math.sin(a)*r],[x-thick,y+Math.cos(b)*r,z+Math.sin(b)*r],q,p,[x-thick,y+Math.cos(b)*r,z+Math.sin(b)*r],q],c})}}
const buildings=[];for(let z=-35;z<130;z+=11){for(let side of [-1,1]){let x=side*(8+((z*7+side*19)%13+13)%13*.32);let h=4+((z*11+side*17)%16+16)%16;let w=4+((z+side*5)%4+4)%4;let type=(Math.abs(z+side*7)%6);buildings.push({x,z,w,h,type})}}
const people=[];for(let i=0;i<25;i++){people.push({x:(i%2?1:-1)*(4.6+(i*7%9)*.18),z:-15+i*5.6,phase:i*.7})}const cars=[];for(let i=0;i<9;i++)cars.push({x:i%2?1.1:-1.1,z:-10+i*14,phase:i*1.2});

function buildScene(state,t){
const block=Math.floor((state.z+18)/100)*100;let arr=[];cube(arr,0,-.15,state.z+38,8,.2,120,colors.road);cube(arr,-4.55,-.09,state.z+38,1.1,.12,120,colors.side);cube(arr,4.55,-.09,state.z+38,1.1,.12,120,colors.side);cube(arr,-10,-.22,state.z+38,9,.1,120,colors.grass);cube(arr,10,-.22,state.z+38,9,.1,120,colors.grass);for(let z=-18;z<92;z+=8){cube(arr,0,-.035,Math.floor(state.z/8)*8+z,.12,.03,3.2,colors.yellow)}
// Sidewalk shops, offices, warung and fuel station.
for(const b of buildings){let bz=Math.floor(state.z/11)*11+b.z;if(bz<state.z-24||bz>state.z+108)continue;let cc=b.type===0?colors.glass:b.type===1?colors.concrete:b.type===2?colors.roof:colors.blue;cube(arr,b.x,.05,bz,b.w,b.h,b.w,cc);if(b.type===0||b.type===3){for(let y=1.5;y<b.h;y+=2.2)cube(arr,b.x,.1+y,bz+b.w/2+.015,b.w*.72,.55,.04,colors.glass)}else {cube(arr,b.x,.08,bz+b.w*.5,b.w*1.15,1.5,.45,colors.red);cube(arr,b.x,1.65,bz+b.w*.5,b.w*1.2,.22,.5,colors.yellow)}}
// warung and street food cart props
cube(arr,-5,.1,block+15,2.2,2.4,2.2,colors.green);cube(arr,-5,2.5,block+15,2.7,.3,2.6,colors.red);cube(arr,-5,1.25,block+13.86,1.35,.75,.08,colors.yellow);cube(arr,5.2,.1,block+26,1.4,1.35,1.2,colors.red);cube(arr,5.2,1.5,block+26,1.7,.24,1.4,colors.yellow);ring(arr,4.6,.22,block+26,.23,.08,colors.dark);ring(arr,5.8,.22,block+26,.23,.08,colors.dark);
// Pertamina-like generic station, no brand marks.
cube(arr,-8,.06,block+46,5,3.7,8,colors.concrete);cube(arr,-8,3.8,block+46,5.5,.35,8.5,colors.red);cube(arr,-8,.18,block+42,1.15,1.6,1.15,colors.red);cube(arr,-8,.18,block+46,1.15,1.6,1.15,colors.red);cube(arr,-8,.18,block+50,1.15,1.6,1.15,colors.red);
// people and cars
people.forEach(p=>{let zz=state.z+((p.z+t*.001-state.z%140+280)%140)-10;if(zz<state.z-10||zz>state.z+70)return;let sway=Math.sin(t/500+p.phase)*.15;cube(arr,p.x+sway,.05,zz,.38,.85,.3,colors.shirt);cube(arr,p.x+sway,1,zz,.32,.35,.3,colors.skin);cube(arr,p.x+sway-.08,.1,zz,.1,.35,.12,colors.dark);cube(arr,p.x+sway+.08,.1,zz,.1,.35,.12,colors.dark)});if(!state.preview)cars.forEach(c=>{let zz=state.z+((c.z+t*(c.x>0?-.007:.005)-state.z%126+12600000)%126)-10;if(zz<state.z-10||zz>state.z+75)return;let x=c.x+Math.sin(t/1500+c.phase)*.25;cube(arr,x,.15,zz,1.45,.7,2.6,c.phase%2?colors.blue:colors.red);cube(arr,x,.8,zz-.05,1.12,.48,1.25,colors.glass);ring(arr,x-.55,.2,zz-0.8,.2,.12,colors.dark);ring(arr,x+.55,.2,zz-0.8,.2,.12,colors.dark);ring(arr,x-.55,.2,zz+.8,.2,.12,colors.dark);ring(arr,x+.55,.2,zz+.8,.2,.12,colors.dark)});
rider(arr,state,t);
for(const side of [-1,1]){
 const x=side*5.4;
 for(let i=0;i<4;i++){
  const z=Math.floor(state.z/18)*18+i*18+7;
  cube(arr,x,0,z,.28,3,.28,colors.roof);
  cube(arr,x,2.6,z,2.1,2.2,2.1,colors.green);
 }
}
cube(arr,4.5,0,block+25,.46,1.3,.4,colors.blue);
cube(arr,4.5,1.3,block+25,.36,.4,.35,colors.skin);
return arr;
}
