let audio, master, engine, harmonic, wind, rumble, drizzle, tire, muted=false,alarmAt=0;
function noiseLayer(buffer,frequency,type){
  const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  filter.type=type;filter.frequency.value=frequency;gain.gain.value=0;
  noise.buffer=buffer;noise.loop=true;noise.connect(filter).connect(gain).connect(master);noise.start();
  return gain;
}
function startSound(){
  if(audio) return audio.resume();
  audio=new AudioContext();
  master=audio.createGain(); master.gain.value=muted?0:.4; master.connect(audio.destination);
  engine=audio.createOscillator(); engine.type='triangle';
  rumble=audio.createGain(); engine.connect(rumble).connect(master); engine.start();
  harmonic=audio.createOscillator();harmonic.type='sine';
  const overtone=audio.createGain();overtone.gain.value=.36;
  harmonic.connect(overtone).connect(rumble);harmonic.start();
  const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  wind=noiseLayer(buffer,950,'lowpass');
  drizzle=noiseLayer(buffer,3200,'highpass');
  tire=noiseLayer(buffer,720,'bandpass');
}
function engineSound(){
  if(!audio) return;
  const now=audio.currentTime, live=['flight','taxi'].includes(f.mode);
  const rpm=790+f.throttle*1650+f.speed*6+(f.burst?550:0);
  const pulse=rpm/30+Math.sin(now*29)*1.3;
  engine.frequency.setTargetAtTime(pulse,now,.04);
  harmonic.frequency.setTargetAtTime(pulse*2+.9,now,.04);
  drizzle.gain.setTargetAtTime(live&&route().weather==='storm'?.12:0,now,.1);
  tire.gain.setTargetAtTime(f.mode==='taxi'?f.speed*.027:live&&f.scooping?.43:0,now,.08);
  if(f.mode==='flight'&&f.stall&&now>alarmAt){alarmAt=now+.55;soundCue('alarm')}
  rumble.gain.setTargetAtTime(live?.18+f.throttle*.18:0,now,.08);
  wind.gain.setTargetAtTime(live?f.speed*.004:0,now,.08);
}
function soundCue(kind){
  if(!audio) return;
  const chord=2**(Math.min(12,f.combo)/12);
  const notes={motor:[160,205,175],alarm:[840,840],thunder:[43,56,38,31,47],touch:[100,67,44],hit:[84,52,30],gate:[440,554,659].map(n=>n*chord),won:[523,659,784,1047]};
  notes[kind].forEach((hz,i)=>{
    const osc=audio.createOscillator(), env=audio.createGain(), t=audio.currentTime+i*(kind==='gate'?.028:.09);
    const duration=kind==='thunder'?2.3:kind==='alarm'?.17:.48;
    if(kind==='motor'||kind==='thunder')osc.type='triangle';
    osc.frequency.value=hz;
    env.gain.setValueAtTime(.001,t); env.gain.exponentialRampToValueAtTime(.36,t+.012);
    env.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(env).connect(master); osc.start(t); osc.stop(t+duration+.02);
  });
}
