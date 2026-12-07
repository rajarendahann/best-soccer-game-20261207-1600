// audio.js - WebAudio synthesized sound effects and crowd ambience
let ctx = null;
let ambientGain = null;
let ambientNode = null;

export function initAudio() {
  if (ctx) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioContext();
  } catch (e) {
    console.warn('WebAudio not supported', e);
  }
}

export function resumeAudio() {
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}

export function playWhistle() {
  initAudio();
  resumeAudio();
  if (!ctx) return;
  
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2400, now);
  osc.frequency.setValueAtTime(2800, now + 0.15);
  
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(now);
  osc.stop(now + 0.4);
}

export function playKick() {
  initAudio();
  resumeAudio();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(30, now + 0.1);

  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.1);
}

export function playGoal() {
  initAudio();
  resumeAudio();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // Goal horn (sawtooth chord)
  [220, 277.18, 329.63, 440].forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 1.5);
  });
}

export function playClick() {
  initAudio();
  resumeAudio();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, now);
  
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(now);
  osc.stop(now + 0.05);
}

export function setAmbient(active) {
  initAudio();
  resumeAudio();
  if (!ctx) return;

  if (active && !ambientNode) {
    try {
      // Create filtered white noise for stadium crowd ambience
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      ambientNode = ctx.createBufferSource();
      ambientNode.buffer = buffer;
      ambientNode.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 400;
      filter.Q.value = 1.0;

      ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(0.05, ctx.currentTime);

      ambientNode.connect(filter);
      filter.connect(ambientGain);
      ambientGain.connect(ctx.destination);

      ambientNode.start();
    } catch (e) {
      console.warn('Ambient audio error', e);
    }
  } else if (!active && ambientNode) {
    try {
      ambientNode.stop();
      ambientNode.disconnect();
      ambientNode = null;
    } catch (e) {}
  }
}
