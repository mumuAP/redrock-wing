const ivory=0xffebbd, red=0xc90e22, gold=0xffa015, iron=0x202237;
const plane=new T.Group();scene.add(plane);
const ailerons=[],tips=[];
const roundel=canvasMap(256,256,c=>{
  for(const [r,color] of [[126,'#fff2d1'],[109,'#ba1427'],[83,'#172a41']]){
    c.fillStyle=color;c.beginPath();c.arc(128,128,r,0,tau);c.fill();
  }
  c.fillStyle='white';c.textAlign='center';c.font='italic 900 110px Arial';c.fillText('07',122,167);
});
function decal(p,x,y,z,angle=0){
  const mark=mesh(p,new T.PlaneGeometry(1.27,1.27),new T.MeshBasicMaterial({map:roundel,transparent:true}),x,y,z);
  mark.rotation.x=-pi/2;mark.rotation.z=angle;
}
function buildBiplane(){
  const profile=[[.22,-3.55],[.69,-3.41],[.79,-3.18],[.79,-2.35],[.68,-.4],[.52,1.25],[.18,4.1],[.07,4.44]];
  const body=mesh(plane,new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),40),ivory);
  body.rotation.x=pi/2;
  for(const [z,r,l,m] of [[-3.1,.81,.63,red],[-2.72,.815,.1,gold],[-2.58,.814,.09,iron],[-3.45,.75,.09,iron]]){
    rod(plane,[0,0,z-l/2],[0,0,z+l/2],r,m);
  }
  ball(plane,0,0,-3.65,.35,.35,.47,red);
  for(const s of [-1,1]){
    rod(plane,[s*.67,.24,-2.42],[s*.15,.02,4.12],.105,red);
    rod(plane,[s*.67,.38,-2.42],[s*.15,.13,4.12],.044,gold);
    for(const [h,z,span] of [[1.39,-1.25,6.7],[-.45,-.66,6.15]]){
      const wing=ball(plane,s*span*.47,h,z,span*.55,.145,1.04,ivory);
      wing.rotation.z=s*.027;
      for(const [p,size,m] of [[.91,.112,red],[.756,.029,gold],[.69,.027,red]]){
        ball(plane,s*span*p,h+.065,z,span*size,.145,p>.8?.76:1,m);
      }
      if(h>0) decal(plane,s*3.38,h+.162,z);
      const flap=box(plane,s*3.96,h+.018,z+.77,3.08,.077,.35,red);
      ailerons.push({flap,s});
      if(h<0) continue;
      for(const dx of [-.67,.67]){
        rod(plane,[s*4.86,-.38,-.66+dx],[s*5.17,1.42,-1.25+dx],.051,iron);
        rod(plane,[s*.43,.3,-.75+dx],[s*1.17,1.42,-1.25+dx],.067,iron);
      }
      rod(plane,[s*1.15,1.36,-.62],[s*4.86,-.36,0],.012,iron);
      rod(plane,[s*.5,-.44,-.19],[s*5.16,1.37,-.61],.012,iron);
      if(h>0){
        const color=s<0?0xff1530:0x19ff88;
        const x=s*span;
        ball(plane,x,h+.1,z,.17,.13,.18,flat(color));
        tips.push(glow(plane,x,h+.14,z+.24,2.27,color));
        ball(plane,x,h+.14,z+.175,.091,.083,.08,flat(0xfffcd8));
      }
    }
    rod(plane,[s*.37,-.37,-2.13],[s*1.06,-1.57,-1.48],.078,iron);
    rod(plane,[s*.37,-.37,.05],[s*1.06,-1.57,-1.48],.065,iron);
    rod(plane,[s*.91,-1.57,-1.48],[s*1.21,-1.57,-1.48],.43,iron);
    rod(plane,[s*1.215,-1.57,-1.48],[s*1.24,-1.57,-1.48],.26,red);
    ball(plane,s*1.05,.08,3.3,1.31,.095,.71,red);
    ball(plane,s*1.06,.098,3.27,.73,.1,.66,ivory);
  }
  ball(plane,0,.65,3.52,.125,1.05,.87,red).rotation.x=.4;
  for(const y of [.66,.87]) ball(plane,0,y,3.54,.136,.079,.768,y>.8?ivory:gold);
  ball(plane,0,.62,.34,.59,.16,.91,0x582620);
  ball(plane,0,.68,.34,.53,.14,.81,iron);
  ball(plane,0,.81,-.3,.58,.53,.21,new T.MeshPhongMaterial({color:0x8ddfff,transparent:true,opacity:.43}));
  box(plane,0,.87,-.08,.96,.4,.12,iron);
  for(let i=-2;i<=2;i++) ball(plane,i*.18,.91,0,.074,.08,.035,flat(i?0x59fff3:0xffc552));
  glow(plane,0,.98,.14,1.8,0x13efdf);
  rod(plane,[0,-.06,3.96],[0,-.52,4],.085,iron);
  rod(plane,[-.08,-.52,4],[.08,-.52,4],.19,iron);
}
buildBiplane();
const stearman=new T.Group();
stearman.add(...plane.children.slice());plane.add(stearman);
function buildMonoplane(hauler){
  const hull=new T.Group();plane.add(hull);
  const paint=hauler?0xffa612:0x0fbfc5,trim=hauler?0x921f23:0x10274d;
  const span=hauler?7.55:6.25,h=hauler?1.21:.08;
  ball(hull,0,0,.02,hauler?.93:.68,hauler?.96:.66,4.23,paint);
  if(hauler){
    box(hull,0,.19,.46,1.67,1.55,3.85,ivory);
    box(hull,0,.72,.41,1.76,.67,3.07,trim);
    for(let z=-1;z<=2;z++)box(hull,0,.68,z,1.8,.82,.099,paint);
  }else{
    ball(hull,0,.57,.28,.65,.63,1.53,new T.MeshPhongMaterial({color:0x163469,shininess:95}));
    ball(hull,0,.86,.62,.5,.24,.97,0x297fa7);
  }
  rod(hull,[0,0,-3.72],[0,0,-2.75],hauler?.74:.5,trim);
  ball(hull,0,0,-3.73,.35,.35,.57,paint);
  for(const s of [-1,1]){
    const wing=ball(hull,s*span*.49,h,-.36,span*.54,.163,hauler?1.07:1.39,paint);
    wing.rotation.y=hauler?0:-s*.19;
    const z=hauler?-.36:.29;
    ball(hull,s*span*.9,h,z,span*.135,.18,.96,trim);
    for(const k of [.65,.72])ball(hull,s*span*k,h+.052,z,.155,.151,hauler?1.01:1.29,ivory);
    if(hauler)rod(hull,[s*.67,-.4,.32],[s*5,h,-.22],.07,trim);
    const flap=box(hull,s*3.38,h,z+.91,3.55,.091,.37,trim);
    ailerons.push({flap,s});
    const light=s<0?0xff1027:0x08ffb2;
    ball(hull,s*span,h+.08,z,.18,.14,.24,flat(light));
    tips.push(glow(hull,s*span,h+.13,z+.27,2.5,light));
    rod(hull,[s*.54,-.34,-.65],[s*1.06,-1.57,-1.48],.089,trim);
    rod(hull,[s*.89,-1.57,-1.48],[s*1.23,-1.57,-1.48],.43,iron);
    rod(hull,[s*.52,.46,-2.57],[s*.23,.32,3.71],.089,ivory);
    ball(hull,s*1.13,.04,3.3,1.29,.11,.7,trim);
    ball(hull,s*1.3,.08,3.3,.7,.1,.63,paint);
  }
  ball(hull,0,.68,3.41,.14,1.16,.78,trim).rotation.x=.37;
  ball(hull,0,1.14,3.5,.154,.14,.76,paint);
  rod(hull,[0,-.04,3.9],[0,-.52,4],.08,iron);
  rod(hull,[-.08,-.52,4],[.08,-.52,4],.19,iron);
  box(hull,0,hauler?1.32:1,1.14,.9,.18,.15,trim);
  for(let i=-2;i<=2;i++)ball(hull,i*.167,hauler?1.34:1.02,1.24,.073,.056,.045,flat(0x82fff1));
  glow(hull,0,hauler?1.35:1.02,1.29,1.59,0x23fdff);
  return hull;
}
const hangarModels=[stearman,buildMonoplane(false),buildMonoplane(true)];
const wingTanks=[-1,1].map(s=>ball(plane,s*6,0,0,.23,.24,1.24,ivory));
const prop=new T.Group();plane.add(prop);prop.position.z=-3.69;
ball(prop,0,0,0,.136,1.62,.048,iron);
for(const s of [-1,1]) ball(prop,0,s*1.49,0,.096,.18,.05,gold);
const outerDisc=mesh(prop,new T.CircleGeometry(1.6,48),new T.MeshBasicMaterial({color:0xffffff,opacity:.15,transparent:true,side:T.DoubleSide}));

const cockpit=new T.Group();camera.add(cockpit);
const panelMap=canvasMap(1600,430,()=>{});
const dash=new T.MeshBasicMaterial({map:panelMap,transparent:true,depthWrite:false});
const faces=[[145,132,268],[441,156,229],[800,190,206],[1159,156,229],[1455,132,268]];
const leather=new T.MeshPhongMaterial({color:0x281f23,specular:0x543631,shininess:28});
const gunmetal=new T.MeshPhongMaterial({color:0x242731,specular:0x9298a2,shininess:43});
const reflection=canvasMap(256,256,c=>{
  const g=c.createLinearGradient(0,0,108,212);
  for(const [n,col] of [[0,'#fff4ce80'],[.41,'#ffe9cd1c'],[.42,'#c2ffff05'],[.81,'#fff0'],[1,'#71c3fe26']])g.addColorStop(n,col);
  c.fillStyle=g;c.fillRect(0,0,256,256);
});
const vitreous=new T.MeshBasicMaterial({map:reflection,transparent:true,depthWrite:false});
const spinMap=canvasMap(512,512,c=>{
  c.translate(256,256);
  for(let i=0;i<144;i++){
    c.rotate(tau/144);
    c.strokeStyle='rgba(66,35,26,'+(.026+.085*Math.pow(.5+.5*Math.cos(i*pi/36),4))+')';
    c.lineWidth=10;c.beginPath();c.moveTo(0,50);c.lineTo(0,249);c.stroke();
  }
  for(const [r,w,col] of [[251,4,'#fff6c477'],[239,14,'#ffbf5945'],[222,3,'#4a283a42'],[154,2,'#ffcf902b']]){
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
});
const blurDisc=mesh(cockpit,new T.PlaneGeometry(1.68,1.68),new T.MeshBasicMaterial({map:spinMap,transparent:true,depthWrite:false}),0,-.53,-2.43);
const throttleArm=new T.Group();cockpit.add(throttleArm);throttleArm.position.set(-.595,-.47,-.831);
function buildCockpit(){
  const profile=x=>-.147-.193*x*x-.24*x**4;
  const outline=new T.Shape();outline.moveTo(-1,-.77);
  const arc=[];
  for(let j=-32;j<=32;j++){
    const x=j/32,y=profile(x);
    outline.lineTo(x,y);arc.push(new V(x,y,-.952));
  }
  outline.lineTo(1,-.77);outline.closePath();
  const board=new T.ExtrudeGeometry(outline,{depth:.085,bevelThickness:.012,bevelSize:.012,bevelSegments:5});
  mesh(cockpit,board,new T.MeshPhongMaterial({color:0x202e3a,shininess:12}),0,0,-1.05);
  function piping(y,z,r,mat){
    const line=new T.CatmullRomCurve3(arc.map(a=>new V(a.x,a.y+y,a.z+z)));
    mesh(cockpit,new T.TubeGeometry(line,64,r,16),mat);
  }
  piping(0,0,.032,leather);
  piping(.026,.012,.004,flat(0xffbd68));
  piping(.019,.024,.002,flat(0xab6842));
  piping(-.024,.02,.003,flat(0x100f15));
  for(let i=-32;i<=32;i++){
    const x=i*.024;
    rod(cockpit,[x,profile(x)+.005,-.919],[x+.012,profile(x+.012)+.005,-.919],.0012,flat(0xa37557));
  }
  mesh(cockpit,new T.PlaneGeometry(1.25,.336),dash,0,-.338,-.93).renderOrder=3;
  for(const [u,r,v] of faces){
    const x=(u-800)/1280,y=-.338+(215-v)/1280,rad=r/1280;
    const bezel=new T.Group();cockpit.add(bezel);bezel.position.set(x,y,-.93);
    for(const [ratio,width,z,mat] of [[1,.078,-.007,gunmetal],[.944,.044,.001,iron],[.893,.014,.003,flat(0xb17b4d)]]){
      mesh(bezel,new T.TorusGeometry(rad*ratio,rad*width,12,64),mat,0,0,z);
    }
    mesh(bezel,new T.CircleGeometry(rad*.886,64),vitreous,0,0,.004).renderOrder=4;
    for(let j=0;j<4;j++){
      const a=pi/4+j*pi/2,px=Math.cos(a)*rad,py=Math.sin(a)*rad;
      ball(bezel,px,py,.002,.005,.005,.003,0xb5a280);
      box(bezel,px,py,.005,.007,.0015,.001,iron).rotation.z=a;
    }
  }
  for(const s of [-1,1]){
    rod(cockpit,[s*.38,-.24,-1],[s*.94,.66,-1],.043,iron);
    for(const level of [.04,.11,.56,.64]){
      const point=k=>[s*(.38+.56*k),-.24+.9*k,-1];
      rod(cockpit,point(level),point(level+.012),.046,0xb79460);
    }
    rod(cockpit,[s*.46,-.24,-1],[s*1.05,.66,-1],.014,gold);
    rod(cockpit,[s*.85,-.4,-1],[s*.92,.45,-1],.058,red);
    box(cockpit,s*.79,-.477,-1.03,.39,.39,.22,gunmetal).rotation.z=-s*.25;
    rod(cockpit,[s*.62,-.233,-.96],[s*.94,-.32,-.93],.041,leather);
    for(let j=0;j<4;j++) ball(cockpit,s*(.665+j*.045),-.32-j*.016,-.901,.007,.007,.005,0xbd9063);
    box(cockpit,s*.81,-.16,-1.16,.67,.051,.28,red);
  }
  const roofStart=cockpit.children.length;
  box(cockpit,0,.6,-1.17,2.8,.093,.4,iron);
  rod(cockpit,[-1.4,.55,-1.37],[1.4,.55,-1.37],.009,0xba773d);
  for(let k=-8;k<=8;k++) box(cockpit,k*.16,.551,-1.16,.01,.008,.37,gunmetal);
  cockpit.userData.roof=cockpit.children.slice(roofStart);
  cockpit.userData.nose=ball(cockpit,0,-.361,-1.7,.56,.24,.62,red);
  box(cockpit,-.68,-.462,-.878,.154,.15,.096,leather);
  rod(throttleArm,[0,0,0],[-.026,.181,0],.013,0xc7a775);
  ball(throttleArm,-.026,.184,0,.042,.04,.039,red);
  rod(throttleArm,[-.026,.184,.036],[-.026,.184,.039],.019,0xffba53);
}
buildCockpit();
function drawPanel(){
  const c=panelMap.image.getContext('2d');
  c.clearRect(0,0,1600,430);
  function circle(r,color){
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill();
  }
  function label(text,y,size,color='#a6fff3'){
    c.textAlign='center';c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(text,0,y);
  }
  function dial([x,r,y],name,value,angle){
    c.save();c.translate(x,y);c.scale(r/160,r/160);
    const bezelLight=c.createRadialGradient(0,0,65,0,0,146);
    bezelLight.addColorStop(0,'#061322');bezelLight.addColorStop(.85,'#113040');bezelLight.addColorStop(1,'#030b12');
    circle(148,bezelLight);
    if(!name){
      c.save();c.clip();c.rotate(f.bank);c.translate(0,f.pitch*165);
      const horizon=c.createLinearGradient(0,-140,0,140);
      horizon.addColorStop(0,'#075799');horizon.addColorStop(.5,'#40beff');
      horizon.addColorStop(.501,'#e1873b');horizon.addColorStop(1,'#863015');
      c.fillStyle=horizon;c.fillRect(-300,-400,600,800);
      c.fillStyle='#fff';c.fillRect(-200,-3,400,6);
      for(let i=-4;i<=4;i++){
        const w=i%2?15:28;
        c.fillStyle='#fff';c.fillRect(-w,i*23,w*2,3);
        if(i!==0 && i%2===0){
          c.font='bold 15px Consolas';c.textAlign='left';c.fillText(Math.abs(i*5),w+7,i*23+6);
        }
      }
      c.restore();
      c.save();c.beginPath();c.arc(0,0,123,-5*pi/6,-pi/6);
      c.lineWidth=3;c.strokeStyle='#ceffff';c.stroke();
      c.lineWidth=15;c.strokeStyle='#07224480';c.stroke();c.rotate(-pi/3);
      for(let j=0;j<=12;j++){
        c.fillStyle=j===6?'#ffe257':'white';c.fillRect(-2,-133,4,j%3?10:19);
        if(j===2||j===10)label('40',-102,14,'#ffffff');
        c.rotate(pi/18);
      }
      c.restore();c.save();c.rotate(f.bank);
      c.beginPath();c.moveTo(0,-119);c.lineTo(-10,-101);c.lineTo(10,-101);c.closePath();
      c.fillStyle='#ffdc55';c.fill();c.strokeStyle='#6c3923';c.lineWidth=1.6;c.stroke();
      c.restore();c.shadowColor='#f77d0b';c.shadowBlur=10;c.fillStyle='#ffce27';c.fillRect(-95,-6,65,12);c.fillRect(30,-6,65,12);circle(10,'#ffde52');
    }else{
      c.save();c.rotate(-2.37);c.shadowColor='#2bcaff';c.shadowBlur=7;
      for(let i=0;i<=40;i++){
        c.fillStyle=i>34?'#ff7952':'#76ffdf';c.fillRect(-2,-131,i%5?3:7,i%5?11:25);c.rotate(.1185);
      }
      c.restore();
      const scale={FUEL:['E','¼','½','¾','F'],KTS:[0,45,90,135,180],ALT:[0,180,360,540,720],HDG:['S','W','N','E','S']}[name];
      c.fillStyle='#eafefb';c.textAlign='center';c.font='bold 18px Arial';
      scale.forEach((mark,i)=>{
        const theta=(i-2)*1.185;
        c.fillText(mark,89*Math.sin(theta),6-89*Math.cos(theta));
      });
      c.save();c.rotate(angle*4.74-2.37);c.shadowColor='#ff6100';c.shadowBlur=16;c.fillStyle='#ffbb31';
      c.beginPath();c.moveTo(0,-124);c.lineTo(-8,20);c.lineTo(8,20);c.fill();circle(15,'#ffe998');circle(8,'#482714');c.restore();
      c.fillStyle='#081525ba';c.fillRect(-48,-69,96,35);
      c.shadowColor='#1dfbe1';c.shadowBlur=9;
      label(name,-42,30);label(value,87,43,'#fff3a0');
    }
    c.restore();
  }
  dial(faces[0],'FUEL',Math.round(f.fuel)+'%',f.fuel/100);
  dial(faces[1],'KTS',Math.round(f.speed*1.944),f.speed*1.944/180);
  dial(faces[2]);
  dial(faces[3],'ALT',Math.round(f.y*3.281),clamp(f.y*3.281/720,0,1));
  dial(faces[4],'HDG',heading()+'°',.5+f.yaw/tau);
  panelMap.needsUpdate=true;
  throttleArm.rotation.x=.9-f.throttle*.99;
}
