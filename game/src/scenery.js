const T=THREE, V=T.Vector3, pi=Math.PI, tau=pi*2;
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xffb27a,.00135);
const camera=new T.PerspectiveCamera(57,16/9,.07,4400);
scene.add(camera);
const sun=new T.DirectionalLight(0xffeac3,2.55);
sun.position.set(450,460,-320);
scene.add(sun,new T.HemisphereLight(0xfff3ed,0xff9f81,1.76));
let seed=795;
function rand(){seed=(1664525*seed+1013904223)>>>0; return seed/4294967296}
function canvasMap(w,h,draw){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return map;
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,material.isMaterial?material:new T.MeshPhongMaterial({color:material}));
  obj.position.set(x,y,z);parent.add(obj);return obj;
}
function flat(color){return new T.MeshBasicMaterial({color})}
function box(p,x,y,z,w,h,l,m){return mesh(p,new T.BoxGeometry(w,h,l),m,x,y,z)}
function ball(p,x,y,z,w,h,l,m){
  const obj=mesh(p,new T.SphereGeometry(1,24,16),m,x,y,z);
  obj.scale.set(w,h,l);return obj;
}
function rod(p,a,b,r,m){
  const u=new V(...a),v=new V(...b),n=v.clone().sub(u);
  const obj=mesh(p,new T.CylinderGeometry(r,r,n.length(),10),m);
  obj.position.lerpVectors(u,v,.5);
  obj.quaternion.setFromUnitVectors(new V(0,1,0),n.normalize());
  return obj;
}
const halo=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.18,'#ffffffbe');g.addColorStop(.48,'#ffffff44');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(0,0,128,128);
});
function glow(parent,x,y,z,size,color){
  const o=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));
  o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);return o;
}
const sky=mesh(scene,new T.SphereGeometry(3400,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;
    void main(){
      vec3 n=normalize(dir);
      float d=distance(n,normalize(vec3(.055,.174,-1.)));
      vec3 col=mix(vec3(1.,.55,.33),vec3(1.,.73,.38),smoothstep(-.08,.15,n.y));
      col=mix(col,vec3(.20,.50,.76),smoothstep(.13,.54,n.y));
      col+=vec3(.32,.21,.075)*exp(-3.*d)+vec3(.23,.28,.44)*exp(-12.*d);
      gl_FragColor=vec4(mix(col,vec3(1.,1.,.89),1.-smoothstep(.056,.059,d)),1.);
    }`
}));
sky.renderOrder=-5;
const clouds=new T.Group();scene.add(clouds);
function cloudTexture(){
  return canvasMap(512,192,c=>{
    c.filter='blur(3px)';
    for(let i=0;i<45;i++){
      const x=60+rand()*390, y=129-rand()*45*Math.sin(pi*x/512), r=12+rand()*Math.min(x,512-x,120)*.49;
      const g=c.createLinearGradient(x,y-r,x,y+r*.6);
      g.addColorStop(0,'#ffffee');g.addColorStop(.3,'#fff2d3');g.addColorStop(1,'#efa687');
      c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.75,0,0,tau);c.fill();
    }
  });
}
const cloudMaps=Array.from({length:6},cloudTexture);
for(let i=0;i<40;i++){
  const cloud=new T.Sprite(new T.SpriteMaterial({map:cloudMaps[i%6],fog:false,opacity:.82,depthWrite:false}));
  cloud.position.set(rand()*3000-1500,168+rand()*460,-800-rand()*900);
  if(Math.abs(cloud.position.x)<275) cloud.position.y+=180;
  const width=130+rand()*490;
  cloud.scale.set(width,width*(.13+rand()*.19),1);
  clouds.add(cloud);
}

// Bake the strata, talus and pine silhouettes into a single coloured mesh.
const positions=[],colours=[];
function tri(a,b,c,color,k=1){
  positions.push(...a,...b,...c);
  const rgb=new T.Color(color).multiplyScalar(k);
  for(let j=0;j<3;j++) colours.push(rgb.r,rgb.g,rgb.b);
}
function quad(a,b,c,d,color,k=1){tri(a,b,c,color,k);tri(c,d,a,color,k)}
const strata=[0x773743,0xb54a31,0xe37940,0x9f3831,0xc6512b,0xe6773e,0x942f29,0xc24225,0xff9e50,0xeb6737,0xffb65b];
const heights=[0,.19,.26,.29,.47,.51,.55,.74,.80,.84,.975,1];
const ledges=[0,12,16,13,19,24,21,26,30,28,31,33];
function cliffs(base,loop){
  const rows=heights.map((h,j)=>base.map(({x,z,y,dx,dz},i)=>{
    const r=ledges[j]+rand()*2;
    return [x+dx*r,y*h+Math.sin(i*.74+j*.18)*2,z+dz*r];
  }));
  for(let i=0;i<base.length-(loop?0:1);i++){
    const n=(i+1)%base.length;
    const [a,,b]=rows[0][i], [u,,v]=rows[0][n];
    const light=.49+.65*Math.max(0,((v-b)*.85+(u-a)*.5)/Math.hypot(v-b,u-a));
    for(let j=0;j<strata.length;j++){
      const r=rows[j],s=rows[j+1];
      const shade=light*(.57+.49*heights[j]+rand()*.18);
      if(j===3||j===6||j===9){
        const p=r[i],q=r[n],v=s[i],w=s[n];
        const a=.12+.22*Math.sin(i*1.6);
        const edge=(start,end,h)=>start.map((u,k)=>mix(u,end[k],h));
        const u=edge(p,v,.5+a),b=edge(q,w,.54+a),c=edge(q,w,.61+a),d=edge(p,v,.57+a);
        quad(p,q,b,u,strata[j],shade);
        quad(u,b,c,d,strata[j+1],light*.66);
        quad(d,c,w,v,strata[j],shade);
      }else quad(r[i],r[n],s[n],s[i],strata[j],shade);
    }
  }
  return rows.at(-1);
}
function butte(x,z,w,l,y,steps=19){
  const rim=cliffs(Array.from({length:steps},(_,i)=>{
    const a=-tau*i/steps, dx=Math.cos(a),dz=Math.sin(a), r=.92+rand()*.16;
    return {x:x+dx*(w*r+34),z:z+dz*(l*r+34),y:y+rand()*3,dx:-dx,dz:-dz};
  }),true);
  rim.forEach((p,i)=>tri(p,rim[(i+1)%steps],[x,y,z],0xfa8944,.85+rand()*.23));
}
function pine(x,y,z,h){
  tri([x-h*.23,y+.1,z],[x+h*.23,y+.1,z],[x-h*.96,y+.14,z+h*.68],0x863727);
  for(let j=0;j<3;j++){
    const q=y+j*h*.23,r=(.26-j*.04)*h;
    for(let i=0;i<5;i++){
      const a=tau*i/5,b=tau*(i+1)/5;
      tri([x+Math.cos(a)*r,q,z+Math.sin(a)*r],[x,q+h*.55,z],[x+Math.cos(b)*r,q,z+Math.sin(b)*r],i<2?0x224541:0x777533);
    }
  }
}
function sandstone(x,z,w,h){
  const tip=[x-w*.2,h,z],rim=[],crown=[];
  for(let j=0;j<7;j++){
    const a=tau*j/7, r=w*(.7+rand()*.45);
    const u=r*Math.cos(a),v=r*Math.sin(a);
    rim.push([x+u,-.92,z+v]);
    crown.push([x+u*.48-w*.14,h*(.8+.15*Math.cos(a)),z+v*.51]);
  }
  for(let j=0;j<7;j++){
    const n=(j+1)%7;
    quad(rim[j],rim[n],crown[n],crown[j],0xbc4930,.43+Math.max(.1,Math.cos(j*.9))*.78);
    tri(crown[j],crown[n],tip,0xe5753e,.89+Math.sin(j)*.17);
  }
}
for(const side of [-1,1]){
  const edge=[];
  for(let d=-450;d<4300;d+=18){
    const x=wall(d,side)+side*rand()*18;
    const y=68+Math.sin(d*.013+side)*24+Math.round(Math.cos(d*.008+side)*2)*15+rand()*5;
    edge.push({x,z:-d,y,dx:side,dz:0});
    if(d%90===0 || rand()<.12) butte(x+side*145,-d,24+rand()*95,34+rand()*90,135+rand()*180);
    if(rand()<.09) butte(x+side*61,-d,9+rand()*16,16,110+rand()*110,11);
    if(rand()<.18) butte(x+side*(350+rand()*500),-d,80+rand()*200,120+rand()*90,160+rand()*300);
  }
  if(side<0) edge.reverse();
  const top=cliffs(edge,false);
  top.slice(1).forEach((a,i)=>{
    const b=top[i], c=[a[0]+side*550,70,a[2]], e=[b[0]+side*550,70,b[2]];
    quad(a,b,e,c,0xe87a39,.87+rand()*.2);
    if(rand()<.37) for(let j=0;j<5;j++) pine(a[0]+side*rand()*25,a[1]-2,a[2]+rand()*11,5+rand()*10);
  });
}
box(scene,0,-3,-1700,3600,4,5000,flat(0xc05a34));
const stream=[],flowUV=[];
function bank(d,s){
  const basin=s>0?29*Math.exp(-(((d-1001)/30)**2)):0;
  return river(d)+s*(48+6*Math.cos(d*.016)+2.6*Math.sin(d*.113+s)+Math.cos(d*.37))+basin;
}
for(let d=-400;d<4000;d+=8){
  const z=-d,x=river(d),u=river(d+8);
  for(const [k,s] of [[0,-1],[8,-1],[0,1],[0,1],[8,-1],[8,1]]){
    stream.push(bank(d+k,s),0,z-k);flowUV.push(s,d+k);
  }
  for(const side of [-1,1]){
    const p=bank(d,side),q=bank(d+8,side);
    const beach=(k,a)=>[a+side*(6+3*Math.sin(k*.074)),.48,-k];
    quad([p,0,z],[q,0,z-8],beach(d+8,q),beach(d,p),0xd88d56,.78+.3*rand());
    quad(beach(d,p),beach(d+8,q),[q+side*18,-.92,z-8],[p+side*18,-.92,z],0xd5753d,.8+.23*rand());
    for(let i=0;i<4;i++){
      const a=p+side*(rand()*14-3),b=z-rand()*8,r=.7+rand()*3;
      sandstone(a,b,r,r*.78);
      quad([a-r,.52,b-r],[a+r,.52,b],[a-r,.52,b+r],[a-1.8*r,.52,b+r*.87],0x924934);
    }
    if(rand()<.6) pine(p+side*(18+rand()*35),0,z,5+rand()*11);
  }
}
for(let d=-100;d<3400;d+=6){
  for(const s of [-1,1]){
    const x=river(d),r=wall(d,s);
    sandstone(r-s*rand()*17,-d,13+rand()*24,3+rand()*22);
    sandstone(x+s*(80+rand()*58),-d,2+rand()*11,1+rand()*5);
    sandstone(x+s*(56+rand()*12),-d,1+rand()*4,1+rand()*2);
    if(rand()<.5) pine(x+s*(62+rand()*24),1,-d,4+rand()*9);
  }
}
const mesa=[];
for(const side of [-1,1]) for(let j=0;j<=24;j++){
  mesa.push({x:side*(96+rand()*8),z:-(side<0?2640+j*21:3144-j*21),y:91,dx:-side,dz:0});
}
cliffs(mesa,true);
box(scene,0,90,-2892,150,7,504,flat(0xe27b41));
for(let i=0;i<65;i++) pine((i%2?1:-1)*(43+rand()*27),93,-2650-rand()*470,6+rand()*10);
// A projecting shoulder feeds the cataract. Keep the downstream terrain seed.
const downstreamSeed=seed;
butte(84,-1045,69,14,107,24);
for(let i=0;i<12;i++)pine(36+rand()*55,108,-1048+rand()*11,5+rand()*9);
seed=downstreamSeed;
const rocks=new T.BufferGeometry();
rocks.setAttribute('position',new T.Float32BufferAttribute(positions,3));
rocks.setAttribute('color',new T.Float32BufferAttribute(colours,3));
mesh(scene,rocks,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
const asphalt=canvasMap(1024,4096,c=>{
  c.scale(2,1);
  c.fillStyle='#393745';c.fillRect(0,0,512,4096);
  c.fillStyle='#fffbe0';
  for(const x of [10,496]) c.fillRect(x,0,6,4096);
  for(let i=0;i<22;i++) c.fillRect(248,i*158+65,16,90);
  for(let i=0;i<12;i++) c.fillRect(34+38*i,3840,25,206);
  c.font='900 206px Arial';c.textAlign='center';c.fillText('36',256,3770);
  for(const x of [68,390]) c.fillRect(x,2980,54,320);
  for(let i=0;i<104;i++){
    const y=1700+rand()*1780,x=256+(i%2?1:-1)*(12+rand()*73);
    const len=140+rand()*680;
    const fade=c.createLinearGradient(0,y,0,y-len);
    fade.addColorStop(0,'#130e1800');fade.addColorStop(.07,'#0b061239');fade.addColorStop(1,'#150e1700');
    c.strokeStyle=fade;c.lineWidth=1.5+rand()*3;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*7-3,y-len);c.stroke();
  }
  const grit=c.getImageData(0,0,1024,4096);
  for(let i=0;i<grit.data.length;i+=4){
    const v=(rand()-.5)*34;
    for(let j=0;j<3;j++)grit.data[i+j]+=v;
  }
  c.putImageData(grit,0,0);
});
asphalt.anisotropy=8;
mesh(scene,new T.PlaneGeometry(46,430),new T.MeshBasicMaterial({map:asphalt}),0,94,-2895).rotation.x=-pi/2;
const fieldLights=new T.Group();scene.add(fieldLights);
function beacon(x,y,d,col,size){
  ball(fieldLights,x,y,-d,.46,.46,.46,flat(col));
  glow(fieldLights,x,y,-d,size,col);
}
for(const side of [-1,1]){
  for(let i=0;i<22;i++) beacon(side*23,94.6,2680+i*20,0xfff3bd,7);
  for(let i=0;i<6;i++) beacon(side*(2+i*3.5),94.6,2680,0x31ffae,7);
}
for(let j=0;j<8;j++){
  const d=2659-12*j;
  rod(scene,[0,0,-d],[0,93,-d],.6,0x473744);
  box(scene,0,93,-d,14,.65,.65,0x504353);
  for(let i=-2;i<=2;i++) beacon(i*3,94,d,0xffae2d,7);
}
