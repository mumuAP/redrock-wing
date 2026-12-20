// Survey coordinates in the same east / height / north frame as the gates.
const outposts=[
  {x:137,y:24,d:486,side:1},
  {x:-120,y:22,d:924,side:-1},
  {x:137,y:38,d:1952,side:1}
];
const burns=[
  {x:24,y:32,d:978,side:1},
  {x:-38,y:53,d:1738,side:-1},
  {x:59,y:61,d:2504,side:1}
];
const dischargeTime=1.28;
function emptying(){
  const a=f.drops.at(-1);
  return a?.wet&&f.time-a.start<dischargeTime;
}
function missionState(){
  return {water:route().slot===1?1:0,cargo:3,scooping:false,drops:[],resolved:0,
    hits:0,perfect:0,missionPoints:0,bonus:'',bonusUntil:0,events:[],trace:[]};
}
function sites(){
  return route().job==='mail'?outposts:route().job==='fire'?burns:route().job==='relay'?thermals:[];
}
function marked(i){return !!(f.resolved & (1<<i))}
function releaseWindow(){
  const wet=route().job==='fire';
  if(f.mode!=='flight'||emptying()||!(wet?f.water>=.35:route().job==='mail'&&f.cargo))return;
  const i=sites().findIndex((p,j)=>!marked(j)&&p.d>=f.d-6&&!f.drops.some(d=>d.i===j));
  if(i<0)return;
  const p=sites()[i],height=f.y-p.y;
  if(height<9||height>125||Math.abs(f.x-p.x)>162)return;
  // A powered canopy glides farther than a water load. Release when the
  // predicted travel matches the remaining distance to the station.
  const lead=clamp(f.speed*(wet?1.18:1.44)+height*(wet?.77:.83),66,165)+(wet&&i===2?48:0);
  const error=p.d-f.d-lead;
  if(Math.abs(error)>54)return;
  return {i,p,wet,error,height,lead};
}
function releasePayload(){
  const w=releaseWindow();
  if(!w)return;
  const {i,p,wet,error,height,lead}=w;
  const duration=wet?Math.sqrt(2*height/11.8):height/10.7;
  const aim=wet?1:airframe.guidance;
  const offAxis=(f.x-river(f.d))*.16+Math.sin(f.yaw)*11;
  const drop={i,wet,start:f.time,duration,x:f.x,y:f.y-1.6,d:f.d,
    endX:p.x+offAxis*aim,endD:f.d+lead+error*(1-.66*aim),dx:0,dd:0,
    windFactor:aim*(wet?.32:.64),load:wet?f.water:1};
  f.drops.push(drop);
  if(!wet)f.cargo--;
  recordEvent(wet?'dump':'drop');
  soundCue('motor');
}
function dropPosition(a,t){
  const p=sites()[a.i],u=clamp((t-a.start)/a.duration,0,1);
  const glide=a.wet?u:1-(1-u)**2.38;
  const swerve=p.side*Math.sin(u*Math.PI)*Math.min(14,a.duration*2.2);
  const fall=a.wet?u*u:.87*u+.13*(1-(1-u)**5);
  return {x:mix(a.x,a.endX,glide)+a.dx+swerve,y:mix(a.y,p.y,fall),
    d:mix(a.d,a.endD,glide)+a.dd,u};
}
function awardDelivery(i,perfect,label,base){
  f.resolved|=1<<i;f.hits++;f.perfect+=Number(perfect);
  f.combo++;f.bestChain=Math.max(f.bestChain,f.combo);
  const points=base+100*f.combo;
  f.missionPoints+=points;f.score+=points;
  f.bonus=label+'  +'+points;f.bonusUntil=f.time+2.5;
  recordEvent(route().job==='fire'?'rescue':route().job==='mail'?'mail':'lift');
  soundCue('gate');
}
function advanceMission(dt){
  const wet=route().job==='fire';
  const tank=f.drops.at(-1);
  if(tank?.wet&&f.time-dt-tank.start<=dischargeTime)
    f.water=tank.load*Math.max(0,1-(f.time-tank.start)/dischargeTime);
  f.scooping=wet&&!emptying()&&f.y<=18.3&&Math.abs(f.x-river(f.d))<39&&f.speed>20&&f.water<1;
  if(f.scooping){
    f.water=Math.min(1,f.water+dt*.68*airframe.scoop);
    if(f.water===1){recordEvent('fill');soundCue('motor')}
  }
  if(route().job==='relay'&&f.lift>5&&f.sink<0){
    thermals.forEach((z,i)=>{
      if(!marked(i)&&Math.hypot(z.x-f.x,z.d-f.d)<z.r*.7)awardDelivery(i,true,'THERMAL RELAY',600);
    });
  }
  for(const a of f.drops){
    if(a.landed)continue;
    a.dx+=f.windX*dt*a.windFactor;a.dd+=f.windD*dt*a.windFactor;
    if(f.time<a.start+a.duration)continue;
    a.landed=true;
    const pos=dropPosition(a,f.time),p=sites()[a.i];
    const miss=Math.hypot(pos.x-p.x,pos.d-p.d);
    const reach=wet?14+23*a.load+airframe.spread:25;
    if(miss<=reach){
      const perfect=miss<10;
      awardDelivery(a.i,perfect,wet?'FIRE OUT':perfect?'BULLSEYE':'ON TARGET',wet?2200:perfect?1600:900);
    }else{
      f.combo=0;f.bonus='MISSED  /  '+Math.round(miss)+' m';f.bonusUntil=f.time+2;
      recordEvent('miss');
    }
  }
}
