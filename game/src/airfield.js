const control=new T.Group();
control.position.set(40,93.5,-2794);
scene.add(control);
function buildTower(){
  const beam=0x703123,trim=0xffd794;
  for(const x of [-5,5])for(const z of [-5,5]){
    box(control,x,10,z,1.15,20,1.15,beam);
    for(let y=0;y<20;y+=10){
      rod(control,[x,y,z],[-x,y+10,z],.39,beam);
      rod(control,[x,y,z],[x,y+10,-z],.39,beam);
    }
  }
  for(const y of [9,19])box(control,0,y,0,12,1,12,beam);
  box(control,0,20,0,17,1,17,0x8e3822);
  box(control,0,22,0,12,4,12,0xc2491d);
  box(control,0,25,0,12,3.7,12,flat(0x364858));
  for(const s of [-1,1]){
    for(let j=-6;j<=6;j+=3){
      box(control,j,25,s*6,.43,4,.48,trim);
      box(control,s*6,25,j,.48,4,.43,trim);
      box(control,s*8,21,j,.17,2,.17,beam);
      box(control,j,21,s*8,.17,2,.17,beam);
    }
    for(const y of [21.8,23.4,26.8]){
      const span=y===21.8?16:12.5;
      box(control,0,y,span*s/2,span,.33,.36,trim);
      box(control,span*s/2,y,0,.36,.33,span,trim);
    }
    for(const x of [-4.5,1.5]){
      box(control,x,24.9,s*6.06,2.51,2.48,.05,flat(0xffbd59));
      box(control,s*6.06,24.9,x,.05,2.48,2.51,flat(0xffd978));
    }
  }
  mesh(control,new T.CylinderGeometry(3,12,4,4),0xba331d,0,29,0).rotation.y=pi/4;
  rod(control,[0,30,0],[0,35,0],.23,beam);
  ball(control,0,35,0,.69,.69,.69,flat(0xff3319));
  for(const s of [-1,1])glow(control,0,25,s*6.5,15,0xffa835).material.opacity=.42;
  control.userData.beacon=glow(control,0,35,0,10,0xff3a14);
}
buildTower();
const windsock=new T.Group();scene.add(windsock);
windsock.position.set(40,112,-2690);
const airportPole=rod(scene,[40,93,-2690],[40,113,-2690],.32,0x53292a);
for(let i=0;i<7;i++){
  const part=mesh(windsock,new T.CylinderGeometry(1.95-.14*i,2.09-.14*i,2.28,18,1,true),flat(i%2?0xfff2d4:0xff5213));
  part.material.fog=false;
  part.material.side=T.DoubleSide;
}
const lamps=[];
for(let j=0;j<4;j++){
  const x=-31-j*5.4;
  box(scene,x,94.54,-2750,4,1.9,2,0x392933);
  const lens=box(scene,x,95,-2748.94,3.7,2.37,.12,flat(0xff3414));
  lens.material.fog=false;
  const aura=glow(scene,x,95,-2748.6,8,0xff0000);
  lamps.push({lens,aura});
}
// The lights nearest the runway go red first as the aircraft descends.
function papiWhiteCount(eyeHeight,distance){
  const angle=Math.atan2(eyeHeight-95,distance)*180/pi;
  return clamp(Math.ceil((angle-4.85)*3),0,4);
}
function approachLights(){
  const whiteCount=papiWhiteCount(f.y+1.12,2750-f.d);
  lamps.forEach(({lens,aura},i)=>{
    const col=i>=4-whiteCount?0xfff9ea:0xff1007;
    lens.material.color.setHex(col);
    aura.material.color.setHex(col);
    aura.visible=f.d<2750;
  });
}
scene.add(sun.target);
Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:110});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024,1024);
sun.shadow.bias=-.0004;
sun.shadow.normalBias=.025;
const catcher=mesh(scene,new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.55,depthWrite:false,color:0x140e24}));
catcher.rotation.x=-pi/2;
catcher.receiveShadow=true;
const contacts=[[-1.06,-1.57,-1.48],[1.06,-1.57,-1.48],[0,-.52,4],[0,-.22,0]].map((axle,i)=>{
  const spot=mesh(scene,new T.PlaneGeometry(i===3?10:2.1,i===3?10:3.1),new T.MeshBasicMaterial({map:halo,color:0x090614,depthWrite:false,transparent:true}));
  spot.rotation.x=-pi/2;
  return {spot,axle:new V(...axle)};
});
function updateAirfield(t){
  control.userData.beacon.material.opacity=.22+.78*Math.pow(.5+.5*Math.cos(t*5.24),5);
  const nearby=f.d>1720;
  fieldLights.visible=control.visible=windsock.visible=nearby;
  airportPole.visible=nearby;
  approachLights();
  windsock.rotation.y=.18*Math.sin(t*1.8)-.16;
  let x=0,y=0;
  windsock.children.forEach((part,i)=>{
    const tilt=-.11-i*.033+.15*Math.sin(t*5-i*.92);
    const dx=1.12*Math.cos(tilt),dy=1.12*Math.sin(tilt);
    part.rotation.z=-pi/2+tilt;
    part.position.set(x+dx,y+dy,0);
    x+=dx*2;y+=dy*2;
  });
  const nearStrip=mesaEdge(f.x,f.d),ground=nearStrip?94:0,clearance=f.y-ground;
  const low=clearance<19 && !f.cockpit;
  sun.castShadow=catcher.visible=low;
  sun.target.position.set(f.x,ground,-f.d);
  sun.position.copy(sun.target.position).add(new V(42,43,-30));
  catcher.position.set(f.x,ground+.025,-f.d);
  catcher.material.opacity=.57*clamp((19-clearance)/8,0,1);
  contacts.forEach(({spot,axle},i)=>{
    spot.visible=low;
    if(!low)return;
    const pt=plane.localToWorld(axle.clone());
    spot.position.set(pt.x,ground+.043,pt.z);
    spot.material.opacity=i===3?.6/clearance:clamp(1.21-(pt.y-ground),0,.92);
  });
}
