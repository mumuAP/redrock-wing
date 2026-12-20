// Local aviation frame: x east, y metres above river, d distance north.
const sunsetGates = [
  [34,104,240],[98,120,480],[45,88,720],[-54,76,965],
  [-105,112,1210],[-34,144,1460],[62,123,1710],
  [81,98,1950],[12,138,2210],[0,126,2460]
].map(([x,y,d])=>({x,y,d}));
const strip = {x:0,y:94,d:2680,end:3110,width:46};
const touchdown = {x:0,y:96,d:2790};
const radius = 22;
const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
const mix = (a,b,f)=>a+(b-a)*f;
const pad = n=>String(n).padStart(2,'0');
function clockText(t){
  return pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+'.'+Math.floor(t*10)%10;
}
function river(d){
  return (86*Math.sin(d*.0043-.45)+22*Math.sin(d*.012))*clamp((2590-d)/250,0,1)+clamp((d-2450)*.52,0,90);
}
function wall(d,side){
  return river(d)+side*(186+28*Math.cos(d*.016+side*2)+26*Math.sin(d*.007));
}
function mesaEdge(x,d){
  return Math.abs(x)<57+6*Math.cos(.05*d) && d>2652+Math.abs(x)*.24 && d<3140;
}
