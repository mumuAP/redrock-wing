let audio, master, engine, wind, rumble, muted=false;
function startSound(){
  if(audio) return audio.resume();
  audio=new AudioContext();
  master=audio.createGain(); master.gain.value=muted?0:.4; master.connect(audio.destination);
  engine=audio.createOscillator(); engine.type='triangle';
  rumble=audio.createGain(); engine.connect(rumble).connect(master); engine.start();
  const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  const noise=audio.createBufferSource(), filter=audio.createBiquadFilter();
  filter.frequency.value=950; noise.buffer=buffer; noise.loop=true;
  wind=audio.createGain(); noise.connect(filter).connect(wind).connect(master); noise.start();
}
function engineSound(){
  if(!audio) return;
  const now=audio.currentTime, live=['flight','taxi'].includes(f.mode);
  engine.frequency.setTargetAtTime(38+f.throttle*67+Math.sin(now*29)*2+(f.burst?42:0),now,.04);
  rumble.gain.setTargetAtTime(live?.18+f.throttle*.18:0,now,.08);
  wind.gain.setTargetAtTime(live?f.speed*.004:0,now,.08);
}
function soundCue(kind){
  if(!audio) return;
  const notes={touch:[100,67,44],hit:[84,52,30],gate:[659,988,1318],won:[523,659,784,1047]};
  notes[kind].forEach((hz,i)=>{
    const osc=audio.createOscillator(), env=audio.createGain(), t=audio.currentTime+i*.09;
    osc.frequency.value=hz;
    env.gain.setValueAtTime(.001,t); env.gain.exponentialRampToValueAtTime(.36,t+.012);
    env.gain.exponentialRampToValueAtTime(.001,t+.48);
    osc.connect(env).connect(master); osc.start(t); osc.stop(t+.5);
  });
}
