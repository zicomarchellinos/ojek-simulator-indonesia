const motorAudio=(()=>{
 let ac,engine,gain,filter,master,prev=-1;
 function start(){
  try{
   if(ac){ac.resume();return}
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.connect(ac.destination);
   engine=ac.createOscillator();engine.type='sawtooth';
   filter=ac.createBiquadFilter();filter.type='lowpass';
   gain=ac.createGain();gain.gain.value=0;
   engine.connect(filter).connect(gain).connect(master);engine.start();
  }catch{}
 }
 function tone(hz,seconds=.1,level=.055){
  if(!master)return;
  const osc=ac.createOscillator(),g=ac.createGain();
  osc.frequency.value=hz;g.gain.value=level;
  g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+seconds);
  osc.connect(g).connect(master);osc.start();osc.stop(ac.currentTime+seconds);
 }
 function tick(s,t){
  if(!master)return;
  const time=ac.currentTime;
  master.gain.setTargetAtTime(s.sound&&!s.paused&&s.active&&!document.hidden?1:0,time,.02);
  const rpm=35+s.speed*91+Math.sin(t*.015)*1.2;
  engine.frequency.setTargetAtTime(rpm,time,.08);
  filter.frequency.setTargetAtTime(150+s.speed*480,time,.08);
  gain.gain.setTargetAtTime(s.phone ? .008:.039+s.speed*.046,time,.06);
  if(s.signal&&Math.floor(t/330)!==prev){prev=Math.floor(t/330);tone(prev%2?950:680,.052)}
 }
 document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
 return {start,tick,tone};
})();
