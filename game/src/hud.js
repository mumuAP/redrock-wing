const glass=document.querySelector('#hud'), ctx=glass.getContext('2d');
const white='#fffdeb',amber='#ffce55',mint='#71ffe1',slate='#0c1d31e6';
function heading(){return (Math.round(f.yaw*180/pi)+360)%360}
function textAt(str,x,y,size=16,col=white,align='center'){
  ctx.fillStyle=col;ctx.textAlign=align;
  ctx.font='bold '+size+'px "Consolas",monospace';
  ctx.fillText(str,x,y);
}
function plate(x,y,w,h){
  ctx.beginPath();ctx.roundRect(x,y,w,h,9);
  ctx.fillStyle=slate;ctx.fill();
  ctx.strokeStyle='#ffefc450';ctx.lineWidth=1;ctx.stroke();
}
function instrument(x,name,num,units){
  plate(x-60,297,120,110);
  textAt(name,x,323,18,amber);
  textAt(num,x,368,41);
  textAt(units,x,391,15,mint);
}
function compass(){
  plate(465,17,350,61);
  const hdg=heading();
  for(let i=-30;i<=30;i++){
    const a=(hdg+i+360)%360, x=640+i*5.4;
    if(a%5===0){
      ctx.fillStyle=white;ctx.fillRect(x,28,1,a%10===0?12:6);
      if(a%10===0 && Math.abs(i)>15) textAt(a||'N',x,62,15);
    }
  }
  textAt('HDG '+String(hdg).padStart(3,'0')+'°',640,64,23,amber);
  ctx.fillStyle=amber;ctx.fillRect(638,22,4,19);
}
function guide(){
  const g=target(),final=finalLeg();
  const p=new V(g.x,g.y,-g.d).project(camera);
  const x=clamp(640+p.x*640,180,1100),y=clamp(360-p.y*360,120,570);
  const dist=Math.max(0,Math.round(g.d-f.d));
  if(dist>35){
    const ty=Math.max(f.d>=2180?153:114,y-Math.min(220,32+14700/dist));
    plate(x-59,ty-22,118,32);
    textAt((final?'36':pad(f.count+1))+' · '+dist+'m',x,ty,16,amber);
    ctx.save();ctx.translate(x,ty+16);ctx.rotate(pi/4);
    ctx.fillStyle=amber;ctx.fillRect(-5,-5,10,10);ctx.restore();
  }
  if((f.flash>0&&!f.scooping&&f.time-(f.drops.at(-1)?.start??-5)>1.6) || final || f.stall){
    const y=f.cockpit?410:645;
    plate(440,y,400,42);
    const advice=f.speed>36||f.flaps!==2?'LDG FLAPS  •  THR '+approachThrottle()+'%':'RWY 36  •  LEVEL WINGS';
    textAt(f.stall?'STALL  /  LOWER NOSE + POWER':f.bounceTime>0?f.notice:final?advice:f.notice,640,y+28,18,amber);
  }
  if(final){
    plate(38,422,220,37);
    const offset=Math.round(Math.abs(f.x));
    textAt((offset<2?'ON AXIS':offset+'m '+(f.x>0?'RIGHT':'LEFT'))+'  '+(-f.sink).toFixed(1)+'m/s',148,447,16,f.sink>5?amber:mint);
  }
}
function windshield(){
  ctx.save();
  const sheen=ctx.createLinearGradient(290,80,965,422);
  for(const [p,alpha] of [[0,0],[.16,.09],[.168,.015],[.19,.04],[.22,0],[.64,0],[.8,.09],[.803,.02],[1,0]]){
    sheen.addColorStop(p,'rgba(255,253,228,'+alpha+')');
  }
  ctx.beginPath();ctx.moveTo(155,92);ctx.lineTo(1125,92);ctx.lineTo(882,465);ctx.lineTo(398,465);ctx.closePath();
  ctx.fillStyle=sheen;ctx.fill();
  ctx.save();ctx.clip();
  const edge=ctx.createLinearGradient(0,90,0,415);
  edge.addColorStop(0,'#fff5d28a');edge.addColorStop(.5,'#bbfbff31');edge.addColorStop(1,'#eaffff08');
  ctx.strokeStyle=edge;ctx.shadowColor='#fff7c6';ctx.shadowBlur=6;ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.moveTo(173,100);ctx.quadraticCurveTo(628,91,1107,100);
  ctx.lineTo(922,395);ctx.moveTo(173,100);ctx.lineTo(360,395);
  ctx.lineWidth=1.3;ctx.stroke();
  if(route().weather==='sunset'){
    ctx.translate(62*f.yaw,0);ctx.transform(1,0,-.58,1,0,0);
    for(const [x,w] of [[513,3],[523,29],[1010,6],[1021,53]]){
      ctx.fillStyle='#ffeac016';ctx.fillRect(x,90,w,340);
    }
  }
  ctx.restore();
  const direction=new V(Math.sin(f.yaw)*Math.cos(f.pitch),-f.sink/f.speed,-Math.cos(f.yaw)*Math.cos(f.pitch));
  const pos=direction.multiplyScalar(600).add(camera.position).project(camera);
  ctx.translate(640+640*pos.x,360-360*pos.y);
  ctx.beginPath();ctx.arc(0,0,7,0,tau);
  ctx.moveTo(-23,0);ctx.lineTo(-7,0);ctx.moveTo(7,0);ctx.lineTo(23,0);
  ctx.moveTo(0,-7);ctx.lineTo(0,-15);
  ctx.strokeStyle='#172c3588';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#bbfff5d9';ctx.lineWidth=1.5;ctx.stroke();
  ctx.restore();
}
function missionHUD(){
  const job=route().job,wet=job==='fire',w=releaseWindow();
  if(!job)return;
  const amount=wet?f.water:job==='mail'?f.cargo/3:f.hits/3;
  const label=wet?'WATER':job==='mail'?'CARGO':'RELAY';
  const qty=wet?Math.round(amount*100)+'%':Math.round(amount*3)+'/3';
  const tint=wet?'#69dfff':amber;
  if(f.cockpit){
    plate(321,17,130,61);
    textAt(label+' '+qty,386,44,15,tint);
    ctx.fillStyle='#475b72';ctx.fillRect(336,55,100,6);
    ctx.fillStyle=tint;ctx.fillRect(336,55,100*amount,6);
  }else{
    plate(38,548,178,36);
    textAt(label,52,572,15,tint,'left');textAt(qty,200,572,16,white,'right');
    ctx.fillStyle='#475b72';ctx.fillRect(115,562,39,8);
    ctx.fillStyle=tint;ctx.fillRect(115,562,39*amount,8);
  }
  if(w){
    const btn=$('#release');btn.hidden=false;
    btn.textContent='X · '+(wet?'DROP WATER':'DROP READY')+'  '+(Math.abs(w.error)<13?'◎':w.error>0?'−'+Math.round(w.error)+'m':'LATE');
  }
  const a=f.drops.at(-1);
  const status=f.scooping?'SCOOPING WATER':a&&!a.landed?
    (wet?f.water>0?'DUMPING WATER':'WATER RELEASED':'CHUTE OPEN'):f.time<f.bonusUntil?f.bonus:'';
  if(status){
    plate(38,255,212,32);textAt(status,144,277,15,mint);
  }
}
function drawHUD(){
  ctx.clearRect(0,0,1280,720);
  $('#release').hidden=true;
  if(f.mode!=='flight' && f.mode!=='taxi') return;
  if(f.cockpit){windshield();annunciators()}
  compass();
  instrument(98,'SPD',Math.round(f.speed*1.944),'KTS');
  instrument(1182,'ALT',Math.round(f.y*3.281),'FT');
  ctx.save();
  if(f.cockpit)ctx.translate(0,-22);
  plate(38,28,270,82);
  textAt('RINGS '+pad(f.count)+'/'+(endless()?'∞':gates.length),55,58,22,amber,'left');
  textAt('×'+f.combo+' COMBO',289,58,16,mint,'right');
  textAt('SCORE '+String(f.score).padStart(5,'0'),55,91,18,white,'left');
  textAt(endless()?milesFlown().toFixed(2)+' km':clockText(f.time),289,91,16,white,'right');
  ctx.restore();
  ctx.save();
  const rows=[['THR',f.throttle,amber],['FUEL',f.fuel/100,mint],['BOOST',f.boost,'#93d7ff']];
  if(f.cockpit){
    plate(955,77,287,43);
    rows.forEach(([key,n,color],i)=>{
      const x=1004+i*94;
      textAt(key+' '+Math.round(n*100)+'%',x,98,13,color);
      ctx.fillStyle='#455167';ctx.fillRect(x-38,106,76,4);
      ctx.fillStyle=color;ctx.fillRect(x-38,106,76*n,4);
    });
  }else{
    plate(38,593,243,99);
    rows.forEach(([key,n,color],i)=>{
      const y=620+i*28;
      textAt(key,53,y,16,color,'left');textAt(Math.round(n*100)+'%',264,y,16,white,'right');
      ctx.fillStyle='#455167';ctx.fillRect(115,y-11,97,8);ctx.fillStyle=color;ctx.fillRect(115,y-11,97*n,8);
    });
  }
  ctx.restore();
  if(!assist || mouseMode){
    plate(971,126,271,38);
    textAt((assist?'TRIM':'MANUAL  ×1.5')+(mouseMode?'  •  MOUSE':''),1106,151,16,mint);
  }
  if(f.mode==='flight'){guide();flightTelemetry();missionHUD()}
  else textAt('TOUCHDOWN   /   '+f.grade,640,160,24);
}
