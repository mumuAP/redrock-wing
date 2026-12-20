const routes=[
  {name:'Redrock Sunset Run',weather:'sunset',brief:'10 gates · Through the arch to runway 36',path:sunsetGates},
  {name:'Monsoon Crosswind Express',weather:'storm',brief:'12 gates · Hold a crab angle in gusting rain',
   path:[[24,125,190],[64,138,385],[85,121,580],[31,96,775],[-46,89,975],[-90,98,1170],
         [-60,133,1370],[6,153,1570],[77,141,1770],[69,114,1970],[16,142,2200],[0,126,2460]]},
  {name:'Twilight Starlight Mail',weather:'night',brief:'12 gates · Low river descent and a beacon approach',
   path:[[-13,99,185],[42,76,385],[88,60,590],[35,65,795],[-38,85,990],[-95,95,1190],
         [-78,116,1390],[-19,132,1595],[48,118,1790],[74,87,1990],[22,121,2220],[0,126,2460]]},
  {name:'Endless Canyon Rush',weather:'sunset',brief:'Survival · Ride thermal columns and refuel at gates'}
];
let routeIndex=0,gates=sunsetGates;
function route(){return routes[routeIndex]}
function endless(){return routeIndex===3}
function generateSector(sector){
  // Only one sector lives in memory. Keep the arch and bridge clear.
  return sunsetGates.slice(0,9).map(({x,y,d},i)=>{
    const phase=sector*5.72+i*2.3;
    return {x:x+18*Math.sin(phase),y:y+13*Math.cos(phase),d:d+15*Math.sin(phase*.8)};
  });
}
function selectRoute(index){
  routeIndex=index;
  gates=endless()?generateSector(0):index===0?sunsetGates:route().path.map(([x,y,d])=>({x,y,d}));
}
function gateIndex(){return endless()?f.count%9:f.count}
function gateAhead(n=0){
  const i=gateIndex()+n;
  if(i<gates.length)return gates[i];
  if(!endless())return null;
  const g=generateSector(f.sector+1)[i-9];
  return {...g,d:g.d+2400};
}
function advanceSector(){
  if(f.count%9===0){
    f.sector++;f.d-=2400;
    gates=generateSector(f.sector);
  }
  f.fuel=Math.min(100,f.fuel+6);
}
function finalLeg(){return !endless() && f.count===gates.length}
function milesFlown(){return (f.sector*2400+f.d)/1000}
