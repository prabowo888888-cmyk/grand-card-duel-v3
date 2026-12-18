// Tiny WebAudio sound effects, no audio files needed.
let ctx = null;
function tone(freq, dur = 0.12, type = "triangle", gain = 0.08, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch { /* sound is optional */ }
}
export function playCardSound() { tone(520, 0.1); tone(780, 0.12, "triangle", 0.08, 0.07); }
export function playAttackSound() { tone(180, 0.16, "sawtooth", 0.07); tone(90, 0.2, "square", 0.05, 0.05); }
export function playWinSound() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.09, i * 0.13)); }
export function playLoseSound() { [392, 330, 262].forEach((f, i) => tone(f, 0.28, "sine", 0.09, i * 0.18)); }
