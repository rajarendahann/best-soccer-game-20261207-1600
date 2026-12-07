// audio.js - WebAudio synthesized sound effects and crowd ambience
let audioCtx = null;
let crowdGain = null;
let crowdNoiseNode = null;

export function initAudio() {
  if (audioCtx) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  } catch (err) {
    console.warn('WebAudio not supported', err);
  }
}

export function resumeAudio() {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

export function playWhistle() {
  initAudio();
  resumeAudio();
  if (!audioCtx) return;
  
  const timeNow = audioCtx.currentTime;
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(2400, timeNow);
  oscillator.frequency.setValueAtTime(2800, timeNow + 0.15);
  
  gainNode.gain.setValueAtTime(0.3, timeNow);
  gainNode.gain.exponentialRampToValueAtTime(0.001, timeNow + 0.4);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  oscillator.start(timeNow);
  oscillator.stop(timeNow + 0.4);
}

export function playKick() {
  initAudio();
  resumeAudio();
  if (!audioCtx) return;

  const timeNow = audioCtx.currentTime;
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(150, timeNow);
  oscillator.frequency.exponentialRampToValueAtTime(30, timeNow + 0.1);

  gainNode.gain.setValueAtTime(0.5, timeNow);
  gainNode.gain.exponentialRampToValueAtTime(0.001, timeNow + 0.1);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start(timeNow);
  oscillator.stop(timeNow + 0.1);
}

export function playGoal() {
  initAudio();
  resumeAudio();
  if (!audioCtx) return;

  const timeNow = audioCtx.currentTime;
  
  [220, 277.18, 329.63, 440].forEach((freq) => {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(freq, timeNow);
    
    gainNode.gain.setValueAtTime(0.15, timeNow);
    gainNode.gain.exponentialRampToValueAtTime(0.001, timeNow + 1.5);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start(timeNow);
    oscillator.stop(timeNow + 1.5);
  });
}

export function playClick() {
  initAudio();
  resumeAudio();
  if (!audioCtx) return;

  const timeNow = audioCtx.currentTime;
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(800, timeNow);
  
  gainNode.gain.setValueAtTime(0.1, timeNow);
  gainNode.gain.exponentialRampToValueAtTime(0.001, timeNow + 0.05);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  oscillator.start(timeNow);
  oscillator.stop(timeNow + 0.05);
}

export function setAmbient(active) {
  initAudio();
  resumeAudio();
  if (!audioCtx) return;

  if (active && !crowdNoiseNode) {
    try {
      const bufferSize = audioCtx.sampleRate * 2;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const outputData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        outputData[i] = Math.random() * 2 - 1;
      }

      crowdNoiseNode = audioCtx.createBufferSource();
      crowdNoiseNode.buffer = noiseBuffer;
      crowdNoiseNode.loop = true;

      const bandpassFilter = audioCtx.createBiquadFilter();
      bandpassFilter.type = 'bandpass';
      bandpassFilter.frequency.value = 400;
      bandpassFilter.Q.value = 1.0;

      crowdGain = audioCtx.createGain();
      crowdGain.gain.setValueAtTime(0.05, audioCtx.currentTime);

      crowdNoiseNode.connect(bandpassFilter);
      bandpassFilter.connect(crowdGain);
      crowdGain.connect(audioCtx.destination);

      crowdNoiseNode.start();
    } catch (err) {
      console.warn('Ambient audio error', err);
    }
  } else if (!active && crowdNoiseNode) {
    try {
      crowdNoiseNode.stop();
      crowdNoiseNode.disconnect();
      crowdNoiseNode = null;
    } catch (err) {}
  }
}
