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

  // Real pre-mastered studio MP3 clips (voices + multi-variation cinema SFX + crowd cheer)
  const AUDIO_FILES = {
    voice_round1:     "assets/audio/voice_round1.mp3",
    voice_round2:     "assets/audio/voice_round2.mp3",
    voice_round3:     "assets/audio/voice_round3.mp3",
    voice_fight:      "assets/audio/voice_fight.mp3",
    voice_finish:     "assets/audio/voice_finish.mp3",
    voice_fatality:   "assets/audio/voice_fatality.mp3",
    voice_ko:         "assets/audio/voice_ko.mp3",
    voice_flawless:   "assets/audio/voice_flawless.mp3",
    voice_first_hit:  "assets/audio/voice_first_hit.mp3",
    voice_brutal:     "assets/audio/voice_brutal.mp3",
    voice_excellent:  "assets/audio/voice_excellent.mp3",
    voice_sabroso:    "assets/audio/voice_sabroso.mp3",
    voice_hurt_m:     "assets/audio/voice_hurt_m.mp3",
    voice_hurt_f:     "assets/audio/voice_hurt_f.mp3",
    voice_hurt_m_2: "assets/audio/voice_hurt_m_2.mp3",
    voice_hurt_m_3: "assets/audio/voice_hurt_m_3.mp3",
    voice_hurt_f_2: "assets/audio/voice_hurt_f_2.mp3",
    voice_hurt_f_3: "assets/audio/voice_hurt_f_3.mp3",
    sfx_whoosh_light: "assets/audio/sfx_whoosh_light.mp3",
    sfx_whoosh_heavy: "assets/audio/sfx_whoosh_heavy.mp3",
    sfx_jump: "assets/audio/sfx_jump.mp3",
    sfx_land: "assets/audio/sfx_land.mp3",
    sfx_select: "assets/audio/sfx_select.mp3",
    sfx_super_ready: "assets/audio/sfx_super_ready.mp3",
    voice_ko_m:       "assets/audio/voice_ko_m.mp3",
    voice_ko_m_2:     "assets/audio/voice_ko_m_2.mp3",
    voice_ko_f:       "assets/audio/voice_ko_f.mp3",
    voice_ko_f_2:     "assets/audio/voice_ko_f_2.mp3",
    sfx_heal:         "assets/audio/sfx_heal.mp3",
    sfx_wa_ping:      "assets/audio/sfx_wa_ping.mp3",
    sfx_laser:        "assets/audio/sfx_laser.mp3",
    sfx_electric:     "assets/audio/sfx_electric.mp3",
    sfx_dash:         "assets/audio/sfx_dash.mp3",
    sfx_breaker:      "assets/audio/sfx_breaker.mp3",
    sfx_sizzle:       "assets/audio/sfx_sizzle.mp3",
    sfx_moto:         "assets/audio/sfx_moto.mp3",
    sfx_siuuu_crowd:  "assets/audio/sfx_siuuu_crowd.mp3",
    sfx_shield_clang: "assets/audio/sfx_shield_clang.mp3",
    sfx_house_crash:  "assets/audio/sfx_house_crash.mp3",
    voice_char_sergina:          "assets/audio/voice_char_sergina.mp3",
    voice_char_julieta:          "assets/audio/voice_char_julieta.mp3",
    voice_char_sandra:           "assets/audio/voice_char_sandra.mp3",
    voice_char_carlos:           "assets/audio/voice_char_carlos.mp3",
    voice_char_nataly:           "assets/audio/voice_char_nataly.mp3",
    voice_char_samantha:         "assets/audio/voice_char_samantha.mp3",
    voice_char_la_profe:         "assets/audio/voice_char_la_profe.mp3",
    voice_char_dania:            "assets/audio/voice_char_dania.mp3",
    voice_char_chorrocientosmil: "assets/audio/voice_char_chorrocientosmil.mp3",
    voice_char_camila_waya:      "assets/audio/voice_char_camila_waya.mp3",
    voice_char_eduardo:          "assets/audio/voice_char_eduardo.mp3",
    voice_char_emily:            "assets/audio/voice_char_emily.mp3",
    voice_char_emmanuel:         "assets/audio/voice_char_emmanuel.mp3",
    voice_char_martin:           "assets/audio/voice_char_martin.mp3",
    voice_char_santiago:         "assets/audio/voice_char_santiago.mp3",
    sfx_punch_1:      "assets/audio/sfx_punch_1.mp3",
    sfx_punch_2:      "assets/audio/sfx_punch_2.mp3",
    sfx_punch_3:      "assets/audio/sfx_punch_3.mp3",
    sfx_kick_1:       "assets/audio/sfx_kick_1.mp3",
    sfx_kick_2:       "assets/audio/sfx_kick_2.mp3",
    sfx_block:        "assets/audio/sfx_block.mp3",
    sfx_slash:        "assets/audio/sfx_slash.mp3",
    sfx_crowd_cheer:  "assets/audio/sfx_crowd_cheer.mp3",
    sfx_uppercut:     "assets/audio/sfx_uppercut.mp3",
    sfx_knockdown:    "assets/audio/sfx_knockdown.mp3",
    sfx_gong:         "assets/audio/sfx_gong.mp3",
    sfx_xray:         "assets/audio/sfx_xray.mp3",
    sfx_fatality_hit: "assets/audio/sfx_fatality_hit.mp3",
    sfx_thunder:      "assets/audio/sfx_thunder.mp3",
    bgm_kombat:       "assets/audio/bgm_kombat.mp3"
  };

  const decodedBuffers = {};
  const htmlAudioFallbacks = {};
  const BGM_BASE_GAIN = 0.62;
  let activeVoiceSource = null;
  let activeHtmlVoice = null;
  let voiceDelayTimer = null;
  let bgmSource = null;
  let bgmHtmlAudio = null;
  let bgmDuckTimer = null;
  let preloadStarted = false;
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
      try {
        const a = new Audio(url);
        a.preload = "auto";
        htmlAudioFallbacks[key] = a;
      } catch (_) {}
      if (c && typeof fetch === "function") {
        fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((ab) => (ab ? c.decodeAudioData(ab) : null))
          .then((buf) => {
            if (!buf) return;
            decodedBuffers[key] = buf;
            if (key === "bgm_kombat" && musicActive && !bgmSource && !muted) {
              startBgmNode();
            }
          })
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
      musicGain.gain.value = BGM_BASE_GAIN;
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
    if (ctx && musicGain) {
      const now = ctx.currentTime;
      try {
        musicGain.gain.cancelScheduledValues(now);
        musicGain.gain.setTargetAtTime(level, now, 0.025);
        musicGain.gain.setTargetAtTime(BGM_BASE_GAIN, now + durationSec, 0.18);
      } catch (_) {}
    }
    if (bgmHtmlAudio) {
      try {
        bgmHtmlAudio.volume = Math.min(0.52, level);
        if (bgmDuckTimer) clearTimeout(bgmDuckTimer);
        bgmDuckTimer = setTimeout(() => {
          bgmDuckTimer = null;
          if (bgmHtmlAudio) bgmHtmlAudio.volume = 0.52;
        }, durationSec * 1000);
      } catch (_) {}
    }
  }

  function playSample(key, opts = {}) {
    if (muted) return false;
    const c = ensure();
    const { vol = 0.95, rate = 1.0, isVoice = false, delay = 0 } = opts;

    if (isVoice) {
      if (voiceDelayTimer) { clearTimeout(voiceDelayTimer); voiceDelayTimer = null; }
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
          const tid = setTimeout(() => {
            if (isVoice && voiceDelayTimer === tid) voiceDelayTimer = null;
            if (!muted) clone.play().catch(() => {});
          }, delay * 1000);
          if (isVoice) voiceDelayTimer = tid;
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

  // Real Mastered 90s Industrial-Rave Kombat BGM (exact 138 BPM seamless Web Audio loop + clean HTMLAudio swap!)
  function startBgmNode() {
    if (!musicActive || muted || !ctx || !musicGain) return;
    if (bgmSource) return;
    const buf = decodedBuffers.bgm_kombat;
    if (buf) {
      let startOffset = 0.024;
      const exactLoopLen = (32 * 60) / 138; // 8 bars @ 138 BPM = 13.913s
      const loopStart = 0.024;
      const loopEnd = Math.min(buf.duration, loopStart + exactLoopLen);
      if (bgmHtmlAudio) {
        try {
          const cur = bgmHtmlAudio.currentTime || 0;
          startOffset = loopStart + (cur % exactLoopLen);
          bgmHtmlAudio.pause();
          bgmHtmlAudio.currentTime = 0;
        } catch (_) {}
        bgmHtmlAudio = null;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = loopStart;
      src.loopEnd = loopEnd;
      src.playbackRate.value = dangerMode ? 1.07 : 1.0;
      src.connect(musicGain);
      src.onended = () => {
        try { src.disconnect(); } catch (_) {}
        if (bgmSource === src) bgmSource = null;
      };
      bgmSource = src;
      src.start(ctx.currentTime + 0.02, Math.min(loopEnd - 0.05, startOffset));
      return;
    }
    // Fallback while decoding or in file://
    if (!bgmHtmlAudio && htmlAudioFallbacks.bgm_kombat) {
      try {
        bgmHtmlAudio = htmlAudioFallbacks.bgm_kombat.cloneNode(true);
        bgmHtmlAudio.loop = true;
        bgmHtmlAudio.muted = muted;
        bgmHtmlAudio.volume = 0.52;
        bgmHtmlAudio.playbackRate = dangerMode ? 1.07 : 1.0;
        bgmHtmlAudio.play().catch(() => {});
      } catch (_) {}
    }
  }

  function startMusic() {
    const c = ensure();
    musicActive = true;
    if (c && musicGain) musicGain.gain.setTargetAtTime(BGM_BASE_GAIN, c.currentTime, 0.06);
    startBgmNode();
  }

  function stopMusic() {
    musicActive = false;
    if (bgmDuckTimer) { clearTimeout(bgmDuckTimer); bgmDuckTimer = null; }
    if (bgmSource) {
      try { bgmSource.stop(); bgmSource.disconnect(); } catch (_) {}
      bgmSource = null;
    }
    if (bgmHtmlAudio) {
      try { bgmHtmlAudio.pause(); bgmHtmlAudio.currentTime = 0; } catch (_) {}
      bgmHtmlAudio = null;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (ctx) ctx.suspend().catch(() => {});
      if (bgmHtmlAudio) { try { bgmHtmlAudio.pause(); } catch (_) {} }
    } else {
      if (ctx && !muted) ctx.resume().catch(() => {});
      if (bgmHtmlAudio && musicActive && !muted) {
        try { bgmHtmlAudio.play().catch(() => {}); } catch (_) {}
      }
    }
  });

  window.KombatSound = {
    unlock() { ensure(); },
    cancelVoice() {
      if (voiceDelayTimer) { clearTimeout(voiceDelayTimer); voiceDelayTimer = null; }
      if (activeVoiceSource) { try { activeVoiceSource.stop(); } catch (_) {} activeVoiceSource = null; }
      if (activeHtmlVoice) { try { activeHtmlVoice.pause(); activeHtmlVoice.currentTime = 0; } catch (_) {} activeHtmlVoice = null; }
    },
    toggleMute() {
      muted = !muted;
      if (ctx && masterGain) masterGain.gain.setTargetAtTime(muted ? 0 : 0.94, ctx.currentTime, 0.015);
      if (bgmHtmlAudio) { try { bgmHtmlAudio.muted = muted; } catch (_) {} }
      if (muted) this.cancelVoice();
      else if (musicActive && !bgmSource && !bgmHtmlAudio) startBgmNode();
      return muted;
    },
    isMuted() { return muted; },
    setDangerMode(isDanger) {
      dangerMode = !!isDanger;
      const r = dangerMode ? 1.07 : 1.0;
      if (bgmSource && ctx) {
        try { bgmSource.playbackRate.setTargetAtTime(r, ctx.currentTime, 0.15); } catch (_) {}
      }
      if (bgmHtmlAudio) {
        try { bgmHtmlAudio.playbackRate = r; } catch (_) {}
      }
    },
    startMusic,
    stopMusic,

    // UI
    select() { if (playSample("sfx_select", { vol: 0.5 })) return; tone({ freq: jitter(520, 0.03), freqEnd: 780, dur: 0.055, type: "triangle", vol: 0.12, lpFreq: 2600 }); },
    confirm() {
      playSample("sfx_gong", { vol: 0.55, rate: 1.15 });
    },

    // Movement
    jump() {
      if (playSample("sfx_jump", { vol: 0.5, rate: jitter(1, 0.08) })) return;
      filteredNoise({ dur: 0.11, vol: 0.13, filterType: "bandpass", freq: 360, freqEnd: 1450, q: 1.8 });
      tone({ freq: jitter(170), freqEnd: 390, dur: 0.12, type: "triangle", vol: 0.11 });
    },
    land() {
      if (playSample("sfx_land", { vol: 0.6, rate: jitter(1, 0.08) })) return;
      tone({ freq: jitter(96), freqEnd: 42, dur: 0.085, type: "sine", vol: 0.2 });
      filteredNoise({ dur: 0.06, vol: 0.11, filterType: "lowpass", freq: 520, freqEnd: 180 });
    },
    whoosh(isHeavy = false) {
      if (playSample(isHeavy ? "sfx_whoosh_heavy" : "sfx_whoosh_light", { vol: isHeavy ? 0.7 : 0.55, rate: jitter(1, 0.1) })) return;
      filteredNoise({ dur: isHeavy ? 0.16 : 0.1, vol: isHeavy ? 0.22 : 0.15, filterType: "bandpass", freq: jitter(isHeavy ? 420 : 620), freqEnd: jitter(isHeavy ? 2400 : 1950), q: isHeavy ? 2.4 : 1.9, wet: 0.1 });
    },

    // Real Mastered Studio Multi-Variation Combat SFX + Vocal Pain Grunts + Sidewalk Crowd Cheer!
    punch(combo = 1) {
      const rate = jitter(1 + Math.min(0.12, (combo - 1) * 0.03), 0.05);
      const key = `sfx_punch_${1 + (Math.floor(Math.random() * 3))}`;
      if (!playSample(key, { vol: 0.94, rate })) {
        tone({ freq: 185, freqEnd: 48, dur: 0.12, type: "sine", vol: 0.34 });
      }
    },
    kick(combo = 1) {
      const rate = jitter(1 + Math.min(0.1, (combo - 1) * 0.025), 0.05);
      const key = `sfx_kick_${1 + (Math.floor(Math.random() * 2))}`;
      if (!playSample(key, { vol: 0.98, rate })) {
        tone({ freq: 150, freqEnd: 34, dur: 0.18, type: "sine", vol: 0.42 });
      }
    },
    uppercut() {
      duckMusic(0.48, 0.28);
      playSample("sfx_uppercut", { vol: 1.0, rate: jitter(1.0, 0.04) });
      this.crowdCheer(0.42, 0.12);
    },
    knockdown() {
      playSample("sfx_knockdown", { vol: 0.96, rate: jitter(1.0, 0.05) });
    },
    crowdCheer(vol = 0.55, delay = 0) {
      const now = performance.now();
      if (now - (this._lastCrowdTs || 0) < 1200) return;
      this._lastCrowdTs = now;
      playSample("sfx_crowd_cheer", { vol, rate: jitter(1.0, 0.06), delay });
    },
    pain(gender = "m") {
      const now = performance.now();
      if (now - (this._lastPain || 0) < 350) return;
      this._lastPain = now;
      const base = gender === "f" ? "voice_hurt_f" : "voice_hurt_m";
      const opts = [base, base + "_2", base + "_3"].filter((k) => k !== this._lastPainKey);
      const k = opts[Math.floor(Math.random() * opts.length)];
      this._lastPainKey = k;
      playSample(k, { vol: 0.84, rate: jitter(1.0, 0.05) });
    },
    koScream(gender = "m") {
      const base = gender === "f" ? "voice_ko_f" : "voice_ko_m";
      const k = Math.random() < 0.5 ? base : (base + "_2");
      playSample(k, { vol: 0.96, rate: jitter(1.0, 0.04) });
    },
    block() {
      if (!playSample("sfx_block", { vol: 0.9, rate: jitter(1.0, 0.07) })) {
        tone({ freq: jitter(215), freqEnd: 92, dur: 0.07, type: "triangle", vol: 0.26, attack: 0.0015 });
      }
    },
    toasty() {
      playSample("voice_sabroso", { vol: 0.96, rate: 1.0, isVoice: true });
    },
    firstHit() {
      playSample("voice_first_hit", { vol: 0.94, isVoice: true });
    },
    brutalCombo() {
      playSample("voice_brutal", { vol: 0.98, isVoice: true });
      this.crowdCheer(0.5, 0.1);
    },
    excellent() {
      playSample("voice_excellent", { vol: 0.96, isVoice: true });
    },

    // Super & Status
    superReady() {
      if (playSample("sfx_super_ready", { vol: 0.7 })) return;
      [330, 440, 659.2].forEach((f, idx) => tone({ freq: f, dur: 0.16, type: "triangle", vol: 0.14, delay: idx * 0.055, wet: 0.28 }));
    },
    superCast() {
      duckMusic(0.85, 0.24);
      playSample("sfx_fatality_hit", { vol: 0.65, rate: 1.18 });
    },
    superHit() {
      duckMusic(0.55, 0.26);
      playSample("sfx_uppercut", { vol: 1.0, rate: 0.9 });
      this.crowdCheer(0.58, 0.14);
    },
    dash() {
      if (playSample("sfx_dash", { vol: 0.72, rate: jitter(1.0, 0.08) })) return;
      filteredNoise({ dur: 0.14, vol: 0.18, filterType: "bandpass", freq: 1400, freqEnd: 2800, q: 2 });
    },
    breaker() {
      duckMusic(0.65, 0.22);
      if (playSample("sfx_breaker", { vol: 0.95 })) return;
      playSample("sfx_thunder", { vol: 0.85, rate: 1.25 });
    },
    heal() {
      if (playSample("sfx_heal", { vol: 0.78 })) return;
      [523.2, 659.2, 783.9, 1046.5].forEach((f, idx) => tone({ freq: f, dur: 0.22, type: "sine", vol: 0.14, delay: idx * 0.06, wet: 0.38 }));
    },

    // Act 2 Fatality Specialized Cues
    waPing() {
      if (playSample("sfx_wa_ping", { vol: 0.78 })) return;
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
      if (!playSample("sfx_slash", { vol: 0.94, rate: jitter(1.0, 0.08) })) {
        filteredNoise({ dur: 0.14, vol: 0.32, attack: 0.001, filterType: "bandpass", freq: 4200, freqEnd: 750, q: 3.2, drive: 0.5, wet: 0.22 });
      }
    },
    laserBlast() {
      if (playSample("sfx_laser", { vol: 0.92, rate: jitter(1.0, 0.05) })) return;
      tone({ freq: 920, freqEnd: 110, dur: 0.45, type: "sawtooth", vol: 0.26, drive: 0.6, lpFreq: 3200, lpFreqEnd: 360, lpQ: 4, wet: 0.32 });
      playSample("sfx_thunder", { vol: 0.6, rate: 1.2 });
    },
    electricZap() {
      if (playSample("sfx_electric", { vol: 0.86, rate: jitter(1.0, 0.08) })) return;
      for (let i = 0; i < 4; i++) {
        tone({ freq: jitter(680 + i * 240), freqEnd: 190, dur: 0.065, type: "sawtooth", vol: 0.18, delay: i * 0.055, lpFreq: 2600, drive: 0.55 });
        filteredNoise({ dur: 0.05, vol: 0.2, filterType: "bandpass", freq: jitter(3400), q: 4.5, delay: i * 0.055, wet: 0.18 });
      }
    },
    boneSnap() {
      playSample("sfx_xray", { vol: 0.8, rate: 1.35 });
    },
    charVoice(id, delay = 0) {
      if (!id) return;
      duckMusic(2.2, 0.22);
      playSample(`voice_char_${id}`, { vol: 1.0, isVoice: true, delay });
    },
    sizzle() { playSample("sfx_sizzle", { vol: 0.82 }); },
    moto() { playSample("sfx_moto", { vol: 0.92 }); },
    siuuuCrowd() { playSample("sfx_siuuu_crowd", { vol: 0.92 }); },
    shieldClang() { playSample("sfx_shield_clang", { vol: 0.92, rate: jitter(1.0, 0.06) }); },
    houseCrash() { playSample("sfx_house_crash", { vol: 1.0 }); },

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
