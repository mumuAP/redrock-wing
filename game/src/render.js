const renderer=new T.WebGLRenderer({canvas:document.querySelector('#scene'),antialias:true,alpha:false});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
plane.traverse(part=>{if(part.isMesh && !part.material.transparent)part.castShadow=true});
const rimLight={value:0};
plane.traverse(part=>{
  if(!part.material?.isMeshPhongMaterial)return;
  part.material.onBeforeCompile=shader=>{
    shader.uniforms.rimLight=rimLight;
    shader.fragmentShader='uniform float rimLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
      outgoingLight+=vec3(.31,.74,1.)*rim*rimLight;
      #include <opaque_fragment>`);
  };
});
const rings=sunsetGates.slice(0,2).map(g=>{
  const ring=new T.Group();ring.position.set(g.x,g.y,-g.d);scene.add(ring);
  for(const [r,t,color] of [[22,1.18,0xf58313],[22,.69,0xffeb39],[22,.31,0xffffc5]]){
    mesh(ring,new T.TorusGeometry(r,t,10,88),flat(color),0,0,t===1.18?0:t===.69?.8:1.28);
  }
  for(let i=0;i<32;i++){
    const a=i*pi/16;
    glow(ring,22*Math.cos(a),22*Math.sin(a),1.4,12,0xff8505).material.opacity=.73;
  }
  const arrows=new T.Group();ring.add(arrows);
  for(let j=0;j<4;j++){
    const holder=new T.Group();arrows.add(holder);holder.rotation.z=j*pi/2;
    for(const s of [-1,1]){
      const bar=box(holder,s*1.48,18,1.4,3.95,1.28,.54,flat(0xfff694));
      bar.rotation.z=s*.66;
    }
  }
  return {ring,arrows};
});
const smoke=[];
const mist=canvasMap(128,256,c=>{
  const g=c.createLinearGradient(0,0,128,0);
  for(let i=0;i<=32;i++) g.addColorStop(i/32,'rgba(255,255,255,'+Math.pow(Math.sin(i*pi/32),2.7)+')');
  c.fillStyle=g;c.fillRect(0,0,128,256);
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(0,0,0,256);
  fade.addColorStop(0,'#fff0');fade.addColorStop(.52,'#fff5');fade.addColorStop(1,'#fffe');
  c.fillStyle=fade;c.fillRect(0,0,128,256);
});
for(const side of [-1,1]){
  const geom=new T.BufferGeometry();
  const verts=new T.BufferAttribute(new Float32Array(144*3),3);
  geom.setAttribute('position',verts);
  const uv=[];
  for(let i=0;i<24;i++)uv.push(0,i/24,0,(i+1)/24,1,i/24,1,i/24,0,(i+1)/24,1,(i+1)/24);
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const material=new T.MeshBasicMaterial({map:mist,color:0xfffaec,transparent:true,opacity:.89,side:T.DoubleSide,depthWrite:false});
  const ribbon=mesh(scene,geom,material);ribbon.frustumCulled=false;
  smoke.push({ribbon,verts,side,history:[]});
}
function drawSmoke(t,show){
  for(const {ribbon,side,verts,history} of smoke){
    ribbon.visible=show;
    const tip=plane.localToWorld(new V(side*airframe.span,airframe.tip,[-.95,.29,-.36][craftIndex]));
    if(!show || history[0]?.distanceTo(tip)>9) history.length=0;
    if(!show) continue;
    if(!history.length || history[0].distanceTo(tip)>.48) history.unshift(tip);
    if(f.mode==='title') history.length=1;
    if(history.length>24) history.pop();
    // Interpolate the actual wingtip path. Continue astern beyond the oldest sample.
    const path=[tip,...history.slice(1)];
    const wake=new V(-Math.sin(f.yaw),0,Math.cos(f.yaw));
    if(path.length>1){
      const tangent=path.at(-1).clone().sub(path.at(-2)).normalize();
      wake.lerp(tangent,.4).normalize();
    }
    path.push(path.at(-1).clone().addScaledVector(wake,26));
    const points=new T.CatmullRomCurve3(path).getSpacedPoints(48);
    const normal=new V(1,0,0).applyQuaternion(camera.quaternion);
    const up=new V(0,1,0).applyQuaternion(camera.quaternion);
    const eye=camera.position.clone().sub(tip);
    const cross=new V().crossVectors(eye,wake).normalize();
    if(cross.dot(normal)<0) cross.negate();
    if(cross.lengthSq()<.1) cross.copy(up);
    for(let i=0;i<24;i++){
      const a=points[i],b=points[i+1];
      for(const [j,p,s] of [[0,a,-1],[1,b,-1],[2,a,1],[3,a,1],[4,b,-1],[5,b,1]]){
        const k=i+Number(p===b);
        const width=s*(.14+k*.021);
        verts.setXYZ(i*6+j,p.x+cross.x*width,p.y+cross.y*width+Math.sin(k*.3+t*3)*k*.004,p.z+cross.z*width);
      }
    }
    verts.needsUpdate=true;
  }
}
function renderWorld(t){
  const title=f.mode==='title',parked=f.mode==='won',inside=f.cockpit;
  plane.position.set(f.x,f.y,-f.d);
  plane.rotation.set(f.pitch,-f.yaw,-f.bank,'YXZ');
  plane.visible=!inside;cockpit.visible=inside;
  hangarModels.forEach((o,i)=>o.visible=i===craftIndex);
  wingTanks.forEach((o,i)=>{
    o.visible=loadout().includes(2);
    o.position.set((i?1:-1)*(airframe.span-.51),airframe.tip-.17,[-1.25,.29,-.36][craftIndex]);
  });
  cockpit.userData.roof.forEach(o=>o.visible=craftIndex!==1);
  cockpit.userData.nose.material.color.setHex([red,0x0fbfc5,0xffa612][craftIndex]);
  prop.rotation.z=t*(parked?0:38+f.throttle*64);
  outerDisc.visible=!parked;
  ailerons.forEach(({flap,s})=>flap.rotation.x=-s*f.bank*.58+f.flaps*.22);
  tips.forEach(o=>o.material.opacity=.92+.08*Math.cos(t*6));
  const settle=clamp(f.rollout/2.9,0,1);
  if(settle>0){
    plane.rotation.x+=.234*settle;
    plane.position.y=94+.43+1.57*Math.cos(plane.rotation.x)-1.48*Math.sin(plane.rotation.x);
  }
  rings.forEach(({ring,arrows},i)=>{
    const g=title?gates.find(o=>o.d>920):gateAhead(i);
    ring.visible=!!g && (i===0 || (!title && target().d-f.d<95));
    if(!ring.visible)return;
    ring.position.set(g.x,g.y,-g.d);
    const night=route().weather!=='sunset';
    ring.children[0].material.color.setHex(night?0x356bfa:0xf58313);
    ring.children[1].material.color.setHex(night?0x41f8ff:0xffeb39);
    ring.children.forEach(o=>{if(o.isSprite)o.material.color.setHex(night?0x1697ff:0xff8505)});
    arrows.scale.setScalar(.97+.055*Math.sin(t*5));
    arrows.visible=i===0&&!title;
  });
  const forward=new V(Math.sin(f.yaw),0,-Math.cos(f.yaw));
  const right=new V(Math.cos(f.yaw),0,Math.sin(f.yaw));
  camera.position.copy(plane.position);
  if(title || parked){
    camera.position.add(new V(parked?-8:3.3,parked?3.9:4.8,parked?-12:14.5));
    camera.lookAt(plane.position);
    camera.rotateY(title?.273:.23);camera.rotateX(title?.155:.13);
  }else if(inside){
    camera.position.y+=1.12;
    camera.rotation.set(f.pitch-.045,-f.yaw,-f.bank*.83,'YXZ');
    blurDisc.rotation.z=t*(14+f.throttle*18);
    drawPanel();
  }else{
    const payload=f.drops.at(-1);
    const age=payload?f.time-payload.start:10;
    const follow=clamp(age*3.2,0,1)*clamp((2.7-age)/1.45,0,1);
    const skim=route().job==='fire'?clamp((30-f.y)/14,0,1):0;
    const pullback=follow*(payload?.wet?10:7)+skim*9;
    camera.position.addScaledVector(forward,-17-pullback).addScaledVector(right,-f.bank*1.8);
    camera.position.y+=6.25-f.pitch*10+pullback*.38;
    camera.rotation.set(f.pitch*(.67-.53*follow)-.106-follow*(payload?.wet?.077:.052)-skim*.145,-f.yaw-f.bank*.059,-f.bank*.12,'YXZ');
  }
  sky.position.copy(camera.position);
  clouds.position.copy(camera.position);clouds.position.x+=Math.sin(t*.025)*65;
  drawSmoke(t,!inside && !parked && f.mode!=='taxi');
  animateCanyon(t);
  updateAirfield(t);
  paintWeather(t);
  animateMissions();
  renderer.render(scene,camera);
}
