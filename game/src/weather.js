const thermals=[{x:65,d:463,r:87},{x:-58,d:1165,r:105},{x:55,d:1810,r:114}];
function sampleWind(){
  const t=f.time,d=f.d;
  const gust=Math.sin(t*1.7+d*.003)+.5*Math.sin(t*3.1);
  const storm=route().weather==='storm';
  const shear=Math.tanh(Math.sin(d*.008)*3);
  f.windX=airframe.drift*(storm?6.8+1.7*gust+1.6*shear:route().weather==='night'?-2.8+gust:1.25+.55*gust);
  f.windD=(storm?2.6:.75)*Math.cos(t*.52);
  f.lift=0;
  for(const zone of thermals){
    const weight=1-((f.x-zone.x)**2+(d-zone.d)**2)/zone.r**2;
    f.lift+=Math.max(0,weight)*(endless()?Math.min(14,6+f.sector*.6):route().job==='relay'?11:storm?4:1.8);
  }
}
const twilightSky=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{flash:{value:0},rain:{value:0}},
  vertexShader:`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform float flash,rain;
  void main(){
    vec3 n=normalize(dir);
    float d=distance(n,normalize(vec3(.39,.23,-1.)));
    vec3 horizon=mix(vec3(1.,.38,.32),vec3(.45,.51,.94),rain);
    vec3 color=mix(horizon,vec3(.048,.085,.286),smoothstep(-.06,.32,n.y));
    color+=vec3(.07,.19,.42)*exp(-4.*d);
    vec2 st=n.xy*490.;
    float star=fract(sin(dot(floor(st),vec2(27.41,97.3)))*4521.8);
    color+=step(.992,star)*(1.-smoothstep(.08,.46,length(fract(st)-.5)))*(1.-rain)*smoothstep(.08,.3,n.y);
    color+=vec3(.73,.87,1.)*(1.-smoothstep(.029,.032,d))*(1.-.88*rain);
    float bloom=exp(-5.3*distance(n,normalize(vec3(-.39,.33,-1.))));
    gl_FragColor=vec4(color+(flash*.55+bloom*rain*(.42+flash*2.))*vec3(.42,.51,.78),1.);
  }`
});
const daylightSky=sky.material;
const ambient=scene.children.find(o=>o.isHemisphereLight);
const terrainSurfaces=scene.children.filter(o=>o.isMesh && (o.material.vertexColors || o.material.color?.getHex()===0xc05a34 || o.material.color?.getHex()===0xe27b41));
const terrainColors=terrainSurfaces.map(o=>o.material.color.clone());
const droplets=new Float32Array(6*950),rainGeometry=new T.BufferGeometry();
rainGeometry.setAttribute('position',new T.BufferAttribute(droplets,3));
const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0xc9ecff,opacity:.42,transparent:true,depthWrite:false}));
rain.frustumCulled=false;
camera.add(rain);
const seeds=Array.from({length:950},()=>[rand(),rand(),rand()]);
function driveRain(t){
  const lean=f.windX*.011;
  seeds.forEach(([x,y,z],i)=>{
    const depth=4+z*55,j=i*6;
    const a=((x+t*.13)%1-.5)*2.2,b=.62-((y+t*(.57+z*.4))%1)*1.24;
    droplets[j]=a*depth;droplets[j+1]=b*depth;droplets[j+2]=-depth;
    droplets[j+3]=(a+lean*.31)*depth;droplets[j+4]=(b-.048)*depth;droplets[j+5]=-depth;
  });
  rainGeometry.attributes.position.needsUpdate=true;
}
const beaconPivot=new T.Group();control.add(beaconPivot);beaconPivot.position.y=32;
const searchBeam=mesh(beaconPivot,new T.ConeGeometry(40,280,48,1,true),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying float v;varying vec3 N,E;
  void main(){v=uv.y;N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);
    E=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying float v;varying vec3 N,E;
  void main(){
    float core=abs(dot(normalize(N),normalize(E)));
    float falloff=pow(core,3.2)*smoothstep(0.,.42,v)*pow(v,.72);
    gl_FragColor=vec4(.48,.8,1.,.74*falloff);
  }`
}),118,75,0);
searchBeam.rotation.z=2.137;
glow(beaconPivot,0,0,0,29,0x81e5ff);
const strobes=Array.from({length:8},(_,i)=>glow(fieldLights,0,95.5,-2659+i*12,15,0x8bf7ff));
const lightning=new T.Group();scene.add(lightning);
const electric=canvasMap(128,16,c=>{
  const gradient=c.createLinearGradient(0,0,128,0);
  for(let i=0;i<=64;i++){
    const d=Math.abs(i/32-1);
    gradient.addColorStop(i/64,'rgba(55,113,255,'+Math.exp(-5*d)+')');
  }
  c.fillStyle=gradient;c.fillRect(0,0,128,16);
});
const corona=new T.MeshBasicMaterial({map:electric,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,fog:false,side:T.DoubleSide});
const boltCore=flat(0xedffff);boltCore.fog=false;
function branchBolt(start,n,dx,dy,width,depth){
  let v=start;
  for(let j=0;j<n;j++){
    const x=dx+(rand()-.5)*dy*2.5,y=-dy*(.54+rand());
    const end=[v[0]+x,v[1]+y,v[2]];
    const r=width*(1-j/n*.61);
    rod(lightning,v,end,r,boltCore);
    const band=mesh(lightning,new T.PlaneGeometry(34*r,Math.hypot(x,y)+.6),corona,v[0]+x/2,v[1]+y/2,v[2]+.5);
    band.rotation.z=Math.atan2(-x,y);
    glow(lightning,...v,r*36,0x3661ff).material.opacity=.38;
    if(depth&&j%7===3)branchBolt(v,depth===2?13:6,(j%2===0?-1:1)*dy*.9,dy*.64,width*.49,depth-1);
    v=end;
  }
}
branchBolt([-96,145,-296],39,-.36,4.7,.77,2);
glow(lightning,-107,91,-300,224,0x4979ff).material.opacity=.73;
let lastThunder=-1;
function paintWeather(t){
  const dark=route().weather!=='sunset',storm=route().weather==='storm';
  const gameTime=f.mode==='title'?t:f.time;
  const period=route().slot===4?6.47:6.2;
  const cycle=Math.floor(gameTime/period),age=gameTime-cycle*period;
  const flash=storm?Math.max(0,1-age*5,.54-Math.abs(age-.45)*4):0;
  if(storm && f.mode==='flight' && age>.9 && lastThunder!==cycle){
    lastThunder=cycle;soundCue('thunder');
  }
  sky.material=dark?twilightSky:daylightSky;
  twilightSky.uniforms.flash.value=flash;
  twilightSky.uniforms.rain.value=storm?1:0;
  lightning.visible=storm && age<.73;lightning.position.copy(camera.position);
  rain.visible=storm;if(storm)driveRain(t);
  beaconPivot.visible=dark;beaconPivot.rotation.y=tau*gameTime/9.3-1.4;
  strobes.forEach((o,i)=>{o.visible=dark && (i+t*9)%8<1.3});
  rays.visible=!dark && f.d<2510;
  clouds.children.forEach((o,i)=>{
    o.material.color.setHex(dark?storm?0x414779:0x7566a1:0xffffff);
    o.material.opacity=storm?.91:dark?.45:.82;
    if(!o.userData.home)o.userData.home=o.position.clone();
    o.position.y=o.userData.home.y*(storm?.58:1);
    o.position.x=o.userData.home.x+Math.sin(t*.035+i)*(storm?98:9);
    if(storm&&o.position.y>0){
      const range=Math.abs(o.position.x/Math.abs(o.position.z)+.36);
      o.material.color.lerp(new T.Color(0xb3eaff),flash*Math.exp(-range*5));
    }
  });
  scene.fog.color.setHex(storm?0x425bbc:dark?0x664c96:0xffb27a);
  scene.fog.density=storm?.00198+.00018*Math.sin(t*.47):dark?.00155:.00135;
  scene.fog.color.lerp(new T.Color(0xc9ecff),flash*.28);
  if(endless()){
    const edge=f.d<0?clamp(-f.d/190,0,1):clamp((f.d-2050)/160,0,1);
    scene.fog.density+=.004*edge;
  }
  sun.color.setHex(dark?0xabcaff:0xffeac3);sun.intensity=dark?1.68+flash*3:2.55;
  ambient.color.setHex(dark?0xb6c9ff:0xfff3ed);
  rimLight.value=storm?.62+flash*.46:dark?.21:0;
  ambient.groundColor.setHex(storm?0x6179be:dark?0x5940a1:0xff9f81);
  ambient.intensity=storm?1.61+flash:dark?1.21:1.76;
  terrainSurfaces.forEach((o,i)=>{
    o.material.color.copy(terrainColors[i]);
    if(dark)o.material.color.multiply(new T.Color(storm?0x4e92f2:0x8763db)).multiplyScalar(.86+flash);
    if(storm)o.material.color.addScalar(.074);
  });
  riverNight.value=dark?1:0;
}
