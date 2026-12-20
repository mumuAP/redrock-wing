const fleet=[
  {name:'Redrock Stearman',role:'Aerobatic biplane',power:44,drag:1,stall:22,roll:4.3,drift:1,span:6.65,tip:1.47,gear:1},
  {name:'Canyon Dart Mk.IV',role:'Low-drag racer',power:56,drag:.89,stall:25,roll:3.8,drift:.92,span:6.25,tip:.08,gear:.94},
  {name:'Mesa Bush-Hauler',role:'Short-field mail carrier',power:38,drag:1.07,stall:17,roll:3.4,drift:.61,span:7.55,tip:1.21,gear:1.24}
];
const upgrades=[
  ['Supercharger','+13% thrust · +9% fuel',a=>{a.power*=1.13;a.burn*=1.09}],
  ['High-lift flaps','−14% stall speed with flaps',a=>a.highLift=.86],
  ['Tip tanks','+30% endurance · slower roll',a=>{a.burn/=1.3;a.roll*=.95}],
  ['Gyro avionics','−25% drift · quicker trim',a=>{a.drift*=.75;a.trim=1.18}],
  ['Heavy gear','+26% impact limit',a=>a.gear*=1.26],
  ['Carbon prop','+4% thrust · −8% fuel',a=>{a.power*=1.04;a.burn*=.92}]
];
let craftIndex=0,airframe;
function loadout(){
  const key='parts'+craftIndex;
  return progress[key]??=[];
}
function tuneAirframe(){
  airframe={...fleet[craftIndex],burn:1,highLift:1,trim:1};
  for(const i of loadout())upgrades[i][2](airframe);
}
tuneAirframe();
function approachThrottle(){
  // Target 28 m/s with landing flaps and a shallow descent.
  return Math.round(1740*airframe.drag/airframe.power);
}
function togglePart(i){
  const chosen=loadout(),slot=chosen.indexOf(i);
  if(slot>=0)chosen.splice(slot,1);
  else chosen.push(i);
  persistCareer();tuneAirframe();displayHangar();
}
function cycleAircraft(direction){
  craftIndex=(craftIndex+direction+3)%3;
  tuneAirframe();displayHangar();
}
function displayHangar(){
  const a=airframe,r=routeRecord();
  f=newFlight();f.mode='title';
  const record=medals[r.medal]+' · BEST '+r.best+(endless()?' · '+r.distance.toFixed(2)+' km · ×'+r.combo:'');
  const line=(id,label)=>'<div class="selector"><button data-step="'+id+'-" aria-label="Previous '+id+'">‹</button><b>'+label+'</b><button data-step="'+id+'+" aria-label="Next '+id+'">›</button></div>';
  const content=line('route',route().name)+'<div class="brief">'+route().brief+'</div>'+
    '<div class="record">'+(canSave?record:'Session only · storage unavailable')+'</div>'+
    line('craft',a.name)+'<div class="brief">'+a.role+' · '+Math.round((18+a.power/a.drag)*1.944)+' kt · LDG THR '+approachThrottle()+'%</div>'+
    '<div id="mods">'+upgrades.map(([name,tip],i)=>'<button data-part="'+i+'" title="'+tip+'" aria-pressed="'+loadout().includes(i)+'">'+name+'</button>').join('')+'</div>';
  showMenu('FLIGHT DECK   /   SORTIE 0'+(routeIndex+1)+' OF 04','REDROCK <span>WING</span>',content,'Start');
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
    const dir=b.dataset.step.endsWith('+')?1:-1;
    if(b.dataset.step.startsWith('craft'))cycleAircraft(dir);
    else{selectRoute((routeIndex+dir+4)%4);displayHangar()}
  });
  document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>togglePart(+b.dataset.part));
}
