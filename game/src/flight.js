const keys = new Set();
let mouseMode=false, stickX=0, stickY=0, assist=true;
function newFlight(){
  return {x:0,y:119,d:0,speed:49,throttle:.72,yaw:0,pitch:0,bank:0,time:0,
    fuel:100,boost:1,burst:0,count:0,combo:0,score:0,clean:0,notice:'',flash:0,
    cockpit:false,mode:'flight',rollout:0,grade:'',sink:0,manualGate:!assist};
}
let f=newFlight();
function target(){return gates[f.count]||touchdown}
function fail(reason,tip){
  f.mode='failed';
  soundCue('hit');
  showMenu('FLIGHT INTERRUPTED',reason,tip,'Retry');
}
function crossGate(g){
  const error=Math.hypot(f.x-g.x,f.y-g.y);
  if(error>radius) return fail('MISSED<br><span>GATE '+pad(f.count+1)+'</span>','Follow the gold diamond. Ease off the throttle before a sharp turn.');
  const bullseye=error<6;
  f.count++;
  f.combo=error<16?f.combo+1:1;
  if(bullseye) f.clean++;
  const points=Math.round((350+f.combo*65+(bullseye?250:0))*(f.manualGate?1.5:1));
  f.manualGate=!assist;
  f.score+=points;
  f.notice=(bullseye?'BULLSEYE  ':'GATE  ')+ '+'+points;
  f.flash=1.4;
  f.speed+=Math.min(6,f.combo+1);
  f.boost=Math.min(1,f.boost+.26);
  soundCue('gate');
}
function land(){
  if(f.d<strip.d || f.d>strip.end-60 || Math.abs(f.x)>strip.width/2-2)
    return fail('OFF<br><span>STRIP</span>','Aim between the white edge lights and touch down before the far markers.');
  if(f.speed>36) return fail('TOO<br><span>FAST</span>','Reduce throttle to 20% after gate ten. Brake with B. Aim for 48–68 kts.');
  if(f.sink>5 || Math.abs(f.bank)>.32 || Math.abs(f.yaw)>.25)
    return fail('HARD<br><span>LANDING</span>','Level the wings and ease back on S to soften the descent.');
  const penalty=Math.abs(f.x)*.18+Math.abs(f.bank)*9+Math.abs(f.yaw)*10+Math.abs(f.sink)+Math.abs(f.speed-28)*.18;
  f.grade=penalty<3?'S':penalty<6?'A':'B';
  f.score+=({S:3000,A:2100,B:1200})[f.grade]+Math.max(0,Math.round((95-f.time)*45));
  f.mode='taxi'; f.cockpit=false;
  f.y=touchdown.y; f.throttle=0;
  soundCue('touch');
}
function stepFlight(dt){
  if(f.mode==='taxi'){
    f.rollout+=dt;
    f.speed=Math.max(0,f.speed-10*dt); f.d+=f.speed*dt;
    f.pitch*=1-5*dt; f.bank*=1-5*dt; f.yaw*=1-5*dt;
    if(f.rollout>3.7){
      f.mode='won'; soundCue('won');
      showMenu('REDROCK  /  RUNWAY 36','TOUCH<span>DOWN</span>',
        '<section><div><small>RINGS</small><strong>10 / 10</strong></div><div><small>LANDING</small><strong>'+f.grade+'</strong></div><div><small>TIME</small><strong>'+clockText(f.time)+'</strong></div><div><small>TOTAL SCORE</small><strong>'+f.score.toLocaleString('en-US')+'</strong></div></section>','Fly Again');
    }
    return;
  }
  if(f.mode!=='flight') return;
  const held=k=>Number(keys.has(k));
  const g=target(), gap=Math.max(12,g.d-f.d), final=f.count===10;
  f.time+=dt; f.flash-=dt;
  f.throttle=clamp(f.throttle+(held('Shift')-held('Control'))*.5*dt,0,1);
  f.burst=Math.max(0,f.burst-dt);
  f.boost=Math.min(1,f.boost+dt*.045);
  f.fuel-=dt*(.42+f.throttle*.75+(f.burst?2:0));
  if(f.fuel<=0) return fail('OUT OF<br><span>FUEL</span>','Use short bursts and save fuel for the approach.');
  const roll=clamp(held('d')-held('a')+(mouseMode?stickX:0),-1,1);
  const pitch=clamp(held('s')-held('w')+(mouseMode?stickY:0),-1,1);
  const rudder=held('e')-held('q');
  if(assist) f.manualGate=false;
  // Canyon gusts push the trimmed line away from the bullseye.
  const drift=final?0:9*Math.sin(1.97*f.count+.4);
  const yawGoal=clamp(Math.atan2(g.x+drift-f.x,gap),-.68,.68);
  const slope=clamp(Math.atan2(g.y-f.y,gap),-.36,.36);
  // Spring trim is gradually overridden by the stick. Manual mode holds heading.
  const coupling=clamp((gap-12)/70,.19,1);
  const steer=assist?(yawGoal-f.yaw)*(1-Math.abs(roll))*.93*coupling:0;
  f.bank=mix(f.bank,clamp(roll*1.13+steer*2.6,-1.18,1.18),dt*4.1);
  f.yaw=clamp(f.yaw+dt*(f.bank*.53+rudder*.38),-.95,.95);
  const trim=assist?(final && gap<50?-.046:slope):0;
  f.pitch=mix(f.pitch,pitch*.47+trim*(1-Math.abs(pitch)),dt*3.3);
  const brake=held('b');
  const cruise=18+44*f.throttle+(f.burst?26:0)-f.pitch*15-brake*13;
  f.speed=mix(f.speed,Math.max(16,cruise),dt*(brake?1.35:.68));
  f.sink=-Math.sin(f.pitch)*f.speed+Math.max(0,23-f.speed)*1.15;
  f.y-=dt*f.sink;
  f.x+=Math.sin(f.yaw)*f.speed*dt;
  f.d+=Math.cos(f.yaw)*Math.cos(f.pitch)*f.speed*dt;
  if(f.y>400) return fail('ABOVE<br><span>COURSE</span>','Keep the gold gates in sight below 1,300 feet.');
  const archRange=Math.hypot((f.x+91)/89,f.y/143);
  if(Math.abs(f.d-1090)<22 && archRange>.94 && archRange<1.26+.36*Math.abs((f.x+91)/89))
    return fail('ARCH<br><span>STRIKE</span>','Aim below the sandstone crown and stay close to the river center.');
  if(Math.abs(f.d-1620)<7 && f.y<87 && f.y>34)
    return fail('BRIDGE<br><span>STRIKE</span>','Climb above 290 feet to clear the suspension cables.');
  if(f.y<3 || f.x<wall(f.d,-1)+5 || f.x>wall(f.d,1)-5)
    return fail('CANYON<br><span>STRIKE</span>','Stay over the river channel. Bank early and use Q / E to aim.');
  if(!final && f.d>=g.d) return crossGate(g);
  if(final && f.y<=touchdown.y && mesaEdge(f.x,f.d)) return land();
  if(final && f.d>strip.end-60) fail('GO<br><span>AROUND</span>','Descend toward the near end of runway 36.');
}
