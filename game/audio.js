// Tiny WebAudio sound kit: clicks, clunks and chimes with weight, no files.
"use strict";
const SoundKit = (() => {
  let ctx = null;
  function ensure() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    try {
      const ac = ensure(), t = ac.currentTime;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(gain || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(ac.destination); osc.start(t); osc.stop(t + dur);
    } catch (e) { /* sound is decoration */ }
  }
  function noise(dur, gain, lowpass) {
    try {
      const ac = ensure(), t = ac.currentTime;
      const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lowpass || 900;
      const g = ac.createGain(); g.gain.value = gain || 0.15;
      src.connect(f).connect(g).connect(ac.destination); src.start(t);
    } catch (e) { /* sound is decoration */ }
  }
  return {
    click: () => tone(620, 0.06, "triangle", 0.08),
    keyBeep: () => tone(880, 0.09, "square", 0.05),
    dialTurn: () => { noise(0.07, 0.1, 2400); tone(340, 0.07, "triangle", 0.07); },
    clunk: () => { noise(0.22, 0.25, 420); tone(96, 0.28, "sine", 0.22, 58); },
    creak: () => tone(140, 0.55, "sawtooth", 0.045, 210),
    pickup: () => { tone(660, 0.12, "sine", 0.1); setTimeout(() => tone(990, 0.16, "sine", 0.1), 90); },
    denied: () => { tone(196, 0.18, "square", 0.07); setTimeout(() => tone(165, 0.24, "square", 0.07), 150); },
    unlock: () => { noise(0.12, 0.18, 3000); tone(523, 0.2, "sine", 0.12);
      setTimeout(() => tone(784, 0.32, "sine", 0.12), 140); },
    win: () => [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => tone(f, 0.5, "sine", 0.13), i * 170)),
  };
})();
