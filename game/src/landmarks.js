// The river mesh follows both independently eroded banks.
const channel=new T.BufferGeometry();
channel.setAttribute('position',new T.Float32BufferAttribute(stream,3));
channel.setAttribute('uv',new T.Float32BufferAttribute(flowUV,2));
const waterTime={value:0},riverNight={value:0};
mesh(scene,channel,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{time:waterTime,night:riverNight},
  vertexShader:`varying vec3 world;varying float edge;
  void main(){
    world=position;edge=uv.x;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec3 world;varying float edge;uniform float time,night;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main(){
    vec3 view=normalize(world-cameraPosition);
    vec2 uv=world.xz;
    float swell=noise(uv*vec2(.067,.21)+vec2(0.,time*.5));
    float ripple=noise(uv*vec2(.34,1.35)+vec2(time*.36,time*.94+swell*2.));
    float shore=smoothstep(.67,1.,abs(edge)+swell*.15);
    vec3 tint=mix(vec3(.015,.34,.52),vec3(.06,.71,.75),swell*.44+shore*.66+ripple*.26);
    float sunline=view.x+.055*view.z;
    float band=exp(-14.*sunline*sunline)*smoothstep(.17,.72,-view.z);
    float shine=smoothstep(.605,.87,ripple*.84+swell*.22)/(1.+fwidth(uv.y)*.39);
    float glint=band*(.105+.125*swell+shine*1.94);
    tint=mix(tint,vec3(1.,.64,.21),min(.93,glint));
    tint+=vec3(1.,.87,.54)*shine*(band+.12);
    tint*=1.-.28*exp(-.0016*pow(abs(uv.y+1064.),2.));
    tint*=1.-.44*smoothstep(.93,1.,abs(edge));
    float pool=length((world.xz+vec2(24.,1001.))*vec2(.72,1.));
    float wash=smoothstep(.47,.94,ripple+.19*sin(pool*.87-time*5.));
    tint=mix(tint,vec3(.81,1.,1.),(1.-smoothstep(8.,40.,pool))*(.24+.74*wash));
    float haze=1.-exp(-dot(world-cameraPosition,world-cameraPosition)*.0000019);
    tint=mix(tint,tint.bgr*vec3(.21,.49,.65)+vec3(.02,.07,.25),night);
    gl_FragColor=vec4(mix(tint,mix(vec3(1.,.7,.48),vec3(.3,.35,.63),night),haze),1.);
  }`
}));

// Sandstone arch with a wind-scoured soffit and uneven strata on both faces.
const stoneStart=positions.length;
function buildArch(){
  let prev;
  for(let i=0;i<=40;i++){
    const a=pi*i/40,ca=Math.cos(a),sa=Math.sin(a);
    const x=-91+ca*89+6*Math.sin(5*a),y=136*sa+4*Math.sin(a*7)+rand()*4;
    const thickness=32+13*Math.cos(a*2)+6*Math.sin(a*5)+rand()*7;
    const depth=18+10*ca*ca+rand()*9;
    const ring=[[0,-.8],[0,.76],[.13,1],[.31,.96],[.42,1.04],[.77,1],[.85,1.05],[1,.75],[1,-.8],[.65,-1],[.18,-1],[0,-.8]]
      .map(([r,z])=>[x+ca*r*thickness,y+sa*r*thickness,-1090+depth*z+4*Math.sin(a*5)]);
    if(prev) for(let j=0;j<ring.length-1;j++){
      const tone=[0x572137,0x94332b,0xac432a,0xc05131,0xc6512c,0xcb5531,0xda6537,0xffad59,0xdc6234,0xbb432f,0xaa452e][j];
      quad(prev[j],ring[j],ring[j+1],prev[j+1],tone,.87-.24*ca+rand()*.27);
    }
    prev=ring;
  }
  for(const s of [-1,1]){
    butte(-91+s*126,-1090,16,12,54,14);
    for(let j=0;j<12;j++) sandstone(-91+s*(99+rand()*48),-1044-rand()*38,9+rand()*14,9+rand()*26);
  }
}
buildArch();
const archMesh=new T.BufferGeometry();
archMesh.setAttribute('position',new T.Float32BufferAttribute(positions.slice(stoneStart),3));
archMesh.setAttribute('color',new T.Float32BufferAttribute(colours.slice(stoneStart),3));
const sandstoneLayers=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
sandstoneLayers.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 rockPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n rockPos=position;');
  shader.fragmentShader='varying vec3 rockPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float h=rockPos.y+2.2*sin(rockPos.x*.06)+.62*sin(rockPos.x*.22+rockPos.z*.09);
    float band=fract(h*.041);
    float seam=smoothstep(.65,.7,band)*(1.-smoothstep(.775,.8,band));
    diffuseColor.rgb*=.82+.15*smoothstep(.1,.7,band)+.04*sin(h*2.9);
    diffuseColor.rgb+=vec3(.21,.07,.018)*seam*(.5+.45*sin(h*.21));
    diffuseColor.rgb*=1.-.22*smoothstep(.82,.88,band);
  `);
};
mesh(scene,archMesh,sandstoneLayers);
function buildTrestle(){
  const bridge=new T.Group();scene.add(bridge);bridge.position.set(river(1620),0,-1620);
  const wood=0x783825,cable=0x292332;
  box(bridge,0,43,0,414,2,10,wood);
  for(const s of [-1,1]){
    for(const z of [-5,5]){
      box(bridge,s*109,43,z,4,86,4,wood);
      rod(bridge,[s*109,86,z],[s*202,44,z],.62,cable);
      for(let j=0;j<5;j++){
        rod(bridge,[s*109,17*j,-5],[s*109,17*j+17,5],.68,wood);
        rod(bridge,[s*109,17*j,5],[s*109,17*j+17,-5],.68,wood);
      }
    }
    box(bridge,s*109,84,0,5,4,17,0xb85423);
    for(let j=-10;j<10;j++){
      const x=j*10.9,z=s*5,level=k=>49+37*(k/10)**2;
      rod(bridge,[x,level(j),z],[x+10.9,level(j+1),z],.55,cable);
      rod(bridge,[x,43,z],[x,level(j),z],.25,cable);
      rod(bridge,[x,43,z],[x+5.45,36,z],.66,wood);
      rod(bridge,[x+5.45,36,z],[x+10.9,43,z],.66,wood);
    }
    box(bridge,0,36,s*5,222,1.3,1.3,wood);
  }
  return bridge;
}
const crossing=buildTrestle();
// Bend a continuous sheet over the lip, then stretch the foam in free fall.
const cascade=new T.PlaneGeometry(1,1,30,36);
for(let i=0;i<cascade.attributes.position.count;i++){
  const a=cascade.attributes.uv.getX(i)-.5,u=1-cascade.attributes.uv.getY(i);
  cascade.attributes.position.setXYZ(i,24-47*u+a*(26+9*u),110-110*u*u,-1045-a*15+58*u-14*u*u);
}
const falls=mesh(scene,cascade,new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:waterTime,night:riverNight},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float time,night;
  void main(){
    float y=st.y+time*.44,x=st.x+.014*sin(31.*y+st.x*17.)+.013*sin(st.y*12.+time);
    float line=sin(131.*x+sin(y*9.))*.09+sin(48.*x+sin(y*15.))*.16+sin(353.*x+y*14.)*.05;
    float foam=smoothstep(.14,.9,.57+line+.14*sin(41.*y+sin(37.*x))+.15*pow(1.-st.y,3.));
    float edge=smoothstep(.0,.16,min(x,1.-x)+.08*line);
    vec3 col=mix(vec3(.24,.65,.78),vec3(1.,1.,.98),foam);
    gl_FragColor=vec4(col*mix(vec3(1.),vec3(.41,.61,.96),night),edge*(.68+.32*foam));
  }`
}));
const foamCloud=Array.from({length:44},()=>{
  const mist=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false}));
  scene.add(mist);return mist;
});
function cascadeMist(t){
  falls.visible=Math.abs(f.d-1020)<880;
  foamCloud.forEach((o,i)=>{
    o.visible=falls.visible;if(!o.visible)return;
    const u=(t*.49+i*.618)%1;
    o.position.set(-27-6*u+16*Math.cos(i),2+u*u*36,-991+Math.sin(i*4)*10+u*10);
    o.scale.setScalar(15+u*21);o.material.opacity=(1-u*u)*.64;
    if(i%4===0){
      o.position.set(-31-u*11,1,-1001+24*u+Math.sin(i)*9);
      o.scale.set(28+u*12,1.8,1);o.material.opacity=1-u;
    }
  });
}
const eagles=[[11,127,980],[4,137,1065],[87,155,1100],[-63,165,1190],[66,158,1810]].map(([x,y,d],i)=>{
  const bird=new T.Group(),ink=flat(0x321925);scene.add(bird);
  ball(bird,0,0,0,.54,.54,1.65,ink);
  ball(bird,0,.06,1.4,.83,.26,.73,ink);
  const wings=[-1,1].map(s=>{
    const wing=new T.Group();bird.add(wing);
    ball(wing,s*2.2,.46,0,2.64,.38,.97,ink).rotation.z=s*.23;
    for(let k=0;k<5;k++)ball(wing,s*(4.5-k*.16),.84,.37*k-.52,1.54,.16,.24,ink).rotation.y=-s*(k-1)*.18;
    return wing;
  });
  return t=>{
    const a=t*.24+i*2.1+(i===2?.91:0);
    bird.position.set(x+Math.cos(a)*29,y+Math.sin(a*2)*4,-d+Math.sin(a)*26);
    bird.rotation.set(0,-a,.24*Math.sin(a),'YXZ');
    wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.18+.18*Math.sin(t*2.5+i)));
  };
});
// A thin plane of sunlit dust in front of the far cliffs, behind nearby objects.
const rays=mesh(scene,new T.PlaneGeometry(710,425),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:waterTime},
  vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float time;
    void main(){
      vec2 v=vec2((st.x-.5)*1.67,st.y-.82);
      float a=atan(-v.x,-v.y)+.015*sin(time*.27);
      float b=pow(max(.0,cos(19.*a+sin(7.*a))),6.);
      float fade=(1.-smoothstep(.08,.8,length(v)))*smoothstep(.0,.18,st.y);
      float shafts=(.043+.10*b+.035*cos(11.*a))*smoothstep(0.,.4,a)*(1.-smoothstep(1.12,1.45,a));
      gl_FragColor=vec4(1.,.73,.36,fade*(shafts+.14*exp(-6.*length(v))));
    }`
}));
const gusts=new T.Group();scene.add(gusts);
for(let i=0;i<46;i++){
  const streak=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffebc2,opacity:.25,depthWrite:false,transparent:true}));
  streak.scale.set(10+rand()*14,.18+rand()*.26,1);
  gusts.add(streak);
}
const air=new T.Group();scene.add(air);
for(let i=0;i<120;i++){
  const wisp=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,opacity:.19,color:0xffd594,depthWrite:false,blending:T.AdditiveBlending}));
  wisp.position.set((i%2?1:-1)*(74+rand()*64),rand()*100,rand()*620);
  wisp.scale.set(6+rand()*18,36+rand()*54,1);air.add(wisp);
}
function animateCanyon(t){
  waterTime.value=t;
  cascadeMist(t);eagles.forEach(orbit=>orbit(t));
  rays.position.copy(camera.position).add(new V(9,-108,-163));
  rays.visible=f.d<2510;
  gusts.visible=f.d<2540 && f.y<119;
  if(gusts.visible)gusts.children.forEach((p,i)=>{
    const u=(i*.613+t*.14)%1,d=f.d+u*223;
    p.position.set(river(d)+((i*31+t*16)%110)-55,3+(i%13)*1.1+Math.sin(i+t),-d);
    p.material.opacity=.46*Math.sin(u*pi)*clamp((119-f.y)/65,0,1);
  });
  crossing.visible=Math.abs(f.d-1620)<850;
  air.visible=f.d<2500;
  if(!air.visible)return;
  air.children.forEach((p,i)=>{
    const h=(t*.092+i*.718)%1;
    const d=620*Math.ceil((f.d-40-i*5.1)/620)+i*5.1;
    p.position.z=-d;
    p.position.y=h*65;
    p.position.x=river(d)+(i%2?1:-1)*(91+28*Math.cos(i*5)+h*17);
    p.material.opacity=.095*Math.sin(pi*h);
  });
}
