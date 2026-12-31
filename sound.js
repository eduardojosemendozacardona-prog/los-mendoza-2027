// MENDOZA KOMBAT — Studio-Grade Web Audio DSP Engine (Zero Leaks, Shared Noise Buffer, Lookahead Scheduler)
// Master Bus: DynamicsCompressor -> MasterGain -> Destination
// Reverb Bus: Highpass(200Hz) -> ConvolverNode (damped stereo IR) -> Lowpass(3800Hz) -> MasterBus
// Music Bus:  Dedicated musicGain with automatic ducking + 25ms lookahead scheduler + resonant 90s MK acid bass

(() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let masterGain = null;
  let masterComp = null;
  let reverbInput = null;
  let musicGain = null;
  let noiseBuffer = null;
  let softClipCurve = null;
  let muted = false;

  // Lookahead music scheduler state
  let musicTimer = null;
  let musicStep = 0;
  let nextNoteTime = 0;
  let dangerMode = false;
  let musicActive = false;

  // Robust Spanish SpeechSynthesis state
  let cachedEsVoice = null;
  let activeUtterance = null;
  let speakTimer = null;

  function pickSpanishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    return (
      voices.find((v) => /^es-CO/i.test(v.lang)) ||
      voices.find((v) => /^es-(MX|419|AR|CL|PE|VE)/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang)) ||
      null
    );
  }

  if ("speechSynthesis" in window) {
    cachedEsVoice = pickSpanishVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      cachedEsVoice = pickSpanishVoice();
    };
  }

  function makeSoftClipCurve(amount = 2.6) {
    const n = 2048;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
    }
    return curve;
  }

  function buildDampedIR(c, seconds = 1.45, decay = 2.9) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // Progressive high-frequency damping so tail sounds warm & dark, never grainy
        const alpha = 0.35 * (1 - t * 0.72) + 0.06;
        lp = lp + alpha * (white - lp);
        data[i] = lp * env * 0.65;
      }
    }
    return buf;
  }

  function buildSharedNoiseBuffer(c, seconds = 2.2) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function ensure() {
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();

      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -12;
      masterComp.knee.value = 14;
      masterComp.ratio.value = 5.5;
      masterComp.attack.value = 0.002;
      masterComp.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.92;

      masterComp.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Clean studio reverb bus: HPF(200Hz) -> Convolver -> LPF(3800Hz) -> masterComp
      reverbInput = ctx.createGain();
      reverbInput.gain.value = 1.0;
      const revHp = ctx.createBiquadFilter();
      revHp.type = "highpass";
      revHp.frequency.value = 200;
      const convolver = ctx.createConvolver();
      convolver.buffer = buildDampedIR(ctx, 1.45, 2.9);
      const revLp = ctx.createBiquadFilter();
      revLp.type = "lowpass";
      revLp.frequency.value = 3800;
      const revReturn = ctx.createGain();
      revReturn.gain.value = 0.42;

      reverbInput.connect(revHp);
      revHp.connect(convolver);
      convolver.connect(revLp);
      revLp.connect(revReturn);
      revReturn.connect(masterComp);

      // Dedicated music bus with ducking support
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.78;
      musicGain.connect(masterComp);

      noiseBuffer = buildSharedNoiseBuffer(ctx, 2.2);
      softClipCurve = makeSoftClipCurve(2.6);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function jitter(val, pct = 0.07) {
    return val * (1 + (Math.random() * 2 - 1) * pct);
  }

  function duckMusic(durationSec = 0.75, level = 0.24) {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    try {
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setTargetAtTime(level, now, 0.03);
      musicGain.gain.setTargetAtTime(0.78, now + durationSec, 0.18);
    } catch (_) {}
  }

  // Clean, zero-leak oscillator tone with optional lowpass filter, 2x oversampled soft-clip & reverb send
  function tone(opts) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const {
      freq = 220,
      freqEnd = null,
      dur = 0.16,
      type = "triangle",
      vol = 0.22,
      attack = 0.002,
      delay = 0,
      wet = 0,
      drive = 0,
      lpFreq = null,
      lpFreqEnd = null,
      lpQ = 1.2,
      dest = null,
      atTime = null
    } = opts;

    const now = (atTime !== null ? atTime : c.currentTime) + delay;
    const safeStart = Math.max(18, freq);
    const safeEnd = freqEnd !== null ? Math.max(18, freqEnd) : null;

    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(safeStart, now);
    if (safeEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(safeEnd, now + Math.max(0.01, dur));
    }

    const nodes = [osc];
    let chain = osc;

    if (lpFreq !== null) {
      const filt = c.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(Math.max(40, lpFreq), now);
      if (lpFreqEnd !== null) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(40, lpFreqEnd), now + Math.max(0.01, dur));
      }
      filt.Q.value = lpQ;
      chain.connect(filt);
      chain = filt;
      nodes.push(filt);
    }

    if (drive > 0) {
      const pre = c.createGain();
      pre.gain.value = 1 + drive * 2.5;
      const ws = c.createWaveShaper();
      ws.curve = softClipCurve;
      ws.oversample = "2x";
      chain.connect(pre);
      pre.connect(ws);
      chain = ws;
      nodes.push(pre, ws);
    }

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.015, dur));
    g.gain.linearRampToValueAtTime(0, now + dur + 0.014);
    chain.connect(g);
    nodes.push(g);

    const out = dest || masterComp;
    g.connect(out);

    let wetGain = null;
    if (wet > 0 && reverbInput) {
      wetGain = c.createGain();
      wetGain.gain.value = wet;
      g.connect(wetGain);
      wetGain.connect(reverbInput);
      nodes.push(wetGain);
    }

    osc.onended = () => {
      for (let i = 0; i < nodes.length; i++) {
        try { nodes[i].disconnect(); } catch (_) {}
      }
    };

    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Zero-allocation shared noise buffer with filter frequency sweep (freq -> freqEnd) and clean disconnect
  function filteredNoise(opts) {
    if (muted) return;
    const c = ensure();
    if (!c || !noiseBuffer) return;
    const {
      dur = 0.14,
      vol = 0.24,
      attack = 0.0015,
      filterType = "bandpass",
      freq = 1200,
      freqEnd = null,
      q = 1.4,
      delay = 0,
      wet = 0,
      drive = 0,
      dest = null,
      atTime = null
    } = opts;

    const now = (atTime !== null ? atTime : c.currentTime) + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filt = c.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(Math.max(40, freq), now);
    if (freqEnd !== null) {
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + Math.max(0.01, dur));
    }
    filt.Q.value = q;

    const nodes = [src, filt];
    src.connect(filt);
    let chain = filt;

    if (drive > 0) {
      const pre = c.createGain();
      pre.gain.value = 1 + drive * 2.2;
      const ws = c.createWaveShaper();
      ws.curve = softClipCurve;
      ws.oversample = "2x";
      chain.connect(pre);
      pre.connect(ws);
      chain = ws;
      nodes.push(pre, ws);
    }

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.012, dur));
    g.gain.linearRampToValueAtTime(0, now + dur + 0.014);
    chain.connect(g);
    nodes.push(g);

    const out = dest || masterComp;
    g.connect(out);

    if (wet > 0 && reverbInput) {
      const wetGain = c.createGain();
      wetGain.gain.value = wet;
      g.connect(wetGain);
      wetGain.connect(reverbInput);
      nodes.push(wetGain);
    }

    src.onended = () => {
      for (let i = 0; i < nodes.length; i++) {
        try { nodes[i].disconnect(); } catch (_) {}
      }
    };

    const offset = Math.random() * 1.0;
    src.start(now, offset, dur + 0.025);
    src.stop(now + dur + 0.022);
  }

  function speakDeep(text, rate = 0.92, pitch = 0.62) {
    if (muted || !("speechSynthesis" in window)) return;
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    duckMusic(1.15, 0.22);
    const launch = () => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "es-CO";
        if (!cachedEsVoice) cachedEsVoice = pickSpanishVoice();
        if (cachedEsVoice) u.voice = cachedEsVoice;
        u.rate = rate;
        u.pitch = pitch;
        u.volume = 1;
        activeUtterance = u;
        u.onend = () => { if (activeUtterance === u) activeUtterance = null; };
        u.onerror = () => { if (activeUtterance === u) activeUtterance = null; };
        window.speechSynthesis.speak(u);
      } catch (_) {}
    };
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        speakTimer = setTimeout(() => { speakTimer = null; launch(); }, 32);
      } else {
        launch();
      }
    } catch (_) {}
  }

  // 90s Mortal Kombat Industrial-Techno Combat Music (25ms Lookahead Scheduler + Resonant Acid Bass)
  const BASS_BARS = [
    [55, 0, 55, 65.4, 55, 0, 73.4, 65.4, 55, 0, 55, 82.4, 73.4, 65.4, 58.3, 55],
    [55, 0, 55, 65.4, 55, 0, 82.4, 73.4, 65.4, 0, 65.4, 73.4, 82.4, 73.4, 65.4, 58.3],
    [49, 0, 49, 55, 49, 0, 65.4, 55, 55, 0, 55, 73.4, 82.4, 73.4, 65.4, 55],
    [55, 55, 0, 65.4, 73.4, 0, 82.4, 73.4, 87.3, 82.4, 73.4, 65.4, 73.4, 65.4, 58.3, 55]
  ];
  const LEAD_BARS = [
    [220, 0, 220, 261.6, 0, 293.7, 261.6, 0, 220, 0, 329.6, 0, 293.7, 261.6, 220, 0],
    [220, 0, 261.6, 0, 293.7, 329.6, 293.7, 261.6, 246.9, 0, 220, 0, 196, 220, 261.6, 0],
    [196, 0, 196, 220, 0, 261.6, 246.9, 0, 220, 0, 293.7, 0, 329.6, 293.7, 261.6, 0],
    [329.6, 0, 293.7, 261.6, 293.7, 0, 329.6, 392, 349.2, 0, 329.6, 293.7, 261.6, 246.9, 220, 0]
  ];

  function scheduleMusicStep(stepIdx, time) {
    if (muted || !musicGain) return;
    const bar = Math.floor(stepIdx / 16) % 4;
    const s = stepIdx % 16;

    // 4-on-the-floor industrial kick + snare fill on bar 4 end
    if (s % 4 === 0 || (bar === 3 && s === 14)) {
      tone({ freq: 118, freqEnd: 38, dur: 0.11, type: "sine", vol: 0.24, attack: 0.0015, dest: musicGain, atTime: time });
    }
    if (s === 4 || s === 12 || (bar === 3 && s === 15)) {
      filteredNoise({ dur: 0.09, vol: 0.12, filterType: "bandpass", freq: 1950, freqEnd: 950, q: 1.2, wet: 0.14, dest: musicGain, atTime: time });
    }
    if (s % 2 === 1) {
      filteredNoise({ dur: 0.032, vol: 0.045, filterType: "highpass", freq: 6800, q: 0.9, dest: musicGain, atTime: time });
    }

    // Resonant 90s MK acid sawtooth bass
    const bass = BASS_BARS[bar][s];
    if (bass) {
      tone({
        freq: bass,
        dur: 0.105,
        type: "sawtooth",
        vol: 0.14,
        attack: 0.002,
        drive: 0.45,
        lpFreq: dangerMode ? 1250 : 880,
        lpFreqEnd: 220,
        lpQ: 4.5,
        dest: musicGain,
        atTime: time
      });
    }

    // Filtered industrial synth lead
    const lead = LEAD_BARS[bar][s];
    if (lead && (bar % 2 === 1 || dangerMode || s < 8)) {
      tone({
        freq: lead,
        dur: 0.095,
        type: "square",
        vol: 0.055,
        attack: 0.003,
        lpFreq: 2200,
        lpFreqEnd: 900,
        lpQ: 2.2,
        wet: 0.18,
        dest: musicGain,
        atTime: time
      });
    }
  }

  function musicSchedulerTick() {
    if (!musicActive || !ctx) return;
    if (nextNoteTime < ctx.currentTime - 0.5) nextNoteTime = ctx.currentTime + 0.05;
    const stepDur = dangerMode ? 0.102 : 0.114; // ~131 BPM normal -> ~147 BPM critical HP!
    while (nextNoteTime < ctx.currentTime + 0.1) {
      scheduleMusicStep(musicStep, nextNoteTime);
      nextNoteTime += stepDur;
      musicStep = (musicStep + 1) % 64;
    }
  }

  function startMusic() {
    if (musicTimer) return;
    const c = ensure();
    if (!c) return;
    musicActive = true;
    musicStep = 0;
    nextNoteTime = c.currentTime + 0.06;
    if (musicGain) musicGain.gain.setTargetAtTime(0.78, c.currentTime, 0.04);
    musicTimer = setInterval(musicSchedulerTick, 25);
  }

  function stopMusic() {
    musicActive = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) {
      ctx.suspend().catch(() => {});
    } else if (!muted) {
      ctx.resume().catch(() => {});
    }
  });

  window.KombatSound = {
    unlock() { ensure(); },
    cancelVoice() {
      if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
      activeUtterance = null;
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },
    toggleMute() {
      muted = !muted;
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, ctx.currentTime, 0.015);
      }
      if (muted) this.cancelVoice();
      return muted;
    },
    isMuted() { return muted; },
    setDangerMode(isDanger) { dangerMode = !!isDanger; },
    startMusic,
    stopMusic,

    // UI Feedback
    select() {
      tone({ freq: jitter(520, 0.03), freqEnd: 780, dur: 0.055, type: "triangle", vol: 0.12, lpFreq: 2600 });
    },
    confirm() {
      tone({ freq: 110, freqEnd: 46, dur: 0.24, type: "sine", vol: 0.34, drive: 0.3 });
      tone({ freq: 330, freqEnd: 440, dur: 0.22, type: "sawtooth", vol: 0.15, lpFreq: 1800, wet: 0.32 });
      filteredNoise({ dur: 0.12, vol: 0.16, filterType: "bandpass", freq: 1400, freqEnd: 420, wet: 0.24 });
    },

    // Movement & Air Cuts
    jump() {
      filteredNoise({ dur: 0.11, vol: 0.13, filterType: "bandpass", freq: 360, freqEnd: 1450, q: 1.8 });
      tone({ freq: jitter(170), freqEnd: 390, dur: 0.12, type: "triangle", vol: 0.11 });
    },
    land() {
      tone({ freq: jitter(96), freqEnd: 42, dur: 0.085, type: "sine", vol: 0.2 });
      filteredNoise({ dur: 0.06, vol: 0.11, filterType: "lowpass", freq: 520, freqEnd: 180 });
    },
    whoosh(isHeavy = false) {
      filteredNoise({
        dur: isHeavy ? 0.16 : 0.1,
        vol: isHeavy ? 0.22 : 0.15,
        filterType: "bandpass",
        freq: jitter(isHeavy ? 420 : 620),
        freqEnd: jitter(isHeavy ? 2400 : 1950),
        q: isHeavy ? 2.4 : 1.9,
        wet: 0.1
      });
    },

    // Visceral 3-Layer MK Combat Impacts with ±7% randomization & combo scaling
    punch(combo = 1) {
      const boost = Math.min(1.22, 1 + (combo - 1) * 0.05);
      // 1) Crisp 12ms flesh slap transient
      filteredNoise({ dur: 0.022, vol: 0.26 * boost, attack: 0.001, filterType: "highpass", freq: jitter(2200), drive: 0.35 });
      // 2) Swept mid-meat "thwack"
      filteredNoise({ dur: 0.085, vol: 0.28 * boost, attack: 0.0015, filterType: "bandpass", freq: jitter(2400 * boost), freqEnd: 380, q: 1.7, wet: 0.12, drive: 0.4 });
      // 3) Chest sub-punch
      tone({ freq: jitter(185), freqEnd: 48, dur: 0.12, type: "sine", vol: 0.34, attack: 0.0015, drive: 0.25 });
    },
    kick(combo = 1) {
      const boost = Math.min(1.25, 1 + (combo - 1) * 0.05);
      filteredNoise({ dur: 0.026, vol: 0.3 * boost, attack: 0.001, filterType: "bandpass", freq: jitter(2600), freqEnd: 600, drive: 0.5 });
      filteredNoise({ dur: 0.12, vol: 0.32 * boost, attack: 0.0015, filterType: "bandpass", freq: jitter(1800), freqEnd: 260, q: 1.4, wet: 0.18, drive: 0.55 });
      tone({ freq: jitter(150), freqEnd: 34, dur: 0.18, type: "sine", vol: 0.42, attack: 0.0015, drive: 0.4 });
      tone({ freq: jitter(280), freqEnd: 65, dur: 0.13, type: "triangle", vol: 0.24, lpFreq: 900 });
    },
    uppercut() {
      duckMusic(0.45, 0.35);
      // Jaw bone crack + explosive ascending air + chest launch boom
      filteredNoise({ dur: 0.03, vol: 0.36, attack: 0.001, filterType: "bandpass", freq: 3400, freqEnd: 1100, q: 4.5, drive: 0.65, wet: 0.2 });
      filteredNoise({ dur: 0.22, vol: 0.32, attack: 0.002, filterType: "bandpass", freq: 520, freqEnd: 3100, q: 1.8, wet: 0.26, drive: 0.4 });
      tone({ freq: 145, freqEnd: 32, dur: 0.28, type: "sine", vol: 0.48, attack: 0.0015, drive: 0.45 });
      tone({ freq: 240, freqEnd: 660, dur: 0.16, type: "sawtooth", vol: 0.18, lpFreq: 1800, wet: 0.25 });
    },
    // Realistic double-bounce wet-asphalt knockdown
    knockdown() {
      tone({ freq: jitter(102), freqEnd: 28, dur: 0.22, type: "sine", vol: 0.44, attack: 0.0015, drive: 0.3 });
      filteredNoise({ dur: 0.15, vol: 0.24, filterType: "lowpass", freq: 580, freqEnd: 140, wet: 0.16 });
      // Secondary bounce 95ms later + wet asphalt grit
      tone({ freq: jitter(82), freqEnd: 34, dur: 0.11, type: "sine", vol: 0.18, delay: 0.095 });
      filteredNoise({ dur: 0.09, vol: 0.12, filterType: "bandpass", freq: 1800, freqEnd: 600, delay: 0.09, wet: 0.1 });
    },
    // Authentic forearm thud + static inharmonic metallic guard ring (NO 8-bit pitch-bend!)
    block() {
      tone({ freq: jitter(215), freqEnd: 92, dur: 0.07, type: "triangle", vol: 0.26, attack: 0.0015 });
      filteredNoise({ dur: 0.04, vol: 0.2, attack: 0.001, filterType: "bandpass", freq: jitter(2100), q: 2.2 });
      [1180, 1740, 2620].forEach((f, idx) => {
        tone({ freq: jitter(f, 0.03), dur: 0.055 - idx * 0.008, type: "sine", vol: 0.11 - idx * 0.025, attack: 0.001, wet: 0.14 });
      });
    },
    toasty() {
      [587.3, 739.9, 880, 1174.6].forEach((f, idx) => {
        tone({ freq: f, dur: 0.11, type: "triangle", vol: 0.16, delay: idx * 0.05, lpFreq: 3200, wet: 0.25 });
      });
      speakDeep("¡Sabroso!", 1.25, 1.35);
    },

    // Super & Status Cues
    superReady() {
      [330, 440, 659.2].forEach((f, idx) => {
        tone({ freq: f, dur: 0.16, type: "triangle", vol: 0.14, delay: idx * 0.055, wet: 0.28 });
      });
    },
    superCast() {
      duckMusic(0.85, 0.25);
      tone({ freq: 110, freqEnd: 460, dur: 0.34, type: "sawtooth", vol: 0.24, drive: 0.55, lpFreq: 600, lpFreqEnd: 2600, wet: 0.32 });
      tone({ freq: 92, freqEnd: 32, dur: 0.38, type: "sine", vol: 0.42, drive: 0.3 });
      filteredNoise({ dur: 0.3, vol: 0.26, filterType: "bandpass", freq: 450, freqEnd: 2800, q: 1.5, wet: 0.32 });
    },
    superHit() {
      duckMusic(0.55, 0.28);
      tone({ freq: 140, freqEnd: 28, dur: 0.3, type: "sine", vol: 0.5, attack: 0.0015, drive: 0.5 });
      filteredNoise({ dur: 0.2, vol: 0.36, attack: 0.001, filterType: "bandpass", freq: 2800, freqEnd: 320, q: 1.3, drive: 0.6, wet: 0.28 });
      tone({ freq: 520, freqEnd: 120, dur: 0.18, type: "sawtooth", vol: 0.2, lpFreq: 2000, wet: 0.25 });
    },
    heal() {
      [523.2, 659.2, 783.9, 1046.5].forEach((f, idx) => {
        tone({ freq: f, dur: 0.22, type: "sine", vol: 0.14, delay: idx * 0.06, wet: 0.38 });
      });
    },

    // Fatality Act 2 Specialized Cues (NO MORE 3.5s SILENCE!)
    waPing() {
      tone({ freq: 880, dur: 0.08, type: "sine", vol: 0.22, attack: 0.002, wet: 0.2 });
      tone({ freq: 1318.5, dur: 0.13, type: "sine", vol: 0.24, delay: 0.075, wet: 0.25 });
    },
    thunder() {
      tone({ freq: 110, freqEnd: 28, dur: 0.48, type: "sine", vol: 0.46, attack: 0.002, drive: 0.45 });
      filteredNoise({ dur: 0.055, vol: 0.38, attack: 0.001, filterType: "highpass", freq: 1600, drive: 0.6, wet: 0.3 });
      filteredNoise({ dur: 0.62, vol: 0.28, attack: 0.02, filterType: "lowpass", freq: 640, freqEnd: 120, delay: 0.04, wet: 0.42 });
    },
    stampSlam() {
      tone({ freq: 120, freqEnd: 34, dur: 0.26, type: "sine", vol: 0.48, attack: 0.001, drive: 0.45 });
      filteredNoise({ dur: 0.12, vol: 0.32, attack: 0.001, filterType: "bandpass", freq: 1400, freqEnd: 280, q: 1.5, wet: 0.28 });
      tone({ freq: 420, dur: 0.14, type: "triangle", vol: 0.18, wet: 0.25 });
    },
    bellChime() {
      [523.2, 1049, 1568].forEach((f, idx) => {
        tone({ freq: f, dur: 0.72 - idx * 0.14, type: "sine", vol: 0.18 - idx * 0.045, attack: 0.004, wet: 0.45 });
      });
    },
    slash() {
      filteredNoise({ dur: 0.14, vol: 0.3, attack: 0.001, filterType: "bandpass", freq: 4200, freqEnd: 750, q: 3.2, drive: 0.5, wet: 0.22 });
      tone({ freq: 1450, freqEnd: 280, dur: 0.11, type: "sawtooth", vol: 0.14, lpFreq: 2800 });
    },
    laserBlast() {
      tone({ freq: 920, freqEnd: 110, dur: 0.45, type: "sawtooth", vol: 0.26, drive: 0.6, lpFreq: 3200, lpFreqEnd: 360, lpQ: 4, wet: 0.32 });
      tone({ freq: 115, freqEnd: 32, dur: 0.42, type: "sine", vol: 0.4, drive: 0.35 });
      filteredNoise({ dur: 0.36, vol: 0.24, filterType: "bandpass", freq: 2600, freqEnd: 420, q: 2.2, wet: 0.3 });
    },
    electricZap() {
      for (let i = 0; i < 4; i++) {
        tone({ freq: jitter(680 + i * 240), freqEnd: 190, dur: 0.065, type: "sawtooth", vol: 0.18, delay: i * 0.055, lpFreq: 2600, drive: 0.55 });
        filteredNoise({ dur: 0.05, vol: 0.2, filterType: "bandpass", freq: jitter(3400), q: 4.5, delay: i * 0.055, wet: 0.18 });
      }
    },
    boneSnap() {
      // Crisp, dry comedic knee-crack for Carlos!
      filteredNoise({ dur: 0.024, vol: 0.38, attack: 0.001, filterType: "bandpass", freq: 2800, freqEnd: 950, q: 6.5, drive: 0.65 });
      filteredNoise({ dur: 0.032, vol: 0.32, attack: 0.001, filterType: "bandpass", freq: 4100, freqEnd: 1600, q: 7.0, delay: 0.045, drive: 0.6 });
      tone({ freq: 160, freqEnd: 52, dur: 0.09, type: "triangle", vol: 0.28 });
    },

    // Bronze MK Temple Gong with slow metallic bloom & ±3Hz beating
    gong(text) {
      duckMusic(1.3, 0.2);
      // Heavy mallet sub-hit
      tone({ freq: 72, freqEnd: 38, dur: 0.55, type: "sine", vol: 0.42, attack: 0.003 });
      // Inharmonic bronze partials with bloom + beating pairs
      [148, 151, 219, 222.5, 314, 466, 612].forEach((f, idx) => {
        tone({
          freq: f,
          dur: 2.3 - idx * 0.18,
          type: idx < 4 ? "triangle" : "sine",
          vol: 0.15 - idx * 0.015,
          attack: 0.035 + idx * 0.012,
          wet: 0.48
        });
      });
      if (text) speakDeep(text, 0.94, 0.62);
    },

    ko(isFlawless = false) {
      duckMusic(1.6, 0.15);
      tone({ freq: 112, freqEnd: 26, dur: 0.65, type: "sine", vol: 0.52, drive: 0.45 });
      filteredNoise({ dur: 0.38, vol: 0.36, filterType: "lowpass", freq: 1400, freqEnd: 220, wet: 0.38, drive: 0.4 });
      speakDeep(isFlawless ? "¡Victoria impecable!" : "¡K.O.!", 0.88, 0.58);
    },

    finishHim() {
      duckMusic(2.4, 0.14);
      // Iconic ominous double war-drum (ta-DUM!) + filtered dark drone
      tone({ freq: 92, freqEnd: 36, dur: 0.24, type: "sine", vol: 0.42, attack: 0.002, drive: 0.35 });
      tone({ freq: 108, freqEnd: 28, dur: 0.72, type: "sine", vol: 0.54, attack: 0.002, delay: 0.22, drive: 0.45 });
      tone({ freq: 55, dur: 1.5, type: "sawtooth", vol: 0.18, attack: 0.08, lpFreq: 260, lpFreqEnd: 110, delay: 0.2, wet: 0.35 });
      tone({ freq: 55.7, dur: 1.5, type: "sawtooth", vol: 0.16, attack: 0.08, lpFreq: 260, lpFreqEnd: 110, delay: 0.2, wet: 0.35 });
      speakDeep("¡Remátalo!", 0.82, 0.55);
    },

    // Cinematic MK11 Fatality BRAAAM (detuned filtered sawtooths + sub + war drums)
    fatality(name) {
      stopMusic();
      tone({ freq: 44, dur: 2.3, type: "sawtooth", vol: 0.26, attack: 0.05, lpFreq: 340, lpFreqEnd: 110, lpQ: 2.4, drive: 0.4, wet: 0.3 });
      tone({ freq: 44.65, dur: 2.3, type: "sawtooth", vol: 0.24, attack: 0.05, lpFreq: 340, lpFreqEnd: 110, lpQ: 2.4, drive: 0.4, wet: 0.3 });
      tone({ freq: 88, freqEnd: 30, dur: 1.2, type: "sine", vol: 0.46, attack: 0.004 });
      filteredNoise({ dur: 0.55, vol: 0.28, filterType: "lowpass", freq: 900, freqEnd: 180, wet: 0.36 });
      if (name) speakDeep(`Fatality... ${name}`, 0.86, 0.56);
    },

    // Slow-Mo MK11 X-Ray Bone Shatter (pre-suction + 7 resonant bone cracks + clean sub drop)
    xrayCrack() {
      // Pre-suction slow-mo dip (60ms)
      filteredNoise({ dur: 0.065, vol: 0.2, filterType: "bandpass", freq: 2400, freqEnd: 320, q: 2.2 });
      // Sub-bass impact drop (DRY — zero mud in reverb!)
      tone({ freq: 118, freqEnd: 24, dur: 0.95, type: "sine", vol: 0.54, attack: 0.002, delay: 0.055, drive: 0.4 });
      // 7 staggered resonant bone/cartilage micro-fractures
      const cracks = [
        { t: 0.06, f: 2200, e: 900, v: 0.36 },
        { t: 0.11, f: 3900, e: 1400, v: 0.34 },
        { t: 0.17, f: 1850, e: 650, v: 0.32 },
        { t: 0.25, f: 4700, e: 1900, v: 0.3 },
        { t: 0.34, f: 2900, e: 1100, v: 0.34 },
        { t: 0.46, f: 3600, e: 1300, v: 0.28 },
        { t: 0.62, f: 2400, e: 820, v: 0.26 }
      ];
      cracks.forEach((cr) => {
        filteredNoise({ dur: 0.028, vol: cr.v, attack: 0.001, filterType: "bandpass", freq: cr.f, freqEnd: cr.e, q: 6.2, delay: cr.t, drive: 0.65, wet: 0.18 });
      });
    },

    // Blood-Metal FATALITY Freeze-Frame Stamp (anvil clang + dark brass BRAAAM)
    fatalityStamp(winnerName) {
      tone({ freq: 98, freqEnd: 24, dur: 1.15, type: "sine", vol: 0.54, attack: 0.002, drive: 0.45 });
      tone({ freq: 73.4, dur: 1.5, type: "sawtooth", vol: 0.22, attack: 0.02, lpFreq: 380, lpFreqEnd: 120, drive: 0.45, wet: 0.36 });
      tone({ freq: 74.1, dur: 1.5, type: "sawtooth", vol: 0.2, attack: 0.02, lpFreq: 380, lpFreqEnd: 120, drive: 0.45, wet: 0.36 });
      // Metallic anvil strike
      [890, 1420, 2310].forEach((f, idx) => {
        tone({ freq: f, dur: 0.42 - idx * 0.09, type: "triangle", vol: 0.14 - idx * 0.03, attack: 0.001, wet: 0.45 });
      });
      if (winnerName) speakDeep(`Fatality... ${winnerName} gana`, 0.84, 0.56);
    },

    victoryFanfare() {
      const notes = [220, 261.6, 329.6, 440];
      notes.forEach((f, idx) => {
        tone({ freq: f, dur: idx === 3 ? 0.95 : 0.22, type: "sawtooth", vol: 0.14, delay: idx * 0.11, lpFreq: 1800, lpFreqEnd: 700, wet: 0.42 });
      });
      tone({ freq: 110, dur: 1.1, type: "sine", vol: 0.32, delay: 0.32 });
    }
  };
})();
