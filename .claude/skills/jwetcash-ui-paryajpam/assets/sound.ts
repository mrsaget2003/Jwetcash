// Règle n°3 : sons au clic et pendant les jeux. Tout est synthétisé, aucun fichier audio à charger.
// Le navigateur n'autorise l'audio qu'après un geste : le premier clic suffit.
type Wave = OscillatorType;
let ctx: AudioContext | null = null, master: GainNode | null = null, muted = false;

function ready(): AudioContext | null {
  if (muted || typeof window === 'undefined' || !window.AudioContext) return null;
  if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
export function setMuted(v: boolean) { muted = v; if (master) master.gain.value = v ? 0 : 0.5; if (v) engineStop(); }

export function tone(freq: number, dur = 0.08, type: Wave = 'sine', vol = 0.3, to = freq, delay = 0) {
  const c = ready(); if (!c || !master) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
export function noise(dur = 0.2, freq = 1200, vol = 0.3) {
  const c = ready(); if (!c || !master) return;
  const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(master); s.start();
}
export const sfx = {
  tap: () => tone(620, 0.045, 'triangle', 0.18, 480),
  pick: () => tone(520, 0.07, 'triangle', 0.28, 780),
  drop: () => tone(480, 0.09, 'triangle', 0.22, 240),
  chip: () => tone(900, 0.05, 'triangle', 0.25, 700),
  tick: (v = 0.2) => noise(0.03, 2600, v),
  ball: (hit: number) => tone(380 + hit * 45, 0.09, 'sine', 0.3, 560 + hit * 45),
  kick: () => { tone(150, 0.12, 'sine', 0.7, 55); noise(0.05, 900, 0.4); },
  crowd: () => noise(1.2, 900, 0.5),
  // Uniquement si le gain dépasse la mise : fêter une perte trompe le joueur.
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.3, f, i * 0.09)),
  lose: () => tone(300, 0.3, 'triangle', 0.22, 120),
  error: () => tone(190, 0.18, 'square', 0.12, 140),
};
let eng: { o: OscillatorNode; g: GainNode; f: BiquadFilterNode } | null = null;
export function engineStart() {
  const c = ready(); if (!c || !master || eng) return;
  const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = 70; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.12;
  o.connect(f).connect(g).connect(master); o.start(); eng = { o, g, f };
}
/** m : multiplicateur en cours. */
export function engineRev(m: number) {
  if (!eng || !ctx) return;
  eng.o.frequency.setTargetAtTime(Math.min(70 + m * 26, 420), ctx.currentTime, 0.05);
  eng.f.frequency.setTargetAtTime(Math.min(420 + m * 90, 2200), ctx.currentTime, 0.05);
}
export function engineStop() {
  if (!eng || !ctx) return; const e = eng; eng = null;
  e.g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); setTimeout(() => e.o.stop(), 200);
}
