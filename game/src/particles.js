// Persistent scene objects. All particle lifetimes use simulation time.
function cluster(parent,x=0,y=0,z=0){
  const group=new T.Group();parent.add(group);group.position.set(x,y,z);
  return group;
}
function terrace(p,r){
  const base=cluster(scene,p.x,p.y,-p.d);
  for(let i=0;i<5;i++){
    const h=(p.y+5)/5;
    const wall=mesh(base,new T.CylinderGeometry(r+i*2,r+i*2+2,h+.2,11),[0xc66738,0x873928,0xb64629,0xe18c48,0x9d4730][i],0,-h*(i+.5),0);
    wall.rotation.y=.08*i;
  }
  return base;
}
function plume(parent,count,color){
  return Array.from({length:count},()=>{
    const o=new T.Sprite(new T.SpriteMaterial({color,map:halo,transparent:true,depthWrite:false}));
    parent.add(o);return o;
  });
}
function driftSmoke(puffs,t,h,color,wind,opacity){
  puffs.forEach((o,i)=>{
    const u=(i/puffs.length+t*.24)%1;
    o.position.set(u*(wind*2.1+4*Math.sin(u*9+t))+2*Math.sin(i*16),u*h,Math.cos(i*5)*3);
    o.scale.setScalar((.21+u*.36)*h);
    o.material.color.setHex(color);o.material.opacity=opacity*(1-u*u);
  });
}
function buildStation(p){
  const group=terrace(p,38);
  for(let i=0;i<5;i++){
    const disc=mesh(group,new T.CircleGeometry(26-i*5.15,64),flat(i%2?0xfffbdf:0xed1a21),0,.18+i*.06,0);
    disc.rotation.x=-pi/2;
  }
  for(let i=0;i<12;i++)glow(group,27*Math.cos(i*pi/6),1,27*Math.sin(i*pi/6),7,0xffd647);
  const hut=cluster(group,p.side*22,0,-20);
  hut.rotation.y=p.side*-.38;
  box(hut,0,5,0,17,10,13,0x824027);
  for(let i=0;i<6;i++)box(hut,0,1+i*1.65,6.55,17,.32,.4,0xb47543);
  for(const s of [-1,1]){
    box(hut,5*s,12,0,12,1.5,17,0xc72c21).rotation.z=-s*.47;
    box(hut,5*s,5,6.9,4.4,4,.36,flat(0xffdc5c));
    box(hut,5*s,5,7.1,.38,4.2,.25,0x5b321b);
  }
  box(hut,0,3.6,6.8,3.2,7,.4,0x44221b);
  ball(hut,0,8,7.7,.72,.94,.72,flat(0xfff4a7));glow(hut,0,8,8,10,0xffab33);
  const mill=cluster(group,p.side*6,0,-31),rotor=cluster(mill,0,21,1);
  for(const s of [-1,1])rod(mill,[s*4,0,0],[s*.5,21,0],.72,0x522b21);
  for(let i=1;i<=3;i++)box(mill,0,i*5,0,9-i*1.5,.73,.76,0x65311f);
  for(let i=0;i<4;i++){
    const blade=cluster(rotor);blade.rotation.z=i*pi/2;
    box(blade,0,5,0,.6,11,.62,0x5b3321);
    for(let j=0;j<5;j++)box(blade,1,4+j*1.36,0,2.3,1.18,.4,j===4?0xa7351d:0xffd187);
  }
  ball(rotor,0,0,.6,1.45,1.45,.8,0x73341f);
  const flare=cluster(group,p.side*26,1,9);
  glow(flare,0,2,0,29,0xff5500);
  return {group,flare,rotor,puffs:plume(flare,29,0xff4b00)};
}
const flameTexture=canvasMap(128,192,c=>{
  const gradient=c.createLinearGradient(0,0,0,192);
  for(const [y,col] of [[0,'#ff2a0010'],[.21,'#ff3300a8'],[.52,'#ff5e00ef'],[.8,'#ffcf30'],[1,'#fffecb']])
    gradient.addColorStop(y,col);
  c.fillStyle=gradient;c.beginPath();c.moveTo(12,165);
  c.bezierCurveTo(-4,105,54,100,42,51);c.quadraticCurveTo(64,70,59,89);
  c.bezierCurveTo(103,46,65,41,94,0);c.bezierCurveTo(91,56,136,81,87,128);
  c.quadraticCurveTo(100,122,112,98);c.bezierCurveTo(144,187,35,231,12,165);c.fill();
});
const flameMaterial=new T.SpriteMaterial({map:flameTexture,transparent:true,depthWrite:false,fog:false});
function buildFire(p){
  const group=terrace(p,33);
  const flames=cluster(group);
  const tongues=[];
  for(let i=0;i<23;i++){
    const angle=i*2.4,r=6+22*(i%7)/7,x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    if(i%2){
      rod(group,[x,0,z],[x,15,z],1,0x341c1e);
      for(let j=0;j<3;j++)mesh(group,new T.ConeGeometry(5-j*.9,11,6),0x232333,x,9+j*4,z);
    }
    const flame=cluster(flames,x,0,z);
    const heat=new T.Sprite(flameMaterial);
    heat.position.y=12;heat.scale.set(16,29,1);flame.add(heat);
    mesh(flame,new T.ConeGeometry(4,10,7),flat(0xff7e04),0,5,0);
    glow(flame,0,8,0,29,0xff5b05).material.opacity=.52;
    tongues.push(flame);
  }
  const embers=Array.from({length:35},()=>glow(flames,0,0,0,3,0xffaf17));
  glow(flames,0,10,0,116,0xff4804);
  return {group,flames,tongues,embers,puffs:plume(group,35,0x201729)};
}
const stations=outposts.map(buildStation),wildfires=burns.map(buildFire);
function animateSites(t){
  stations.forEach(({group,flare,rotor,puffs},i)=>{
    group.visible=route().job==='mail'&&Math.abs(f.d-outposts[i].d)<990;
    if(!group.visible)return;
    flare.visible=!marked(i);
    rotor.rotation.z=t*.44+i;
    driftSmoke(puffs,t,76,0xff6806,f.windX,.98);
  });
  wildfires.forEach(({group,flames,tongues,embers,puffs},i)=>{
    group.visible=route().job==='fire'&&Math.abs(f.d-burns[i].d)<960;
    if(!group.visible)return;
    flames.visible=!marked(i);
    driftSmoke(puffs,t,marked(i)?40:104,marked(i)?0xc6fdff:0x1b1725,f.windX,marked(i)?.55:.8);
    if(!flames.visible)return;
    tongues.forEach((o,k)=>{
      o.scale.y=.9+.35*Math.sin(t*13+k*2.8)+.23*Math.sin(t*19+k);
      o.rotation.z=-.14+.13*Math.sin(k+t*8);
    });
    embers.forEach((o,k)=>{
      const u=(t*.65+k*.237)%1;
      o.position.set(Math.sin(k*8)*25+u*13,7+u*42,Math.cos(k)*19);
      o.material.opacity=1-u*u;
    });
  });
}
function buildParcel(){
  const group=cluster(scene),canopy=cluster(group,0,5.9,0);
  const scarlet=flat(0xf31623),cream=flat(0xfffae1);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    const fabric=mesh(canopy,new T.SphereGeometry(3.6,5,12,a,tau/16,0,pi/2),i%2?cream:scarlet);
    fabric.scale.y=.68;
    const x=-3.6*Math.cos(a),z=3.6*Math.sin(a);
    rod(canopy,[x,0,z],[x*.13,-5.45,z*.13],.022,cream);
    const b=a+pi/16;
    ball(canopy,-3.47*Math.cos(b),.01,3.47*Math.sin(b),.74,.35,.74,i%2?cream:scarlet);
  }
  box(group,0,0,0,2.04,1.69,1.83,0xd58a3b);
  for(const s of [-1,1]){
    box(group,s*.72,0,0,.16,1.82,1.96,0x563128);
    box(group,0,s*.65,0,2.1,.14,1.95,0x64321e);
  }
  box(group,0,0,.99,1.12,.81,.03,cream);
  box(group,0,0,1.02,.22,.72,.02,scarlet);box(group,0,0,1.02,.77,.22,.02,scarlet);
  return {group,canopy};
}
const packages=outposts.map(buildParcel);
const spray=plume(scene,58,0xe4ffff);
const waterFan=cluster(scene);
const dropletsMist=plume(waterFan,158,0xc3f7ff);
const steam=plume(waterFan,25,0xf0feff);
const sparks=Array.from({length:38},(_,i)=>glow(waterFan,0,0,0,3,i%2?0xff4706:0xffad17));
const streamers=Array.from({length:14},(_,i)=>{
  const geom=new T.PlaneGeometry(1,1,1,23);
  const mat=new T.MeshBasicMaterial({color:i%3?0x58bfff:0xd5fbff,transparent:true,opacity:.41,
    side:T.DoubleSide,depthWrite:false});
  const sheet=mesh(waterFan,geom,mat);sheet.frustumCulled=false;
  return geom.attributes.position;
});
function animateWater(a){
  waterFan.visible=true;
  const age=f.time-a.start;
  // The pressurised outer spray reaches the canopy ahead of the heavy sheet.
  const p=burns[a.i],travel=Math.hypot(a.endD-a.d,a.endX-a.x)/180;
  const hit=age-travel,side=p.side;
  const contact=new V(a.endX+a.dx-side*12,p.y+13,-a.endD-a.dd+4);
  const hot=hit>0&&Math.hypot(contact.x-p.x,contact.z+p.d)<31;
  steam.forEach((o,i)=>{
    o.visible=hot;if(!hot)return;
    const u=(hit*.85+.619*i)%1;
    o.position.copy(contact).add(new V(Math.sin(8*i)*10+f.windX*u-7*side,28*u,Math.cos(3*i)*9));
    o.scale.setScalar(12+u*16);o.material.opacity=(1-u*u)*.57;
  });
  sparks.forEach((o,i)=>{
    o.visible=hot;if(!hot)return;
    const u=(hit*1.31+.718*i)%1;
    o.position.copy(contact).add(new V(Math.sin(i*3)*u*38,64*u-26*u*u,Math.cos(i*5)*u*36));
    o.scale.set(1.85,6.4,1);o.material.rotation=-.75*Math.sin(i*3);o.material.opacity=1-u*u;
  });
  // A continuous dump trails the release point. Each ribbon peels away
  // from the tank at a different angle and breaks up into spray.
  function point(k,s){
    if(k*side>.32){
      const q=clamp((age-s*dischargeTime)/travel,0,1),width=(k*side-.7)*q;
      return [mix(f.x,contact.x,q)+width*23+Math.sin(13*q+k)*q,
        mix(f.y-1.8,contact.y,q)-q*(1-q)*59+width*12,
        mix(-f.d,contact.z,q)+width*16];
    }
    const delay=s*dischargeTime,dt=clamp(age-delay,0,a.duration),u=dt/a.duration;
    const pos=dropPosition(a,a.start+dt);
    const drift=1-u;
    const wake=clamp(delay/Math.max(age,.001),0,1);
    const width=(2+16*u+Math.min(6,dt*8))*k;
    const x=pos.x+(f.x-a.x)*wake*drift+width+Math.sin(dt*13+k*8)*dt;
    const y=pos.y+(f.y-a.y-2)*wake*drift-18*dt*drift-Math.abs(k)*dt*2;
    const d=pos.d+(f.d-a.d)*wake*drift-dt*16*drift+dt*4*Math.sin(k*6);
    return [x,y,-d];
  }
  const length=Math.min(1,age/dischargeTime);
  streamers.forEach((attr,i)=>{
    for(let j=0;j<24;j++){
      const p=point(i/7-1,j/23*length);
      attr.setXYZ(j*2,...p);attr.setXYZ(j*2+1,p[0]+1.3+j*.019,p[1]+.52,p[2]);
    }
    attr.needsUpdate=true;
  });
  dropletsMist.forEach((o,i)=>{
    const s=(i*.618)%1;
    o.position.set(...point(Math.sin(i*13.8)*1.58,s*length));
    o.position.y+=Math.sin(i*4+age*12)*(1-s)*6;
    o.scale.setScalar(i%3?1+(1-s)*Math.min(12,age*13):.44+i%5*.19);
    o.material.opacity=i%3?.57+.24*Math.cos(i*4):.95;
  });
}
function animateMissions(){
  animateSites(f.time);
  waterFan.visible=false;
  packages.forEach(({group})=>group.visible=false);
  for(const a of f.drops){
    if(a.wet){
      if(!a.landed)animateWater(a);
      continue;
    }
    const {group,canopy}=packages[a.i],pos=dropPosition(a,f.time);
    group.visible=true;
    group.position.set(pos.x,pos.y+.9,-pos.d);
    canopy.visible=!a.landed;
    canopy.scale.setScalar(clamp((f.time-a.start)*3.8,.015,1));
    group.rotation.z=a.landed?0:.1*Math.sin(f.time*4);
    group.rotation.y=.23*Math.sin(f.time*2);
  }
  spray.forEach((o,i)=>{
    o.visible=f.scooping;
    if(!o.visible)return;
    const u=(i*.618+f.time*1.32)%1;
    const wake=u*19;
    o.position.set(f.x+(i%2?1:-1)*(1+u*17)-wake*Math.sin(f.yaw),
      .3+Math.sin(u*pi)*(.67*f.y+2),-f.d+wake*Math.cos(f.yaw));
    o.scale.setScalar(i%4?3+u*6:1.6);o.material.opacity=1-u*.7;
  });
}
