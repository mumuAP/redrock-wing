const $=s=>document.querySelector(s);
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  glass.width=w;glass.height=h;
  ctx.setTransform(w/1280,0,0,h/720,0,0);
}
window.addEventListener('resize',resize);resize();
function showMenu(tag,title,info,action){
  $('#menu').classList.toggle('won',f.mode==='won');
  $('#menu').classList.toggle('title',f.mode==='title');
  $('#next').hidden=f.mode!=='won';
  $('#hangar').hidden=f.mode==='title';
  $('#tag').textContent=tag;$('h1').innerHTML=title;
  $('#info').innerHTML=info;$('#launch').textContent=action+'   ▶';
  $('#menu').hidden=false;$('nav').hidden=true;
  keys.clear();
}
function openHangar(){
  selectRoute(routeIndex);displayHangar();
}
$('#hangar').onclick=openHangar;
$('#next').onclick=()=>{selectRoute((routeIndex+1)%routes.length);displayHangar()};
$('#release').onclick=releasePayload;
$('#play').onclick=toggleReplay;
$('#return').onclick=closeReplay;
$('#seek').oninput=e=>seekReplay(+e.target.value);
openHangar();
function launch(resume=false){
  startSound();keys.clear();stickX=stickY=0;
  if(resume) f.mode='flight';else{selectRoute(routeIndex);f=newFlight();lastThunder=-1}
  $('#menu').hidden=true;$('nav').hidden=false;
  $('nav').classList.toggle('inside',f.cockpit);
}
function pause(){
  if(f.mode==='paused') return launch(true);
  if(f.mode!=='flight') return;
  f.mode='paused';
  showMenu('GATE '+pad(f.count+1)+'  /  '+clockText(f.time),'ON<br><span>HOLD</span>',
    endless()?'Each gate restores fuel. Correct the increasing drift.':'After the last ring, use F for LDG flaps.<br>Set '+approachThrottle()+'% power and follow the ILS.','Resume');
}
function toggleMouse(){
  mouseMode=!mouseMode;stickX=stickY=0;
  $('#mouse').textContent=mouseMode?'M · STICK ON':'M · MOUSE';
}
function toggleView(){
  if(f.mode==='flight') f.cockpit=!f.cockpit;
  $('nav').classList.toggle('inside',f.cockpit);
}
$('#launch').onclick=()=>launch(f.mode==='paused');
$('#pause').onclick=pause;$('#view').onclick=toggleView;$('#mouse').onclick=toggleMouse;
$('#audio').onclick=()=>{
  muted=!muted;$('#audio').textContent=muted?'♪ OFF':'♪ ON';
  if(audio) master.gain.value=muted?0:.4;
};
addEventListener('pointermove',e=>{
  if(mouseMode && f.mode==='flight'){
    stickX=clamp(3*(e.clientX/innerWidth-.5),-1,1);stickY=clamp(3*(.5-e.clientY/innerHeight),-1,1);
  }
});
glass.onwheel=e=>{if(f.mode==='flight') f.throttle=clamp(f.throttle-Math.sign(e.deltaY)*.05,0,1)};
function boost(){
  if(f.mode==='flight' && f.boost>=.5 && !f.burst){f.burst=1.5;f.boost-=.5}
}
glass.onclick=boost;
const keyName=e=>e.code.startsWith('Key')?e.code.slice(3).toLowerCase():e.key;
addEventListener('keydown',e=>{
  const k=keyName(e);
  if(playback){
    if(k==='Escape')closeReplay();
    if(k===' '){e.preventDefault();if(!e.repeat)toggleReplay()}
    return;
  }
  if(!['w','a','s','d','q','e','c','r','m','p','h','f','b','x','Control','Shift',' ','Enter','Escape'].includes(k)) return;
  e.preventDefault();if(e.repeat) return;
  keys.add(k);
  if(k==='Enter' && !$('#menu').hidden) launch(f.mode==='paused');
  if(k==='r') launch();
  if(k==='c') toggleView();
  if(k==='f') cycleFlaps();
  if(k==='x') releasePayload();
  if(k==='p'||k==='Escape') pause();
  if(k==='m') toggleMouse();
  if(k==='h'&&f.mode==='flight'){assist=!assist;f.notice=assist?'AUTO TRIM':'MANUAL';f.flash=2}
  if(k===' ') boost();
});
addEventListener('keyup',e=>keys.delete(keyName(e)));
addEventListener('blur',()=>{keys.clear();if(f.mode==='flight') pause()});
let last=performance.now(),elapsed=0;
function frame(now){
  let dt=clamp((now-last)/1000,0,.1);last=now;
  if(f.mode!=='paused') elapsed+=dt;
  if(f.mode==='title'){
    f.d=750+Math.sin(elapsed*.13)*35;f.y=92+4*Math.sin(elapsed*.68);
    f.x=10-(f.d-790)*.35;f.yaw=-.42;
    f.bank=-.31+Math.sin(elapsed*.56)*.17;
  }
  tickReplay(dt);
  while(dt>0){
    const step=Math.min(dt,1/100);stepFlight(step);dt-=step;
  }
  engineSound();renderWorld(playback?playback.cursor:elapsed);drawHUD();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
