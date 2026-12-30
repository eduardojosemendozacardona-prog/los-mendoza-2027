// Procedural Web Audio API sound engine (0 KB assets, instant mobile response)
window.MendozaSound = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "triangle", vol = 0.14, slideTo = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { muted = !muted; return muted; },
    unlock: () => { ensure(); },
    jump: (double = false) => {
      if (double) {
        tone(420, 0.14, "sine", 0.15, 780);
      } else {
        tone(280, 0.13, "triangle", 0.15, 560);
      }
    },
    uva: () => {
      tone(660, 0.09, "sine", 0.13, 880, 0);
      tone(880, 0.12, "sine", 0.11, 1175, 0.05);
    },
    bunuelo: () => {
      tone(523, 0.08, "triangle", 0.15, 659, 0);
      tone(784, 0.14, "triangle", 0.14, 1046, 0.06);
    },
    maleta: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, "triangle", 0.13, null, i * 0.055));
    },
    fever: () => {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, "triangle", 0.15, null, i * 0.07));
    },
    shieldBreak: () => {
      tone(440, 0.18, "sawtooth", 0.1, 220, 0);
      tone(587, 0.14, "sine", 0.11, 880, 0.08);
    },
    hit: () => {
      tone(190, 0.24, "sawtooth", 0.14, 70, 0);
      tone(140, 0.28, "triangle", 0.12, 55, 0.07);
    },
    gameover: () => {
      [392, 349, 330, 262].forEach((f, i) => tone(f, 0.2, "triangle", 0.13, null, i * 0.11));
    }
  };
})();
