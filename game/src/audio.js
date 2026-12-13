let context = null;
let enabled = true;

function audioContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context?.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, duration, type = 'sine', volume = 0.035, endFrequency = frequency) {
  if (!enabled) return;
  const ctx = audioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  oscillator.connect(gain); gain.connect(ctx.destination);
  oscillator.start(); oscillator.stop(ctx.currentTime + duration);
}

export const audio = {
  select: () => tone(560, 0.07, 'sine', 0.025, 760),
  arrow: () => tone(720, 0.18, 'triangle', 0.04, 180),
  hit: () => tone(120, 0.15, 'triangle', 0.07, 48),
  heal: () => { tone(480, 0.22, 'sine', 0.04, 800); tone(700, 0.3, 'sine', 0.025, 960); },
  victory: () => { tone(392, 0.24); setTimeout(() => tone(523, 0.28), 150); setTimeout(() => tone(659, 0.48), 340); },
  mute() { enabled = !enabled; return enabled; },
  isMuted() { return !enabled; },
};

