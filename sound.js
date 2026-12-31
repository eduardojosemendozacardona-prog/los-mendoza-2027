// MENDOZA KOMBAT — Real Mastered Studio MP3 Audio + Web Audio DSP Hybrid Engine
// ZERO robotic browser SpeechSynthesis! Uses real neural Colombian MK announcer MP3s & mastered cinema SFX MP3s.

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

  // Real pre-mastered studio MP3 clips (voices + cinema SFX)
  const AUDIO_FILES = {
    voice_round1:   "assets/audio/voice_round1.mp3",
    voice_round2:   "assets/audio/voice_round2.mp3",
    voice_round3:   "assets/audio/voice_round3.mp3",
    voice_fight:    "assets/audio/voice_fight.mp3",
    voice_finish:   "assets/audio/voice_finish.mp3",
    voice_fatality: "assets/audio/voice_fatality.mp3",
    voice_ko:       "assets/audio/voice_ko.mp3",
    voice_flawless: "assets/audio/voice_flawless.mp3",
    voice_sabroso:  "assets/audio/voice_sabroso.mp3",
    voice_hurt_m:   "assets/audio/voice_hurt_m.mp3",
    voice_hurt_f:   "assets/audio/voice_hurt_f.mp3",
    voice_ko_m:     "assets/audio/voice_ko_m.mp3",
    voice_ko_f:     "assets/audio/voice_ko_f.mp3",
    sfx_punch:        "assets/audio/sfx_punch.mp3",
    sfx_kick:         "assets/audio/sfx_kick.mp3",
    sfx_uppercut:     "assets/audio/sfx_uppercut.mp3",
    sfx_knockdown:    "assets/audio/sfx_knockdown.mp3",
    sfx_gong:         "assets/audio/sfx_gong.mp3",
    sfx_xray:         "assets/audio/sfx_xray.mp3",
    sfx_fatality_hit: "assets/audio/sfx_fatality_hit.mp3",
    sfx_thunder:      "assets/audio/sfx_thunder.mp3"
  };

  const decodedBuffers = {};
  const htmlAudioFallbacks = {};
  let activeVoiceSource = null;
  let activeHtmlVoice = null;
  let preloadStarted = false;

  // Lookahead music scheduler state
  let musicTimer = null;
  let musicStep = 0;
  let nextNoteTime = 0;
  let dangerMode = false;
  let musicActive = false;

  function makeSoftClipCurve(amount = 2.6) {
    const n = 2048;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
    }
    return curve;
  }

  function buildDampedIR(c, seconds = 1.4, decay = 2.9) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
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

  function preloadSamples(c) {
    if (preloadStarted) return;
    preloadStarted = true;
    const map = window.MENDOZA_INLINE_AUDIO || AUDIO_FILES;
    Object.keys(AUDIO_FILES).forEach((key) => {
      const url = map[key] || AUDIO_FILES[key];
      // Prepare HTMLAudio fallback immediately (works in both HTTP & file://)
      try {
        const a = new Audio(url);
        a.preload = "auto";
        htmlAudioFallbacks[key] = a;
      } catch (_) {}
      // Decode into Web Audio Buffer for zero-latency polyphonic playback & pitch variation!
      if (c && typeof fetch === "function") {
        fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((ab) => (ab ? c.decodeAudioData(ab) : null))
          .then((buf) => { if (buf) decodedBuffers[key] = buf; })
          .catch(() => {});
      }
    });
  }

  function ensure() {
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -11;
      masterComp.knee.value = 14;
      masterComp.ratio.value = 5;
      masterComp.attack.value = 0.002;
      masterComp.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.94;
      masterComp.connect(masterGain);
      masterGain.connect(ctx.destination);

      reverbInput = ctx.createGain();
      reverbInput.gain.value = 1.0;
      const revHp = ctx.createBiquadFilter();
      revHp.type = "highpass";
      revHp.frequency.value = 200;
      const convolver = ctx.createConvolver();
      convolver.buffer = buildDampedIR(ctx, 1.4, 2.9);
      const revLp = ctx.createBiquadFilter();
      revLp.type = "lowpass";
      revLp.frequency.value = 3800;
      const revReturn = ctx.createGain();
      revReturn.gain.value = 0.38;
      reverbInput.connect(revHp);
      revHp.connect(convolver);
      convolver.connect(revLp);
      revLp.connect(revReturn);
      revReturn.connect(masterComp);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.72;
      musicGain.connect(masterComp);

      noiseBuffer = buildSharedNoiseBuffer(ctx, 2.2);
      softClipCurve = makeSoftClipCurve(2.6);
      preloadSamples(ctx);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function jitter(val, pct = 0.06) {
    return val * (1 + (Math.random() * 2 - 1) * pct);
  }

  function duckMusic(durationSec = 0.85, level = 0.22) {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    try {
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setTargetAtTime(level, now, 0.025);
      musicGain.gain.setTargetAtTime(0.72, now + durationSec, 0.18);
    } catch (_) {}
  }

  function playSample(key, opts = {}) {
    if (muted) return false;
    const c = ensure();
    const { vol = 0.95, rate = 1.0, isVoice = false, delay = 0 } = opts;

    if (isVoice) {
      if (activeVoiceSource) {
        try { activeVoiceSource.stop(); } catch (_) {}
        activeVoiceSource = null;
      }
      if (activeHtmlVoice) {
        try { activeHtmlVoice.pause(); activeHtmlVoice.currentTime = 0; } catch (_) {}
        activeHtmlVoice = null;
      }
      duckMusic(1.15, 0.2);
    }

    const buf = decodedBuffers[key];
    if (c && buf) {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.max(0.65, Math.min(1.4, rate));
      const g = c.createGain();
      g.gain.value = vol;
      src.connect(g);
      g.connect(masterComp);
      src.onended = () => {
        try { src.disconnect(); g.disconnect(); } catch (_) {}
        if (activeVoiceSource === src) activeVoiceSource = null;
      };
      if (isVoice) activeVoiceSource = src;
      src.start(c.currentTime + delay);
      return true;
    }

    // HTMLAudio fallback while decoding or in file://
    const base = htmlAudioFallbacks[key];
    if (base) {
      try {
        const clone = base.cloneNode(true);
        clone.volume = Math.min(1, vol);
        clone.playbackRate = Math.max(0.7, Math.min(1.35, rate));
        if (isVoice) activeHtmlVoice = clone;
        if (delay > 0) {
          setTimeout(() => { if (!muted) clone.play().catch(() => {}); }, delay * 1000);
        } else {
          clone.play().catch(() => {});
        }
        return true;
      } catch (_) {}
    }
    return false;
  }

  function tone(opts) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const {
      freq = 220, freqEnd = null, dur = 0.16, type = "triangle", vol = 0.22,
      attack = 0.002, delay = 0, wet = 0, drive = 0,
      lpFreq = null, lpFreqEnd = null, lpQ = 1.2, dest = null, atTime = null
    } = opts;
    const now = (atTime !== null ? atTime : c.currentTime) + delay;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(18, freq), now);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(18, freqEnd), now + Math.max(0.01, dur));

    const nodes = [osc];
    let chain = osc;
    if (lpFreq !== null) {
      const filt = c.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(Math.max(40, lpFreq), now);
      if (lpFreqEnd !== null) filt.frequency.exponentialRampToValueAtTime(Math.max(40, lpFreqEnd), now + Math.max(0.01, dur));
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
      chain.connect(pre); pre.connect(ws);
      chain = ws;
      nodes.push(pre, ws);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.015, dur));
    g.gain.linearRampToValueAtTime(0, now + dur + 0.014);
    chain.connect(g);
    g.connect(dest || masterComp);
    nodes.push(g);
    if (wet > 0 && reverbInput) {
      const wg = c.createGain();
      wg.gain.value = wet;
      g.connect(wg); wg.connect(reverbInput);
      nodes.push(wg);
    }
    osc.onended = () => { for (let i = 0; i < nodes.length; i++) { try { nodes[i].disconnect(); } catch (_) {} } };
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function filteredNoise(opts) {
    if (muted) return;
    const c = ensure();
    if (!c || !noiseBuffer) return;
    const {
      dur = 0.14, vol = 0.24, attack = 0.0015, filterType = "bandpass",
      freq = 1200, freqEnd = null, q = 1.4, delay = 0, wet = 0, drive = 0, dest = null, atTime = null
    } = opts;
    const now = (atTime !== null ? atTime : c.currentTime) + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filt = c.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(Math.max(40, freq), now);
    if (freqEnd !== null) filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + Math.max(0.01, dur));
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
      chain.connect(pre); pre.connect(ws);
      chain = ws;
      nodes.push(pre, ws);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), now + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.012, dur));
    g.gain.linearRampToValueAtTime(0, now + dur + 0.014);
    chain.connect(g);
    g.connect(dest || masterComp);
    nodes.push(g);
    if (wet > 0 && reverbInput) {
      const wg = c.createGain();
      wg.gain.value = wet;
      g.connect(wg); wg.connect(reverbInput);
      nodes.push(wg);
    }
    src.onended = () => { for (let i = 0; i < nodes.length; i++) { try { nodes[i].disconnect(); } catch (_) {} } };
    src.start(now, Math.random() * 1.0, dur + 0.025);
    src.stop(now + dur + 0.022);
  }

  // 90s Mortal Kombat Industrial-Techno Combat Music (25ms Lookahead Scheduler)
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
    if (s % 4 === 0 || (bar === 3 && s === 14)) {
      tone({ freq: 118, freqEnd: 38, dur: 0.11, type: "sine", vol: 0.22, attack: 0.0015, dest: musicGain, atTime: time });
    }
    if (s === 4 || s === 12 || (bar === 3 && s === 15)) {
      filteredNoise({ dur: 0.09, vol: 0.11, filterType: "bandpass", freq: 1950, freqEnd: 950, q: 1.2, wet: 0.14, dest: musicGain, atTime: time });
    }
    if (s % 2 === 1) {
      filteredNoise({ dur: 0.032, vol: 0.04, filterType: "highpass", freq: 6800, q: 0.9, dest: musicGain, atTime: time });
    }
    const bass = BASS_BARS[bar][s];
    if (bass) {
      tone({ freq: bass, dur: 0.105, type: "sawtooth", vol: 0.13, attack: 0.002, drive: 0.45, lpFreq: dangerMode ? 1250 : 880, lpFreqEnd: 220, lpQ: 4.5, dest: musicGain, atTime: time });
    }
    const lead = LEAD_BARS[bar][s];
    if (lead && (bar % 2 === 1 || dangerMode || s < 8)) {
      tone({ freq: lead, dur: 0.095, type: "square", vol: 0.05, attack: 0.003, lpFreq: 2200, lpFreqEnd: 900, lpQ: 2.2, wet: 0.16, dest: musicGain, atTime: time });
    }
  }

  function musicSchedulerTick() {
    if (!musicActive || !ctx) return;
    if (nextNoteTime < ctx.currentTime - 0.5) nextNoteTime = ctx.currentTime + 0.05;
    const stepDur = dangerMode ? 0.102 : 0.114;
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
    if (musicGain) musicGain.gain.setTargetAtTime(0.72, c.currentTime, 0.04);
    musicTimer = setInterval(musicSchedulerTick, 25);
  }

  function stopMusic() {
    musicActive = false;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (!muted) ctx.resume().catch(() => {});
  });

  window.KombatSound = {
    unlock() { ensure(); },
    cancelVoice() {
      if (activeVoiceSource) { try { activeVoiceSource.stop(); } catch (_) {} activeVoiceSource = null; }
      if (activeHtmlVoice) { try { activeHtmlVoice.pause(); activeHtmlVoice.currentTime = 0; } catch (_) {} activeHtmlVoice = null; }
    },
    toggleMute() {
      muted = !muted;
      if (ctx && masterGain) masterGain.gain.setTargetAtTime(muted ? 0 : 0.94, ctx.currentTime, 0.015);
      if (muted) this.cancelVoice();
      return muted;
    },
    isMuted() { return muted; },
    setDangerMode(isDanger) { dangerMode = !!isDanger; },
    startMusic,
    stopMusic,

    // UI
    select() { tone({ freq: jitter(520, 0.03), freqEnd: 780, dur: 0.055, type: "triangle", vol: 0.12, lpFreq: 2600 }); },
    confirm() {
      playSample("sfx_gong", { vol: 0.55, rate: 1.15 });
    },

    // Movement
    jump() {
      filteredNoise({ dur: 0.11, vol: 0.13, filterType: "bandpass", freq: 360, freqEnd: 1450, q: 1.8 });
      tone({ freq: jitter(170), freqEnd: 390, dur: 0.12, type: "triangle", vol: 0.11 });
    },
    land() {
      tone({ freq: jitter(96), freqEnd: 42, dur: 0.085, type: "sine", vol: 0.2 });
      filteredNoise({ dur: 0.06, vol: 0.11, filterType: "lowpass", freq: 520, freqEnd: 180 });
    },
    whoosh(isHeavy = false) {
      filteredNoise({ dur: isHeavy ? 0.16 : 0.1, vol: isHeavy ? 0.22 : 0.15, filterType: "bandpass", freq: jitter(isHeavy ? 420 : 620), freqEnd: jitter(isHeavy ? 2400 : 1950), q: isHeavy ? 2.4 : 1.9, wet: 0.1 });
    },

    // Real Mastered Studio Combat SFX + Vocal Pain Grunts!
    punch(combo = 1) {
      const rate = jitter(1 + Math.min(0.12, (combo - 1) * 0.03), 0.06);
      if (!playSample("sfx_punch", { vol: 0.92, rate })) {
        tone({ freq: 185, freqEnd: 48, dur: 0.12, type: "sine", vol: 0.34 });
      }
    },
    kick(combo = 1) {
      const rate = jitter(1 + Math.min(0.1, (combo - 1) * 0.025), 0.06);
      if (!playSample("sfx_kick", { vol: 0.96, rate })) {
        tone({ freq: 150, freqEnd: 34, dur: 0.18, type: "sine", vol: 0.42 });
      }
    },
    uppercut() {
      duckMusic(0.45, 0.3);
      playSample("sfx_uppercut", { vol: 1.0, rate: jitter(1.0, 0.04) });
    },
    knockdown() {
      playSample("sfx_knockdown", { vol: 0.96, rate: jitter(1.0, 0.05) });
    },
    pain(gender = "m") {
      playSample(gender === "f" ? "voice_hurt_f" : "voice_hurt_m", { vol: 0.82, rate: jitter(1.0, 0.07) });
    },
    koScream(gender = "m") {
      playSample(gender === "f" ? "voice_ko_f" : "voice_ko_m", { vol: 0.95, rate: jitter(1.0, 0.04) });
    },
    block() {
      tone({ freq: jitter(215), freqEnd: 92, dur: 0.07, type: "triangle", vol: 0.26, attack: 0.0015 });
      filteredNoise({ dur: 0.04, vol: 0.2, attack: 0.001, filterType: "bandpass", freq: jitter(2100), q: 2.2 });
      [1180, 1740, 2620].forEach((f, idx) => {
        tone({ freq: jitter(f, 0.03), dur: 0.055 - idx * 0.008, type: "sine", vol: 0.11 - idx * 0.025, attack: 0.001, wet: 0.14 });
      });
    },
    toasty() {
      playSample("voice_sabroso", { vol: 0.95, rate: 1.0 });
    },

    // Super & Status
    superReady() {
      [330, 440, 659.2].forEach((f, idx) => tone({ freq: f, dur: 0.16, type: "triangle", vol: 0.14, delay: idx * 0.055, wet: 0.28 }));
    },
    superCast() {
      duckMusic(0.85, 0.24);
      playSample("sfx_fatality_hit", { vol: 0.65, rate: 1.18 });
    },
    superHit() {
      duckMusic(0.55, 0.26);
      playSample("sfx_uppercut", { vol: 1.0, rate: 0.9 });
    },
    heal() {
      [523.2, 659.2, 783.9, 1046.5].forEach((f, idx) => tone({ freq: f, dur: 0.22, type: "sine", vol: 0.14, delay: idx * 0.06, wet: 0.38 }));
    },

    // Act 2 Fatality Specialized Cues
    waPing() {
      tone({ freq: 880, dur: 0.08, type: "sine", vol: 0.24, attack: 0.002, wet: 0.2 });
      tone({ freq: 1318.5, dur: 0.14, type: "sine", vol: 0.26, delay: 0.075, wet: 0.25 });
    },
    thunder() {
      playSample("sfx_thunder", { vol: 0.96, rate: jitter(1.0, 0.06) });
    },
    stampSlam() {
      playSample("sfx_knockdown", { vol: 1.0, rate: 0.85 });
    },
    bellChime() {
      playSample("sfx_gong", { vol: 0.55, rate: 1.45 });
    },
    slash() {
      filteredNoise({ dur: 0.14, vol: 0.32, attack: 0.001, filterType: "bandpass", freq: 4200, freqEnd: 750, q: 3.2, drive: 0.5, wet: 0.22 });
      tone({ freq: 1450, freqEnd: 280, dur: 0.11, type: "sawtooth", vol: 0.15, lpFreq: 2800 });
    },
    laserBlast() {
      tone({ freq: 920, freqEnd: 110, dur: 0.45, type: "sawtooth", vol: 0.26, drive: 0.6, lpFreq: 3200, lpFreqEnd: 360, lpQ: 4, wet: 0.32 });
      playSample("sfx_thunder", { vol: 0.6, rate: 1.2 });
    },
    electricZap() {
      for (let i = 0; i < 4; i++) {
        tone({ freq: jitter(680 + i * 240), freqEnd: 190, dur: 0.065, type: "sawtooth", vol: 0.18, delay: i * 0.055, lpFreq: 2600, drive: 0.55 });
        filteredNoise({ dur: 0.05, vol: 0.2, filterType: "bandpass", freq: jitter(3400), q: 4.5, delay: i * 0.055, wet: 0.18 });
      }
    },
    boneSnap() {
      playSample("sfx_xray", { vol: 0.8, rate: 1.35 });
    },

    // Real Shao Kahn Studio Announcer Clips!
    gong(roundOrFight) {
      duckMusic(1.3, 0.18);
      playSample("sfx_gong", { vol: 0.88, rate: 1.0 });
      if (roundOrFight === "fight" || /peleen/i.test(String(roundOrFight || ""))) {
        playSample("voice_fight", { vol: 1.0, isVoice: true, delay: 0.06 });
      } else if (/3|final/i.test(String(roundOrFight || ""))) {
        playSample("voice_round3", { vol: 1.0, isVoice: true, delay: 0.06 });
      } else if (/2/.test(String(roundOrFight || ""))) {
        playSample("voice_round2", { vol: 1.0, isVoice: true, delay: 0.06 });
      } else if (roundOrFight) {
        playSample("voice_round1", { vol: 1.0, isVoice: true, delay: 0.06 });
      }
    },
    ko(isFlawless = false) {
      duckMusic(1.6, 0.15);
      playSample("sfx_uppercut", { vol: 0.95, rate: 0.82 });
      playSample(isFlawless ? "voice_flawless" : "voice_ko", { vol: 1.0, isVoice: true, delay: 0.12 });
    },
    finishHim() {
      duckMusic(2.4, 0.14);
      playSample("sfx_fatality_hit", { vol: 0.92, rate: 0.95 });
      playSample("voice_finish", { vol: 1.0, isVoice: true, delay: 0.14 });
    },
    fatality() {
      stopMusic();
      playSample("sfx_fatality_hit", { vol: 0.96, rate: 0.88 });
    },
    xrayCrack() {
      playSample("sfx_xray", { vol: 1.0, rate: 1.0 });
    },
    fatalityStamp() {
      playSample("sfx_fatality_hit", { vol: 1.0, rate: 1.0 });
      playSample("voice_fatality", { vol: 1.0, isVoice: true, delay: 0.16 });
    },
    victoryFanfare() {
      playSample("sfx_gong", { vol: 0.72, rate: 1.08 });
    }
  };
})();
