// WebAudio synth: every sound is generated, no audio files, no network.
let ctx = null;
let master = null;
let musicTimer = 0;
let musicStep = 0;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.15;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  plant() { tone(320, 0.12, 'sine', 0.22, 180); noiseBurst(0.08, 0.08, 600); },
  water() { noiseBurst(0.35, 0.16, 1800); tone(700, 0.2, 'sine', 0.05, 420, 0.05); },
  harvest() { tone(520, 0.1, 'triangle', 0.22, 780); tone(780, 0.14, 'triangle', 0.18, 1040, 0.06); },
  coin() { tone(988, 0.09, 'square', 0.08); tone(1319, 0.16, 'square', 0.08, null, 0.07); },
  hoe() { noiseBurst(0.12, 0.14, 400); tone(140, 0.1, 'sine', 0.15, 90); },
  ladybug() { tone(880, 0.08, 'sine', 0.14, 1320); tone(1175, 0.1, 'sine', 0.12, 1568, 0.07); },
  breed() { [659, 880, 1109, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, null, i * 0.07)); },
  error() { tone(160, 0.16, 'sawtooth', 0.08, 110); },
  click() { tone(600, 0.05, 'triangle', 0.1, 500); },
  day() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, null, i * 0.09)); },
  season() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, null, i * 0.11)); },
  order() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, null, i * 0.08)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, null, i * 0.13)); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, null, i * 0.14)); },
};

// A soft pentatonic pluck loop; season picks the scale root.
const SCALES = [262, 294, 330, 392, 440, 523];
export function updateMusic(state, dt) {
  if (!ctx || state.muted || state.screen !== 'play') return;
  musicTimer -= dt;
  if (musicTimer > 0) return;
  musicTimer = 0.42;
  musicStep++;
  if (musicStep % 2 === 0) return;
  const seasonIdx = Math.min(3, Math.floor((state.day - 1) / 7));
  const root = [0, 2, 4, 1][seasonIdx];
  const note = SCALES[(root + ((musicStep * 7) % 5)) % SCALES.length];
  tone(note, 0.5, 'triangle', 0.045);
  if (musicStep % 16 === 0) tone(note / 2, 1.2, 'sine', 0.05);
}
