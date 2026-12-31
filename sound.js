// MENDOZA KOMBAT — Procedural Arcade Fighting Sound Engine (Web Audio API)
window.KombatSound = (() => {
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

  function tone(freq, dur, type = "triangle", vol = 0.16, slideTo = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol = 0.16, freq = 900, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(freq, t0);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { muted = !muted; return muted; },
    unlock: () => { ensure(); },
    select: () => tone(520, 0.08, "triangle", 0.12, 740),
    whoosh: () => noise(0.09, 0.12, 1600),
    punch: () => {
      tone(150, 0.11, "sawtooth", 0.2, 55);
      noise(0.08, 0.22, 650);
    },
    kick: () => {
      tone(120, 0.15, "sawtooth", 0.24, 42);
      noise(0.11, 0.25, 450);
    },
    block: () => {
      tone(780, 0.07, "square", 0.1, 520);
      noise(0.05, 0.1, 2400);
    },
    jump: () => tone(260, 0.11, "triangle", 0.12, 520),
    superCast: () => {
      [330, 440, 554, 659, 880].forEach((f, i) => tone(f, 0.18, "sawtooth", 0.13, f * 1.12, i * 0.045));
    },
    bell: () => {
      tone(880, 0.35, "sine", 0.18, 860, 0);
      tone(1320, 0.35, "triangle", 0.12, 1290, 0.02);
    },
    ko: () => {
      tone(160, 0.45, "sawtooth", 0.28, 35, 0);
      noise(0.35, 0.28, 300, 0);
      tone(523, 0.18, "triangle", 0.15, null, 0.35);
      tone(659, 0.18, "triangle", 0.15, null, 0.48);
      tone(784, 0.35, "triangle", 0.18, null, 0.60);
    }
  };
})();
