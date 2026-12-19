const renderer=new T.WebGLRenderer({canvas:document.querySelector('#scene'),antialias:true,alpha:false});
const rings=gates.map(g=>{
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
for(const side of [-1,1]){
  const geom=new T.BufferGeometry();
  const verts=new T.BufferAttribute(new Float32Array(144*3),3);
  geom.setAttribute('position',verts);
  const material=new T.MeshBasicMaterial({color:0xfff8e9,transparent:true,opacity:.68,side:T.DoubleSide,depthWrite:false});
  const ribbon=mesh(scene,geom,material);ribbon.frustumCulled=false;
  smoke.push({ribbon,verts,side,history:[]});
}
function drawSmoke(t,show){
  for(const {ribbon,side,verts,history} of smoke){
    ribbon.visible=show;
    const tip=plane.localToWorld(new V(side*6.65,1.47,-.95));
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
        const width=s*(.084+k*.011);
        verts.setXYZ(i*6+j,p.x+cross.x*width,p.y+cross.y*width+Math.sin(k*.3+t*3)*k*.004,p.z+cross.z*width);
      }
    }
    verts.needsUpdate=true;
  }
}
const shadow=mesh(scene,new T.PlaneGeometry(17,12),new T.MeshBasicMaterial({map:halo,color:0x170d25,depthWrite:false,transparent:true}));
shadow.rotation.x=-pi/2;
function renderWorld(t){
  const title=f.mode==='title',parked=f.mode==='won',inside=f.cockpit;
  plane.position.set(f.x,f.y,-f.d);
  plane.rotation.set(f.pitch,-f.yaw,-f.bank,'YXZ');
  plane.visible=!inside;cockpit.visible=inside;
  prop.rotation.z=t*(parked?0:38+f.throttle*64);
  ailerons.forEach(({flap,s})=>flap.rotation.x=-s*f.bank*.58);
  tips.forEach(o=>o.material.opacity=.92+.08*Math.cos(t*6));
  shadow.visible=mesaEdge(f.x,f.d);
  shadow.position.set(f.x,94.045,-f.d);
  shadow.material.opacity=clamp(1-(f.y-96)*.04,0,.95);
  rings.forEach(({ring,arrows},i)=>{
    ring.visible=!title && i>=f.count && i<=f.count+1;
    arrows.scale.setScalar(.97+.055*Math.sin(t*5));
    arrows.visible=i===f.count;
  });
  const forward=new V(Math.sin(f.yaw),0,-Math.cos(f.yaw));
  const right=new V(Math.cos(f.yaw),0,Math.sin(f.yaw));
  camera.position.copy(plane.position);
  if(title || parked){
    camera.position.add(new V(parked?-8:-4.2,parked?3.9:4.3,parked?-12:14.5));
    camera.lookAt(plane.position);
    camera.rotateY(.23);camera.rotateX(title?.13:.095);
  }else if(inside){
    camera.position.y+=1.12;
    camera.rotation.set(f.pitch-.045,-f.yaw,-f.bank*.83,'YXZ');
    drawPanel();
  }else{
    camera.position.addScaledVector(forward,-17).addScaledVector(right,-f.bank*1.8);
    camera.position.y+=5.53-f.pitch*10;
    camera.rotation.set(f.pitch*.67-.129,-f.yaw-f.bank*.059,-f.bank*.12,'YXZ');
  }
  sky.position.copy(camera.position);
  clouds.position.copy(camera.position);clouds.position.x+=Math.sin(t*.025)*65;
  drawSmoke(t,!inside && !parked && f.mode!=='taxi');
  renderer.render(scene,camera);
}
