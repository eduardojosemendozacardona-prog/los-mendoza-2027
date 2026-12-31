(() => {
  const FIGHTERS = window.MENDOZA_FIGHTERS;
  const REAL_PHOTO_IDS = window.MENDOZA_REAL_PHOTO_IDS || [];
  const SFX = window.KombatSound;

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
  const announceOverlay = document.getElementById("announceOverlay");
  const superCallout = document.getElementById("superCallout");
  const waToast = document.getElementById("waToast");
  const btnSuperTouch = document.getElementById("btnSuperTouch");
  const kbP2 = document.getElementById("kbP2");

  const winAvatar = document.getElementById("winAvatar");
  const winTitle = document.getElementById("winTitle");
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
  let activeSlot = 1; // 1 or 2
  let p1Data = FIGHTERS[0]; // Abuela Sergina
  let p2Data = FIGHTERS[3]; // Carlos
  let avatarImages = {};

  // Safe roundRect helper
  function drawRoundRect(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  // Preload avatars (zero 404s)
  FIGHTERS.forEach((f) => {
    const img = new Image();
    img.src = f.avatar;
    avatarImages[f.id] = img;
    if (REAL_PHOTO_IDS.includes(f.id)) {
      const real = new Image();
      real.onload = () => {
        f.avatar = real.src;
        avatarImages[f.id] = real;
        updateMatchupUI();
        renderRoster();
      };
      real.src = `assets/faces/${f.id}.jpg`;
    }
  });

  function showScreen(target) {
    [screenMenu, screenFight, screenWin].forEach((s) => s.classList.remove("active"));
    target.classList.add("active");
    document.body.classList.toggle("fighting", target === screenFight);
  }

  function updateMatchupUI() {
    p1Avatar.src = p1Data.avatar;
    p1Name.textContent = p1Data.name;
    p1Super.textContent = p1Data.superName;
    p2Avatar.src = p2Data.avatar;
    p2Name.textContent = p2Data.name;
    p2Super.textContent = p2Data.superName;
    p2Tag.textContent = mode === "2p" ? "JUGADOR 2" : "RIVAL (CPU)";
    slotP1.classList.toggle("active-slot", activeSlot === 1);
    slotP2.classList.toggle("active-slot", activeSlot === 2);
    pickPrompt.innerHTML = "";
    const txt = document.createTextNode("Eligiendo: ");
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
      img.src = f.avatar;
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

  slotP1.addEventListener("click", () => { activeSlot = 1; updateMatchupUI(); });
  slotP2.addEventListener("click", () => { activeSlot = 2; updateMatchupUI(); });

  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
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

  // ================= FIGHT ENGINE =================
  const ARENA_W = 800;
  const ARENA_H = 440;
  const FLOOR_Y = 368;

  let rafId = null;
  let lastTs = 0;
  let running = false;
  let phase = "intro"; // "intro" | "fight" | "ko" | "done"
  let phaseTimer = 0;
  let roundNum = 1;
  let roundTimer = 60;
  let hitStop = 0;
  let shakeTimer = 0;
  let superFlashTimer = 0;
  let elapsed = 0;
  let ambientFwTimer = 1.0;

  // Tracked timers (zero race conditions on exit/restart)
  let announceTimer = null;
  let superBannerTimer = null;
  let waToastTimer = null;
  let roundIntroTimer = null;
  let extraTimers = [];

  let p1Wins = 0;
  let p2Wins = 0;
  let matchMaxCombo = 0;
  let matchSupers = 0;
  let lastWinner = null;

  let f1 = null;
  let f2 = null;
  let projectiles = [];
  let beams = [];
  let hazards = [];
  let shockwaves = [];
  let afterimages = [];
  let bursts = [];
  let particles = [];
  let floaters = [];
  let fireworks = [];
  let stars = [];

  // Input states
  const keys = {};
  const touchState = { left: false, right: false, jump: false, block: false, punch: false, kick: false, super: false };
  const touchConsumed = { jump: false, punch: false, kick: false, super: false };

  function resetInputs() {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    Object.keys(touchState).forEach((k) => { touchState[k] = false; });
    Object.keys(touchConsumed).forEach((k) => { touchConsumed[k] = false; });
    document.querySelectorAll(".pad-btn.pressed").forEach((b) => b.classList.remove("pressed"));
  }

  function clearAllTimers() {
    if (announceTimer) { clearTimeout(announceTimer); announceTimer = null; }
    if (superBannerTimer) { clearTimeout(superBannerTimer); superBannerTimer = null; }
    if (waToastTimer) { clearTimeout(waToastTimer); waToastTimer = null; }
    if (roundIntroTimer) { clearTimeout(roundIntroTimer); roundIntroTimer = null; }
    extraTimers.forEach((id) => clearTimeout(id));
    extraTimers = [];
    announceOverlay.classList.remove("show");
    superCallout.classList.remove("show");
    if (waToast) waToast.classList.remove("show");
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
      side, // 1 (left) or 2 (right)
      x: side === 1 ? 210 : 590,
      y: FLOOR_Y,
      vx: 0,
      vy: 0,
      facing: side === 1 ? 1 : -1,
      hp: 100,
      superMeter: 35, // starts partially charged so supers happen fast!
      state: "idle", // idle | walk | jump | block | punch | kick | super | hurt | ko | win
      stateTimer: 0,
      atkHitDone: false,
      atkRange: 78,
      atkDamage: 9,
      cooldown: 0,
      dashActive: 0,
      dashHitDone: false,
      dashTrailTimer: 0,
      combo: 0,
      comboTimer: 0,
      aiTimer: 0.25,
      aiIntent: "approach"
    };
  }

  function resizeArena() {
    const rect = arenaWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width)) * dpr;
    canvas.height = Math.max(200, Math.round(rect.height)) * dpr;
  }

  function initStars() {
    // Cover both landscape sky (0..190) and extended portrait sky (-600..0)
    stars = Array.from({ length: 72 }, () => ({
      x: -160 + Math.random() * (ARENA_W + 320),
      y: -580 + Math.random() * 770,
      r: 1 + Math.random() * 1.9,
      tw: Math.random() * Math.PI * 2
    }));
  }

  function showAnnounce(text, dur = 1.2) {
    if (announceTimer) { clearTimeout(announceTimer); announceTimer = null; }
    announceOverlay.textContent = text;
    announceOverlay.classList.add("show");
    if (dur > 0) {
      announceTimer = setTimeout(() => {
        announceOverlay.classList.remove("show");
        announceTimer = null;
      }, dur * 1000);
    }
  }

  function showSuperBanner(fighter) {
    if (superBannerTimer) { clearTimeout(superBannerTimer); superBannerTimer = null; }
    superCallout.textContent = `⚡ ${fighter.data.name.toUpperCase()}: ${fighter.data.superName}`;
    superCallout.classList.add("show");
    superBannerTimer = setTimeout(() => {
      superCallout.classList.remove("show");
      superBannerTimer = null;
    }, 1350);
  }

  function showWaToast() {
    if (!waToast) return;
    if (waToastTimer) { clearTimeout(waToastTimer); waToastTimer = null; }
    waToast.classList.add("show");
    waToastTimer = setTimeout(() => {
      waToast.classList.remove("show");
      waToastTimer = null;
    }, 2200);
  }

  function startMatch() {
    SFX.unlock();
    clearAllTimers();
    resetInputs();
    showScreen(screenFight);
    kbP2.style.display = mode === "2p" ? "inline" : "none";

    hudP1Img.src = p1Data.avatar;
    hudP1Name.textContent = p1Data.name;
    hudP2Img.src = p2Data.avatar;
    hudP2Name.textContent = p2Data.name;

    p1Wins = 0;
    p2Wins = 0;
    roundNum = 1;
    matchMaxCombo = 0;
    matchSupers = 0;
    initStars();

    requestAnimationFrame(() => {
      resizeArena();
      startRound();
    });
  }

  function startRound() {
    clearAllTimers();
    resetInputs();
    f1 = makeFighter(p1Data, 1);
    f2 = makeFighter(p2Data, 2);
    projectiles = [];
    beams = [];
    hazards = [];
    shockwaves = [];
    afterimages = [];
    bursts = [];
    particles = [];
    floaters = [];
    fireworks = [];
    roundTimer = 60;
    phase = "intro";
    phaseTimer = 1.25;
    hitStop = 0;
    shakeTimer = 0;
    superFlashTimer = 0;
    running = true;

    updateHud();
    SFX.bell();
    showAnnounce(`ROUND ${roundNum}`, 0.72);
    roundIntroTimer = setTimeout(() => {
      roundIntroTimer = null;
      if (running && phase === "intro") showAnnounce("¡PELEEN!", 0.55);
    }, 760);

    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function updateHud() {
    const h1 = Math.max(0, f1.hp);
    const h2 = Math.max(0, f2.hp);
    hudP1Fill.style.width = `${h1}%`;
    hudP1Trail.style.width = `${h1}%`;
    hudP2Fill.style.width = `${h2}%`;
    hudP2Trail.style.width = `${h2}%`;

    const p1Ready = f1.superMeter >= 100;
    const p2Ready = f2.superMeter >= 100;
    hudP1Super.style.width = `${Math.min(100, f1.superMeter)}%`;
    hudP1Super.classList.toggle("ready", p1Ready);
    if (hudP1SuperReady) hudP1SuperReady.classList.toggle("show", p1Ready);

    hudP2Super.style.width = `${Math.min(100, f2.superMeter)}%`;
    hudP2Super.classList.toggle("ready", p2Ready);
    if (hudP2SuperReady) hudP2SuperReady.classList.toggle("show", p2Ready);

    btnSuperTouch.classList.toggle("ready", p1Ready);

    hudP1Dots.textContent = `${p1Wins >= 1 ? "●" : "○"} ${p1Wins >= 2 ? "●" : "○"}`;
    hudP2Dots.textContent = `${p2Wins >= 1 ? "●" : "○"} ${p2Wins >= 2 ? "●" : "○"}`;
    hudRound.textContent = `R${roundNum}`;
    hudTimer.textContent = String(Math.max(0, Math.ceil(roundTimer)));
  }

  function spawnParticles(x, y, color, count = 12, speed = 220) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        r: 3 + Math.random() * 4, color, life: 0.35 + Math.random() * 0.3
      });
    }
  }

  function spawnBurst(x, y, color = "#fde047", maxR = 36) {
    bursts.push({ x, y, color, maxR, life: 0.22, maxLife: 0.22, rot: Math.random() * Math.PI });
  }

  function addFloater(x, y, text, color = "#fde047", size = 20) {
    floaters.push({ x: Math.max(70, Math.min(ARENA_W - 70, x)), y, text, color, size, life: 0.95, maxLife: 0.95 });
  }

  function spawnFirework(topWorldY = 0) {
    const colors = ["#fde047", "#f43f5e", "#38bdf8", "#4ade80", "#e879f9"];
    const fx = 70 + Math.random() * (ARENA_W - 140);
    const minY = Math.min(35, topWorldY + 60);
    const fy = minY + Math.random() * (160 - minY);
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      const sp = 45 + Math.random() * 75;
      fireworks.push({ x: fx, y: fy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: col, life: 0.8 + Math.random() * 0.3 });
    }
  }

  function applyHit(attacker, defender, rawDamage, knockX, knockY, isHeavy = false, customWord = null, isSuper = false) {
    if (defender.state === "ko") return;
    // Block works against Punch & Kick (25% chip) AND reduces Supers (40% chip)!
    const blocked = defender.state === "block";
    const blockMult = isSuper ? 0.42 : 0.25;
    const dmg = Math.max(2, Math.round(rawDamage * attacker.data.power * (blocked ? blockMult : 1)));

    defender.hp = Math.max(0, defender.hp - dmg);
    if (!isSuper) {
      attacker.superMeter = Math.min(100, attacker.superMeter + (isHeavy ? 18 : 12));
    }
    defender.superMeter = Math.min(100, defender.superMeter + 10);

    const hitX = (attacker.x + defender.x) * 0.5;
    const hitY = defender.y - 68;

    if (blocked) {
      SFX.block();
      defender.vx = attacker.facing * knockX * (isSuper ? 0.6 : 0.42);
      spawnParticles(defender.x - defender.facing * 18, hitY, "#93c5fd", 8, 160);
      spawnBurst(defender.x - defender.facing * 16, hitY, "#38bdf8", 24);
      addFloater(defender.x, defender.y - 125, isSuper ? "¡BLOQUEO SÚPER! 🛡️" : "¡BLOQUEO! 🛡️", "#93c5fd", 17);
    } else {
      isHeavy ? SFX.kick() : SFX.punch();
      defender.state = "hurt";
      defender.stateTimer = isHeavy ? 0.34 : 0.22;
      defender.vx = attacker.facing * knockX;
      defender.vy = knockY;

      attacker.combo++;
      attacker.comboTimer = 1.4;
      if (attacker.combo > matchMaxCombo) matchMaxCombo = attacker.combo;

      hitStop = isHeavy ? 0.065 : 0.038;
      shakeTimer = isHeavy ? 0.22 : 0.11;
      spawnParticles(defender.x, hitY, isHeavy ? "#fde047" : "#fb7185", isHeavy ? 18 : 11, 260);
      spawnBurst(hitX, hitY, isHeavy ? "#fde047" : "#fb7185", isHeavy ? 44 : 30);

      const words = ["¡POW!", "¡ZAS!", "¡TOME!", "¡CRACK!", "¡PA' QUE RESPETE!"];
      const word = customWord || (attacker.data.id === "chorrocientosmil" ? `-${dmg}×∞!` : words[Math.floor(Math.random() * words.length)]);
      addFloater(defender.x, defender.y - 128, word, isHeavy ? "#fde047" : "#ffffff", isHeavy ? 25 : 20);
      if (attacker.combo >= 2) {
        addFloater(attacker.x, attacker.y - 142, `${attacker.combo} HITS! 🔥`, "#fb923c", 19);
      }
    }

    if (defender.hp <= 0) {
      triggerKO(attacker, defender);
    }
    updateHud();
  }

  function triggerKO(winner, loser) {
    phase = "ko";
    phaseTimer = 2.1;
    hitStop = 0.14;
    shakeTimer = 0.35;
    loser.state = "ko";
    loser.vy = -340;
    loser.vx = winner.facing * 260;
    winner.state = "win";
    SFX.ko();
    spawnFirework();
    spawnFirework();

    if (winner.side === 1) p1Wins++;
    else p2Wins++;
    lastWinner = winner;
    updateHud();

    showAnnounce(`K.O.! ¡${winner.data.name.toUpperCase()}!`, 1.9);
  }

  function castSuper(f, opp) {
    if (f.superMeter < 100 || f.state === "hurt" || f.state === "ko") return;
    f.superMeter = 0;
    f.state = "super";
    f.stateTimer = 0.52;
    f.cooldown = 0.45;
    matchSupers++;
    hitStop = 0.14;
    shakeTimer = 0.26;
    superFlashTimer = 0.36; // dramatic dark-vignette arcade super freeze!
    SFX.superCast();
    showSuperBanner(f);
    addFloater(f.x, f.y - 145, f.data.superQuote, "#fde047", 17);
    spawnParticles(f.x, f.y - 60, f.data.color, 22, 280);

    const t = f.data.superType;
    if (t === "chancla") {
      projectiles.push({ owner: f, x: f.x + f.facing * 36, y: f.y - 72, vx: f.facing * 560, vy: 0, r: 26, dmg: 26, emoji: "🩴", spin: 0, label: "¡CHANCLA!", life: 1.8 });
    } else if (t === "whatsapp") {
      f.hp = Math.min(100, f.hp + 12);
      addFloater(f.x, f.y - 115, "+12 HP 🙏", "#4ade80", 19);
      showWaToast();
      for (let i = 0; i < 3; i++) {
        projectiles.push({ owner: f, x: f.x + f.facing * (35 + i * 28), y: f.y - 52 - i * 24, vx: f.facing * (440 + i * 40), vy: 0, r: 20, dmg: 10, emoji: "🙏", spin: 0, label: "Bendición", life: 1.8 });
      }
    } else if (t === "lightning") {
      // 0.28s ground warning telegraph before jagged heaven thunderbolt strikes!
      hazards.push({ owner: f, x: opp.x, timer: 0.28, maxTimer: 0.28, radius: 70, dmg: 26, label: "¡AVE MARÍA! ⚡" });
    } else if (t === "knee") {
      // Cap lunge distance to 260px so it's fair, not full-screen instant teleport
      const dx = opp.x - f.x;
      const lunge = Math.max(-260, Math.min(260, dx - f.facing * 58));
      f.x = Math.max(58, Math.min(ARENA_W - 58, f.x + lunge));
      if (Math.abs(opp.x - f.x) < 105 && Math.abs(opp.y - f.y) < 85) {
        applyHit(f, opp, 28, 320, -260, true, "¡RODILLAZO! 💥", true);
      } else {
        addFloater(f.x, f.y - 125, "¡FALLÓ EL RODILLAZO!", "#94a3b8", 16);
      }
      scheduleExtra(() => {
        if (running && f.state !== "ko") addFloater(f.x, f.y - 115, "¡Ay mis rodillas! 🩹", "#7dd3fc", 17);
      }, 360);
    } else if (t === "teleport") {
      spawnParticles(f.x, f.y - 60, "#fb7185", 16, 200);
      const dx = opp.x - f.x;
      const step = Math.max(-290, Math.min(290, dx + f.facing * 68));
      f.x = Math.max(66, Math.min(ARENA_W - 66, f.x + step));
      f.facing = opp.x >= f.x ? 1 : -1;
      if (Math.abs(opp.x - f.x) < 110 && Math.abs(opp.y - f.y) < 85) {
        applyHit(f, opp, 24, 240, -260, true, "¡LLEGUÉ TARDE! ⏰", true);
      }
    } else if (t === "dash") {
      // Real forward dash with speed afterimages & contact hitbox!
      f.dashActive = 0.38;
      f.dashHitDone = false;
      f.dashTrailTimer = 0;
      f.vx = f.facing * 680;
    } else if (t === "books") {
      for (let i = -1; i <= 1; i++) {
        projectiles.push({ owner: f, x: Math.max(60, Math.min(ARENA_W - 60, opp.x + i * 62)), y: 20, vx: 0, vy: 500, r: 22, dmg: 11, emoji: "📚", spin: 0, label: "¡TAREA!", life: 1.4 });
      }
    } else if (t === "calc") {
      projectiles.push({ owner: f, x: f.x + f.facing * 36, y: f.y - 68, vx: f.facing * 500, vy: 0, r: 26, dmg: 25, emoji: "🧮", spin: 0, label: "¡DIAN!", life: 1.8 });
    } else if (t === "chorro") {
      // Giant expanding ∞ shockwave ring (hits up to 240px radius!)
      shockwaves.push({ owner: f, x: f.x, y: f.y - 64, r: 26, maxR: 245, speed: 640, hitDone: false, dmg: 26, color: "#fde047" });
    } else if (t === "hearts") {
      f.hp = Math.min(100, f.hp + 12);
      addFloater(f.x, f.y - 115, "+12 HP 💛", "#fde047", 19);
      projectiles.push({ owner: f, x: f.x + f.facing * 36, y: f.y - 68, vx: f.facing * 520, vy: 0, r: 26, dmg: 22, emoji: "💛", spin: 0, label: "¡CORAZÓN!", life: 1.8 });
    } else if (t === "uvas") {
      for (let i = 0; i < 4; i++) {
        projectiles.push({ owner: f, x: f.x + f.facing * (30 + i * 24), y: f.y - 48 - i * 16, vx: f.facing * (480 + i * 30), vy: -40 + i * 18, r: 18, dmg: 8, emoji: "🍇", spin: 0, label: "", life: 1.6 });
      }
    } else if (t === "bunuelo") {
      // Custom crispy golden buñuelo fireball!
      projectiles.push({ owner: f, x: f.x + f.facing * 36, y: f.y - 68, vx: f.facing * 520, vy: -80, r: 26, dmg: 26, custom: "bunuelo", spin: 0, label: "¡BUÑUELO!", life: 1.8 });
    } else {
      // Eduardo neon laser beam (can be jumped over if opp.y <= f.y - 110!)
      const bx = f.facing === 1 ? f.x + 28 : 0;
      const bw = f.facing === 1 ? ARENA_W - bx : f.x - 28;
      beams.push({ kind: "laser", x: bx, y: f.y - 94, w: bw, h: 46, color: "#38bdf8", life: 0.48, maxLife: 0.48 });
      const inFront = (f.facing === 1 && opp.x > f.x) || (f.facing === -1 && opp.x < f.x);
      const hitHeight = opp.y > f.y - 110;
      if (inFront && hitHeight) {
        applyHit(f, opp, 26, 300, -220, true, "¡MODO CREADOR! 🎮", true);
      }
    }
    updateHud();
  }

  function startAttack(f, kind) {
    if (f.cooldown > 0 || f.state === "hurt" || f.state === "ko" || f.state === "super") return;
    f.state = kind;
    f.stateTimer = kind === "kick" ? 0.34 : 0.24;
    f.cooldown = kind === "kick" ? 0.42 : 0.28;
    f.atkHitDone = false;
    f.atkRange = kind === "kick" ? 96 : 80;
    f.atkDamage = kind === "kick" ? 13 : 8;
    SFX.whoosh();
  }

  function readP1Input() {
    const inp = {
      left: !!(keys["KeyA"] || touchState.left),
      right: !!(keys["KeyD"] || touchState.right),
      block: !!(keys["KeyS"] || touchState.block),
      jump: false,
      punch: false,
      kick: false,
      super: false
    };
    if (keys["KeyW"] || (touchState.jump && !touchConsumed.jump)) {
      inp.jump = true;
      touchConsumed.jump = true;
    }
    if (keys["KeyF"] || (touchState.punch && !touchConsumed.punch)) {
      inp.punch = true;
      touchConsumed.punch = true;
    }
    if (keys["KeyG"] || (touchState.kick && !touchConsumed.kick)) {
      inp.kick = true;
      touchConsumed.kick = true;
    }
    if (keys["KeyH"] || (touchState.super && !touchConsumed.super)) {
      inp.super = true;
      touchConsumed.super = true;
    }
    // Single-press keyboard consumption
    keys["KeyW"] = false;
    keys["KeyF"] = false;
    keys["KeyG"] = false;
    keys["KeyH"] = false;
    return inp;
  }

  function readP2Input(dt) {
    if (mode === "2p") {
      const inp = {
        left: !!keys["ArrowLeft"],
        right: !!keys["ArrowRight"],
        block: !!keys["ArrowDown"],
        jump: !!keys["ArrowUp"],
        punch: !!keys["KeyK"],
        kick: !!keys["KeyL"],
        super: !!(keys["Enter"] || keys["Semicolon"])
      };
      keys["ArrowUp"] = false;
      keys["KeyK"] = false;
      keys["KeyL"] = false;
      keys["Enter"] = false;
      keys["Semicolon"] = false;
      return inp;
    }

    // Smart & fun CPU AI
    const d = cpuDiff.value;
    const agg = d === "hard" ? 0.82 : d === "easy" ? 0.36 : 0.6;
    const inp = { left: false, right: false, block: false, jump: false, punch: false, kick: false, super: false };
    const dist = f1.x - f2.x;
    const absD = Math.abs(dist);

    f2.aiTimer -= dt;
    if (f2.aiTimer <= 0) {
      f2.aiTimer = (d === "hard" ? 0.14 : d === "easy" ? 0.42 : 0.24) + Math.random() * 0.18;
      if (f2.superMeter >= 100 && Math.random() < agg) {
        f2.aiIntent = "super";
      } else if (absD > 95) {
        f2.aiIntent = Math.random() < 0.8 ? "approach" : "jump_in";
      } else {
        const r = Math.random();
        if (f1.state === "punch" || f1.state === "kick") {
          f2.aiIntent = r < (d === "hard" ? 0.6 : 0.28) ? "block" : "attack";
        } else if (r < agg) {
          f2.aiIntent = r < agg * 0.55 ? "punch" : "kick";
        } else {
          f2.aiIntent = "retreat";
        }
      }
    }

    if (f2.aiIntent === "approach") {
      if (dist > 70) inp.right = true;
      else if (dist < -70) inp.left = true;
    } else if (f2.aiIntent === "retreat") {
      if (dist > 0) inp.left = true;
      else inp.right = true;
    } else if (f2.aiIntent === "jump_in") {
      inp.jump = true;
      if (dist > 0) inp.right = true; else inp.left = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "block") {
      inp.block = true;
    } else if (f2.aiIntent === "punch") {
      inp.punch = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "kick") {
      inp.kick = true;
      f2.aiIntent = "approach";
    } else if (f2.aiIntent === "super") {
      inp.super = true;
      f2.aiIntent = "approach";
    }
    return inp;
  }

  function updateFighter(f, opp, inp, dt) {
    if (f.cooldown > 0) f.cooldown -= dt;
    if (f.comboTimer > 0) {
      f.comboTimer -= dt;
      if (f.comboTimer <= 0) f.combo = 0;
    }

    // Auto-face opponent when grounded & idle/walking/blocking
    if (f.state === "idle" || f.state === "walk" || f.state === "block") {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // Active Dash Super (Samantha, Emmanuel, Santiago) with speed afterimages & contact hit!
    if (f.dashActive > 0) {
      f.dashActive -= dt;
      f.dashTrailTimer -= dt;
      if (f.dashTrailTimer <= 0) {
        f.dashTrailTimer = 0.04;
        afterimages.push({ x: f.x, y: f.y, facing: f.facing, color: f.data.color, life: 0.22, maxLife: 0.22 });
      }
      if (!f.dashHitDone && Math.abs(opp.x - f.x) < 64 && Math.abs(opp.y - f.y) < 76) {
        f.dashHitDone = true;
        applyHit(f, opp, 24, 290, -220, true, "¡TURBO! ⚡", true);
        f.vx *= 0.2;
        f.dashActive = 0;
      }
      if (f.dashActive <= 0) {
        f.vx *= 0.25;
      }
    }

    if (phase === "fight" && f.state !== "hurt" && f.state !== "ko") {
      if (f.state === "punch" || f.state === "kick" || f.state === "super") {
        f.stateTimer -= dt;
        // Grounded attack friction so punches/kicks feel planted instead of sliding
        if ((f.state === "punch" || f.state === "kick") && f.y >= FLOOR_Y - 1) {
          f.vx *= Math.pow(0.012, dt);
        }
        // Hit check at active frames
        if ((f.state === "punch" || f.state === "kick") && !f.atkHitDone && f.stateTimer < 0.17) {
          const dist = Math.abs(opp.x - f.x);
          const facingOpp = (opp.x - f.x) * f.facing >= -14;
          const yClose = Math.abs(opp.y - f.y) < 68;
          if (dist <= f.atkRange && facingOpp && yClose) {
            f.atkHitDone = true;
            const heavy = f.state === "kick";
            applyHit(f, opp, f.atkDamage, heavy ? 250 : 140, heavy ? -190 : -70, heavy, null, false);
          }
        }
        if (f.stateTimer <= 0) f.state = "idle";
      } else {
        // Movement & actions
        if (inp.super && f.superMeter >= 100) {
          castSuper(f, opp);
        } else if (inp.kick) {
          startAttack(f, "kick");
        } else if (inp.punch) {
          startAttack(f, "punch");
        } else if (inp.block && f.y >= FLOOR_Y - 1) {
          f.state = "block";
          f.vx *= 0.6;
        } else {
          let move = 0;
          if (inp.left) move -= 1;
          if (inp.right) move += 1;
          f.vx = move * f.data.speed;
          if (inp.jump && f.y >= FLOOR_Y - 1) {
            f.vy = -590;
            SFX.jump();
            spawnParticles(f.x, FLOOR_Y, "#fde68a", 6, 120);
          }
          f.state = f.y < FLOOR_Y - 2 ? "jump" : (move !== 0 ? "walk" : "idle");
        }
      }
    } else if (f.state === "hurt") {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.08, dt);
      if (f.stateTimer <= 0 && f.hp > 0) f.state = "idle";
    } else {
      f.vx *= Math.pow(0.1, dt);
    }

    // Physics
    f.vy += 1560 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
    }
    f.x = Math.max(54, Math.min(ARENA_W - 54, f.x));
  }

  function finishMatch() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    clearAllTimers();
    resetInputs();
    const w = p1Wins >= 2 ? p1Data : p2Data;
    lastWinner = w;
    winAvatar.src = w.avatar;
    winTitle.textContent = `¡GANÓ ${w.name.toUpperCase()}!`;
    winQuote.textContent = w.winQuote;
    winRounds.textContent = `${p1Wins} - ${p2Wins}`;
    winCombo.textContent = `${Math.max(1, matchMaxCombo)} HITS`;
    winSupers.textContent = String(matchSupers);
    showScreen(screenWin);
  }

  function getCameraMetrics() {
    const baseScale = Math.min(canvas.width / ARENA_W, canvas.height / ARENA_H);
    const isPortrait = canvas.height > canvas.width * 1.12;
    let zoom = 1;
    let focusX = ARENA_W * 0.5;

    if (isPortrait && f1 && f2) {
      const span = Math.abs(f1.x - f2.x) + 230;
      zoom = Math.max(1, Math.min(1.52, ARENA_W / Math.max(span, 520)));
      focusX = (f1.x + f2.x) * 0.5;
    }

    const scale = baseScale * zoom;
    const visW = canvas.width / scale;
    const halfVis = visW * 0.5;
    const clampedCenter = visW >= ARENA_W
      ? ARENA_W * 0.5
      : Math.max(halfVis, Math.min(ARENA_W - halfVis, focusX));

    const offsetX = canvas.width * 0.5 - clampedCenter * scale;
    const offsetY = canvas.height - ARENA_H * scale;
    const topWorldY = -offsetY / scale;
    const leftWorldX = -offsetX / scale;
    const worldW = visW;
    return { scale, offsetX, offsetY, topWorldY, leftWorldX, worldW };
  }

  function update(dt) {
    elapsed += dt;

    ambientFwTimer -= dt;
    if (ambientFwTimer <= 0) {
      const cam = getCameraMetrics();
      spawnFirework(cam.topWorldY);
      ambientFwTimer = 2.0 + Math.random() * 1.6;
    }

    if (shakeTimer > 0) shakeTimer -= dt;
    if (superFlashTimer > 0) superFlashTimer -= dt;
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
        triggerKO(winner, loser);
      }
    } else if (phase === "ko") {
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

    const i1 = phase === "fight" ? readP1Input() : {};
    const i2 = phase === "fight" ? readP2Input(dt) : {};
    updateFighter(f1, f2, i1, dt);
    updateFighter(f2, f1, i2, dt);

    // Prevent fighters overlapping completely
    const overlap = 48 - Math.abs(f1.x - f2.x);
    if (overlap > 0 && Math.abs(f1.y - f2.y) < 70 && f1.state !== "ko" && f2.state !== "ko") {
      const push = overlap * 0.5;
      if (f1.x <= f2.x) { f1.x -= push; f2.x += push; }
      else { f1.x += push; f2.x -= push; }
    }

    // Telegraphed lightning hazards (Tía Sandra)
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.timer -= dt;
      if (h.timer <= 0) {
        // Build jagged multi-segment thunderbolt
        const pts = [];
        const segs = 9;
        for (let s = 0; s <= segs; s++) {
          const py = -120 + (FLOOR_Y + 120) * (s / segs);
          const jitter = s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 44;
          pts.push({ x: h.x + jitter, y: py });
        }
        beams.push({ kind: "lightning", x: h.x, pts, color: "#fde047", life: 0.44, maxLife: 0.44 });
        spawnParticles(h.x, FLOOR_Y - 12, "#fde047", 18, 260);
        const target = h.owner === f1 ? f2 : f1;
        if (Math.abs(target.x - h.x) < h.radius) {
          applyHit(h.owner, target, h.dmg, 260, -280, true, h.label, true);
        }
        hazards.splice(i, 1);
      }
    }

    // Expanding ∞ shockwaves (Chorrocientosmil)
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += sw.speed * dt;
      const target = sw.owner === f1 ? f2 : f1;
      if (!sw.hitDone && Math.hypot(target.x - sw.x, (target.y - 64) - sw.y) <= sw.r + 22) {
        sw.hitDone = true;
        applyHit(sw.owner, target, sw.dmg, 260, -260, true, "×CHORROCIENTOS MIL! ∞", true);
        for (let k = 0; k < 3; k++) {
          addFloater(target.x + (Math.random() - 0.5) * 110, target.y - 78 - k * 24, "999,999 ∞", "#fde047", 18);
        }
      }
      if (sw.r >= sw.maxR) shockwaves.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.custom === "bunuelo") pr.vy += 220 * dt; // slight arc for buñuelo fireball
      pr.spin += dt * 12;
      pr.life -= dt;
      const target = pr.owner === f1 ? f2 : f1;
      if (Math.hypot(pr.x - target.x, pr.y - (target.y - 68)) < pr.r + 30) {
        applyHit(pr.owner, target, pr.dmg, 240, -180, true, pr.label || null, true);
        projectiles.splice(i, 1);
        continue;
      }
      if (pr.life <= 0 || pr.x < -60 || pr.x > ARENA_W + 60 || pr.y > FLOOR_Y + 30) {
        projectiles.splice(i, 1);
      }
    }

    // Beams, afterimages, bursts
    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }
    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life -= dt;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      bursts[i].life -= dt;
      if (bursts[i].life <= 0) bursts.splice(i, 1);
    }

    // Particles, fireworks, floaters
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 460 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vy += 70 * dt;
      fw.life -= dt;
      if (fw.life <= 0) fireworks.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const fl = floaters[i];
      fl.y -= 48 * dt;
      fl.life -= dt;
      if (fl.life <= 0) floaters.splice(i, 1);
    }

    updateHud();
  }

  // Draw articulated full-body arcade fighter (with back arm, super pose, and KO dizzy stars!)
  function drawFighter(f) {
    ctx.save();
    ctx.translate(f.x, f.y);

    // Ground shadow
    const shScale = Math.max(0.4, 1 - (FLOOR_Y - f.y) / 240);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, FLOOR_Y - f.y + 4, 30 * shScale, 8 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flip horizontally to face opponent
    ctx.scale(f.facing, 1);

    if (f.state === "ko") {
      ctx.translate(0, -16);
      ctx.rotate(-Math.PI / 2);
    } else if (f.state === "hurt") {
      ctx.rotate(-0.18);
    }

    const walkSwing = f.state === "walk" ? Math.sin(elapsed * 16) * 14 : 0;
    const idleBob = f.state === "idle" ? Math.sin(elapsed * 6 + f.side) * 2.5 : 0;
    const winJump = f.state === "win" ? -Math.abs(Math.sin(elapsed * 9)) * 18 : 0;
    ctx.translate(0, idleBob + winJump);

    // Super charge or casting aura
    if ((f.superMeter >= 100 || f.state === "super") && f.state !== "ko") {
      const isCast = f.state === "super";
      ctx.strokeStyle = isCast ? "#fde047" : f.data.color;
      ctx.lineWidth = isCast ? 5 : 3;
      ctx.globalAlpha = isCast ? 0.85 : (0.45 + 0.35 * Math.sin(elapsed * 14));
      ctx.beginPath();
      ctx.ellipse(0, -64, isCast ? 48 : 38, isCast ? 76 : 66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Back Arm + Back Glove (drawn behind torso for proper fighting guard!)
    ctx.strokeStyle = f.data.shirt;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    let bgX = -18, bgY = -60 + walkSwing * 0.35;
    if (f.state === "super" || f.state === "win") {
      bgX = -26; bgY = -104;
      ctx.moveTo(-10, -72);
      ctx.lineTo(bgX, bgY);
    } else if (f.state === "block") {
      bgX = 14; bgY = -82;
      ctx.moveTo(-8, -70);
      ctx.lineTo(bgX, bgY);
    } else {
      ctx.moveTo(-10, -70);
      ctx.lineTo(bgX, bgY);
    }
    ctx.stroke();
    ctx.fillStyle = f.side === 1 ? "#d97706" : "#be123c";
    ctx.beginPath();
    ctx.arc(bgX, bgY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Back leg
    ctx.strokeStyle = f.data.pants;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-6, -40);
    ctx.lineTo(-10 - walkSwing, -6);
    ctx.stroke();

    // Front leg (extends on KICK!)
    ctx.beginPath();
    ctx.moveTo(6, -40);
    if (f.state === "kick") {
      ctx.lineTo(54, -56);
    } else {
      ctx.lineTo(12 + walkSwing, -6);
    }
    ctx.stroke();

    // Shoes (or Roller Skates for Samantha!)
    ctx.fillStyle = f.data.hasSkates ? "#ec4899" : "#111827";
    ctx.beginPath();
    ctx.arc(-10 - walkSwing, -5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    if (f.state === "kick") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(58, -56, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(12 + walkSwing, -5, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torso
    ctx.fillStyle = f.data.shirt;
    drawRoundRect(ctx, -18, -82, 36, 46, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Front Arm + Boxing Glove (extends on PUNCH, raises on SUPER/WIN!)
    ctx.strokeStyle = f.data.shirt;
    ctx.lineWidth = 10;
    ctx.beginPath();
    let fgX = 24, fgY = -56 - walkSwing * 0.4, fgR = 8;
    if (f.state === "punch") {
      fgX = 56; fgY = -74; fgR = 11;
      ctx.moveTo(6, -72);
      ctx.lineTo(52, -74);
    } else if (f.state === "super" || f.state === "win") {
      fgX = 28; fgY = -106; fgR = 10;
      ctx.moveTo(8, -72);
      ctx.lineTo(fgX, fgY);
    } else if (f.state === "block") {
      fgX = 25; fgY = -86; fgR = 9.5;
      ctx.moveTo(6, -70);
      ctx.lineTo(24, -84);
    } else {
      ctx.moveTo(4, -70);
      ctx.lineTo(22, -56 - walkSwing * 0.4);
    }
    ctx.stroke();

    // Fighting glove
    ctx.fillStyle = f.side === 1 ? "#fbbf24" : "#f43f5e";
    ctx.beginPath();
    ctx.arc(fgX, fgY, fgR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Block energy shield
    if (f.state === "block") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(28, -70, 32, -1.1, 1.1);
      ctx.stroke();
    }

    // Head (custom portrait clipped in crisp 1:1 circle!)
    const headR = 26;
    const headY = -104;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const img = avatarImages[f.data.id];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -headR, headY - headR, headR * 2, headR * 2);
    } else {
      ctx.fillStyle = f.data.color;
      ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
    }
    ctx.restore();

    ctx.strokeStyle = f.side === 1 ? "#fbbf24" : "#f43f5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // Orbiting dizzy stars above KO'd fighter!
    if (f.state === "ko") {
      ctx.save();
      ctx.font = "16px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cx = f.x - f.facing * 92;
      const cy = f.y - 36;
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 5 + (i * Math.PI * 2) / 3;
        ctx.fillText("💫", cx + Math.cos(a) * 24, cy + Math.sin(a) * 9);
      }
      ctx.restore();
    }
  }

  function drawStage(leftWorldX, topWorldY, worldW) {
    // Tropical Melgar night sky filling full canvas height (zero black bars!)
    const skyTop = Math.min(0, topWorldY - 20);
    const sky = ctx.createLinearGradient(0, skyTop, 0, FLOOR_Y);
    sky.addColorStop(0, "#070b22");
    sky.addColorStop(0.55, "#251c54");
    sky.addColorStop(1, "#70244e");
    ctx.fillStyle = sky;
    ctx.fillRect(leftWorldX - 20, skyTop, worldW + 40, FLOOR_Y - skyTop + 120);

    // Stars (visible in both landscape & tall portrait sky)
    stars.forEach((s) => {
      if (s.y < topWorldY - 20 || s.y > FLOOR_Y - 80) return;
      const a = 0.4 + 0.55 * Math.sin(elapsed * 2.5 + s.tw);
      ctx.fillStyle = `rgba(255,250,220,${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp circular Moon in the upper visible sky
    const moonY = Math.min(58, topWorldY + 72);
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.arc(ARENA_W - 88, moonY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Fireworks
    fireworks.forEach((fw) => {
      ctx.globalAlpha = Math.max(0, fw.life);
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Sumapaz mountains
    ctx.fillStyle = "#171a44";
    ctx.beginPath();
    ctx.moveTo(leftWorldX - 20, FLOOR_Y);
    ctx.quadraticCurveTo(180, FLOOR_Y - 140, 390, FLOOR_Y - 62);
    ctx.quadraticCurveTo(610, FLOOR_Y - 150, ARENA_W + 180, FLOOR_Y - 52);
    ctx.lineTo(leftWorldX + worldW + 20, FLOOR_Y);
    ctx.closePath();
    ctx.fill();

    // Barrio La Sultana Colombian facades
    const buildings = [
      { x: 18, w: 120, h: 120, col: "#db2777" },
      { x: 152, w: 145, h: 138, col: "#ca8a04", tienda: true },
      { x: 315, w: 130, h: 112, col: "#0d9488" },
      { x: 465, w: 150, h: 130, col: "#ea580c" },
      { x: 632, w: 146, h: 118, col: "#4f46e5" }
    ];
    buildings.forEach((b) => {
      const ty = FLOOR_Y - b.h;
      ctx.fillStyle = b.col;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(b.x, ty, b.w, b.h);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = "#9a3412";
      ctx.fillRect(b.x - 4, ty - 8, b.w + 8, 10);
      ctx.fillStyle = "#fef08a";
      for (let wx = b.x + 18; wx < b.x + b.w - 24; wx += 34) {
        ctx.fillRect(wx, ty + 28, 16, 22);
      }
      if (b.tienda) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(b.x + 6, ty + 6, b.w - 12, 18);
        ctx.fillStyle = "#fde047";
        ctx.font = "800 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("TIENDA LA SULTANA", b.x + b.w / 2, ty + 15);
      }
      ctx.globalAlpha = 1;
    });

    // Palm trees
    [95, 420, 710].forEach((px, idx) => {
      const ph = 125 + (idx % 2) * 24;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(px, FLOOR_Y);
      ctx.quadraticCurveTo(px + 10, FLOOR_Y - ph * 0.5, px + 4, FLOOR_Y - ph);
      ctx.stroke();
      ctx.fillStyle = "#15803d";
      for (let a = -2.4; a <= 0.6; a += 0.65) {
        ctx.save();
        ctx.translate(px + 4, FLOOR_Y - ph);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(22, 0, 24, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    // Sidewalk Bafle (pulsing Colombian Fin de Año party speaker on left curb!)
    const beat = 1 + 0.06 * Math.sin(elapsed * 14);
    ctx.save();
    ctx.translate(42, FLOOR_Y - 24);
    ctx.scale(beat, beat);
    ctx.fillStyle = "#0f172a";
    drawRoundRect(ctx, -18, -28, 36, 52, 6);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(0, 6, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Floating musical note from bafle
    const noteY = FLOOR_Y - 58 - ((elapsed * 22) % 28);
    ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
    ctx.font = "700 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♪", 46 + Math.sin(elapsed * 6) * 5, noteY);

    // Año Viejo doll sitting on a chair on the right curb!
    ctx.save();
    ctx.translate(ARENA_W - 44, FLOOR_Y);
    // Wooden chair
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-14, -22, 28, 5);
    ctx.fillRect(-12, -22, 4, 22);
    ctx.fillRect(8, -22, 4, 22);
    // Straw body + checkered shirt
    ctx.fillStyle = "#dc2626";
    drawRoundRect(ctx, -11, -46, 22, 24, 5);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(-10, -22, 8, 16);
    ctx.fillRect(2, -22, 8, 16);
    // Sack head + sombrero
    ctx.fillStyle = "#d6b588";
    ctx.beginPath(); ctx.arc(0, -56, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-16, -65, 32, 4);
    ctx.fillRect(-9, -73, 18, 9);
    // Little sign "2026"
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-13, -38, 26, 11);
    ctx.fillStyle = "#111827";
    ctx.font = "800 8px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("2026", 0, -32.5);
    ctx.restore();

    // Twinkling guirnaldas (main street string + optional high portrait string!)
    const drawGuirnalda = (baseY, sag) => {
      ctx.strokeStyle = "rgba(255,255,255,0.34)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leftWorldX, baseY);
      ctx.quadraticCurveTo(ARENA_W / 2, baseY + sag, leftWorldX + worldW, baseY);
      ctx.stroke();
      const cols = ["#fde047", "#f43f5e", "#4ade80", "#38bdf8"];
      for (let i = 1; i < 16; i++) {
        const t = i / 16;
        const bx = ARENA_W * t;
        const by = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * (baseY + sag) + t * t * baseY;
        const tw = 0.65 + 0.35 * Math.sin(elapsed * 5 + i + baseY);
        ctx.globalAlpha = tw * 0.35;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(bx, by + 3, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    drawGuirnalda(28, 46);
    if (topWorldY < -140) {
      drawGuirnalda(topWorldY + 34, 42);
    }

    // Street floor
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(leftWorldX - 20, FLOOR_Y, worldW + 40, ARENA_H - FLOOR_Y + 60);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(leftWorldX - 20, FLOOR_Y, worldW + 40, 5);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let dx = 24; dx < ARENA_W; dx += 76) {
      ctx.fillRect(dx, FLOOR_Y + 28, 38, 6);
    }

    // Location badge
    ctx.fillStyle = "rgba(15,23,42,0.85)";
    drawRoundRect(ctx, ARENA_W / 2 - 126, FLOOR_Y + 42, 252, 24, 8);
    ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.font = "800 12px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("📍 ARENA LA SULTANA · MELGAR", ARENA_W / 2, FLOOR_Y + 54);
  }

  function draw() {
    const { scale, offsetX, offsetY, topWorldY, leftWorldX, worldW } = getCameraMetrics();
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale); // UNIFORM 1:1 scaling — ZERO distortion on phones or TVs!

    if (shakeTimer > 0) {
      const m = shakeTimer * 26;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }

    drawStage(leftWorldX, topWorldY, worldW);

    // Dramatic dark-vignette Super Freeze spotlight when a Super fires
    if (superFlashTimer > 0) {
      ctx.fillStyle = `rgba(5, 7, 22, ${Math.min(0.55, superFlashTimer * 1.6)})`;
      ctx.fillRect(leftWorldX - 20, topWorldY - 20, worldW + 40, ARENA_H - topWorldY + 80);
    }

    // Telegraphed lightning ground warnings
    hazards.forEach((h) => {
      const pct = 1 - h.timer / h.maxTimer;
      ctx.save();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(elapsed * 32);
      ctx.beginPath();
      ctx.ellipse(h.x, FLOOR_Y + 2, h.radius * (0.4 + 0.6 * pct), 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
      ctx.fill();
      ctx.font = "800 18px sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.fillText("⚡", h.x, FLOOR_Y - 14);
      ctx.restore();
    });

    // Dash speed afterimages
    afterimages.forEach((ai) => {
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.42;
      ctx.fillStyle = ai.color;
      ctx.beginPath();
      ctx.ellipse(ai.x, ai.y - 62, 22, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Super beams & jagged multi-segment thunderbolts
    beams.forEach((b) => {
      ctx.save();
      const alpha = Math.min(1, (b.life / (b.maxLife || 0.45)) * 1.5);
      ctx.globalAlpha = alpha;
      if (b.kind === "lightning" && b.pts) {
        // Outer golden glow
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 22;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        // Inner yellow bolt
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 11;
        ctx.stroke();
        // White hot core
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        // Glowing multi-layer neon laser (Eduardo)
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.fillRect(b.x, b.y - 10, b.w, b.h + 20);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(b.x, b.y + b.h * 0.28, b.w, b.h * 0.44);
      }
      ctx.restore();
    });

    // Expanding ∞ shockwave rings (Chorrocientosmil)
    shockwaves.forEach((sw) => {
      ctx.save();
      const alpha = Math.max(0, 1 - sw.r / sw.maxR);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.font = "900 30px 'Bangers', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("∞", sw.x + sw.r * 0.7, sw.y - 16);
      ctx.fillText("∞", sw.x - sw.r * 0.7, sw.y - 16);
      ctx.restore();
    });

    // Fighters
    drawFighter(f1);
    drawFighter(f2);

    // Projectiles (including custom crispy golden buñuelo fireball!)
    projectiles.forEach((pr) => {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      if (pr.custom === "bunuelo") {
        // Flame trail
        ctx.fillStyle = "rgba(249, 115, 22, 0.55)";
        ctx.beginPath();
        ctx.ellipse(-Math.sign(pr.vx) * 20, 0, 26, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        // Crispy golden-brown buñuelo sphere
        const g = ctx.createRadialGradient(-7, -7, 3, 0, 0, pr.r);
        g.addColorStop(0, "#fde047");
        g.addColorStop(0.55, "#d97706");
        g.addColorStop(1, "#78350f");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Crispy texture dots
        ctx.fillStyle = "rgba(120, 53, 15, 0.45)";
        ctx.beginPath(); ctx.arc(6, -6, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-8, 7, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, 8, 2.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(251, 191, 36, 0.32)";
        ctx.beginPath();
        ctx.arc(0, 0, pr.r + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(pr.spin);
        ctx.fillStyle = "#ffffff";
        ctx.font = "34px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pr.emoji, 0, 2);
      }
      ctx.restore();
    });

    // Comic impact starbursts
    bursts.forEach((b) => {
      ctx.save();
      const pct = 1 - b.life / b.maxLife;
      const r = b.maxR * (0.45 + 0.65 * pct);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const a = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Hit particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Comic impact floaters
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    floaters.forEach((fl) => {
      ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
      ctx.font = `900 ${fl.size}px 'Bangers', sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#090d1f";
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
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
  const SINGLE_PRESS_KEYS = new Set(["KeyW", "KeyF", "KeyG", "KeyH", "ArrowUp", "KeyK", "KeyL", "Enter", "Semicolon"]);
  window.addEventListener("keydown", (e) => {
    if (running && ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat && SINGLE_PRESS_KEYS.has(e.code)) return;
    keys[e.code] = true;
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  // Touch Arcade Pad bindings (bulletproof multi-touch with Pointer Capture!)
  document.querySelectorAll(".pad-btn").forEach((btn) => {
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

  window.addEventListener("resize", () => {
    if (screenFight.classList.contains("active")) resizeArena();
  });

  // Buttons
  btnFight.addEventListener("click", startMatch);
  btnRematch.addEventListener("click", startMatch);
  btnRandomNext.addEventListener("click", () => { pickRandomMatch(); startMatch(); });
  btnBackSelect.addEventListener("click", () => showScreen(screenMenu));
  btnExitFight.addEventListener("click", () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    clearAllTimers();
    resetInputs();
    showScreen(screenMenu);
  });

  btnShareWA.addEventListener("click", () => {
    const w = lastWinner || p1Data;
    const isHttp = window.location.protocol.startsWith("http");
    const linkPart = isHttp ? `\n${window.location.href}` : "";
    const msg = `🥊 ¡K.O. EN MENDOZA KOMBAT! 🏆\n${w.name} ganó (${p1Wins}-${p2Wins}) con "${w.superName}" en Barrio La Sultana, Melgar! 🎆\n\n¿Quién se atreve a retarme hoy? 👇${linkPart}`;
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
