// The recorder only samples live states. Playback never runs scoring or storage.
let playback=null;
function recordEvent(kind){
  f.events.push({kind,time:f.time,y:f.y,speed:f.speed,count:f.count,delta:f.delta});
  if(endless()&&f.events.length>300)f.events.shift();
  recordSample(true);
}
function recordSample(force=false){
  const t=f.time+f.rollout;
  if(!force&&f.trace.length&&t-f.trace.at(-1).t<.115)return;
  const {x,y,d,yaw,pitch,bank,speed,flaps,time,count,rollout,windX,windD,water,cargo,
    resolved,hits,throttle,scooping,sector,combo,score,delta}=f;
  f.trace.push({x,y,d,yaw,pitch,bank,speed,flaps,time,count,rollout,windX,windD,water,cargo,
    resolved,hits,throttle,scooping,sector,combo,score,delta,t,drops:f.drops.map(a=>({...a}))});
  if(endless()&&f.trace.length>1800)f.trace.splice(0,300);
}
function splitLabel(d){
  return d===null?'FIRST RUN':(d>0?'+':'')+d.toFixed(1)+'s BEST';
}
function profilePlot(){
  const points=f.trace,t=points.at(-1).t;
  const x=s=>6+380*s/t;
  const line=(field,ink)=>{
    const high=Math.max(...points.map(p=>p[field]));
    const coords=points.map(p=>x(p.t).toFixed(1)+','+(60-p[field]*49/high).toFixed(1)).join(' ');
    return '<polyline fill="none" stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" points="'+coords+'"/>';
  };
  const markers=f.events.map(e=>{
    const g=e.kind==='gate',color=g?'#fffcdb55':e.kind==='miss'?'#ff6754':'#fff9d7';
    return '<circle cx="'+x(e.time)+'" cy="66" r="'+(g?1.7:3.2)+'" fill="'+color+'"/>';
  }).join('');
  return '<div class="profile"><b>━ ALT</b>　<i>━ SPD</i>　'+splitLabel(f.delta)+
    '<button id="replay">▶ REPLAY</button></div><svg aria-label="Flight profile" viewBox="0 0 392 72">'+
    '<path d="M6 14H386M6 37H386M6 60H386" stroke="#cfe4ff30"/>'+
    line('y','#65ffdf')+line('speed','#ffbc50')+markers+'</svg>';
}
function startReplay(){
  if(f.mode!=='won')return;
  playback={flight:f,cursor:0,playing:true};
  $('#menu').hidden=true;$('#player').hidden=false;
  $('#play').textContent='Ⅱ';$('#seek').max=f.trace.at(-1).t;
  seekReplay(0);
}
function seekReplay(t){
  const frames=playback.flight.trace;
  playback.cursor=clamp(t,0,frames.at(-1).t);
  let lo=0,hi=frames.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(frames[mid].t<=playback.cursor)lo=mid;else hi=mid;
  }
  const a=frames[lo],b=frames[hi];
  const k=(playback.cursor-a.t)/Math.max(.00001,b.t-a.t);
  f={...playback.flight,...a,mode:'replay',cockpit:false};
  for(const field of ['x','y','d','yaw','pitch','bank','speed','windX','time','rollout'])
    f[field]=mix(a[field],b[field],k);
  $('#seek').value=playback.cursor;
  $('#stamp').textContent=clockText(playback.cursor)+'  /  '+Math.round(f.y*3.281)+' FT · '+
    Math.round(f.speed*1.944)+' KT · '+f.count+' RINGS · '+f.hits+' OPS';
}
function tickReplay(dt){
  if(!playback?.playing)return;
  seekReplay(playback.cursor+dt);
  if(playback.cursor>=f.trace.at(-1).t)toggleReplay();
}
function toggleReplay(){
  if(!playback)return;
  if(!playback.playing&&playback.cursor>=f.trace.at(-1).t)seekReplay(0);
  playback.playing=!playback.playing;
  $('#play').textContent=playback.playing?'Ⅱ':'▶';
}
function closeReplay(){
  f=playback.flight;playback=null;
  $('#player').hidden=true;$('#menu').hidden=false;
}
