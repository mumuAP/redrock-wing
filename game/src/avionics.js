function drawMovingMap(){
  const size=f.cockpit?61:80;
  ctx.save();ctx.translate(f.cockpit?1181:1153,f.cockpit?579:536);
  ctx.scale(size/86,size/86);
  function disk(x,y,r,ink,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);
    ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke();
  }
  disk(0,0,86,'#97ffee',2);
  ctx.fillStyle='#081c30ef';ctx.fill();ctx.clip();
  disk(0,0,77,'#4d9f98');disk(0,0,39,'#396174');
  ctx.translate(0,36);ctx.rotate(-f.yaw);
  const point=(x,d)=>[(x-f.x)*.204,(f.d-d)*.204];
  ctx.beginPath();
  for(let d=f.d-380;d<f.d+800;d+=12){
    const k=endless()&&d>2300?d-2400:d;
    ctx.lineTo(...point(river(k),d));
  }
  ctx.strokeStyle='#423a39';ctx.lineWidth=68;ctx.stroke();
  ctx.strokeStyle='#2394bb';ctx.lineWidth=14;ctx.stroke();
  ctx.strokeStyle='#5fddeb';ctx.lineWidth=1.3;ctx.stroke();
  for(const z of thermals){
    const [x,y]=point(z.x,z.d);
    disk(x,y,z.r*.204,'#ff9161',1.4);
    ctx.fillStyle='#ff883e45';ctx.fill();textAt('↑',x,y+6,19,amber);
  }
  if(!endless()){
    const [x,y]=point(0,strip.d);
    ctx.fillStyle=white;ctx.fillRect(x-4,y-90,8,90);
    ctx.fillStyle=mint;ctx.fillRect(x-7,y,14,3);
    textAt('36',x+17,y-8,12,mint);
  }
  const targets=[gateAhead(),gateAhead(1)].filter(Boolean);
  ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(0,0);
  for(const g of targets)ctx.lineTo(...point(g.x,g.d));
  ctx.strokeStyle='#fff7ab';ctx.lineWidth=1.6;ctx.stroke();ctx.setLineDash([]);
  targets.forEach((g,i)=>disk(...point(g.x,g.d),i?5:7,i?white:amber,3));
  sites().forEach((s,i)=>{
    const [x,y]=point(s.x,s.d),fire=route().job==='fire';
    if(marked(i)){textAt('✓',x,y+5,15,mint);return}
    if(route().job==='relay')return;
    disk(x,y,7,fire?'#ff982a':white,1.5);ctx.fillStyle=fire?'#ff490e':'#f01a37';ctx.fill();
    if(fire)textAt('▲',x,y+3,11,'#fff675');else disk(x,y,3,white,2);
  });
  ctx.rotate(f.yaw);
  ctx.fillStyle=white;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,8);ctx.lineTo(0,4);ctx.lineTo(-9,8);ctx.fill();
  ctx.translate(0,-36);ctx.rotate(-f.yaw);
  for(let i=0;i<36;i++){
    ctx.fillStyle=i%3?'#d3fff99e':white;
    ctx.fillRect(-.7,-84,1.4,i%3?3:6);
    ctx.rotate(pi/18);
  }
  for(const letter of ['N','E','S','W']){
    textAt(letter,0,-65,12,mint);ctx.rotate(pi/2);
  }
  if(!endless()&&f.d<2100){
    ctx.rotate(Math.atan2(-f.x,strip.d-f.d));
    ctx.fillStyle=amber;ctx.beginPath();ctx.moveTo(-5,-85);ctx.lineTo(0,-78);ctx.lineTo(5,-85);ctx.fill();
  }
  ctx.restore();
}
function annunciators(){
  const range=Math.max(38,2750-f.d);
  const lock=!endless()&&f.d>=2180&&f.d<2680&&Math.abs(f.x/range)<.045&&Math.abs((f.y-94)/range-.094)<.035;
  const lamps=[['ILS LOCK',mint,lock],['FLAPS '+['UP','T/O','LDG'][f.flaps],amber,f.flaps],
    ['GEAR DN','#78ff86',true],['CARGO','#fffcf1',route().job==='mail']];
  lamps.forEach(([label,color,on],i)=>{
    const x=(i-1.5)*110;
    ctx.save();ctx.translate(640+x,472+x*x*.00034);ctx.rotate(x*.00068);
    ctx.beginPath();ctx.roundRect(-53,-11,106,22,5);
    ctx.fillStyle='#0e1218';ctx.fill();ctx.strokeStyle='#a66d45';ctx.lineWidth=1.25;ctx.stroke();
    if(on){ctx.shadowBlur=9;ctx.shadowColor=color}
    ctx.fillStyle=on?color:'#485158';ctx.beginPath();ctx.arc(-41,0,4.2,0,tau);ctx.fill();
    ctx.shadowBlur=on?4:0;textAt(label,7,4.5,13,on?color:'#88939e');ctx.restore();
  });
}
function drawInstrumentLandingSystem(){
  if(endless()||f.d<2180||f.mode!=='flight')return;
  const range=Math.max(38,2750-f.d);
  const lateral=clamp(-Math.atan2(f.x,range)*480,-63,63);
  const vertical=f.d<2680?clamp((Math.atan2(f.y+1.12-95,range)-.09338)*720,-45,45):0;
  ctx.save();ctx.translate(640,331);
  ctx.shadowBlur=3;ctx.shadowColor='#05121f';ctx.fillStyle='#f7ffffdf';
  for(let i=-3;i<=3;i++){
    ctx.fillRect(i*20-1.5,-1.5,3,3);ctx.fillRect(-1.5,i*14-1.5,3,3);
  }
  ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(lateral,-46);ctx.lineTo(lateral,46);
  ctx.moveTo(-64,vertical);ctx.lineTo(64,vertical);
  ctx.strokeStyle='#61ffdd';ctx.stroke();ctx.restore();
  plate(534,89,212,28);textAt(f.d<2680?'ILS 36   ·   LOC / GS':'RWY 36   ·   FLARE',640,108,14,mint);
}
function flightTelemetry(){
  const knots=Math.round(Math.hypot(f.windX,f.windD)*1.944);
  const from=(Math.round(Math.atan2(-f.windX,-f.windD)*180/pi)+360)%360;
  const y=f.cockpit?91:117;
  plate(38,y,270,31);
  textAt('WIND '+String(from).padStart(3,'0')+'° '+knots+' KT',51,y+21,15,mint,'left');
  textAt('FLAPS '+['UP','T/O','LDG'][f.flaps],296,y+21,15,amber,'right');
  const vsi=Math.round(-f.sink*19.685)*10;
  plate(1071,414,171,35);
  textAt('VSI '+(vsi>0?'+':'')+vsi,1082,437,15,mint,'left');
  textAt(f.gLoad.toFixed(1)+'G',1230,437,15,white,'right');
  if(f.delta!==null){
    const top=f.cockpit?178:159;
    plate(39,top,162,31);
    textAt('GHOST '+(f.delta>0?'+':'')+f.delta.toFixed(2)+'s',120,top+21,15,f.delta>0?amber:mint);
  }
  if(f.lift>1){
    plate(38,223,154,32);textAt('↑ LIFT '+f.lift.toFixed(1)+' m/s',115,245,15,amber);
  }
  drawMovingMap();drawInstrumentLandingSystem();
}
