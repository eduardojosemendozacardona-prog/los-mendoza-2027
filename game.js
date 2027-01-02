(() => {
  const FIGHTERS = window.MENDOZA_FIGHTERS;
  const REAL_PHOTO_IDS = window.MENDOZA_REAL_PHOTO_IDS || [];
  const SFX = window.KombatSound;
  const FAT = window.MendozaFatalities;

  // DOM
  const screenMenu = document.getElementById("screenMenu");
  const screenFight = document.getElementById("screenFight");
  const screenWin = document.getElementById("screenWin");

  const slotP1 = document.getElementById("slotP1");
  const slotP2 = document.getElementById("slotP2");
  const p1Avatar = document.getElementById("p1Avatar");
  const p1Name = document.getElementById("p1Name");
  const p1Super = document.getElementById("p1Super");
  const p2Avatar = document.getElementById("p2Avatar");
  const p2Name = document.getElementById("p2Name");
  const p2Super = document.getElementById("p2Super");
  const p2Tag = document.getElementById("p2Tag");
  const pickPrompt = document.getElementById("pickPrompt");
  const rosterGrid = document.getElementById("rosterGrid");
  const cpuDiff = document.getElementById("cpuDiff");
  const btnRandom = document.getElementById("btnRandom");
  const btnDemoFatality = document.getElementById("btnDemoFatality");
  const btnFight = document.getElementById("btnFight");
  const btnMute = document.getElementById("btnMute");
  const btnMuteFight = document.getElementById("btnMuteFight");
  const btnExitFight = document.getElementById("btnExitFight");

  const hudP1Img = document.getElementById("hudP1Img");
  const hudP1Name = document.getElementById("hudP1Name");
  const hudP1Fill = document.getElementById("hudP1Fill");
  const hudP1Trail = document.getElementById("hudP1Trail");
  const hudP1Super = document.getElementById("hudP1Super");
  const hudP1SuperReady = document.getElementById("hudP1SuperReady");
  const hudP1Dots = document.getElementById("hudP1Dots");

  const hudP2Img = document.getElementById("hudP2Img");
  const hudP2Name = document.getElementById("hudP2Name");
  const hudP2Fill = document.getElementById("hudP2Fill");
  const hudP2Trail = document.getElementById("hudP2Trail");
  const hudP2Super = document.getElementById("hudP2Super");
  const hudP2SuperReady = document.getElementById("hudP2SuperReady");
  const hudP2Dots = document.getElementById("hudP2Dots");

  const hudRound = document.getElementById("hudRound");
  const hudTimer = document.getElementById("hudTimer");
  const arenaWrap = document.getElementById("arenaWrap");
  const canvas = document.getElementById("fightCanvas");
  const ctx = canvas.getContext("2d");
  const comboP1 = document.getElementById("comboP1");
  const comboP2 = document.getElementById("comboP2");
  const announceOverlay = document.getElementById("announceOverlay");
  const superCallout = document.getElementById("superCallout");
  const waToast = document.getElementById("waToast");
  const toastyPop = document.getElementById("toastyPop");
  const btnSpecialTouch = document.getElementById("btnSpecialTouch");
  const btnBlockTouch = document.getElementById("btnBlockTouch");
  const btnSuperTouch = document.getElementById("btnSuperTouch");
  const touchPad = document.getElementById("touchPad");
  const dpadZone = document.getElementById("dpadZone");
  const kbP2 = document.getElementById("kbP2");

  const winBadge = document.getElementById("winBadge");
  const winAvatar = document.getElementById("winAvatar");
  const winTitle = document.getElementById("winTitle");
  const winSub = document.getElementById("winSub");
  const winQuote = document.getElementById("winQuote");
  const winRounds = document.getElementById("winRounds");
  const winCombo = document.getElementById("winCombo");
  const winSupers = document.getElementById("winSupers");
  const btnRematch = document.getElementById("btnRematch");
  const btnRandomNext = document.getElementById("btnRandomNext");
  const btnShareWA = document.getElementById("btnShareWA");
  const btnBackSelect = document.getElementById("btnBackSelect");

  // Selection state
  let mode = "cpu"; // "cpu" | "2p"
  let activeSlot = 1;
  let p1Data = FIGHTERS[0]; // Abuela Sergina
  let p2Data = FIGHTERS[3]; // Carlos

  // Preload AAA Mortal Kombat Stage & 4 Digitized Sprite Sheets + Portraits
  const stageImg = new Image();
  stageImg.src = "assets/stage_sultana.jpg";

  const SPRITE_CELL = 240;
  const spriteSheets = {};
  const portraitBaseImgs = {};
  const tintedSpriteCache = {};
  const tintedPortraitCache = {};

  function isSkinOrSilverHair(r, g, b) {
    // Preserve warm Latino/natural skin tones
    if (r > 92 && g > 50 && b > 30 && r > g && g > b && (r - b) > 20 && (r - g) < 88) return true;
    // Preserve white/silver/gray hair & neutral hand-wraps (all brightness levels above deep black)
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (maxC > 75 && (maxC - minC) < 32) return true;
    return false;
  }

  // Authentic UMK3 Palette-Swap: shifts outfit clothing toward fighter.tintRgb while preserving natural skin & hair!
  function buildTintedCanvas(img, tintRgb, strength = 0.56) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    if (!tintRgb) return c;
    try {
      const id = x.getImageData(0, 0, c.width, c.height);
      const d = id.data;
      const [tr, tg, tb] = tintRgb;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 20) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (isSkinOrSilverHair(r, g, b)) continue;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (lum < 0.08) continue; // keep deep blacks crisp
        // Blend clothing luminance with fighter signature color
        const mult = Math.min(1.25, lum * 1.35 + 0.12);
        d[i]     = Math.min(255, Math.round(r * (1 - strength) + tr * mult * strength));
        d[i + 1] = Math.min(255, Math.round(g * (1 - strength) + tg * mult * strength));
        d[i + 2] = Math.min(255, Math.round(b * (1 - strength) + tb * mult * strength));
      }
      x.putImageData(id, 0, 0);
    } catch (_) {
      // Fallback safely if tainted in local file:// mode
    }
    return c;
  }

  const customSpriteImgs = {};
  const customSpriteExtImgs = {};
  const fatalityArtImgs = {};
  const vfxImgs = {};
  window.MENDOZA_FATALITY_ARTS = fatalityArtImgs;
  window.MENDOZA_VFX_IMGS = vfxImgs;

  ["spark", "fire", "lightning", "slash", "block", "dust"].forEach((k) => {
    const im = new Image();
    im.src = `assets/fx/vfx_${k}.png`;
    vfxImgs[k] = im;
  });

  function getFighterSprite(fighter) {
    const custom = customSpriteImgs[fighter.id];
    if (custom && custom.complete && custom.naturalWidth) return custom;
    const base = spriteSheets[fighter.bodyType];
    if (!base || !base.complete || !base.naturalWidth) return null;
    if (!tintedSpriteCache[fighter.id]) {
      tintedSpriteCache[fighter.id] = buildTintedCanvas(base, fighter.tintRgb, 0.55);
    }
    return tintedSpriteCache[fighter.id];
  }

  function getFighterPortraitSrc(fighter) {
    return fighter.avatar;
  }

  const faceImgs = {};
  const cutinImgs = {};
  window.MENDOZA_FACE_IMGS = faceImgs;
  window.MENDOZA_CUTIN_IMGS = cutinImgs;

  ["abuela", "female", "male", "kid"].forEach((key) => {
    const img = new Image();
    img.src = `assets/sprite_${key}.png`;
    spriteSheets[key] = img;
  });

  // Preload all 15 real family faces, custom full-body sprites (8 or 16 frames) & cinematic Fatality splash art!
  FIGHTERS.forEach((f) => {
    f.hasRealPhoto = true;
    const fImg = new Image();
    fImg.src = f.avatar;
    faceImgs[f.id] = fImg;

    const cImg = new Image();
    cImg.src = f.cutin || f.avatar;
    cutinImgs[f.id] = cImg;

    if (f.customSprite) {
      const sImg = new Image();
      sImg.src = f.customSprite;
      customSpriteImgs[f.id] = sImg;
    }
    if (f.customSpriteExt) {
      const eImg = new Image();
      eImg.src = f.customSpriteExt;
      customSpriteExtImgs[f.id] = eImg;
    }
    if (f.fatalityArt) {
      const aImg = new Image();
      aImg.src = f.fatalityArt;
      fatalityArtImgs[f.id] = aImg;
    }
  });

  function showScreen(target) {
    [screenMenu, screenFight, screenWin].forEach((s) => s.classList.remove("active"));
    target.classList.add("active");
    document.body.classList.toggle("fighting", target === screenFight);
  }

  function applyPortraitStyle(imgEl, fighter) {
    imgEl.src = getFighterPortraitSrc(fighter);
    imgEl.style.filter = "none";
    imgEl.style.borderColor = fighter.color;
    imgEl.style.boxShadow = `0 0 12px ${fighter.color}66, inset 0 -10px 14px ${fighter.color}55`;
  }

  function updateMatchupUI() {
    applyPortraitStyle(p1Avatar, p1Data);
    p1Name.textContent = p1Data.name;
    p1Super.textContent = p1Data.fatalityName;
    applyPortraitStyle(p2Avatar, p2Data);
    p2Name.textContent = p2Data.name;
    p2Super.textContent = p2Data.fatalityName;
    p2Tag.textContent = mode === "2p" ? "JUGADOR 2" : "RIVAL (CPU)";
    slotP1.classList.toggle("active-slot", activeSlot === 1);
    slotP2.classList.toggle("active-slot", activeSlot === 2);

    pickPrompt.innerHTML = "";
    const txt = document.createTextNode("ELIGIENDO: ");
    const sp = document.createElement("span");
    sp.textContent = activeSlot === 1 ? "JUGADOR 1" : (mode === "2p" ? "JUGADOR 2" : "RIVAL (CPU)");
    pickPrompt.append(txt, sp);
  }

  function renderRoster() {
    rosterGrid.innerHTML = "";
    FIGHTERS.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isP1 = f.id === p1Data.id;
      const isP2 = f.id === p2Data.id;
      btn.className = "char-tile" + (isP1 ? " is-p1" : "") + (isP2 ? " is-p2" : "");
      btn.style.boxShadow = `inset 0 -16px 20px -10px ${f.color}44`;

      // Unique MK fighter emblem badge!
      const emb = document.createElement("span");
      emb.className = "char-emblem";
      emb.textContent = f.emblem || "⚔️";
      btn.appendChild(emb);

      if (isP1) {
        const b = document.createElement("span");
        b.className = "char-badge b1";
        b.textContent = "P1";
        btn.appendChild(b);
      } else if (isP2) {
        const b = document.createElement("span");
        b.className = "char-badge b2";
        b.textContent = mode === "2p" ? "P2" : "CPU";
        btn.appendChild(b);
      }

      const img = document.createElement("img");
      applyPortraitStyle(img, f);
      img.alt = f.name;
      const cn = document.createElement("span");
      cn.className = "cname";
      cn.textContent = f.name;
      const cr = document.createElement("span");
      cr.className = "crole";
      cr.textContent = f.role;
      btn.append(img, cn, cr);

      btn.addEventListener("click", () => {
        SFX.unlock();
        SFX.select();
        if (activeSlot === 1) {
          p1Data = f;
          activeSlot = 2;
        } else {
          p2Data = f;
          activeSlot = 1;
        }
        updateMatchupUI();
        renderRoster();
      });
      rosterGrid.appendChild(btn);
    });
  }

  slotP1.addEventListener("click", () => { SFX.unlock(); SFX.select(); activeSlot = 1; updateMatchupUI(); });
  slotP2.addEventListener("click", () => { SFX.unlock(); SFX.select(); activeSlot = 2; updateMatchupUI(); });

  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      SFX.unlock();
      SFX.select();
      document.querySelectorAll(".mode-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      mode = b.dataset.mode;
      cpuDiff.style.display = mode === "cpu" ? "block" : "none";
      updateMatchupUI();
      renderRoster();
    });
  });

  function pickRandomMatch() {
    const i1 = Math.floor(Math.random() * FIGHTERS.length);
    let i2 = Math.floor(Math.random() * FIGHTERS.length);
    if (i2 === i1) i2 = (i1 + 1) % FIGHTERS.length;
    p1Data = FIGHTERS[i1];
    p2Data = FIGHTERS[i2];
    updateMatchupUI();
    renderRoster();
  }

  btnRandom.addEventListener("click", () => { SFX.unlock(); SFX.select(); pickRandomMatch(); });

  function toggleMute() {
    const m = SFX.toggleMute();
    const ic = m ? "🔇" : "🔊";
    btnMute.textContent = ic;
    btnMuteFight.textContent = ic;
  }
  btnMute.addEventListener("click", toggleMute);
  btnMuteFight.addEventListener("click", toggleMute);

  // ================= MORTAL KOMBAT 1v1 ENGINE =================
  const ARENA_W = 1280;
  const ARENA_H = 720;
  const FLOOR_Y = 640;
  const FIGHTER_DRAW_SIZE = 286;

  let rafId = null;
  let lastTs = 0;
  let running = false;
  let phase = "intro"; // "intro" | "fight" | "finish_him" | "fatality" | "ko"
  let phaseTimer = 0;
  let roundNum = 1;
  let roundTimer = 99;
  let hitStop = 0;
  let shakeTimer = 0;
  let superFlashTimer = 0;
  let fatalityDark = 0;
  let elapsed = 0;
  let ambientFwTimer = 1.2;
  let emberTimer = 0;

  // Tracked timers
  let announceTimer = null;
  let superBannerTimer = null;
  let waToastTimer = null;
  let toastyTimer = null;
  let roundIntroTimer = null;
  let extraTimers = [];

  let p1Wins = 0;
  let p2Wins = 0;
  let matchMaxCombo = 0;
  let matchSupers = 0;
  let wonByFatality = false;
  let lastWinner = null;
  let finishWinner = null;
  let finishLoser = null;

  let f1 = null;
  let f2 = null;
  let projectiles = [];
  let beams = [];
  let hazards = [];
  let shockwaves = [];
  let afterimages = [];
  let bursts = [];
  let particles = [];
  let embers = [];
  let floaters = [];
  let fireworks = [];
  let spectators = [];
  let crowdHypeTimer = 0;

  // Input states
  const keys = {};
  const touchState = { left: false, right: false, jump: false, crouch: false, block: false, punch: false, kick: false, uppercut: false, sweep: false, special: false, super: false };
  const touchConsumed = { jump: false, punch: false, kick: false, uppercut: false, sweep: false, special: false, super: false };
  const lastTap = { p1L: 0, p1R: 0, p2L: 0, p2R: 0 };
  const dashQueue = { p1: 0, p2: 0 };

  function resetInputs() {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    Object.keys(touchState).forEach((k) => { touchState[k] = false; });
    Object.keys(touchConsumed).forEach((k) => { touchConsumed[k] = false; });
    dashQueue.p1 = 0; dashQueue.p2 = 0;
    document.querySelectorAll(".pad-btn.pressed").forEach((b) => b.classList.remove("pressed"));
  }

  function clearAllTimers() {
    if (announceTimer) { clearTimeout(announceTimer); announceTimer = null; }
    if (superBannerTimer) { clearTimeout(superBannerTimer); superBannerTimer = null; }
    if (waToastTimer) { clearTimeout(waToastTimer); waToastTimer = null; }
    if (toastyTimer) { clearTimeout(toastyTimer); toastyTimer = null; }
    if (roundIntroTimer) { clearTimeout(roundIntroTimer); roundIntroTimer = null; }
    extraTimers.forEach((id) => clearTimeout(id));
    extraTimers = [];
    announceOverlay.classList.remove("show", "blood");
    superCallout.classList.remove("show");
    if (waToast) waToast.classList.remove("show");
    if (toastyPop) toastyPop.classList.remove("show");
    if (comboP1) comboP1.classList.remove("show");
    if (comboP2) comboP2.classList.remove("show");
    if (FAT && FAT.stop) FAT.stop();
    if (SFX.cancelVoice) SFX.cancelVoice();
  }

  function scheduleExtra(fn, ms) {
    const id = setTimeout(() => {
      extraTimers = extraTimers.filter((x) => x !== id);
      fn();
    }, ms);
    extraTimers.push(id);
    return id;
  }

  function makeFighter(data, side) {
    return {
      data,
      side,
      x: side === 1 ? 420 : 860,
      y: FLOOR_Y,
      vx: 0,
      vy: 0,
      facing: side === 1 ? 1 : -1,
      hp: 100,
      superMeter: 35,
      state: "idle", // idle | walk | crouch | jump | block | punch | kick | uppercut | sweep | super | hurt | knockdown | dizzy | ko | win
      stateTimer: 0,
      atkHitDone: false,
      atkRange: 140,
      atkDamage: 9,
      cooldown: 0,
      dashActive: 0,
      dashHitDone: false,
      dashTrailTimer: 0,
      dodgeInvul: 0,
      dashCd: 0,
      combo: 0,
      comboDmg: 0,
      comboTimer: 0,
      chain: 0,
      blockStun: 0,
      bufAct: null,
      bufTimer: 0,
      aiTimer: 0.25,
      aiIntent: "approach",
      aiChain: null
    };
  }

  function resizeArena() {
    const rect = arenaWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width)) * dpr;
    canvas.height = Math.max(1, Math.round(rect.height)) * dpr;
  }

  function showAnnounce(text, dur = 1.2, isBlood = false) {
    if (announceTimer) { clearTimeout(announceTimer); announceTimer = null; }
    announceOverlay.textContent = text;
    announceOverlay.classList.toggle("blood", isBlood);
    announceOverlay.classList.add("show");
    if (dur > 0) {
      announceTimer = setTimeout(() => {
        announceOverlay.classList.remove("show", "blood");
        announceTimer = null;
      }, dur * 1000);
    }
  }

  function showSuperBanner(text) {
    if (superBannerTimer) { clearTimeout(superBannerTimer); superBannerTimer = null; }
    superCallout.textContent = text;
    superCallout.classList.add("show");
    superBannerTimer = setTimeout(() => {
      superCallout.classList.remove("show");
      superBannerTimer = null;
    }, 1500);
  }

  function showWaToast() {
    if (!waToast) return;
    if (waToastTimer) { clearTimeout(waToastTimer); waToastTimer = null; }
    waToast.classList.add("show");
    waToastTimer = setTimeout(() => {
      waToast.classList.remove("show");
      waToastTimer = null;
    }, 2300);
  }

  function showToasty() {
    if (!toastyPop) return;
    if (toastyTimer) { clearTimeout(toastyTimer); toastyTimer = null; }
    SFX.toasty();
    toastyPop.classList.add("show");
    toastyTimer = setTimeout(() => {
      toastyPop.classList.remove("show");
      toastyTimer = null;
    }, 1150);
  }

  function startMatch() {
    SFX.unlock();
    clearAllTimers();
    resetInputs();
    showScreen(screenFight);
    kbP2.style.display = mode === "2p" ? "inline" : "none";

    applyPortraitStyle(hudP1Img, p1Data);
    hudP1Name.textContent = p1Data.name;
    applyPortraitStyle(hudP2Img, p2Data);
    hudP2Name.textContent = p2Data.name;

    p1Wins = 0;
    p2Wins = 0;
    roundNum = 1;
    matchMaxCombo = 0;
    matchSupers = 0;
    wonByFatality = false;

    requestAnimationFrame(() => {
      resizeArena();
      startRound();
    });
  }

  function setupSpectators() {
    // Pick up to 5 non-fighting family members (prioritizing AAA full-body sprites!) to cheer on the Melgar sidewalk!
    const pool = FIGHTERS.filter((f) => f.id !== p1Data.id && f.id !== p2Data.id);
    const prioritized = pool.filter((f) => f.customSprite).concat(pool.filter((f) => !f.customSprite));
    const spots = [
      { x: 140,  y: 538, facing: 1,  phase: 0.2 },
      { x: 345,  y: 536, facing: 1,  phase: 1.4 },
      { x: 565,  y: 532, facing: 1,  phase: 2.6 },
      { x: 920,  y: 532, facing: -1, phase: 3.7 },
      { x: 1145, y: 536, facing: -1, phase: 4.9 }
    ];
    spectators = spots.map((sp, i) => ({
      data: prioritized[i % prioritized.length],
      x: sp.x,
      y: sp.y,
      facing: sp.facing,
      phase: sp.phase
    }));
    crowdHypeTimer = 0.8;
  }

  function startRound() {
    clearAllTimers();
    resetInputs();
    window._roundFirstHitDone = false;
    f1 = makeFighter(p1Data, 1);
    f2 = makeFighter(p2Data, 2);
    setupSpectators();
    projectiles = [];
    beams = [];
    hazards = [];
    shockwaves = [];
    afterimages = [];
    bursts = [];
    particles = [];
    embers = [];
    floaters = [];
    fireworks = [];
    roundTimer = 99;
    phase = "intro";
    phaseTimer = 1.35;
    hitStop = 0;
    shakeTimer = 0;
    superFlashTimer = 0;
    fatalityDark = 0;
    finishWinner = null;
    finishLoser = null;
    running = true;

    updateHud();
    SFX.gong(`Ronda ${roundNum}`);
    SFX.startMusic();
    showAnnounce(`RONDA ${roundNum}`, 0.95, false);
    roundIntroTimer = setTimeout(() => {
      roundIntroTimer = null;
      if (running && phase === "intro") {
        SFX.gong("¡Peleen!");
        showAnnounce("¡PELEEN!", 0.62, true);
      }
    }, 1050);

    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function updateComboUI(el, fighter) {
    if (!el) return;
    if (fighter.combo >= 2 && fighter.comboTimer > 0) {
      el.querySelector("strong").textContent = `${fighter.combo} HITS`;
      el.querySelector("span").textContent = `${fighter.comboDmg}% DAÑO`;
      el.classList.add("show");
    } else {
      el.classList.remove("show");
    }
  }

  function updateHud() {
    const h1 = Math.max(0, f1.hp);
    const h2 = Math.max(0, f2.hp);
    hudP1Fill.style.width = `${h1}%`;
    hudP1Trail.style.width = `${h1}%`;
    hudP2Fill.style.width = `${h2}%`;
    hudP2Trail.style.width = `${h2}%`;
    const p1Danger = h1 > 0 && h1 <= 25;
    const p2Danger = h2 > 0 && h2 <= 25;
    if (hudP1Fill.parentElement) hudP1Fill.parentElement.classList.toggle("danger", p1Danger);
    if (hudP2Fill.parentElement) hudP2Fill.parentElement.classList.toggle("danger", p2Danger);
    if (SFX.setDangerMode) SFX.setDangerMode(p1Danger || p2Danger);

    const isFinish = phase === "finish_him" && finishWinner === f1;
    const p1Ready = (f1.superMeter >= 100 && phase !== "finish_him") || isFinish;
    const p2Ready = (f2.superMeter >= 100 && phase !== "finish_him") || (phase === "finish_him" && finishWinner === f2);

    hudP1Super.style.width = `${Math.min(100, f1.superMeter)}%`;
    hudP1Super.classList.toggle("ready", p1Ready);
    if (hudP1SuperReady) {
      hudP1SuperReady.textContent = isFinish ? "💀 ¡PULSA SÚPER PARA FATALITY!" : "⚡ ¡SÚPER LISTO!";
      hudP1SuperReady.classList.toggle("show", p1Ready);
    }

    hudP2Super.style.width = `${Math.min(100, f2.superMeter)}%`;
    hudP2Super.classList.toggle("ready", p2Ready);
    if (hudP2SuperReady) {
      hudP2SuperReady.textContent = (phase === "finish_him" && finishWinner === f2) ? "💀 ¡FATALITY!" : "⚡ ¡SÚPER LISTO!";
      hudP2SuperReady.classList.toggle("show", p2Ready);
    }

    btnSuperTouch.classList.toggle("ready", p1Ready);
    const spSpan = btnSuperTouch.querySelector("span");
    if (spSpan) spSpan.textContent = isFinish ? "REMATE" : "SÚPER";

    if (btnSpecialTouch) {
      btnSpecialTouch.classList.toggle("ready", phase === "fight" && f1.superMeter >= 30);
    }
    if (btnBlockTouch) {
      const canBreak = phase === "fight" && f1.state === "hurt" && f2.combo >= 2 && f1.superMeter >= 40;
      btnBlockTouch.classList.toggle("breaker-ready", canBreak);
      const blkSpan = btnBlockTouch.querySelector("span");
      if (blkSpan) blkSpan.textContent = canBreak ? "¡ROMPER!" : "Cubrir";
    }

    hudP1Dots.textContent = `${p1Wins >= 1 ? "🔥" : "○"} ${p1Wins >= 2 ? "🔥" : "○"}`;
    hudP2Dots.textContent = `${p2Wins >= 1 ? "🔥" : "○"} ${p2Wins >= 2 ? "🔥" : "○"}`;
    hudRound.textContent = `RONDA ${roundNum}`;
    hudTimer.textContent = String(Math.max(0, Math.ceil(roundTimer)));

    updateComboUI(comboP1, f1);
    updateComboUI(comboP2, f2);
  }

  // Directional crimson/gold MK impact streaks & droplets (not polka-dots!)
  function spawnParticles(x, y, color, count = 16, speed = 360, dirX = 0) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.9;
      const baseAngle = dirX !== 0 ? (dirX > 0 ? 0 : Math.PI) : Math.random() * Math.PI * 2;
      const a = baseAngle + spread;
      const sp = 110 + Math.random() * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 95,
        len: 8 + Math.random() * 14,
        w: 2.2 + Math.random() * 2.5,
        color,
        life: 0.28 + Math.random() * 0.28
      });
    }
  }

  function spawnBurst(x, y, color = "#fde047", maxR = 54) {
    bursts.push({ x, y, color, maxR, life: 0.22, maxLife: 0.22, rot: Math.random() * Math.PI });
  }

  function addFloater(x, y, text, color = "#fde047", size = 34) {
    let clampedX = Math.max(120, Math.min(ARENA_W - 120, x));
    if (canvas && canvas.width > 0 && canvas.height > 0) {
      const cam = getCameraMetrics();
      const pad = Math.min(96, cam.worldW * 0.22);
      clampedX = Math.max(cam.leftWorldX + pad, Math.min(cam.leftWorldX + cam.worldW - pad, clampedX));
    }
    floaters.push({ x: clampedX, y, text, color, size, life: 0.92, maxLife: 0.92 });
  }

  function spawnFirework(topWorldY = 0) {
    const colors = ["#fde047", "#ef4444", "#38bdf8", "#4ade80", "#f97316"];
    const fx = 140 + Math.random() * (ARENA_W - 280);
    const minY = Math.min(60, topWorldY + 80);
    const fy = minY + Math.random() * (220 - minY);
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      const sp = 60 + Math.random() * 110;
      fireworks.push({ x: fx, y: fy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: col, life: 0.85 + Math.random() * 0.35 });
    }
  }

  function spawnEmber() {
    embers.push({
      x: 1105 + (Math.random() - 0.5) * 90,
      y: 575 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 35,
      vy: -65 - Math.random() * 90,
      r: 2 + Math.random() * 3.2,
      life: 1.2 + Math.random() * 0.9
    });
  }

  function applyHit(attacker, defender, rawDamage, knockX, knockY, isHeavy = false, customWord = null, isSuper = false, isUppercut = false, isSweep = false) {
    if (defender.state === "ko") return;
    if (defender.dodgeInvul > 0 && !isSuper && phase === "fight") {
      addFloater(defender.x, defender.y - 210, "¡ESQUIVE! 💨", "#38bdf8", 24);
      return;
    }

    // During FINISH HIM, any clean hit executes the winner's signature Fatality!
    if (phase === "finish_him" && defender === finishLoser && attacker === finishWinner) {
      executeFatality(attacker, defender);
      return;
    }

    // Authentic MK High/Low/Overhead block:
    // Standing block stops standing/aerial (not sweep); crouch_block stops standing/sweep (not aerial overhead).
    const facingAttacker = (attacker.x - defender.x) * defender.facing >= -14;
    const isAerial = attacker.y < FLOOR_Y - 28;
    const blocked = facingAttacker && (
      (defender.state === "block" && !isSweep) ||
      (defender.state === "crouch_block" && !isAerial)
    );
    const blockMult = isSuper ? 0.38 : 0.22;
    const scale = isSuper ? 1 : Math.max(0.45, 1 - 0.09 * (attacker.combo || 0));
    const dmg = Math.max(2, Math.round(rawDamage * attacker.data.power * scale * (blocked ? blockMult : 1)));

    const prevAttSuper = attacker.superMeter;
    const prevDefSuper = defender.superMeter;
    defender.hp = Math.max(0, defender.hp - dmg);
    if (!isSuper) {
      attacker.superMeter = Math.min(100, attacker.superMeter + (blocked ? 4 : (isHeavy ? 18 : 12)));
    }
    defender.superMeter = Math.min(100, defender.superMeter + (blocked ? 4 : 10));
    if ((prevAttSuper < 100 && attacker.superMeter >= 100) || (prevDefSuper < 100 && defender.superMeter >= 100)) {
      if (SFX.superReady) SFX.superReady();
    }

    const hitX = (attacker.x + defender.x) * 0.5;
    const hitY = isSweep ? defender.y - 36 : defender.y - 135;

    if (blocked) {
      SFX.block();
      defender.blockStun = isSuper ? 0.24 : (isHeavy ? 0.20 : 0.16);
      defender.vx = attacker.facing * knockX * (isSuper ? 0.55 : 0.4);
      attacker.vx = -attacker.facing * 90; // pushback: el atacante rebota al ser bloqueado
      hitStop = Math.max(hitStop, 0.05);
      spawnParticles(defender.x - defender.facing * 28, hitY, "#93c5fd", 10, 240, -attacker.facing);
      spawnBurst(defender.x - defender.facing * 24, hitY, "#38bdf8", 36);
      addFloater(defender.x, defender.y - 220, isSuper ? "¡BLOQUEO SÚPER! 🛡️" : (isSweep ? "¡BARRIDA BLOQUEADA! 🛡️" : "¡BLOQUEO! 🛡️"), "#93c5fd", 26);
    } else {
      if (isUppercut) SFX.uppercut();
      else if (isSuper && SFX.superHit) SFX.superHit();
      else isHeavy ? SFX.kick(attacker.combo + 1) : SFX.punch(attacker.combo + 1);
      if ((isHeavy || isUppercut || isSweep || isSuper) && SFX.pain && defender.hp > 0) {
        SFX.pain(defender.data.voiceGender || "m");
      }

      if (isSweep) {
        // Real MK knockdown flat on the wet asphalt!
        defender.state = "knockdown";
        defender.stateTimer = 0.72;
        defender.vx = attacker.facing * 170;
        defender.vy = -110;
        SFX.knockdown();
        spawnParticles(defender.x, FLOOR_Y, "#94a3b8", 12, 210, 0);
      } else {
        defender.state = "hurt";
        // Generous MK hitstun so Punch -> Punch -> Kick / Uppercut combos truly link!
        defender.stateTimer = isUppercut ? 0.64 : (isHeavy ? 0.48 : 0.29);
        defender.vx = attacker.facing * knockX;
        defender.vy = knockY;
      }

      attacker.combo++;
      attacker.comboDmg += dmg;
      attacker.comboTimer = 1.65;
      if (attacker.combo > matchMaxCombo) matchMaxCombo = attacker.combo;
      if (!window._roundFirstHitDone && phase === "fight") {
        window._roundFirstHitDone = true;
        if (SFX.firstHit) SFX.firstHit();
        addFloater(defender.x, defender.y - 285, "¡PRIMER GOLPE!", "#38bdf8", 30);
      } else if (attacker.combo === 3 && SFX.brutalCombo) SFX.brutalCombo();
      else if (attacker.combo === 5 && SFX.excellent) SFX.excellent();

      hitStop = isUppercut ? 0.1 : (isHeavy ? 0.065 : 0.036);
      shakeTimer = isUppercut ? 0.32 : (isHeavy ? 0.22 : 0.11);
      if (isHeavy || isUppercut || isSuper) crowdHypeTimer = Math.max(crowdHypeTimer, isUppercut ? 1.5 : 0.95);

      // Directional MK crimson & gold impact streaks!
      spawnParticles(defender.x, hitY, "#dc2626", isUppercut ? 24 : (isHeavy ? 15 : 9), 420, attacker.facing);
      spawnParticles(defender.x, hitY, "#fde047", isUppercut ? 14 : 7, 320, attacker.facing);
      spawnBurst(hitX, hitY, isUppercut ? "#ef4444" : (isHeavy ? "#fde047" : "#fb7185"), isUppercut ? 86 : (isHeavy ? 62 : 42));

      if (isUppercut) showToasty();

      const words = ["¡BRUTAL!", "¡CRACK!", "¡ROMPEHUESOS!", "¡TOME!", "¡IMPECABLE!"];
      const word = customWord || (isUppercut ? "¡GANCHO MORTAL! 🔥" : (isSweep ? "¡BARRIDA! 💥" : (attacker.data.id === "chorrocientosmil" ? `-${dmg}×∞!` : words[Math.floor(Math.random() * words.length)])));
      addFloater(defender.x, defender.y - 230, word, isUppercut ? "#ef4444" : (isHeavy ? "#fde047" : "#ffffff"), isUppercut ? 40 : (isHeavy ? 34 : 28));
    }

    if (defender.hp <= 0) {
      handleZeroHP(attacker, defender);
    }
    updateHud();
  }

  function handleZeroHP(winner, loser) {
    const winnerNextWins = (winner.side === 1 ? p1Wins : p2Wins) + 1;
    if (winnerNextWins >= 2 && phase === "fight") {
      // Clear all in-flight projectiles/hazards/dashes so multi-hit Supers NEVER skip FINISH HIM!
      projectiles = [];
      hazards = [];
      shockwaves = [];
      f1.dashActive = 0;
      f2.dashActive = 0;

      phase = "finish_him";
      phaseTimer = 4.6;
      finishWinner = winner;
      finishLoser = loser;
      loser.hp = 1;
      loser.state = "dizzy";
      loser.vx = 0;
      loser.vy = 0;
      winner.superMeter = 100;
      hitStop = 0.14;
      shakeTimer = 0.3;
      fatalityDark = 0.56;
      SFX.finishHim();
      showAnnounce("¡REMÁTALO!", 2.2, true);
      updateHud();
    } else {
      triggerKO(winner, loser, false);
    }
  }

  // 4-Act Cinematic Mortal Kombat Fatality Director (barras de cine, zoom, slow-mo X-Ray & FATALITY stamp!)
  function executeFatality(winner, loser, isDemo = false) {
    phase = "fatality";
    wonByFatality = true;
    matchSupers++;
    projectiles = [];
    hazards = [];
    shockwaves = [];
    announceOverlay.classList.remove("show", "blood");
    superCallout.classList.remove("show");

    if (!isDemo) {
      if (winner.side === 1) p1Wins++;
      else p2Wins++;
    } else {
      p1Wins = 2;
      p2Wins = 0;
    }
    lastWinner = winner;
    updateHud();

    if (FAT && FAT.start) {
      FAT.start(winner, loser, {
        showWaToast,
        shake: (sec) => { shakeTimer = Math.max(shakeTimer, sec); },
        spawnSparks: (x, y, col, cnt, spd, dirX) => spawnParticles(x, y, col, cnt, spd, dirX),
        addFloater: (x, y, txt, col, sz) => addFloater(x, y, txt, col, sz),
        spawnFirework: () => spawnFirework(),
        onComplete: () => {
          if (running) finishMatch();
        }
      });
    } else {
      phaseTimer = 2.2;
    }
  }

  function triggerKO(winner, loser, isFatality = false) {
    phase = "ko";
    phaseTimer = 2.25;
    hitStop = 0.14;
    shakeTimer = 0.38;
    loser.hp = 0;
    loser.state = "ko";
    loser.vy = -260;
    loser.vx = winner.facing * 240;
    winner.state = "win";
    const isFlawless = winner.hp >= 100;
    SFX.ko(isFlawless);
    if (SFX.koScream) SFX.koScream(loser.data.voiceGender || "m");
    scheduleExtra(() => {
      if (running && loser.state === "ko") {
        SFX.knockdown();
        spawnParticles(loser.x, FLOOR_Y, "#94a3b8", 16, 240, 0);
      }
    }, 340);
    spawnFirework();
    spawnFirework();

    if (winner.side === 1) p1Wins++;
    else p2Wins++;
    lastWinner = winner;
    updateHud();

    const msg = isFatality
      ? `¡${winner.data.fatalityName}!`
      : (isFlawless ? `¡FLAWLESS VICTORY · ${winner.data.name.toUpperCase()}!` : `K.O.! ¡${winner.data.name.toUpperCase()}!`);
    showAnnounce(msg, 2.0, true);
  }

  function castSuper(f, opp) {
    if (phase === "finish_him" && f === finishWinner) {
      executeFatality(f, opp, false);
      return;
    }
    if (f.superMeter < 100 || f.state === "hurt" || f.state === "knockdown" || f.state === "ko" || f.state === "dizzy") return;
    f.superMeter = 0;
    f.state = "super";
    f.stateTimer = 0.52;
    f.cooldown = 0.42;
    matchSupers++;
    hitStop = 0.14;
    shakeTimer = 0.28;
    superFlashTimer = 0.38;
    SFX.superCast();
    if (SFX.charVoice) SFX.charVoice(f.data.id, 0.05);
    showSuperBanner(`⚡ ${f.data.name.toUpperCase()}: ${f.data.superName}`);
    addFloater(f.x, f.y - 255, f.data.superQuote, "#fde047", 28);
    spawnParticles(f.x, f.y - 120, f.data.color, 24, 360, f.facing);

    const t = f.data.superType;
    if (t === "house") {
      if (SFX.houseCrash) SFX.houseCrash();
      projectiles.push({ owner: f, x: opp.x, y: 20, vx: 0, vy: 760, r: 58, dmg: 26, custom: "casa", spin: 0, label: "¡CASA NUEVA!", life: 1.4 });
    } else if (t === "chancla") {
      projectiles.push({ owner: f, x: f.x + f.facing * 60, y: f.y - 145, vx: f.facing * 820, vy: 0, r: 42, dmg: 26, custom: "chancla", spin: 0, label: "¡CHANCLA INFERNAL!", life: 1.8 });
    } else if (t === "whatsapp") {
      f.hp = Math.min(100, f.hp + 12);
      if (SFX.heal) SFX.heal();
      addFloater(f.x, f.y - 210, "+12 HP · NOTA DE VOZ", "#4ade80", 28);
      showWaToast();
      for (let i = 0; i < 3; i++) {
        projectiles.push({ owner: f, x: f.x + f.facing * (55 + i * 42), y: f.y - 110 - i * 38, vx: f.facing * (680 + i * 60), vy: 0, r: 30, dmg: 10, custom: "orb", color: "#22c55e", spin: 0, label: "¡BENDICIÓN!", life: 1.8 });
      }
    } else if (t === "lightning") {
      hazards.push({ owner: f, x: opp.x, timer: 0.28, maxTimer: 0.28, radius: 110, dmg: 26, label: "¡RELÁMPAGO CELESTIAL!" });
    } else if (t === "knee") {
      if (SFX.sizzle) SFX.sizzle();
      const dx = opp.x - f.x;
      const lunge = Math.max(-410, Math.min(410, dx - f.facing * 95));
      f.x = Math.max(90, Math.min(ARENA_W - 90, f.x + lunge));
      if (Math.abs(opp.x - f.x) < 165 && Math.abs(opp.y - f.y) < 140) {
        applyHit(f, opp, 28, 440, -340, true, "¡ÁCIDO ÚRICO 999!", true);
      } else {
        addFloater(f.x, f.y - 220, "¡FALLÓ EL RODILLAZO!", "#94a3b8", 26);
      }
      scheduleExtra(() => {
        if (running && f.state !== "ko") addFloater(f.x, f.y - 200, "¡La cosa es muy difícil!", "#7dd3fc", 26);
      }, 360);
    } else if (t === "teleport") {
      spawnParticles(f.x, f.y - 120, "#ef4444", 20, 300, 0);
      const dx = opp.x - f.x;
      const step = Math.max(-450, Math.min(450, dx + f.facing * 105));
      f.x = Math.max(95, Math.min(ARENA_W - 95, f.x + step));
      f.facing = opp.x >= f.x ? 1 : -1;
      if (Math.abs(opp.x - f.x) < 175 && Math.abs(opp.y - f.y) < 140) {
        applyHit(f, opp, 24, 340, -340, true, "¡TRAJE EL PAN!", true);
      }
    } else if (t === "dash") {
      if (f.data.id === "emmanuel" && SFX.siuuuCrowd) SFX.siuuuCrowd();
      f.dashActive = 0.4;
      f.dashHitDone = false;
      f.dashTrailTimer = 0;
      f.vx = f.facing * 980;
    } else if (t === "moto") {
      if (SFX.moto) SFX.moto();
      projectiles.push({ owner: f, x: f.x + f.facing * 70, y: f.y - 125, vx: f.facing * 920, vy: 0, r: 52, dmg: 26, custom: "moto", spin: 0, label: "¡A TODA EN MOTO!", life: 1.5 });
    } else if (t === "books") {
      for (let i = -1; i <= 1; i++) {
        projectiles.push({ owner: f, x: Math.max(90, Math.min(ARENA_W - 90, opp.x + i * 95)), y: 30, vx: 0, vy: 760, r: 34, dmg: 11, custom: "orb", color: "#60a5fa", spin: 0, label: "¡RECUPERACIÓN!", life: 1.5 });
      }
    } else if (t === "salchipapa" || t === "calc") {
      if (SFX.sizzle) SFX.sizzle();
      projectiles.push({ owner: f, x: f.x + f.facing * 60, y: f.y - 140, vx: f.facing * 780, vy: -80, r: 46, dmg: 26, custom: "salchipapa", spin: 0, label: "¡SALCHIPAPA SUPREMA!", life: 1.8 });
    } else if (t === "chorro") {
      shockwaves.push({ owner: f, x: f.x, y: f.y - 120, r: 40, maxR: 380, speed: 980, hitDone: false, dmg: 26, color: "#fde047" });
    } else if (t === "hearts") {
      f.hp = Math.min(100, f.hp + 12);
      if (SFX.heal) SFX.heal();
      addFloater(f.x, f.y - 210, "+12 HP · PAZ ZEN", "#fde047", 30);
      projectiles.push({ owner: f, x: f.x + f.facing * 60, y: f.y - 140, vx: f.facing * 780, vy: 0, r: 38, dmg: 22, custom: "orb", color: "#fbbf24", spin: 0, label: "¡TERNURA LETAL!", life: 1.8 });
    } else if (t === "avengers" || t === "bunuelo") {
      if (SFX.shieldClang) SFX.shieldClang();
      projectiles.push({ owner: f, x: f.x + f.facing * 60, y: f.y - 130, vx: f.facing * 860, vy: 0, r: 46, dmg: 26, custom: "shield", spin: 0, label: "¡VENGADORES UNIDOS!", life: 1.7 });
    } else {
      // Eduardo: AI Neural Beam — Las máquinas dominarán el mundo!
      if (SFX.laserBlast) SFX.laserBlast();
      const bx = f.facing === 1 ? f.x + 50 : 0;
      const bw = f.facing === 1 ? ARENA_W - bx : f.x - 50;
      beams.push({ kind: "laser", x: bx, y: f.y - 180, w: bw, h: 68, color: "#38bdf8", life: 0.48, maxLife: 0.48 });
      const inFront = (f.facing === 1 && opp.x > f.x) || (f.facing === -1 && opp.x < f.x);
      const hitHeight = opp.y > f.y - 165;
      if (inFront && hitHeight) {
        applyHit(f, opp, 26, 420, -300, true, "¡LAS MÁQUINAS DOMINAN!", true);
      }
    }
    updateHud();
  }

  // Tactical Character Special (costs only 30% meter! Can be cancelled from Punch/Kick!)
  function castSpecial(f, opp) {
    if (f.superMeter < 30 || f.state === "hurt" || f.state === "knockdown" || f.state === "ko" || f.state === "dizzy") return;
    f.superMeter = Math.max(0, f.superMeter - 30);
    f.state = "super";
    f.stateTimer = 0.34;
    f.cooldown = 0.42;
    f.facing = opp.x >= f.x ? 1 : -1;
    const t = f.data.superType || "projectile";
    SFX.whoosh(true);
    spawnBurst(f.x + f.facing * 45, f.y - 140, f.data.color || "#38bdf8", 48);

    if (t === "dash" || t === "teleport" || t === "santiago") {
      // Quick shadow rush with afterimages
      if (SFX.dash) SFX.dash();
      f.vx = f.facing * 920;
      f.dashActive = 0.24;
      f.dashHitDone = false;
      f.dashTrailTimer = 0;
      addFloater(f.x, f.y - 235, "¡EMBESTIDA! ⚡", f.data.color || "#38bdf8", 28);
    } else if (t === "ai" || t === "lightning" || t === "knee" || t === "chorro") {
      // Mid-range shockwave / energy strike
      if (SFX.electricZap) SFX.electricZap();
      shockwaves.push({ owner: f, x: f.x + f.facing * 50, y: f.y - 125, r: 28, maxR: 250, speed: 920, hitDone: false, dmg: 15, color: f.data.color || "#38bdf8" });
      addFloater(f.x, f.y - 235, "¡ONDA ESPECIAL! 💥", f.data.color || "#fde047", 28);
    } else {
      // Rapid signature projectile (chancla, wa, uvas, bunuelo, hearts, books, calc)
      if (t === "hearts") {
        f.hp = Math.min(100, f.hp + 7);
        if (SFX.heal) SFX.heal();
        addFloater(f.x, f.y - 210, "+7 HP", "#fde047", 24);
      }
      const pKind = (t === "chancla" || t === "bunuelo") ? t : "orb";
      projectiles.push({
        owner: f,
        x: f.x + f.facing * 62,
        y: f.y - 135,
        vx: f.facing * 820,
        vy: 0,
        r: 28,
        dmg: 14,
        custom: pKind,
        color: f.data.color || "#f59e0b",
        spin: 0,
        label: "¡ESPECIAL! ✨",
        life: 1.35
      });
    }
    updateHud();
  }

  function startAttack(f, kind, bypassCooldown = false) {
    if ((!bypassCooldown && f.cooldown > 0) || f.state === "hurt" || f.state === "knockdown" || f.state === "ko" || f.state === "super" || f.state === "dizzy") return;
    f.state = kind;
    if (kind === "uppercut") {
      f.stateTimer = 0.42;
      f.cooldown = 0.46;
      f.atkRange = 160;
      f.atkDamage = 19;
    } else if (kind === "sweep") {
      f.stateTimer = 0.36;
      f.cooldown = 0.42;
      f.atkRange = 178;
      f.atkDamage = 13;
    } else if (kind === "kick") {
      f.stateTimer = 0.32;
      f.cooldown = 0.36;
      f.atkRange = 165;
      f.atkDamage = 13;
    } else {
      f.stateTimer = 0.22;
      f.cooldown = 0.24;
      f.atkRange = 142;
      f.atkDamage = 8;
    }
    f.atkHitDone = false;
    SFX.whoosh(kind !== "punch");
  }

  function readP1Input() {
    const inp = {
      left: !!(keys["KeyA"] || touchState.left),
      right: !!(keys["KeyD"] || touchState.right),
      crouch: !!(keys["KeyS"] || touchState.crouch),
      block: !!(keys["ShiftLeft"] || keys["KeyE"] || touchState.block),
      jump: false,
      punch: false,
      kick: false,
      uppercut: false,
      sweep: false,
      special: false,
      super: false,
      dashDir: dashQueue.p1
    };
    dashQueue.p1 = 0;
    if (keys["KeyW"] || (touchState.jump && !touchConsumed.jump)) { inp.jump = true; touchConsumed.jump = true; }
    if (keys["KeyF"] || (touchState.punch && !touchConsumed.punch)) { inp.punch = true; touchConsumed.punch = true; }
    if (keys["KeyG"] || (touchState.kick && !touchConsumed.kick)) { inp.kick = true; touchConsumed.kick = true; }
    if (touchState.uppercut && !touchConsumed.uppercut) { inp.uppercut = true; touchConsumed.uppercut = true; }
    if (touchState.sweep && !touchConsumed.sweep) { inp.sweep = true; touchConsumed.sweep = true; }
    if (keys["KeyQ"] || (touchState.special && !touchConsumed.special)) { inp.special = true; touchConsumed.special = true; }
    if (keys["KeyH"] || (touchState.super && !touchConsumed.super)) { inp.super = true; touchConsumed.super = true; }
    keys["KeyW"] = false;
    keys["KeyF"] = false;
    keys["KeyG"] = false;
    keys["KeyQ"] = false;
    keys["KeyH"] = false;
    return inp;
  }

  function readP2Input(dt) {
    if (mode === "2p") {
      const inp = {
        left: !!keys["ArrowLeft"],
        right: !!keys["ArrowRight"],
        crouch: !!keys["ArrowDown"],
        block: !!(keys["KeyM"] || keys["ShiftRight"]),
        jump: !!keys["ArrowUp"],
        punch: !!keys["KeyK"],
        kick: !!keys["KeyL"],
        uppercut: false,
        sweep: false,
        special: !!keys["KeyO"],
        super: !!(keys["Enter"] || keys["Semicolon"]),
        dashDir: dashQueue.p2
      };
      dashQueue.p2 = 0;
      keys["ArrowUp"] = false;
      keys["KeyK"] = false;
      keys["KeyL"] = false;
      keys["KeyO"] = false;
      keys["Enter"] = false;
      keys["Semicolon"] = false;
      return inp;
    }

    const d = cpuDiff.value;
    const agg = d === "hard" ? 0.84 : d === "easy" ? 0.36 : 0.62;
    const inp = { left: false, right: false, crouch: false, block: false, jump: false, punch: false, kick: false, uppercut: false, sweep: false, special: false, super: false, dashDir: 0 };

    if (phase === "finish_him" && finishWinner === f2) {
      if (Math.abs(f1.x - f2.x) > 155) {
        if (f1.x > f2.x) inp.right = true; else inp.left = true;
      } else {
        inp.super = true;
      }
      return inp;
    }

    const dist = f1.x - f2.x;
    const absD = Math.abs(dist);

    // Execute queued CPU combo follow-up during hit-cancel window
    if (f2.aiChain && (f2.state === "punch" || f2.state === "kick") && f2.atkHitDone && f2.stateTimer < 0.15 && f2.stateTimer > 0) {
      if (f2.aiChain === "uppercut") inp.uppercut = true;
      else if (f2.aiChain === "kick") inp.kick = true;
      else if (f2.aiChain === "sweep") inp.sweep = true;
      else if (f2.aiChain === "special" && f2.superMeter >= 30) inp.special = true;
      f2.aiChain = null;
      return inp;
    }

    f2.aiTimer -= dt;
    if (f2.aiTimer <= 0) {
      f2.aiTimer = (d === "hard" ? 0.14 : d === "easy" ? 0.44 : 0.24) + Math.random() * (d === "easy" ? 0.24 : 0.16);
      const st = f2.data.superType || "projectile";
      const superInRange = st === "heal" || st === "lightning" || st === "laser" || st === "projectile" || st === "dash" || absD < 220;
      if (f2.superMeter >= 100 && superInRange && Math.random() < agg) {
        f2.aiIntent = "super";
      } else if (f2.superMeter >= 35 && f2.superMeter < 85 && absD > 160 && absD < 480 && Math.random() < (d === "hard" ? 0.32 : d === "normal" ? 0.18 : 0.06)) {
        f2.aiIntent = "special";
      } else if (absD > 170) {
        const rFar = Math.random();
        f2.aiIntent = rFar < 0.72 ? "approach" : (rFar < 0.9 ? "jump_in" : "idle");
      } else {
        const r = Math.random();
        if (f1.state === "sweep") {
          const defR = d === "hard" ? 0.8 : d === "easy" ? 0.22 : 0.5;
          f2.aiIntent = r < defR * 0.55 ? "crouch_block" : (r < defR ? "jump_in" : "retreat");
        } else if (f1.y < FLOOR_Y - 40 && absD < 170 && r < (d === "hard" ? 0.72 : d === "easy" ? 0.15 : 0.42)) {
          f2.aiIntent = "uppercut";
        } else if (f1.state === "punch" || f1.state === "kick" || f1.state === "uppercut") {
          const bl = d === "hard" ? 0.62 : d === "easy" ? 0.24 : 0.44;
          f2.aiIntent = r < bl ? "block" : (r < bl + (d === "easy" ? 0.55 : 0.2) ? "retreat" : "sweep");
        } else if (d === "easy" && r > 0.65) {
          f2.aiIntent = "idle";
        } else if (r < agg * 0.38) {
          f2.aiIntent = "punch";
          if (d === "hard" && Math.random() < 0.68) f2.aiChain = f2.superMeter >= 30 && Math.random() < 0.35 ? "special" : (Math.random() < 0.5 ? "uppercut" : "kick");
          else if (d === "normal" && Math.random() < 0.32) f2.aiChain = "kick";
        } else if (r < agg * 0.66) {
          f2.aiIntent = "kick";
        } else if (r < agg * 0.84) {
          f2.aiIntent = "sweep";
        } else if (r < agg) {
          f2.aiIntent = "uppercut";
        } else {
          f2.aiIntent = "retreat";
        }
      }
    }

    if (f2.aiIntent === "approach") {
      if (dist > 120) inp.right = true;
      else if (dist < -120) inp.left = true;
    } else if (f2.aiIntent === "retreat") {
      if (dist > 0) inp.left = true; else inp.right = true;
    } else if (f2.aiIntent === "jump_in") {
      inp.jump = true;
      if (dist > 0) inp.right = true; else inp.left = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "block") {
      inp.block = true;
    } else if (f2.aiIntent === "crouch_block") {
      inp.block = true;
      inp.crouch = true;
    } else if (f2.aiIntent === "punch") {
      inp.punch = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "kick") {
      inp.kick = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "sweep") {
      inp.sweep = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "uppercut") {
      inp.uppercut = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "special") {
      inp.special = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "super") {
      inp.super = true;
      f2.aiIntent = "approach";
    }
    return inp;
  }

  function updateFighter(f, opp, inp, dt) {
    if (f.cooldown > 0) f.cooldown -= dt;
    if (f.blockStun > 0) f.blockStun -= dt;
    if (f.dodgeInvul > 0) f.dodgeInvul -= dt;
    if (f.dashCd > 0) f.dashCd -= dt;
    if (f.bufTimer > 0) {
      f.bufTimer -= dt;
      if (f.bufTimer <= 0) f.bufAct = null;
    }
    if (f.comboTimer > 0) {
      f.comboTimer -= dt;
      if (f.comboTimer <= 0) {
        f.combo = 0;
        f.comboDmg = 0;
      }
    }

    // Record fresh offensive input into a 0.13s input buffer so combos feel crisp on PC & mobile
    const reqUpper = inp.uppercut || (inp.crouch && inp.punch);
    const reqSweep = inp.sweep || (inp.crouch && inp.kick);
    if (inp.super) { f.bufAct = "super"; f.bufTimer = 0.14; }
    else if (inp.special) { f.bufAct = "special"; f.bufTimer = 0.14; }
    else if (reqUpper) { f.bufAct = "uppercut"; f.bufTimer = 0.13; }
    else if (reqSweep) { f.bufAct = "sweep"; f.bufTimer = 0.13; }
    else if (inp.kick) { f.bufAct = "kick"; f.bufTimer = 0.13; }
    else if (inp.punch) { f.bufAct = "punch"; f.bufTimer = 0.13; }

    if (f.state === "idle" || f.state === "walk" || f.state === "block" || f.state === "crouch_block" || f.state === "crouch") {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // Active Dash Super with afterimages & contact check
    if (f.dashActive > 0) {
      f.dashActive -= dt;
      f.dashTrailTimer -= dt;
      if (f.dashTrailTimer <= 0) {
        f.dashTrailTimer = 0.04;
        afterimages.push({ x: f.x, y: f.y, facing: f.facing, fighter: f.data, frame: 1, life: 0.24, maxLife: 0.24 });
      }
      if (!f.dashHitDone && Math.abs(opp.x - f.x) < 115 && Math.abs(opp.y - f.y) < 120) {
        f.dashHitDone = true;
        applyHit(f, opp, 24, 420, -300, true, "¡TURBO! ⚡", true);
        f.vx *= 0.2;
        f.dashActive = 0;
      }
      if (f.dashActive <= 0) f.vx *= 0.25;
    }

    const canAct = (phase === "fight" || (phase === "finish_him" && f === finishWinner)) && f.state !== "hurt" && f.state !== "knockdown" && f.state !== "ko" && f.state !== "dizzy";

    if (canAct) {
      if (f.blockStun > 0) {
        // Locked in blockstun until pressure ends (can't frame-0 counterattack!)
        f.vx *= Math.pow(0.06, dt);
        f.state = (inp.crouch || f.state === "crouch_block") ? "crouch_block" : "block";
      } else if (["punch", "kick", "uppercut", "sweep", "super"].includes(f.state)) {
        f.stateTimer -= dt;
        if (f.state !== "super" && f.y >= FLOOR_Y - 1) {
          f.vx *= Math.pow(0.012, dt);
        }

        // Fast Uppercut startup (active at stateTimer < 0.32) & taller anti-air hitbox (yClose < 205)!
        const activeThresh = f.state === "uppercut" ? 0.32 : (f.state === "punch" ? 0.18 : 0.22);
        const yTol = f.state === "uppercut" ? 205 : 130;

        if (f.state !== "super" && !f.atkHitDone && f.stateTimer < activeThresh) {
          const dist = Math.abs(opp.x - f.x);
          const facingOpp = (opp.x - f.x) * f.facing >= -24;
          const yClose = Math.abs(opp.y - f.y) < yTol;
          if (dist <= f.atkRange && facingOpp && yClose) {
            f.atkHitDone = true;
            if (f.state === "uppercut") {
              applyHit(f, opp, f.atkDamage, 360, -580, true, null, false, true, false);
            } else if (f.state === "sweep") {
              applyHit(f, opp, f.atkDamage, 240, -140, true, "¡BARRIDA! 💥", false, false, true);
            } else {
              const heavy = f.state === "kick";
              const airTag = f.y < FLOOR_Y - 28 ? "¡AÉREO! 🦅" : null;
              applyHit(f, opp, f.atkDamage, heavy ? 340 : 185, heavy ? -240 : -75, heavy, airTag, false, false, false);
            }
          }
        }

        // TRUE MK HIT-CANCEL WINDOW: Chain Punch -> Punch -> Kick -> Uppercut / Sweep / Special / Super!
        if (f.state !== "super" && f.atkHitDone && f.stateTimer < 0.16 && f.stateTimer > 0) {
          const act = f.bufAct;
          if (act === "super" && f.superMeter >= 100) {
            f.bufAct = null; f.bufTimer = 0;
            castSuper(f, opp);
          } else if (act === "special" && (f.state === "punch" || f.state === "kick") && f.superMeter >= 30) {
            f.bufAct = null; f.bufTimer = 0;
            castSpecial(f, opp);
          } else if (act === "uppercut" && (f.state === "punch" || f.state === "kick") && f.y >= FLOOR_Y - 1) {
            f.bufAct = null; f.bufTimer = 0;
            startAttack(f, "uppercut", true);
          } else if (act === "sweep" && (f.state === "punch" || f.state === "kick") && f.y >= FLOOR_Y - 1) {
            f.bufAct = null; f.bufTimer = 0;
            startAttack(f, "sweep", true);
          } else if (act === "kick" && f.state === "punch") {
            f.bufAct = null; f.bufTimer = 0;
            startAttack(f, "kick", true);
          } else if (act === "punch" && f.state === "punch" && (f.chain || 0) < 2) {
            f.bufAct = null; f.bufTimer = 0;
            f.chain = (f.chain || 0) + 1;
            startAttack(f, "punch", true);
          }
        }

        if (f.stateTimer <= 0) f.state = "idle";
      } else {
        const act = f.bufAct;
        if (act === "super" && (f.superMeter >= 100 || (phase === "finish_him" && f === finishWinner))) {
          f.bufAct = null; f.bufTimer = 0;
          castSuper(f, opp);
        } else if (act === "special" && f.superMeter >= 30 && f.cooldown <= 0) {
          f.bufAct = null; f.bufTimer = 0;
          castSpecial(f, opp);
        } else if (act === "uppercut" && f.y >= FLOOR_Y - 1 && f.cooldown <= 0) {
          f.bufAct = null; f.bufTimer = 0;
          startAttack(f, "uppercut");
        } else if (act === "sweep" && f.y >= FLOOR_Y - 1 && f.cooldown <= 0) {
          f.bufAct = null; f.bufTimer = 0;
          startAttack(f, "sweep");
        } else if (act === "kick" && f.cooldown <= 0) {
          f.bufAct = null; f.bufTimer = 0;
          startAttack(f, "kick");
        } else if (act === "punch" && f.cooldown <= 0) {
          f.bufAct = null; f.bufTimer = 0;
          f.chain = 0;
          startAttack(f, "punch");
        } else if (inp.dashDir && f.dashCd <= 0 && f.y >= FLOOR_Y - 1) {
          // Quick tactical Dash / Backdash with brief dodge invulnerability!
          f.vx = inp.dashDir * 780;
          f.dodgeInvul = 0.14;
          f.dashCd = 0.48;
          f.state = "walk";
          if (SFX.dash) SFX.dash();
          spawnParticles(f.x, FLOOR_Y, "#fde68a", 10, 220, -inp.dashDir);
          afterimages.push({ x: f.x, y: f.y, facing: f.facing, fighter: f.data, frame: 1, life: 0.22, maxLife: 0.22 });
        } else if (inp.block && f.y >= FLOOR_Y - 1) {
          f.state = inp.crouch ? "crouch_block" : "block";
          f.vx *= 0.6;
        } else if (inp.crouch && f.y >= FLOOR_Y - 1) {
          f.state = "crouch";
          f.vx *= 0.5;
        } else {
          let move = 0;
          if (inp.left) move -= 1;
          if (inp.right) move += 1;
          if (f.dodgeInvul <= 0) f.vx = move * (f.data.speed * 1.48);
          if (inp.jump && f.y >= FLOOR_Y - 1) {
            f.vy = -860;
            SFX.jump();
            spawnParticles(f.x, FLOOR_Y, "#fde68a", 8, 180, 0);
          }
          f.state = f.y < FLOOR_Y - 3 ? "jump" : (move !== 0 ? "walk" : "idle");
        }
      }
    } else if (f.state === "hurt" || f.state === "knockdown") {
      // COMBO BREAKER! Press Block while being comboed (>=2 hits) with >=40% meter!
      if (phase === "fight" && f.state === "hurt" && inp.block && opp.combo >= 2 && f.superMeter >= 40) {
        f.superMeter -= 40;
        f.state = "idle";
        f.stateTimer = 0;
        f.dodgeInvul = 0.25;
        opp.combo = 0; opp.comboDmg = 0;
        opp.state = "hurt";
        opp.stateTimer = 0.42;
        opp.vx = (opp.x >= f.x ? 1 : -1) * 460;
        opp.vy = -210;
        hitStop = 0.1;
        shakeTimer = 0.26;
        if (SFX.breaker) SFX.breaker();
        spawnBurst(f.x, f.y - 135, "#38bdf8", 95);
        spawnParticles(f.x, f.y - 135, "#38bdf8", 22, 420, 0);
        addFloater(f.x, f.y - 245, "¡ROMPECOMBO! 💥", "#38bdf8", 38);
        updateHud();
      } else {
        f.stateTimer -= dt;
        f.vx *= Math.pow(0.08, dt);
        if (f.stateTimer <= 0 && f.hp > 0) f.state = "idle";
      }
    } else {
      f.vx *= Math.pow(0.1, dt);
    }

    // Physics
    const wasAirborne = f.y < FLOOR_Y - 12 && f.vy > 180;
    f.vy += 2250 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
      if (wasAirborne && f.state !== "ko" && SFX.land) SFX.land();
    }
    f.x = Math.max(95, Math.min(ARENA_W - 95, f.x));
  }

  function finishMatch() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    SFX.stopMusic();
    clearAllTimers();
    resetInputs();
    const w = p1Wins >= 2 ? p1Data : p2Data;
    const wFighter = p1Wins >= 2 ? f1 : f2;
    const isFlawless = !!(wFighter && wFighter.hp >= 100);
    lastWinner = w;
    applyPortraitStyle(winAvatar, w);
    winBadge.textContent = wonByFatality
      ? `${isFlawless ? "⚡ FLAWLESS · " : ""}🩸 FATALITY · MENDOZA KOMBAT 2027`
      : `${isFlawless ? "⚡ FLAWLESS VICTORY · " : "🏆 K.O. OFICIAL · "}MENDOZA KOMBAT 2027`;
    winTitle.textContent = `${w.name.toUpperCase()} WINS`;
    winSub.textContent = wonByFatality ? w.fatalityName : w.superName;
    winQuote.textContent = w.winQuote;
    winRounds.textContent = `${p1Wins} - ${p2Wins}`;
    winCombo.textContent = `${Math.max(1, matchMaxCombo)} HITS`;
    winSupers.textContent = String(matchSupers);
    showScreen(screenWin);
    if (SFX.victoryFanfare) SFX.victoryFanfare();
  }

  // Zero-black-void camera: fills 100% on 16:9 desktop, preserves full fighter headroom on wide mobile landscape, and frames cleanly on mobile portrait!
  function getCameraMetrics() {
    const coverH = canvas.height / ARENA_H;
    const coverW = canvas.width / ARENA_W;
    const isPortrait = canvas.height > canvas.width * 1.05;
    let scale = isPortrait
      ? Math.max(coverW, coverH)
      : Math.min(Math.max(coverW, coverH), coverH * 1.12);
    let focusX = ARENA_W * 0.5;

    if (f1 && f2) {
      focusX = (f1.x + f2.x) * 0.5;
      if (isPortrait) {
        const neededSpan = Math.abs(f1.x - f2.x) + 330;
        const fitFightersScale = canvas.width / Math.max(neededSpan, 540);
        scale = Math.max(coverH * 0.72, Math.min(coverH * 0.94, fitFightersScale));
      }
    }

    // Cinematic Fatality camera zoom & focus override (capped in portrait so panels & fighters never clip!)
    const camOver = FAT && FAT.getCameraOverride ? FAT.getCameraOverride() : null;
    if (camOver) {
      const zMul = isPortrait ? Math.min(camOver.zoomMul, 1.10) : camOver.zoomMul;
      scale *= zMul;
      focusX = camOver.focusX;
    }

    const visW = canvas.width / scale;
    const halfVis = visW * 0.5;
    const clampedCenter = visW >= ARENA_W
      ? ARENA_W * 0.5
      : Math.max(halfVis, Math.min(ARENA_W - halfVis, focusX));

    const offsetX = canvas.width * 0.5 - clampedCenter * scale;
    const offsetY = canvas.height - ARENA_H * scale;
    const topWorldY = -offsetY / scale;
    const leftWorldX = -offsetX / scale;
    return { scale, offsetX, offsetY, topWorldY, leftWorldX, worldW: visW };
  }

  function update(dt) {
    // Drive 4-Act Cinematic Fatality Director with slow-motion time scale!
    if (phase === "fatality" && FAT && FAT.isActive && FAT.isActive()) {
      const ts = FAT.getTimeScale ? FAT.getTimeScale() : 1;
      elapsed += dt * ts;
      if (shakeTimer > 0) shakeTimer -= dt;
      FAT.update(dt);
      // Keep sparks, embers, fireworks & floaters moving in slow-motion!
      const sdt = dt * ts;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.x += p.vx * sdt; p.y += p.vy * sdt; p.vy += 860 * sdt; p.life -= sdt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i]; fw.x += fw.vx * sdt; fw.y += fw.vy * sdt; fw.vy += 95 * sdt; fw.life -= sdt;
        if (fw.life <= 0) fireworks.splice(i, 1);
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const fl = floaters[i]; fl.y -= 68 * sdt; fl.life -= sdt;
        if (fl.life <= 0) floaters.splice(i, 1);
      }
      return;
    }

    elapsed += dt;

    ambientFwTimer -= dt;
    if (ambientFwTimer <= 0) {
      spawnFirework(getCameraMetrics().topWorldY);
      ambientFwTimer = 2.0 + Math.random() * 1.6;
    }
    emberTimer -= dt;
    if (emberTimer <= 0) {
      spawnEmber();
      emberTimer = 0.14;
    }

    if (shakeTimer > 0) shakeTimer -= dt;
    if (superFlashTimer > 0) superFlashTimer -= dt;
    if (crowdHypeTimer > 0) crowdHypeTimer -= dt;
    if (hitStop > 0) {
      hitStop -= dt;
      return;
    }

    if (phase === "intro") {
      phaseTimer -= dt;
      if (phaseTimer <= 0) phase = "fight";
    } else if (phase === "fight") {
      roundTimer -= dt;
      if (roundTimer <= 0) {
        roundTimer = 0;
        const winner = f1.hp >= f2.hp ? f1 : f2;
        const loser = winner === f1 ? f2 : f1;
        triggerKO(winner, loser, false);
      }
    } else if (phase === "finish_him") {
      phaseTimer -= dt;
      if (phaseTimer <= 0) triggerKO(finishWinner, finishLoser, false);
    } else if (phase === "fatality" || phase === "ko") {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        if (p1Wins >= 2 || p2Wins >= 2) {
          finishMatch();
          return;
        }
        roundNum++;
        startRound();
        return;
      }
    }

    const i1 = (phase === "fight" || phase === "finish_him") ? readP1Input() : {};
    const i2 = (phase === "fight" || phase === "finish_him") ? readP2Input(dt) : {};
    updateFighter(f1, f2, i1, dt);
    updateFighter(f2, f1, i2, dt);

    // Prevent fighters overlapping completely
    const overlap = 86 - Math.abs(f1.x - f2.x);
    if (overlap > 0 && Math.abs(f1.y - f2.y) < 120 && f1.state !== "ko" && f2.state !== "ko" && f1.state !== "knockdown" && f2.state !== "knockdown") {
      const push = overlap * 0.5;
      if (f1.x <= f2.x) { f1.x -= push; f2.x += push; }
      else { f1.x += push; f2.x -= push; }
    }

    // Telegraphed lightning hazards
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.timer -= dt;
      if (h.timer <= 0) {
        const pts = [];
        for (let s = 0; s <= 9; s++) {
          const py = -160 + (FLOOR_Y + 160) * (s / 9);
          pts.push({ x: h.x + (s === 0 || s === 9 ? 0 : (Math.random() - 0.5) * 62), y: py });
        }
        beams.push({ kind: "lightning", x: h.x, pts, color: "#fde047", life: 0.45, maxLife: 0.45 });
        if (SFX.thunder) SFX.thunder();
        spawnParticles(h.x, FLOOR_Y - 20, "#fde047", 22, 380, 0);
        const target = h.owner === f1 ? f2 : f1;
        if (Math.abs(target.x - h.x) < h.radius) {
          applyHit(h.owner, target, h.dmg, 360, -380, true, h.label, true);
        }
        hazards.splice(i, 1);
      }
    }

    // Expanding ∞ shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += sw.speed * dt;
      const target = sw.owner === f1 ? f2 : f1;
      if (!sw.hitDone && Math.hypot(target.x - sw.x, (target.y - 120) - sw.y) <= sw.r + 36) {
        sw.hitDone = true;
        applyHit(sw.owner, target, sw.dmg, 380, -360, true, "×CHORROCIENTOS MIL! ∞", true);
        for (let k = 0; k < 3; k++) {
          addFloater(target.x + (Math.random() - 0.5) * 160, target.y - 140 - k * 36, "999,999 ∞", "#fde047", 28);
        }
      }
      if (sw.r >= sw.maxR) shockwaves.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.custom === "bunuelo") pr.vy += 320 * dt;
      pr.spin += dt * 12;
      pr.life -= dt;
      if (!pr.visualOnly) {
        const target = pr.owner === f1 ? f2 : f1;
        if (Math.hypot(pr.x - target.x, pr.y - (target.y - 130)) < pr.r + 48) {
          applyHit(pr.owner, target, pr.dmg, 340, -260, true, pr.label || null, true);
          projectiles.splice(i, 1);
          continue;
        }
      }
      if (pr.life <= 0 || pr.x < -80 || pr.x > ARENA_W + 80 || pr.y > FLOOR_Y + 40) {
        projectiles.splice(i, 1);
      }
    }

    // VFX decay
    for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
    for (let i = afterimages.length - 1; i >= 0; i--) { afterimages[i].life -= dt; if (afterimages[i].life <= 0) afterimages.splice(i, 1); }
    for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].life -= dt; if (bursts[i].life <= 0) bursts.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 860 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
      if (e.life <= 0) embers.splice(i, 1);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i]; fw.x += fw.vx * dt; fw.y += fw.vy * dt; fw.vy += 95 * dt; fw.life -= dt;
      if (fw.life <= 0) fireworks.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const fl = floaters[i]; fl.y -= 68 * dt; fl.life -= dt;
      if (fl.life <= 0) floaters.splice(i, 1);
    }

    updateHud();
  }

  // Supports both classic 8-frame strips (0..7) and extended 16-frame strips (8:walk2, 9:crouch, 10:sweep, 11:jump, 12:hurt, 13:dizzy, 14:super, 15:taunt)
  function getPoseFrame(f, hasExt = false) {
    if (f.state === "ko" || f.state === "knockdown") return 6;
    if (f.state === "win") return 7;
    if (f.state === "punch") return 2;
    if (f.state === "kick") return 3;
    if (f.state === "sweep") return hasExt ? 10 : 3;
    if (f.state === "uppercut") return 4;
    if (f.state === "super") return hasExt ? 14 : 4;
    if (f.state === "crouch" || f.state === "crouch_block") return hasExt ? 9 : (f.state === "crouch_block" ? 5 : 0);
    if (f.state === "block") return 5;
    if (f.state === "hurt") return hasExt ? 12 : 5;
    if (f.state === "dizzy") return hasExt ? 13 : 5;
    if (f.state === "taunt") return hasExt ? 15 : 7;
    if (f.state === "walk") {
      if (hasExt) {
        const cycle = [0, 1, 0, 8];
        return cycle[Math.floor(elapsed * 10) % 4];
      }
      return Math.floor(elapsed * 9) % 2 === 0 ? 1 : 0;
    }
    if (f.state === "jump") return hasExt ? 11 : 3;
    return 0;
  }

  function drawFighter(f) {
    const sheet = getFighterSprite(f.data);
    const hasCustom = !!(f.data.customSprite && customSpriteImgs[f.data.id] && customSpriteImgs[f.data.id].complete && customSpriteImgs[f.data.id].naturalWidth);
    const cellSz = hasCustom ? 320 : SPRITE_CELL;
    const extSheet = customSpriteExtImgs[f.data.id];
    const hasExtSheet = !!(extSheet && extSheet.complete && extSheet.naturalWidth >= cellSz * 8);
    const hasUnified16 = !!(hasCustom && sheet && sheet.naturalWidth >= cellSz * 16);
    const hasExt = hasExtSheet || hasUnified16;
    const faceImg = faceImgs[f.data.id];
    const frame = getPoseFrame(f, hasExt);
    const hScale = f.data.heightScale || 0.92;
    const sz = (hasCustom ? 344 : FIGHTER_DRAW_SIZE) * hScale;
    const isDown = f.state === "ko" || f.state === "knockdown";

    ctx.save();
    ctx.translate(f.x, f.y);

    // Realistic sunlit concrete contact shadow (wider when lying flat in KO!)
    const shScale = Math.max(0.35, 1 - (FLOOR_Y - f.y) / 360) * hScale;
    const shRad = (isDown ? 124 : 74) * shScale;
    const shY = FLOOR_Y - f.y + 4;
    const shGrad = ctx.createRadialGradient(0, shY, 8, 0, shY, shRad);
    shGrad.addColorStop(0, "rgba(15, 20, 28, 0.56)");
    shGrad.addColorStop(0.65, "rgba(15, 20, 28, 0.22)");
    shGrad.addColorStop(1, "rgba(15, 20, 28, 0)");
    ctx.save();
    ctx.translate(0, shY);
    ctx.scale(1, 0.22);
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, shRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.scale(f.facing, 1);

    let scaleY = 1, scaleX = 1, offY = 0, rot = 0;
    if (f.state === "idle") {
      offY = Math.sin(elapsed * 7 + f.side) * 3;
      scaleY = 1 + Math.sin(elapsed * 7 + f.side) * 0.012;
    } else if ((f.state === "crouch" || f.state === "crouch_block") && !hasExt) {
      scaleY = 0.76; scaleX = 1.08;
    } else if (f.state === "sweep" && !hasExt) {
      scaleY = 0.78; rot = 0.14;
    } else if (f.state === "dizzy") {
      rot = Math.sin(elapsed * 8) * (hasExt ? 0.06 : 0.12);
    } else if (f.state === "hurt" && !hasExt) {
      rot = -0.14;
    } else if (isDown) {
      offY = 6;
    } else if (f.state === "win") {
      offY = Math.sin(elapsed * 5) * 2.5;
      scaleY = 1.015 + Math.sin(elapsed * 5) * 0.01;
    }

    ctx.translate(0, offY);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);

    // Super aura ONLY when Super >= 100 or firing during normal combat
    if ((f.superMeter >= 100 || f.state === "super") && !isDown && phase !== "fatality") {
      const isCast = f.state === "super";
      ctx.save();
      ctx.shadowColor = isCast ? "#fde047" : f.data.color;
      ctx.shadowBlur = isCast ? 34 : 18;
      ctx.strokeStyle = isCast ? "#fde047" : f.data.color;
      ctx.lineWidth = isCast ? 5 : 3;
      ctx.globalAlpha = isCast ? 0.85 : (0.35 + 0.35 * Math.sin(elapsed * 14));
      ctx.beginPath();
      ctx.ellipse(0, -140 * hScale, (isCast ? 92 : 68) * hScale, (isCast ? 150 : 132) * hScale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw full-body fighter sprite (8-frame or 16-frame cohesive art — ZERO pasted face!)
    const drawSheet = (frame >= 8 && hasExtSheet && !hasUnified16) ? extSheet : sheet;
    const drawCol = (frame >= 8 && hasExtSheet && !hasUnified16) ? (frame - 8) : frame;
    if (drawSheet) {
      ctx.save();
      if (f.state === "hurt") {
        ctx.filter = "brightness(1.32) sepia(0.32) saturate(1.7) hue-rotate(-20deg)";
      } else if ((f.superMeter >= 100 || f.state === "super") && !isDown && phase !== "fatality") {
        ctx.shadowColor = f.data.color;
        ctx.shadowBlur = 12;
      }
      ctx.drawImage(drawSheet, drawCol * cellSz, 0, cellSz, cellSz, -sz * 0.5, -sz + 8, sz, sz);
      ctx.restore();
    }

    // Fallback face overlay ONLY for fighters not yet upgraded to individual full-body sprite sheets
    if (!hasCustom && faceImg && faceImg.complete && faceImg.naturalWidth > 0) {
      const HEAD_POS = {
        0: { x: 0.02,  y: -0.78, s: 0.235, r: 0 },
        1: { x: 0.05,  y: -0.77, s: 0.235, r: 0.05 },
        2: { x: 0.09,  y: -0.77, s: 0.235, r: 0.07 },
        3: { x: -0.02, y: -0.76, s: 0.235, r: -0.08 },
        4: { x: 0.01,  y: -0.80, s: 0.235, r: -0.05 },
        5: { x: -0.11, y: -0.77, s: 0.225, r: -0.16 },
        6: { x: -0.37, y: -0.15, s: 0.185, r: -1.35 },
        7: { x: 0.00,  y: -0.79, s: 0.24,  r: 0 }
      };
      const hp = HEAD_POS[frame] || HEAD_POS[0];
      const hx = hp.x * sz, hy = hp.y * sz + 8, hs = hp.s * sz;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(hp.r);
      ctx.drawImage(faceImg, -hs * 0.5, -hs * 0.5, hs, hs);
      ctx.restore();
    }

    // AAA Additive Block Shield VFX texture!
    if (f.state === "block" || f.state === "crouch_block") {
      const shieldY = f.state === "crouch_block" ? -120 : -155;
      if (vfxImgs.block && vfxImgs.block.complete && vfxImgs.block.naturalWidth) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.88;
        const bsz = 165 * hScale;
        ctx.drawImage(vfxImgs.block, 36 * hScale - bsz * 0.5, shieldY * hScale - bsz * 0.5, bsz, bsz);
        ctx.restore();
      } else {
        ctx.strokeStyle = f.state === "crouch_block" ? "#60a5fa" : "#38bdf8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(46 * hScale, (shieldY + 20) * hScale, 58 * hScale, -1.1, 1.1);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Orbiting dizzy stars for KO or FINISH HIM! (Hidden during cinematic Fatality)
    if ((f.state === "ko" || f.state === "dizzy") && phase !== "fatality") {
      ctx.save();
      ctx.font = "22px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cx = f.state === "ko" ? f.x - f.facing * 72 * hScale : f.x;
      const cy = f.state === "ko" ? f.y - 68 * hScale : f.y - 285 * hScale;
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 6 + (i * Math.PI * 2) / 3;
        ctx.fillText("💫", cx + Math.cos(a) * 34, cy + Math.sin(a) * 11);
      }
      ctx.restore();
    }
  }

  function drawStage(leftWorldX, topWorldY, worldW) {
    // Main REAL Sunlit Melgar La Sultana Neighborhood Stage — seamless true cover (zero synthetic sky bands!)
    if (stageImg.complete && stageImg.naturalWidth > 0) {
      const aspect = stageImg.naturalWidth / stageImg.naturalHeight;
      const neededH = Math.max(ARENA_H, ARENA_H - Math.min(0, topWorldY) + 8);
      const drawW = Math.max(ARENA_W, worldW + 24, neededH * aspect);
      const drawH = Math.max(neededH, drawW / aspect);
      const bgX = (ARENA_W - drawW) * 0.5;
      const bgY = ARENA_H - drawH;
      ctx.drawImage(stageImg, bgX, bgY, drawW, drawH);
    } else {
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(leftWorldX - 20, topWorldY - 20, worldW + 40, ARENA_H - topWorldY + 40);
    }

    // Animated Cheering Mendoza Family Spectators along the sunlit Melgar sidewalk!
    if (spectators.length) {
      const hype = crowdHypeTimer > 0 || phase === "ko";
      spectators.forEach((sp) => {
        const sh = getFighterSprite(sp.data);
        if (!sh) return;
        const hasC = !!(sp.data.customSprite && customSpriteImgs[sp.data.id] && customSpriteImgs[sp.data.id].complete && customSpriteImgs[sp.data.id].naturalWidth);
        const cSz = hasC ? 320 : SPRITE_CELL;
        const hSc = (sp.data.heightScale || 0.9) * 0.56;
        const drawSz = (hasC ? 344 : FIGHTER_DRAW_SIZE) * hSc;
        const bounce = hype
          ? -Math.abs(Math.sin(elapsed * 12 + sp.phase)) * 14
          : Math.sin(elapsed * 4.5 + sp.phase) * 2.5;
        const frameIdx = hype ? 7 : 0; // Raise arms cheering (frame 7) on big hits / KOs!
        const lookDir = f1 && f2 ? (((f1.x + f2.x) * 0.5) >= sp.x ? 1 : -1) : sp.facing;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        // Subtle sidewalk ground shadow
        ctx.fillStyle = "rgba(15, 20, 28, 0.34)";
        ctx.beginPath();
        ctx.ellipse(0, 2, 34 * hSc, 7 * hSc, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, bounce);
        ctx.scale(lookDir, 1);
        ctx.globalAlpha = phase === "fatality" ? 0.55 : 0.95;
        ctx.drawImage(sh, frameIdx * cSz, 0, cSz, cSz, -drawSz * 0.5, -drawSz + 4, drawSz, drawSz);
        ctx.restore();
      });
    }

    // Warm tropical sunlight dust motes / celebration sparks on KO
    if (phase === "ko" || phase === "fatality") {
      fireworks.forEach((fw) => {
        ctx.globalAlpha = Math.max(0, fw.life);
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
  }

  function draw() {
    const { scale, offsetX, offsetY, topWorldY, leftWorldX, worldW } = getCameraMetrics();
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    if (shakeTimer > 0) {
      const m = shakeTimer * 36;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }

    drawStage(leftWorldX, topWorldY, worldW);

    // Dramatic dark-crimson overlay during Super Freeze / FINISH HIM / FATALITY
    const darkAlpha = Math.max(fatalityDark, superFlashTimer > 0 ? Math.min(0.62, superFlashTimer * 1.8) : 0);
    if (darkAlpha > 0) {
      ctx.fillStyle = phase === "fatality"
        ? `rgba(48, 4, 8, ${darkAlpha})`
        : `rgba(6, 4, 12, ${darkAlpha})`;
      ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, ARENA_H - topWorldY + 120);
    }

    // Telegraphed lightning ground warnings
    hazards.forEach((h) => {
      const pct = 1 - h.timer / h.maxTimer;
      ctx.save();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(elapsed * 32);
      ctx.beginPath();
      ctx.ellipse(h.x, FLOOR_Y + 4, h.radius * (0.4 + 0.6 * pct), 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
      ctx.fill();
      ctx.restore();
    });

    // Dash / Fatality speed afterimages
    afterimages.forEach((ai) => {
      const sh = getFighterSprite(ai.fighter);
      if (!sh) return;
      const hasC = !!(ai.fighter && ai.fighter.customSprite);
      const cSz = hasC ? 320 : SPRITE_CELL;
      const hSc = (ai.fighter && ai.fighter.heightScale) || 0.92;
      const dSz = (hasC ? 344 : FIGHTER_DRAW_SIZE) * hSc;
      ctx.save();
      ctx.translate(ai.x, ai.y);
      ctx.scale(ai.facing, 1);
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.45;
      ctx.drawImage(sh, ai.frame * cSz, 0, cSz, cSz, -dSz * 0.5, -dSz + 8, dSz, dSz);
      ctx.restore();
    });

    // Jagged multi-segment thunderbolts & neon laser beams
    beams.forEach((b) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (b.life / (b.maxLife || 0.45)) * 1.5);
      if (b.kind === "lightning" && b.pts) {
        ctx.strokeStyle = b.color === "#ef4444" ? "#dc2626" : "#f59e0b";
        ctx.lineWidth = 30;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.fillRect(b.x, b.y - 14, b.w, b.h + 28);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(b.x, b.y + b.h * 0.28, b.w, b.h * 0.44);
      }
      ctx.restore();
    });

    // Expanding ∞ shockwave rings
    shockwaves.forEach((sw) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sw.r / sw.maxR);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.font = "900 44px 'Cinzel', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("∞", sw.x + sw.r * 0.7, sw.y - 20);
      ctx.fillText("∞", sw.x - sw.r * 0.7, sw.y - 20);
      ctx.restore();
    });

    // Kombatants!
    drawFighter(f1);
    drawFighter(f2);

    // 4-Act Cinematic Fatality Choreography + MK11 X-Ray Skeleton Fracture!
    if (FAT && FAT.isActive && FAT.isActive()) {
      FAT.drawOverlay(ctx, leftWorldX, topWorldY, worldW, ARENA_H, FLOOR_Y);
    }

    // Projectiles (Painted MK FX props & energy orbs — ZERO emojis!)
    const fxAssets = FAT && FAT.FX ? FAT.FX : {};
    projectiles.forEach((pr) => {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      if (pr.custom === "chancla" && fxAssets.chancla && fxAssets.chancla.complete && fxAssets.chancla.naturalWidth) {
        ctx.rotate(pr.spin);
        ctx.drawImage(fxAssets.chancla, -54, -54, 108, 108);
      } else if (pr.custom === "bunuelo" && fxAssets.bunuelo && fxAssets.bunuelo.complete && fxAssets.bunuelo.naturalWidth) {
        ctx.rotate(pr.spin * 0.5);
        ctx.drawImage(fxAssets.bunuelo, -54, -54, 108, 108);
      } else if (pr.custom === "casa" && fxAssets.casa && fxAssets.casa.complete && fxAssets.casa.naturalWidth) {
        ctx.drawImage(fxAssets.casa, -72, -78, 144, 156);
      } else if (pr.custom === "salchipapa" && fxAssets.salchipapa && fxAssets.salchipapa.complete && fxAssets.salchipapa.naturalWidth) {
        ctx.rotate(pr.spin * 0.35);
        ctx.drawImage(fxAssets.salchipapa, -68, -46, 136, 92);
      } else if (pr.custom === "moto" && fxAssets.moto && fxAssets.moto.complete && fxAssets.moto.naturalWidth) {
        if (pr.vx < 0) ctx.scale(-1, 1);
        ctx.drawImage(fxAssets.moto, -96, -50, 192, 100);
      } else if (pr.custom === "shield" && fxAssets.shield && fxAssets.shield.complete && fxAssets.shield.naturalWidth) {
        ctx.rotate(pr.spin * 0.9);
        ctx.drawImage(fxAssets.shield, -56, -56, 112, 112);
      } else {
        const col = pr.color || "#fbbf24";
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, pr.r + 12);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.42, col);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r + 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // AAA Real-Time Procedural Hit-Sparks & Shockwave Bursts (ZERO blurry square stickers!)
    const V = window.MendozaVFX;
    bursts.forEach((b) => {
      const pct = 1 - b.life / b.maxLife;
      if (V) {
        const sc = Math.max(0.65, (b.maxR || 75) / 82);
        V.drawImpactBurst(ctx, b.x, b.y, pct, b.color || "#fde047", sc, Math.cos(b.rot || 0) >= 0 ? 1 : -1);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, (b.maxR || 60) * (0.4 + 0.6 * pct), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    // Directional MK impact sparks & crimson droplets with motion glow
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    particles.forEach((p) => {
      const spd = Math.hypot(p.vx, p.vy) || 1;
      const nx = p.vx / spd;
      const ny = p.vy / spd;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.2));
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - nx * p.len * 1.25, p.y - ny * p.len * 1.25);
      ctx.stroke();
    });
    ctx.restore();
    ctx.globalAlpha = 1;

    // Real-time Video Post-FX: Super Speed-Lines, Danger Embers & Chromatic Impact Fringe!
    if (V && phase !== "fatality") {
      const viewH = ARENA_H - topWorldY;
      if (superFlashTimer > 0) {
        const sf = Math.min(1, superFlashTimer * 2.4);
        V.drawSpeedLines(ctx, worldW, viewH, (f1.x + f2.x) * 0.5, FLOOR_Y - 160, "#fde047", 0.55 * sf, elapsed);
        V.drawChromaticOverlay(ctx, worldW, viewH, 0.55 * sf, "rgba(220, 38, 38, 0.36)", leftWorldX, topWorldY);
      } else if (shakeTimer > 0.14) {
        V.drawChromaticOverlay(ctx, worldW, viewH, Math.min(0.6, (shakeTimer - 0.1) * 1.8), "rgba(220, 38, 38, 0.28)", leftWorldX, topWorldY);
      }
      const inDanger = (f1 && f1.hp > 0 && f1.hp < 26) || (f2 && f2.hp > 0 && f2.hp < 26) || phase === "finish_him";
      if (inDanger) {
        V.drawEmbers(ctx, worldW, viewH, elapsed, phase === "finish_him" ? "#ef4444" : "#fb923c", 24, phase === "finish_him" ? 0.82 : 0.48, leftWorldX, topWorldY);
      }
    }

    // Impact callouts (Forged gold/crimson stroke + glowing drop shadow)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    floaters.forEach((fl) => {
      const a = Math.max(0, Math.min(1, (fl.life / fl.maxLife) * 1.35));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${fl.size}px 'Cinzel', 'Teko', sans-serif`;
      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#180408";
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    if (running) rafId = requestAnimationFrame(loop);
  }

  // Keyboard bindings (ignore OS e.repeat on single-press actions!)
  const SINGLE_PRESS_KEYS = new Set(["KeyW", "KeyF", "KeyG", "KeyQ", "KeyH", "ArrowUp", "KeyK", "KeyL", "KeyO", "Enter", "Semicolon"]);
  window.addEventListener("keydown", (e) => {
    SFX.unlock();
    if (running && ["Space", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat && SINGLE_PRESS_KEYS.has(e.code)) return;
    if (!e.repeat) {
      const now = performance.now();
      if (e.code === "KeyA") { if (now - lastTap.p1L < 240) dashQueue.p1 = -1; lastTap.p1L = now; }
      else if (e.code === "KeyD") { if (now - lastTap.p1R < 240) dashQueue.p1 = 1; lastTap.p1R = now; }
      else if (e.code === "ArrowLeft") { if (now - lastTap.p2L < 240) dashQueue.p2 = -1; lastTap.p2L = now; }
      else if (e.code === "ArrowRight") { if (now - lastTap.p2R < 240) dashQueue.p2 = 1; lastTap.p2R = now; }
    }
    keys[e.code] = true;
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  // Prevent long-press context menu on touch arcade pad
  if (touchPad) {
    touchPad.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // Unified slide-to-switch D-pad (left thumb slides smoothly across ◀ ▶ ▲ ▼ without lifting!)
  if (dpadZone) {
    const dpadBtns = Array.from(dpadZone.querySelectorAll(".pad-btn"));
    const dpadActs = ["left", "right", "jump", "crouch"];
    const dpadPointers = new Map();

    const syncDpad = () => {
      const activeSet = new Set(dpadPointers.values());
      dpadActs.forEach((a) => {
        const isOn = activeSet.has(a);
        touchState[a] = isOn;
        if (!isOn && a in touchConsumed) touchConsumed[a] = false;
      });
      dpadBtns.forEach((b) => b.classList.toggle("pressed", activeSet.has(b.dataset.act)));
    };

    const registerDirTap = (act) => {
      const now = performance.now();
      if (act === "left") { if (now - lastTap.p1L < 250) dashQueue.p1 = -1; lastTap.p1L = now; }
      else if (act === "right") { if (now - lastTap.p1R < 250) dashQueue.p1 = 1; lastTap.p1R = now; }
    };

    dpadZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      SFX.unlock();
      const btn = e.target.closest(".pad-btn");
      if (!btn || !dpadZone.contains(btn)) return;
      try { dpadZone.setPointerCapture(e.pointerId); } catch (_) {}
      const act = btn.dataset.act;
      dpadPointers.set(e.pointerId, act);
      registerDirTap(act);
      syncDpad();
    });

    dpadZone.addEventListener("pointermove", (e) => {
      if (!dpadPointers.has(e.pointerId)) return;
      e.preventDefault();
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const btn = el ? el.closest("#dpadZone .pad-btn") : null;
      const nextAct = btn ? btn.dataset.act : null;
      const prevAct = dpadPointers.get(e.pointerId);
      if (nextAct && nextAct !== prevAct) {
        dpadPointers.set(e.pointerId, nextAct);
        registerDirTap(nextAct);
        syncDpad();
      }
    });

    const onDpadUp = (e) => {
      if (!dpadPointers.has(e.pointerId)) return;
      e.preventDefault();
      dpadPointers.delete(e.pointerId);
      syncDpad();
    };
    dpadZone.addEventListener("pointerup", onDpadUp);
    dpadZone.addEventListener("pointercancel", onDpadUp);
    dpadZone.addEventListener("lostpointercapture", onDpadUp);
  }

  // Multi-touch action buttons (right side) with Pointer Capture
  document.querySelectorAll(".pad-right .pad-btn").forEach((btn) => {
    const act = btn.dataset.act;
    const onDown = (e) => {
      e.preventDefault();
      SFX.unlock();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      touchState[act] = true;
      btn.classList.add("pressed");
    };
    const onUp = (e) => {
      e.preventDefault();
      touchState[act] = false;
      if (act in touchConsumed) touchConsumed[act] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", onDown);
    btn.addEventListener("pointerup", onUp);
    btn.addEventListener("pointercancel", onUp);
    btn.addEventListener("lostpointercapture", onUp);
  });

  // Prevent stuck keys/touches when switching apps, notifications, or losing window focus
  window.addEventListener("blur", resetInputs);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) resetInputs();
  });

  // Responsive mobile resize + orientationchange + iOS/Android visualViewport changes
  const scheduleResize = () => {
    if (!screenFight.classList.contains("active")) return;
    requestAnimationFrame(resizeArena);
    setTimeout(() => {
      if (screenFight.classList.contains("active")) resizeArena();
    }, 150);
  };
  window.addEventListener("resize", scheduleResize);
  window.addEventListener("orientationchange", scheduleResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", scheduleResize);
  }

  function startDemoFatality() {
    SFX.unlock();
    clearAllTimers();
    resetInputs();
    showScreen(screenFight);
    kbP2.style.display = mode === "2p" ? "inline" : "none";
    applyPortraitStyle(hudP1Img, p1Data);
    hudP1Name.textContent = p1Data.name;
    applyPortraitStyle(hudP2Img, p2Data);
    hudP2Name.textContent = p2Data.name;

    p1Wins = 1;
    p2Wins = 0;
    roundNum = 2;
    matchMaxCombo = 4;
    matchSupers = 0;
    wonByFatality = true;

    requestAnimationFrame(() => {
      resizeArena();
      f1 = makeFighter(p1Data, 1);
      f2 = makeFighter(p2Data, 2);
      f2.hp = 1;
      projectiles = []; beams = []; hazards = []; shockwaves = [];
      afterimages = []; bursts = []; particles = []; embers = []; floaters = []; fireworks = [];
      running = true;
      lastTs = performance.now();
      executeFatality(f1, f2, true);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    });
  }

  // Buttons
  btnFight.addEventListener("click", () => { SFX.unlock(); if (SFX.confirm) SFX.confirm(); startMatch(); });
  if (btnDemoFatality) btnDemoFatality.addEventListener("click", startDemoFatality);
  btnRematch.addEventListener("click", () => { SFX.unlock(); if (SFX.confirm) SFX.confirm(); startMatch(); });
  btnRandomNext.addEventListener("click", () => { SFX.unlock(); SFX.select(); pickRandomMatch(); startMatch(); });
  btnBackSelect.addEventListener("click", () => { SFX.unlock(); SFX.select(); showScreen(screenMenu); });
  btnExitFight.addEventListener("click", () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    SFX.stopMusic();
    clearAllTimers();
    resetInputs();
    showScreen(screenMenu);
  });

  btnShareWA.addEventListener("click", () => {
    const w = lastWinner || p1Data;
    const isHttp = window.location.protocol.startsWith("http");
    const linkPart = isHttp ? `\n${window.location.href}` : "";
    const msg = `🐉 ¡${w.fatalityName} EN MENDOZA KOMBAT! 🩸\n${w.name} ganó (${p1Wins}-${p2Wins}) en Barrio La Sultana, Melgar! 🎆\n\n¿Quién se atreve a retarme hoy? 👇${linkPart}`;
    if (navigator.share && isHttp) {
      navigator.share({ title: "MENDOZA KOMBAT · La Sultana", text: msg }).catch((err) => {
        if (err && err.name === "AbortError") return;
        window.location.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
      });
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    }
  });

  // Init
  updateMatchupUI();
  renderRoster();
})();
