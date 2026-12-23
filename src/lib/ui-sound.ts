export function playUiSound(enabled=true){
 if(!enabled)return;
 try{
  const AudioContextClass=window.AudioContext|| (window as any).webkitAudioContext;
  if(!AudioContextClass)return;
  const audio=new AudioContextClass();
  const oscillator=audio.createOscillator();
  const gain=audio.createGain();
  oscillator.type='triangle';
  oscillator.frequency.setValueAtTime(880,audio.currentTime);
  gain.gain.setValueAtTime(0.0001,audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.48,audio.currentTime+0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+0.105);
  oscillator.connect(gain);gain.connect(audio.destination);
  oscillator.start();oscillator.stop(audio.currentTime+0.115);
  oscillator.onended=()=>{void audio.close();};
 }catch{}
}