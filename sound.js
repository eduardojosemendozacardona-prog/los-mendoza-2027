// MENDOZA KOMBAT — Mortal Kombat Arcade Sound, Driving Combat Music & Deep Announcer
(() => {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "sawtooth", vol = 0.14, freqEnd = null, delay = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol = 0.2, cutoff = 1200, delay = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(cutoff, now);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt).connect(g).connect(c.destination);
    src.start(now);
  }

  function cancelVoice() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function announceVoice(text) {
    if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "es-CO";
      u.rate = 0.82;
      u.pitch = 0.42;
      u.volume = 0.9;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // Driving 90s MK-style dark techno bass & percussion combat loop (138 BPM 16th steps)
  const BASS_LINE = [110, 110, 130.8, 110, 146.8, 110, 130.8, 98, 110, 110, 130.8, 146.8, 164.8, 146.8, 130.8, 98];
  function startMusic() {
    stopMusic();
    musicStep = 0;
    musicTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== "running") return;
      const step = musicStep % 16;
      // Punchy kick on 0, 4, 8, 12
      if (step % 4 === 0) tone(115, 0.11, "sine", 0.11, 36);
      // Crisp industrial snare on 4, 12
      if (step === 4 || step === 12) noise(0.08, 0.08, 2200);
      // Hi-hat tick on odd steps
      if (step % 2 === 1) noise(0.03, 0.03, 5500);
      // Driving MK synth bass riff
      const note = BASS_LINE[step];
      if (step % 2 === 0 || step === 11 || step === 15) {
        tone(note, 0.13, "sawtooth", 0.048, note * 0.98);
      }
      musicStep++;
    }, 115);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  window.KombatSound = {
    unlock: () => ensure(),
    isMuted: () => muted,
    cancelVoice,
    startMusic,
    stopMusic,
    toggleMute: () => {
      muted = !muted;
      if (muted) cancelVoice();
      return muted;
    },
    select: () => {
      tone(220, 0.06, "triangle", 0.14, 440);
      tone(440, 0.08, "square", 0.07, 660, 0.04);
    },
    whoosh: () => {
      noise(0.1, 0.13, 2200);
      tone(260, 0.09, "sine", 0.07, 90);
    },
    punch: () => {
      noise(0.1, 0.28, 1600);
      tone(155, 0.12, "triangle", 0.26, 42);
    },
    kick: () => {
      noise(0.15, 0.34, 1100);
      tone(120, 0.16, "sawtooth", 0.24, 34);
    },
    uppercut: () => {
      noise(0.22, 0.42, 2400);
      tone(220, 0.22, "sawtooth", 0.28, 45);
      tone(95, 0.28, "triangle", 0.3, 28, 0.03);
    },
    toasty: () => {
      tone(587, 0.09, "triangle", 0.18, 880);
      tone(880, 0.14, "triangle", 0.16, 1046, 0.08);
    },
    block: () => {
      tone(780, 0.06, "square", 0.14, 310);
      noise(0.06, 0.14, 3200);
    },
    jump: () => {
      tone(180, 0.12, "sine", 0.1, 460);
    },
    gong: (voiceText = null) => {
      tone(110, 0.9, "sawtooth", 0.16, 82);
      tone(221, 0.75, "triangle", 0.18, 198);
      tone(334, 0.55, "sine", 0.12, 310);
      noise(0.25, 0.18, 1800);
      if (voiceText) announceVoice(voiceText);
    },
    superCast: () => {
      tone(180, 0.18, "sawtooth", 0.2, 620);
      tone(320, 0.25, "square", 0.16, 980, 0.08);
      noise(0.22, 0.24, 2800, 0.05);
    },
    finishHim: () => {
      tone(75, 0.65, "sawtooth", 0.26, 38);
      tone(112, 0.55, "triangle", 0.2, 55, 0.08);
      noise(0.45, 0.3, 600);
      announceVoice("¡Remátalo!");
    },
    fatality: (nameText) => {
      noise(0.45, 0.38, 900);
      tone(95, 0.7, "sawtooth", 0.28, 28);
      tone(140, 0.5, "square", 0.18, 36, 0.12);
      if (nameText) announceVoice(nameText);
    },
    xrayCrack: () => {
      // Iconic MK11 slow-motion bone-crunch + sub-bass drop!
      noise(0.18, 0.48, 3200);
      noise(0.28, 0.42, 900, 0.06);
      tone(190, 0.16, "sawtooth", 0.32, 34);
      tone(68, 0.55, "sine", 0.38, 24, 0.04);
    },
    fatalityStamp: (winnerName) => {
      // Heavy metallic blood-stamp boom + deep announcer "FATALITY!"
      tone(82, 0.9, "sawtooth", 0.3, 24);
      tone(165, 0.7, "triangle", 0.24, 140);
      noise(0.35, 0.32, 1200);
      announceVoice(`¡Fatality! ${winnerName || ""} gana`);
    },
    ko: () => {
      noise(0.32, 0.38, 800);
      tone(160, 0.45, "sawtooth", 0.25, 38);
      tone(92, 0.55, "triangle", 0.26, 26, 0.08);
    }
  };
})();
