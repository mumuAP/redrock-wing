const keys = new Set();
let mouseMode=false, stickX=0, stickY=0, assist=true;
function newFlight(){
  return {...missionState(),x:0,y:119,d:0,speed:49,throttle:.72,yaw:0,pitch:0,bank:0,time:0,
    fuel:100,boost:1,burst:0,count:0,combo:0,score:0,clean:0,notice:'',flash:0,
    cockpit:false,mode:'flight',rollout:0,grade:'',sink:0,manualGate:!assist,
    flaps:0,stall:false,aoa:0,gLoad:1,gamma:0,windX:0,windD:0,lift:0,sector:0,
    bounced:false,bounceTime:0,flare:false,rollDistance:0,splits:[],bestChain:0,delta:null};
}
let f=newFlight();
function target(){return gateAhead()||touchdown}
function cycleFlaps(){
  if(f.mode!=='flight')return;
  f.flaps=(f.flaps+1)%3;soundCue('motor');
}
function fail(reason,tip){
  f.mode='failed';
  if(endless()){
    const r=routeRecord();
    r.distance=Math.max(r.distance,milesFlown());persistCareer();
    tip=milesFlown().toFixed(2)+' km · '+f.count+' gates · ×'+f.bestChain+' · '+f.score+' pts<br>'+tip;
  }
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
  logGateSplit();
  recordEvent('gate');
  if(endless())advanceSector();
  f.notice=(bullseye?'BULLSEYE  ':'GATE  ')+ '+'+points;
  f.flash=1.4;
  f.speed+=Math.min(6,f.combo+1);
  f.boost=Math.min(1,f.boost+.26);
  soundCue('gate');
}
function land(){
  const impact=Math.max(0,f.sink);
  f.contactRate=Math.round(impact*196.85);
  f.offset=Math.abs(f.x);
  if(f.d<strip.d || f.d>strip.end-60 || Math.abs(f.x)>strip.width/2-2)
    return fail('OFF<br><span>STRIP</span>','Aim between the white edge lights and touch down before the far markers.');
  if(f.speed>36) return fail('TOO<br><span>FAST</span>','Select LDG flaps and reduce power after the last gate. Aim for 48–68 kts.');
  const track=f.yaw+Math.atan2(f.windX,f.speed);
  if(impact>5*airframe.gear || Math.abs(f.bank)>.32 || Math.abs(track)>.29)
    return fail('HARD<br><span>LANDING</span>','Level the wings and ease back on S to soften the descent.');
  if(impact>3.2*airframe.gear && !f.bounced){
    f.bounced=true;f.bounceTime=.64;f.y=96;f.notice='BOUNCE  •  HOLD LEVEL';f.flash=1;
    f.firstImpact=f.contactRate;soundCue('touch');return;
  }
  if(f.bounced)f.contactRate=f.firstImpact;
  f.flare=!f.bounced && impact<1.8 && f.flaps===2 && f.pitch>-.06;
  const penalty=f.offset*.18+Math.abs(f.bank)*9+Math.abs(track)*8+impact+Math.abs(f.speed-28)*.16+(f.bounced?5:0);
  f.grade=penalty<3?'S':penalty<6?'A':'B';
  f.score+=({S:3000,A:2100,B:1200})[f.grade]+Math.max(0,Math.round((95-f.time)*45))+(f.flare?300:0);
  f.mode='taxi'; f.cockpit=false;
  f.y=touchdown.y; f.throttle=0;
  soundCue('touch');
}
function integrateLiftDrag(dt,braking){
  const a=airframe,v=f.speed,extension=f.flaps/2;
  const vs=a.stall*(1-.21*extension)*(f.flaps?a.highLift:1);
  // Trim for one G, then measure incidence against the velocity vector.
  const q=(v/vs)**2,critical=.285;
  const trim=critical/Math.max(.75,q);
  f.aoa=trim+f.pitch-f.gamma;
  const incidence=f.aoa/critical;
  const cl=Math.abs(incidence)<=1?incidence:Math.sign(incidence)*Math.max(.33,1-(Math.abs(incidence)-1)*1.7);
  const drag=.046+.068*cl*cl+.028*extension;
  f.stall=v<vs*.98 || Math.abs(incidence)>1.08;
  f.gLoad=clamp(q*cl,-2,5.5);
  const liftError=f.gLoad*Math.cos(f.bank)-Math.cos(f.gamma);
  f.gamma=clamp(f.gamma+9.81*liftError*dt/Math.max(12,v),-.7,.65);
  const thrust=a.power*f.throttle+(f.burst?26:0);
  const cruise=18+thrust/a.drag-7*extension-15*f.gamma-braking*16-46*(drag-.046);
  f.speed=mix(v,clamp(cruise,13,108),dt*(braking?1.35:.68));
  f.sink=-Math.sin(f.gamma)*f.speed-f.lift;
}
function brakeRollout(dt){
  f.rollout+=dt;
  const decel=(keys.has('b')?14:9.6)+f.flaps*.48;
  f.speed=Math.max(0,f.speed-decel*dt);
  f.rollDistance+=f.speed*dt;f.d+=f.speed*dt;
  f.pitch*=1-5*dt;f.bank*=1-5*dt;f.yaw*=1-5*dt;
  if(f.d>strip.end)return fail('OVERRUN','Brake with B as the wheels touch.');
  if(f.speed===0 && f.rollout>3){
    f.mode='won';soundCue('won');finishSortie();
  }
}
function stepFlight(dt){
  if(f.mode==='taxi'){recordSample();return brakeRollout(dt)}
  if(f.mode!=='flight') return;
  recordSample();
  const held=k=>Number(keys.has(k));
  const g=target(), gap=Math.max(12,g.d-f.d), final=finalLeg();
  sampleWind();
  f.time+=dt; f.flash-=dt;
  f.throttle=clamp(f.throttle+(held('Shift')-held('Control'))*.5*dt,0,1);
  f.burst=Math.max(0,f.burst-dt);
  f.boost=Math.min(1,f.boost+dt*.045);
  f.fuel-=dt*(.42+f.throttle*.75+(f.burst?2:0))*airframe.burn;
  if(f.fuel<=0) return fail('OUT OF<br><span>FUEL</span>','Use short bursts and save fuel for the approach.');
  const roll=clamp(held('d')-held('a')+(mouseMode?stickX:0),-1,1);
  const pitch=clamp(held('s')-held('w')+(mouseMode?stickY:0),-1,1);
  const rudder=held('e')-held('q');
  if(assist) f.manualGate=false;
  // Canyon gusts push the trimmed line away from the bullseye.
  const gustLimit=endless()?Math.min(28,9+f.sector*2.3):9;
  const drift=final?0:gustLimit*Math.sin(1.97*f.count+.4);
  const crab=Math.asin(clamp(f.windX/f.speed,-.55,.55));
  const yawGoal=clamp(Math.atan2(g.x+drift-f.x,gap)-crab,-.76,.76);
  const slope=clamp(Math.atan2(g.y-f.y,gap)-f.lift/f.speed*.72,-.36,.36);
  // Spring trim is gradually overridden by the stick. Manual mode holds heading.
  const coupling=clamp((gap-12)/70,.19,1);
  const steer=assist?(yawGoal-f.yaw)*(1-Math.abs(roll))*.93*coupling*airframe.trim:0;
  f.bank=mix(f.bank,clamp(roll*1.13+steer*2.6,-1.18,1.18),dt*airframe.roll);
  f.yaw=clamp(f.yaw+dt*(f.bank*.53+rudder*.38),-.95,.95);
  const trim=assist?(final && gap<50?-.046:slope):0;
  f.pitch=mix(f.pitch,pitch*.47+trim*(1-Math.abs(pitch)),dt*3.3);
  integrateLiftDrag(dt,held('b'));
  if(f.bounceTime>0){
    f.bounceTime-=dt;
    f.sink=(.32-f.bounceTime)*8;
  }
  f.y-=dt*f.sink;
  f.x+=(Math.sin(f.yaw)*Math.cos(f.gamma)*f.speed+f.windX)*dt;
  f.d+=(Math.cos(f.yaw)*Math.cos(f.gamma)*f.speed+f.windD)*dt;
  advanceMission(dt);
  for(const site of sites()){
    if(!site.y||f.y>site.y+1.8)continue;
    const edge=(route().job==='mail'?38:33)+Math.max(0,site.y-f.y)*.16;
    if(Math.hypot(f.x-site.x,f.d-site.d)<edge)
      return fail('RIDGE<br><span>STRIKE</span>','Climb above the ridge. Release over the river when the drop light comes on.');
  }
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
