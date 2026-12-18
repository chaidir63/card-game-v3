let audioContext, soundEnabled=true;
function playSound(kind='play') {
  if(!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume();
    const notes={play:[392,523],combo:[523,659,784],win:[523,659,784,1047],loss:[330,262,196],error:[170,130],deal:[330,440],select:[440]}[kind]||[440];
    notes.forEach((note,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain(),time=audioContext.currentTime+i*.085;osc.type=kind==='error'?'triangle':'sine';osc.frequency.setValueAtTime(note,time);gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.065,time+.012);gain.gain.exponentialRampToValueAtTime(.001,time+.18);osc.connect(gain);gain.connect(audioContext.destination);osc.start(time);osc.stop(time+.2);});
  } catch {}
}
