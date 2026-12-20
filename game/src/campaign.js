const saveSlot='redrock-wing.career.v3';
const medals=['—','Bronze','Silver','Gold'];
let progress={},canSave=true;
try{
  const saved=JSON.parse(localStorage.getItem(saveSlot));
  if(saved && typeof saved==='object')progress=saved;
}catch{canSave=false}
function persistCareer(){
  try{localStorage.setItem(saveSlot,JSON.stringify(progress))}
  catch{canSave=false}
}
function routeRecord(){
  return progress[routeIndex]??={best:0,medal:0,splits:[],combo:0,distance:0};
}
function logGateSplit(){
  const r=routeRecord(),prev=r.splits[f.count-1];
  f.bestChain=Math.max(f.bestChain,f.combo);
  if(!endless()){
    f.splits.push(f.time);
    f.delta=Number.isFinite(prev)?f.time-prev:null;
  }else{
    r.best=Math.max(r.best,f.score);
    r.distance=Math.max(r.distance,milesFlown());
    r.combo=Math.max(r.combo,f.combo);
    r.medal=Math.max(r.medal,f.count>=30?3:f.count>=18?2:f.count>=9?1:0);
    persistCareer();
  }
}
function finishSortie(){
  const r=routeRecord();
  const rank={S:3,A:2,B:1}[f.grade];
  if(f.score>r.best){r.best=f.score;r.splits=f.splits.slice()}
  r.combo=Math.max(r.combo,f.bestChain);
  r.medal=Math.max(r.medal,rank);
  persistCareer();
  const cells=[['Rings',f.count+' / '+gates.length],['Touchdown',f.contactRate+' fpm'],
    ['Centerline',f.offset.toFixed(2)+' m'],['Landing',f.grade+' · '+medals[rank]],
    ['Score',f.score.toLocaleString('en-US')],['Route best',r.best.toLocaleString('en-US')]];
  const report='<section>'+cells.map(([k,v])=>'<div><small>'+k.toUpperCase()+'</small><strong>'+v+'</strong></div>').join('')+
    '</section><div class="strip">'+clockText(f.time)+' &nbsp; / &nbsp; ROLL '+Math.round(f.rollDistance)+' m &nbsp; / &nbsp; '+(f.bounced?'BOUNCE':f.flare?'FLARE +300':'SAFE STOP')+'</div>';
  showMenu('RUNWAY 36   /   '+route().name.toUpperCase(),'TOUCH<span>DOWN</span>',report,'Fly Again');
}
