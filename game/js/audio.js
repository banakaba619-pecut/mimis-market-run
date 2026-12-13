// Mimi's Market Run — procedural WebAudio: plucked market music, birdsong,
// card snaps, hits, coins and one proud meow. No audio files, no network.
// Everything starts on the first user gesture; M mutes.
'use strict';
MMR.Audio = (function makeAudio() {
  let ctx = null, master = null, muted = false, musicTimer = 0, step = 0;
  const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
  const TUNE = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, -1];

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, freq, delay) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, (ctx.sampleRate * dur) | 0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900;
    const g = ctx.createGain(); g.gain.value = vol || 0.12;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }
  function pluck(note, vol, delay) {
    tone(SCALE[note % SCALE.length] * (note >= SCALE.length ? 2 : 1), 0.34, 'triangle', vol || 0.10, null, delay);
    tone(SCALE[note % SCALE.length] * 2, 0.12, 'sine', 0.03, null, delay);
  }
  function bird() {
    const base = 2200 + Math.random() * 900;
    tone(base, 0.09, 'sine', 0.035, base * 1.35);
    tone(base * 1.2, 0.08, 'sine', 0.03, base * 0.9, 0.11);
  }
  function tickMusic() {
    if (!ctx || muted) return;
    const n = TUNE[step % TUNE.length];
    if (n >= 0) pluck(n, 0.055);
    if (step % 4 === 0) tone(130.8, 0.5, 'sine', 0.05);
    if (step % 16 === 8) bird();
    step++;
  }

  return {
    unlock() {
      if (!ensure()) return;
      if (!musicTimer) musicTimer = setInterval(tickMusic, 340);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() { return muted; },
    card() { noise(0.07, 0.10, 1600); pluck(4, 0.07); },
    draw() { noise(0.05, 0.06, 2200); },
    hit() { noise(0.10, 0.16, 500); tone(150, 0.12, 'square', 0.05, 70); },
    block() { tone(320, 0.14, 'triangle', 0.10, 210); noise(0.05, 0.05, 900); },
    hurt() { tone(420, 0.22, 'sawtooth', 0.06, 180); },
    coin() { tone(1320, 0.09, 'square', 0.045); tone(1760, 0.14, 'square', 0.04, null, 0.07); },
    heat() { noise(0.16, 0.08, 2600); tone(700, 0.16, 'sine', 0.05, 1150); },
    burst() {
      noise(0.45, 0.22, 700); tone(90, 0.5, 'sine', 0.22, 40);
      for (let i = 0; i < 5; i++) pluck(3 + i, 0.08, i * 0.05);
    },
    move() { noise(0.09, 0.07, 1200); tone(500, 0.10, 'sine', 0.04, 760); },
    meow() { tone(720, 0.32, 'sawtooth', 0.045, 980); tone(980, 0.24, 'sawtooth', 0.04, 620, 0.30); },
    win() { [0, 2, 4, 7, 9, 11].forEach((n, i) => pluck(n, 0.10, i * 0.11)); },
    lose() { [4, 3, 2, 0].forEach((n, i) => tone(SCALE[n] / 2, 0.4, 'triangle', 0.09, null, i * 0.2)); },
    click() { pluck(6, 0.05); },
    shop() { this.coin(); pluck(2, 0.07, 0.08); },
  };
})();
