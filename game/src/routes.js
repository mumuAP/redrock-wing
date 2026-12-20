const routes=[
  {name:'Sunset Mail Drop',slot:0,job:'mail',weather:'sunset',brief:'10 gates · X to deliver at the three orange smoke signals',path:sunsetGates},
  {name:'Canyon Firewatch Water-Bomber',slot:4,job:'fire',weather:'storm',brief:'14 gates · Skim below 60 ft to fill · X to douse the ridges',
   path:[[32,66,210],[68,14,431],[87,11,600],[31,65,786],[-46,85,985],[-72,14,1200],
         [-78,11,1350],[-12,80,1550],[39,101,1660],[70,13,1960],[65,16,2050],
         [39,73,2210],[12,115,2330],[0,126,2460]]},
  {name:'Monsoon Crosswind Express',slot:1,job:'fire',weather:'storm',brief:'12 gates · One full tank · X to dump in strong crosswinds',
   path:[[24,125,190],[64,138,385],[85,121,580],[31,96,775],[-46,89,975],[-90,98,1170],
         [-60,133,1370],[6,153,1570],[77,141,1770],[69,114,1970],[16,142,2200],[0,126,2460]]},
  {name:'Twilight Starlight Mail',slot:2,job:'mail',weather:'night',brief:'12 gates · Follow the beacons · X to deliver by moonlight',
   path:[[-13,99,185],[42,76,385],[88,60,590],[35,65,795],[-38,85,990],[-95,95,1190],
         [-78,116,1390],[-19,132,1595],[48,118,1790],[74,87,1990],[22,121,2220],[0,126,2460]]},
  {name:'Alpine Thermal Relay',slot:5,job:'relay',weather:'sunset',brief:'12 gates · Climb through three lift columns for relay bonuses',
   path:[[33,135,218],[68,190,465],[62,163,635],[-5,103,826],[-72,91,1030],[-69,137,1170],
         [-84,202,1380],[-13,170,1590],[54,206,1810],[63,166,2010],[23,139,2210],[0,126,2460]]},
  {name:'Endless Rush',slot:3,weather:'sunset',brief:'Survival · Ride thermal columns and refuel at gates'}
];
let routeIndex=0,gates=sunsetGates;
function route(){return routes[routeIndex]}
function endless(){return route().slot===3}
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
