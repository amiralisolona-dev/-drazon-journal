export function playUiSound(enabled=true){
 if(!enabled)return;
 try{
  const AudioContextClass=window.AudioContext|| (window as any).webkitAudioContext;
  if(!AudioContextClass)return;
  const audio=new AudioContextClass();
  const oscillator=audio.createOscillator();
  const gain=audio.createGain();
  oscillator.type='sine';
  oscillator.frequency.setValueAtTime(620,audio.currentTime);
  gain.gain.setValueAtTime(0.0001,audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.11,audio.currentTime+0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+0.075);
  oscillator.connect(gain);gain.connect(audio.destination);
  oscillator.start();oscillator.stop(audio.currentTime+0.085);
  oscillator.onended=()=>{void audio.close();};
 }catch{}
}
