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
        tips.push(glow(plane,x,h+.14,z+.18,1.93,color));
        ball(plane,x,h+.14,z+.14,.083,.078,.072,flat(0xfffcd8));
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
const prop=new T.Group();plane.add(prop);prop.position.z=-3.69;
ball(prop,0,0,0,.136,1.62,.048,iron);
for(const s of [-1,1]) ball(prop,0,s*1.49,0,.096,.18,.05,gold);
mesh(prop,new T.CircleGeometry(1.6,48),new T.MeshBasicMaterial({color:0xffffff,opacity:.15,transparent:true,side:T.DoubleSide}));

const cockpit=new T.Group();camera.add(cockpit);
const panelMap=canvasMap(1600,430,()=>{});
const dash=new T.MeshBasicMaterial({map:panelMap});
function buildCockpit(){
  box(cockpit,0,-.61,-1.05,2.1,.68,.21,iron);
  mesh(cockpit,new T.PlaneGeometry(1.25,.336),dash,0,-.338,-.93);
  for(const s of [-1,1]){
    rod(cockpit,[s*.38,-.24,-1],[s*.94,.66,-1],.043,iron);
    rod(cockpit,[s*.46,-.24,-1],[s*1.05,.66,-1],.014,gold);
    rod(cockpit,[s*.85,-.4,-1],[s*.92,.45,-1],.058,red);
    rod(cockpit,[0,-.216,-.97],[s*.84,-.29,-.97],.034,0x552a22);
    for(let j=1;j<9;j++) ball(cockpit,s*j*.091,-.217-j*.008,-.936,.006,.006,.004,gold);
    box(cockpit,s*.81,-.16,-1.16,.67,.051,.28,red);
  }
  box(cockpit,0,.6,-1.17,2.8,.093,.4,ivory);
  ball(cockpit,0,-.406,-1.7,.56,.24,.62,red);
  rod(cockpit,[-.66,-.56,-.84],[-.624,-.245,-.84],.018,iron);
}
buildCockpit();
const lever=ball(cockpit,-.624,-.27,-.84,.042,.042,.042,red);
function drawPanel(){
  const c=panelMap.image.getContext('2d');
  const steel=c.createLinearGradient(0,0,0,430);
  steel.addColorStop(0,'#536572');steel.addColorStop(.045,'#253742');steel.addColorStop(.68,'#0d1822');steel.addColorStop(1,'#37454a');
  c.fillStyle=steel;c.fillRect(0,0,1600,430);
  for(let i=0;i<2;i++) for(let j=0;j<8;j++){
    c.fillStyle='#8396a2';c.beginPath();c.arc(30+j*220,27+i*376,6,0,tau);c.fill();
  }
  function circle(r,color){
    c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill();
  }
  function label(text,y,size,color='#a6fff3'){
    c.textAlign='center';c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(text,0,y);
  }
  function dial(x,r,name,value,angle){
    c.save();c.translate(x,215);c.scale(r/160,r/160);
    circle(160,'#97abb2');circle(153,'#080f19');circle(143,'#45a499');circle(138,'#0c1d28');
    if(!name){
      c.save();c.clip();c.rotate(f.bank);c.translate(0,f.pitch*165);
      c.fillStyle='#29afff';c.fillRect(-300,-400,600,400);
      c.fillStyle='#b85628';c.fillRect(-300,0,600,400);
      c.fillStyle='#fff';c.fillRect(-200,-3,400,6);
      for(let i=-4;i<=4;i++) c.fillRect(-24,i*23,48,3);
      c.restore();c.fillStyle='#ffce27';c.fillRect(-95,-6,65,12);c.fillRect(30,-6,65,12);circle(10,'#ffde52');
    }else{
      c.save();c.rotate(-2.37);
      for(let i=0;i<=40;i++){
        c.fillStyle=i>34?'#ff7952':'#76ffdf';c.fillRect(-2,-131,i%5?3:7,i%5?11:25);c.rotate(.1185);
      }
      c.restore();
      c.save();c.rotate(angle*4.74-2.37);c.fillStyle='#ff9933';c.fillRect(-5,-105,10,115);circle(14,'#ffe998');c.restore();
      c.shadowColor='#1dfbe1';c.shadowBlur=12;
      label(name,-42,31);label(value,87,43,'#fff3a0');
    }
    c.restore();
  }
  dial(145,132,'FUEL',Math.round(f.fuel)+'%',f.fuel/100);
  dial(441,156,'KTS',Math.round(f.speed*1.944),f.speed/94);
  dial(800,190);
  dial(1159,156,'ALT',Math.round(f.y*3.281),f.y/220);
  dial(1455,132,'HDG',heading()+'°',.5+f.yaw/tau);
  panelMap.needsUpdate=true;
  lever.position.y=-.395+f.throttle*.155;
}
