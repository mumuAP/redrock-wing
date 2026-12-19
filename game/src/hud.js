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
  const g=target(),final=f.count===10;
  const p=new V(g.x,g.y,-g.d).project(camera);
  const x=clamp(640+p.x*640,180,1100),y=clamp(360-p.y*360,120,570);
  const dist=Math.max(0,Math.round(g.d-f.d));
  if(dist>35){
    const ty=Math.max(114,y-Math.min(220,32+14700/dist));
    plate(x-59,ty-22,118,32);
    textAt((final?'36':pad(f.count+1))+' · '+dist+'m',x,ty,16,amber);
    ctx.save();ctx.translate(x,ty+16);ctx.rotate(pi/4);
    ctx.fillStyle=amber;ctx.fillRect(-5,-5,10,10);ctx.restore();
  }
  if(f.flash>0 || final || f.speed<23){
    const y=f.cockpit?433:596;
    plate(440,y,400,42);
    textAt(f.speed<23?'STALL  /  ADD POWER':final?(f.speed>36?'CUT THROTTLE  •  48–68 KTS':'RWY 36  •  LEVEL WINGS'):f.notice,640,y+28,19,amber);
  }
  if(final){
    plate(1010,426,232,44);
    const offset=Math.round(Math.abs(f.x));
    textAt((offset<2?'ON AXIS':offset+'m '+(f.x>0?'RIGHT':'LEFT'))+'  '+(-f.sink).toFixed(1)+'m/s',1126,454,17,f.sink>5?amber:mint);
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
function drawHUD(){
  ctx.clearRect(0,0,1280,720);
  if(f.mode!=='flight' && f.mode!=='taxi') return;
  if(f.cockpit) windshield();
  compass();
  instrument(98,'SPD',Math.round(f.speed*1.944),'KTS');
  instrument(1182,'ALT',Math.round(f.y*3.281),'FT');
  plate(38,28,270,82);
  textAt('RINGS '+pad(f.count)+'/10',55,58,22,amber,'left');
  textAt('×'+f.combo+' COMBO',289,58,16,mint,'right');
  textAt('SCORE '+String(f.score).padStart(5,'0'),55,91,18,white,'left');
  textAt(clockText(f.time),289,91,16,white,'right');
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
  if(f.mode==='flight') guide();
  else textAt('TOUCHDOWN   /   '+f.grade,640,160,24);
}
