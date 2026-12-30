(() => {
  // === OPTIONAL LIVE GOOGLE SHEETS LEADERBOARD URL ===
  // Cuando despliegues apps-script-leaderboard.gs en tu Sheet, pega aquí la URL /exec
  const LEADERBOARD_API_URL = "";

  const STORAGE_KEY = "los_mendoza_records_v2";
  const CHARS = window.MENDOZA_CHARACTERS;
  const REAL_PHOTO_IDS = window.MENDOZA_REAL_PHOTO_IDS || [];
  const SFX = window.MendozaSound;

  // DOM
  const screenMenu = document.getElementById("screenMenu");
  const screenGame = document.getElementById("screenGame");
  const screenOver = document.getElementById("screenOver");
  const rosterGrid = document.getElementById("rosterGrid");
  const spotAvatar = document.getElementById("spotAvatar");
  const spotName = document.getElementById("spotName");
  const spotRole = document.getElementById("spotRole");
  const spotTagline = document.getElementById("spotTagline");
  const spotPerk = document.getElementById("spotPerk");
  const btnPlay = document.getElementById("btnPlay");
  const btnMute = document.getElementById("btnMute");
  const btnMuteGame = document.getElementById("btnMuteGame");
  const btnRankingTop = document.getElementById("btnRankingTop");
  const btnBackMenu = document.getElementById("btnBackMenu");
  const btnJumpBig = document.getElementById("btnJumpBig");
  const btnRetry = document.getElementById("btnRetry");
  const btnWhatsApp = document.getElementById("btnWhatsApp");
  const btnChangeChar = document.getElementById("btnChangeChar");
  const modalRank = document.getElementById("modalRank");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const btnCloseModal2 = document.getElementById("btnCloseModal2");

  const hudScore = document.getElementById("hudScore");
  const hudUvas = document.getElementById("hudUvas");
  const hudShield = document.getElementById("hudShield");
  const feverBanner = document.getElementById("feverBanner");
  const waToast = document.getElementById("waToast");
  const waToastMsg = document.getElementById("waToastMsg");
  const tapHint = document.getElementById("tapHint");
  const canvasWrap = document.getElementById("canvasWrap");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const overAvatar = document.getElementById("overAvatar");
  const overName = document.getElementById("overName");
  const overQuote = document.getElementById("overQuote");
  const overScore = document.getElementById("overScore");
  const overUvas = document.getElementById("overUvas");
  const overBest = document.getElementById("overBest");
  const rankList = document.getElementById("rankList");
  const modalRankList = document.getElementById("modalRankList");
  const rankSyncStatus = document.getElementById("rankSyncStatus");

  // State
  let selectedChar = CHARS[0];
  let gameMode = "familiar"; // "familiar" | "pique"
  let avatarImages = {};
  let rafId = null;
  let lastTs = 0;
  let waToastTimer = null;

  // World
  let W = 390;
  let H = 500;
  let groundY = 400;
  let running = false;
  let startedRun = false; // waits for first tap so nobody dies reading instructions!
  let elapsed = 0;
  let speed = 240;
  let score = 0;
  let uvas = 0;
  let grapeCollectCount = 0;
  let feverTimer = 0;
  let invulnTimer = 0;
  let shakeTimer = 0;
  let ambientFwTimer = 1.2;
  let distance = 0;

  let player = {
    x: 84,
    y: 0,
    vy: 0,
    r: 28,
    maxJumps: 2,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuffer: 0,
    shields: 1,
    squash: 1
  };

  let obstacles = [];
  let items = [];
  let particles = [];
  let floaters = [];
  let fireworks = [];
  let spawnObsTimer = 1.4;
  let spawnItemTimer = 0.7;
  let stars = [];
  let houses = [];
  let palms = [];

  // Safe rounded-rect helper (100% compatible with iOS 15 & older Android WebViews)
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

  // Preload avatars (ZERO 404 requests unless id is opted into REAL_PHOTO_IDS)
  CHARS.forEach((c) => {
    const img = new Image();
    img.src = c.avatar;
    avatarImages[c.id] = img;
    if (REAL_PHOTO_IDS.includes(c.id)) {
      const realImg = new Image();
      realImg.onload = () => {
        c.avatar = realImg.src;
        avatarImages[c.id] = realImg;
        renderRoster();
        updateSpotlight();
      };
      realImg.src = `assets/faces/${c.id}.jpg`;
    }
  });

  function showScreen(target) {
    [screenMenu, screenGame, screenOver].forEach((s) => s.classList.remove("active"));
    target.classList.add("active");
    document.body.classList.toggle("playing", target === screenGame);
  }

  function showWaToast(msg) {
    waToastMsg.textContent = msg;
    waToast.classList.add("show");
    if (waToastTimer) clearTimeout(waToastTimer);
    waToastTimer = setTimeout(() => waToast.classList.remove("show"), 2600);
  }

  function updateSpotlight() {
    spotAvatar.src = selectedChar.avatar;
    spotAvatar.alt = selectedChar.name;
    spotName.textContent = selectedChar.name;
    spotRole.textContent = selectedChar.role;
    spotTagline.textContent = selectedChar.tagline;
    spotPerk.textContent = `✨ ${selectedChar.perkLabel}`;
  }

  function renderRoster() {
    rosterGrid.innerHTML = "";
    CHARS.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-tile" + (c.id === selectedChar.id ? " selected" : "");
      const img = document.createElement("img");
      img.src = c.avatar;
      img.alt = c.name;
      const cn = document.createElement("span");
      cn.className = "cname";
      cn.textContent = c.name;
      const cr = document.createElement("span");
      cr.className = "crole";
      cr.textContent = c.role;
      btn.append(img, cn, cr);
      btn.addEventListener("click", () => {
        selectedChar = c;
        SFX.unlock();
        SFX.uva();
        renderRoster();
        updateSpotlight();
      });
      rosterGrid.appendChild(btn);
    });
  }

  // Mode toggle
  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      gameMode = b.dataset.mode;
      SFX.unlock();
      SFX.jump(false);
    });
  });

  function handleMute() {
    const m = SFX.toggleMute();
    const icon = m ? "🔇" : "🔊";
    btnMute.textContent = icon;
    btnMuteGame.textContent = icon;
  }
  btnMute.addEventListener("click", handleMute);
  btnMuteGame.addEventListener("click", handleMute);

  // Leaderboard helpers (deduplicated per charId + mode, XSS-safe DOM rendering)
  function getLocalRecords() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function mergeBestRecords(list, entry) {
    const map = new Map();
    [...list, entry].forEach((r) => {
      if (!r || !r.name || !r.score || r.score <= 0) return;
      const key = `${r.charId || r.name}__${r.mode || "familiar"}`;
      const prev = map.get(key);
      if (!prev || r.score > prev.score) map.set(key, r);
    });
    return Array.from(map.values()).sort((a, b) => b.score - a.score).slice(0, 20);
  }

  function saveLocalRecord(entry) {
    const merged = mergeBestRecords(getLocalRecords(), entry);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch {}
    return merged;
  }

  async function syncRecord(entry) {
    const local = entry.score > 0 ? saveLocalRecord(entry) : getLocalRecords();
    renderRankList(rankList, local);
    if (!LEADERBOARD_API_URL || entry.score <= 0) {
      rankSyncStatus.textContent = "En este celular";
      return;
    }
    rankSyncStatus.textContent = "Sincronizando…";
    try {
      await fetch(LEADERBOARD_API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
      const res = await fetch(`${LEADERBOARD_API_URL}?action=top`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.records)) {
          const deduped = mergeBestRecords(data.records, entry);
          renderRankList(rankList, deduped);
          rankSyncStatus.textContent = "En vivo 🟢";
          return;
        }
      }
      rankSyncStatus.textContent = "Guardado ✓";
    } catch {
      rankSyncStatus.textContent = "En este celular";
    }
  }

  async function loadModalRecords() {
    const local = getLocalRecords();
    renderRankList(modalRankList, local);
    if (!LEADERBOARD_API_URL) return;
    try {
      const res = await fetch(`${LEADERBOARD_API_URL}?action=top`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.records)) {
          renderRankList(modalRankList, mergeBestRecords(data.records, null));
        }
      }
    } catch {}
  }

  function renderRankList(el, records) {
    el.innerHTML = "";
    if (!records || !records.length) {
      const li = document.createElement("li");
      li.className = "rank-row";
      li.textContent = "Aún no hay récords. ¡Sé el primero de Los Mendoza! 🎆";
      el.appendChild(li);
      return;
    }
    const medals = ["🥇", "🥈", "🥉"];
    records.slice(0, 10).forEach((r, i) => {
      const li = document.createElement("li");
      li.className = "rank-row";

      const left = document.createElement("div");
      left.className = "rank-left";

      const pos = document.createElement("span");
      pos.className = "rank-pos";
      pos.textContent = medals[i] || String(i + 1);

      const info = document.createElement("div");
      const nameDiv = document.createElement("div");
      nameDiv.className = "rank-name";
      nameDiv.textContent = r.name;

      const modeDiv = document.createElement("div");
      modeDiv.className = "rank-mode";
      modeDiv.textContent = `${r.mode === "pique" ? "🔥 Pique" : "💛 Familiar"} · 🍇 ${r.uvas || 0}`;

      info.append(nameDiv, modeDiv);
      left.append(pos, info);

      const pts = document.createElement("span");
      pts.className = "rank-pts";
      pts.textContent = Number(r.score || 0).toLocaleString("es-CO");

      li.append(left, pts);
      el.appendChild(li);
    });
  }

  // Canvas resize (exact container size, zero aspect distortion)
  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.round(rect.width));
    H = Math.max(280, Math.round(rect.height));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    groundY = Math.round(H * 0.80);
    if (!startedRun) player.y = groundY - player.r;
    initScenery();
  }

  function initScenery() {
    stars = Array.from({ length: 42 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (groundY * 0.50),
      r: 0.9 + Math.random() * 1.8,
      tw: Math.random() * Math.PI * 2
    }));

    const houseColors = ["#ea580c", "#db2777", "#ca8a04", "#0d9488", "#4f46e5", "#dc2626"];
    houses = [];
    let hx = 0;
    for (let i = 0; i < 8; i++) {
      const hw = 92 + (i % 3) * 26;
      const hh = 86 + (i % 2) * 28;
      houses.push({
        x: hx,
        w: hw,
        h: hh,
        color: houseColors[i % houseColors.length],
        isTienda: i === 2,
        hasBafle: i === 1 || i === 5
      });
      hx += hw + 18;
    }

    palms = Array.from({ length: 5 }, (_, i) => ({
      x: i * (W / 2.8) + 35,
      h: 98 + (i % 2) * 32
    }));
  }

  // Start a new run (waits for first tap before obstacles spawn!)
  function startGame() {
    SFX.unlock();
    showScreen(screenGame);
    requestAnimationFrame(() => {
      resizeCanvas();
      initRunState();
    });
  }

  function initRunState() {
    running = true;
    startedRun = false;
    elapsed = 0;
    distance = 0;
    score = 0;
    uvas = 0;
    grapeCollectCount = 0;
    feverTimer = 0;
    invulnTimer = 0;
    shakeTimer = 0;
    ambientFwTimer = 0.6;

    const baseSpeed = gameMode === "pique" ? 310 : 230;
    speed = selectedChar.perkKey === "slow" ? baseSpeed * 0.88 : baseSpeed;

    const hasShieldPerk = selectedChar.perkKey === "shield" || selectedChar.perkKey === "waya";
    const startShields = (gameMode === "familiar" ? 1 : 0) + (hasShieldPerk ? 1 : 0);

    player = {
      x: Math.round(W * 0.21),
      y: groundY - 28,
      vy: 0,
      r: 28,
      maxJumps: selectedChar.perkKey === "triple" ? 3 : 2,
      jumpsLeft: selectedChar.perkKey === "triple" ? 3 : 2,
      coyote: 0.12,
      jumpBuffer: 0,
      shields: startShields,
      squash: 1
    };

    obstacles = [];
    items = [];
    particles = [];
    floaters = [];
    fireworks = [];
    spawnObsTimer = 1.25;
    spawnItemTimer = 0.55;

    tapHint.classList.remove("hidden");
    feverBanner.classList.remove("show");
    waToast.classList.remove("show");
    updateHud();

    // Launch a celebratory Melgar firework right on frame 1!
    spawnFirework(true);

    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function requestJump() {
    if (!running) return;
    SFX.unlock();
    if (!startedRun) {
      startedRun = true;
      tapHint.classList.add("hidden");
      addFloater(player.x + 18, player.y - 46, selectedChar.startBark, "#fde047");
      if (selectedChar.id === "julieta") {
        showWaToast("¡Dios te bendiga, mijo! Que te vaya súper bien 🙏🌹");
      }
      // First tap starts the run cleanly with a joyful hop
    }
    player.jumpBuffer = 0.14;
    tryExecuteJump();
  }

  function tryExecuteJump() {
    if (player.jumpBuffer <= 0) return;
    const onGround = player.y >= groundY - player.r - 1;
    const jumpPower = selectedChar.perkKey === "float" ? -615 : -595;
    if (onGround || player.coyote > 0) {
      player.vy = jumpPower;
      player.jumpsLeft = player.maxJumps - 1;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.squash = 1.22;
      SFX.jump(false);
      burst(player.x, groundY - 4, "#fbbf24", 6);
    } else if (player.jumpsLeft > 0) {
      player.vy = jumpPower * 0.88;
      player.jumpsLeft--;
      player.jumpBuffer = 0;
      player.squash = 1.18;
      SFX.jump(true);
      burst(player.x, player.y + player.r, selectedChar.id === "waya" ? "#fde047" : "#38bdf8", 8);
      if (selectedChar.id === "carlos") {
        addFloater(player.x + 8, player.y - 38, selectedChar.actionBark, "#7dd3fc");
      } else if (selectedChar.id === "emmanuel" && player.jumpsLeft === 0) {
        addFloater(player.x + 8, player.y - 38, selectedChar.actionBark, "#fb923c");
      }
    }
  }

  function addFloater(x, y, text, color = "#fde047") {
    const clampedX = Math.max(76, Math.min(W - 76, x));
    floaters.push({ x: clampedX, y, text, color, life: 1.15, maxLife: 1.15 });
  }

  function burst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 170;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  function spawnFirework(ambient = false) {
    const colors = ["#fde047", "#f43f5e", "#38bdf8", "#4ade80", "#e879f9", "#fb923c"];
    const fx = 55 + Math.random() * (W - 110);
    const fy = 45 + Math.random() * (groundY * 0.38);
    const col = colors[Math.floor(Math.random() * colors.length)];
    const count = ambient ? 12 : 18;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      const sp = (ambient ? 38 : 65) + Math.random() * (ambient ? 52 : 95);
      fireworks.push({
        x: fx, y: fy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        color: col,
        r: ambient ? 2.4 : 3.3,
        life: 0.8 + Math.random() * 0.35
      });
    }
  }

  function spawnObstacle() {
    const groundTypes = [
      { kind: "polvora", label: "Pólvora", w: 36, h: 44, yOff: 0 },
      { kind: "moto", label: "Trancón", w: 50, h: 38, yOff: 0 },
      { kind: "anoviejo", label: "Año Viejo", w: 40, h: 46, yOff: 0 }
    ];
    // High obstacle ONLY in Modo Pique after 8s, placed cleanly high with clear cue
    const pool = (gameMode === "pique" && elapsed > 8)
      ? [...groundTypes, { kind: "pregunta", label: "¿Y el novio? 👇", w: 46, h: 36, yOff: 92 }]
      : groundTypes;
    const t = pool[Math.floor(Math.random() * pool.length)];
    obstacles.push({
      x: W + 45,
      y: groundY - t.h - t.yOff,
      w: t.w,
      h: t.h,
      kind: t.kind,
      label: t.label,
      passed: false
    });
  }

  function spawnItem() {
    const r = Math.random();
    const t = r < 0.56
      ? { kind: "uva", pts: 30, color: "#c084fc" }
      : r < 0.86
      ? { kind: "bunuelo", pts: 50, color: "#fbbf24" }
      : { kind: "maleta", pts: 100, color: "#38bdf8" };
    const heights = [groundY - 40, groundY - 102, groundY - 138];
    items.push({
      x: W + 30,
      y: heights[Math.floor(Math.random() * heights.length)],
      r: 20,
      ...t
    });
  }

  function scoreMultiplier() {
    let m = feverTimer > 0 ? 2 : 1;
    if (selectedChar.perkKey === "bonus") m *= 1.25;
    if (selectedChar.perkKey === "waya") m *= 1.20;
    if (selectedChar.perkKey === "late") m *= 1.15;
    return m;
  }

  function updateHud() {
    hudScore.textContent = Math.floor(score).toLocaleString("es-CO");
    hudUvas.textContent = `🍇 ${uvas % 12} / 12`;
    if (feverTimer > 0) {
      hudShield.textContent = "🎆 ×2";
      hudShield.classList.add("on");
    } else if (player.shields > 0) {
      hudShield.textContent = player.shields > 1 ? `🛡️×${player.shields}` : "🛡️";
      hudShield.classList.add("on");
    } else {
      hudShield.textContent = "🛡️";
      hudShield.classList.remove("on");
    }
  }

  function triggerGameOver() {
    running = false;
    SFX.gameover();
    if (rafId) cancelAnimationFrame(rafId);

    const finalScore = Math.floor(score);
    const prevRecords = getLocalRecords();
    const bestBefore = prevRecords.length ? prevRecords[0].score : 0;
    const bestNow = Math.max(bestBefore, finalScore);

    overAvatar.src = selectedChar.avatar;
    overName.textContent = selectedChar.name;
    overQuote.textContent = selectedChar.winQuote;
    overScore.textContent = selectedChar.id === "chorrocientosmil" && finalScore > 0
      ? `${finalScore.toLocaleString("es-CO")} ∞`
      : finalScore.toLocaleString("es-CO");
    overUvas.textContent = uvas;
    overBest.textContent = bestNow.toLocaleString("es-CO");

    showScreen(screenOver);

    syncRecord({
      date: new Date().toISOString(),
      name: selectedChar.name,
      charId: selectedChar.id,
      score: finalScore,
      uvas,
      mode: gameMode
    });
  }

  function update(dt) {
    elapsed += dt;

    // Constant ambient Melgar New Year fireworks even before first tap!
    ambientFwTimer -= dt;
    if (ambientFwTimer <= 0) {
      spawnFirework(true);
      ambientFwTimer = 2.0 + Math.random() * 1.6;
    }

    // Update fireworks always
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 80 * dt;
      f.life -= dt;
      if (f.life <= 0) fireworks.splice(i, 1);
    }

    // Wait cleanly in idle bounce until first tap!
    if (!startedRun) {
      player.y = groundY - player.r - Math.abs(Math.sin(elapsed * 4.2)) * 8;
      return;
    }

    const baseMax = gameMode === "pique" ? 460 : 330;
    const maxSpeed = selectedChar.perkKey === "slow" ? baseMax * 0.88 : baseMax;
    const accel = gameMode === "pique" ? 7.2 : 4.0;
    speed = Math.min(maxSpeed, speed + accel * dt);

    const activeSpeed = feverTimer > 0 ? speed * 1.16 : speed;
    distance += activeSpeed * dt;
    score += dt * (gameMode === "pique" ? 16 : 12) * scoreMultiplier();

    if (feverTimer > 0) {
      feverTimer -= dt;
      if (Math.random() < dt * 5.0) spawnFirework(false);
      if (feverTimer <= 0) feverBanner.classList.remove("show");
    }
    if (invulnTimer > 0) invulnTimer -= dt;
    if (shakeTimer > 0) shakeTimer -= dt;

    // Player physics + ceiling clamp
    const gravity = selectedChar.perkKey === "float" ? 1460 : 1620;
    player.vy += gravity * dt;
    player.y += player.vy * dt;

    if (player.y < player.r + 10) {
      player.y = player.r + 10;
      if (player.vy < 0) player.vy = 0;
    }

    if (player.y >= groundY - player.r) {
      if (player.vy > 180) player.squash = 0.84;
      player.y = groundY - player.r;
      player.vy = 0;
      player.jumpsLeft = player.maxJumps;
      player.coyote = 0.12;
    } else {
      player.coyote = Math.max(0, player.coyote - dt);
    }

    if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
      tryExecuteJump();
    }
    player.squash += (1 - player.squash) * Math.min(1, dt * 14);

    // Golden trail for Waya or Nataly turbo
    if ((selectedChar.id === "waya" || selectedChar.id === "nataly") && Math.random() < dt * 12) {
      particles.push({
        x: player.x - player.r * 0.7,
        y: player.y + (Math.random() - 0.5) * 18,
        vx: -80, vy: (Math.random() - 0.5) * 20,
        r: 2.8,
        color: selectedChar.id === "waya" ? "#fde047" : "#fb7185",
        life: 0.35
      });
    }

    // Scenery scroll
    houses.forEach((h) => {
      h.x -= activeSpeed * 0.25 * dt;
      if (h.x + h.w < -20) {
        const rightmost = Math.max(...houses.map((o) => o.x + o.w));
        h.x = rightmost + 18;
      }
    });
    palms.forEach((p) => {
      p.x -= activeSpeed * 0.48 * dt;
      if (p.x < -60) p.x = W + 70 + Math.random() * 80;
    });

    // Spawners
    spawnObsTimer -= dt;
    if (spawnObsTimer <= 0) {
      spawnObstacle();
      const minGap = gameMode === "pique" ? 1.08 : 1.52;
      const maxGap = gameMode === "pique" ? 1.68 : 2.18;
      spawnObsTimer = minGap + Math.random() * (maxGap - minGap);
    }

    spawnItemTimer -= dt;
    if (spawnItemTimer <= 0) {
      spawnItem();
      spawnItemTimer = 0.70 + Math.random() * 0.50;
    }

    // Items update + gentle magnet
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.x -= activeSpeed * dt;
      if (selectedChar.perkKey === "magnet" || feverTimer > 0) {
        const dx = player.x - it.x;
        const dy = player.y - it.y;
        const d = Math.hypot(dx, dy);
        if (d < 145 && d > 1) {
          it.x += (dx / d) * 270 * dt;
          it.y += (dy / d) * 270 * dt;
        }
      }
      const dist = Math.hypot(player.x - it.x, player.y - it.y);
      if (dist < player.r + it.r + 4) {
        let pts = it.pts * scoreMultiplier();
        if (it.kind === "uva") {
          if (selectedChar.perkKey === "grapes") pts *= 1.25;
          grapeCollectCount++;
          const addUvas = (selectedChar.perkKey === "fastgrapes" && grapeCollectCount % 3 === 0) ? 2 : 1;
          const prevBlock = Math.floor(uvas / 12);
          uvas += addUvas;
          const newBlock = Math.floor(uvas / 12);
          SFX.uva();
          if (newBlock > prevBlock) {
            feverTimer = selectedChar.perkKey === "miracle" ? 8.0 : 6.0;
            if (gameMode === "familiar" && player.shields < 2) player.shields++;
            feverBanner.classList.add("show");
            SFX.fever();
            spawnFirework(false);
            spawnFirework(false);
            addFloater(player.x + 24, player.y - 50, "🎆 ¡12 UVAS! ¡FELIZ 2027!", "#fde047");
          } else if (addUvas === 2) {
            addFloater(it.x, it.y - 12, selectedChar.actionBark, "#a5b4fc");
          } else if (selectedChar.perkKey === "chorro") {
            addFloater(it.x, it.y - 12, "×CHORROCIENTOS! 🍇", "#fde047");
          } else {
            addFloater(it.x, it.y - 12, `+${Math.round(pts)} 🍇`, "#e9d5ff");
          }
        } else if (it.kind === "bunuelo") {
          SFX.bunuelo();
          if (selectedChar.perkKey === "chorro") {
            const jackpot = 75 + Math.floor(Math.random() * 125);
            pts += jackpot;
            addFloater(it.x, it.y - 12, `+${Math.round(pts)} CHORRO!`, "#fde047");
          } else {
            addFloater(it.x, it.y - 12, `+${Math.round(pts)} ¡Buñuelo!`, "#fde047");
          }
        } else {
          SFX.maleta();
          if (selectedChar.perkKey === "chorro") pts += 120;
          addFloater(it.x, it.y - 12, `+${Math.round(pts)} ¡Pa' viajar!`, "#7dd3fc");
        }
        score += pts;
        burst(it.x, it.y, it.color, 9);
        items.splice(i, 1);
        continue;
      }
      if (it.x < -50) items.splice(i, 1);
    }

    // Obstacles update + forgiving hitbox + character banter on dodge
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= activeSpeed * dt;

      if (!ob.passed && ob.x + ob.w < player.x - player.r) {
        ob.passed = true;
        if (Math.random() < 0.35) {
          addFloater(player.x + 12, player.y - 44, selectedChar.actionBark, "#fde68a");
        }
      }

      const pad = 7;
      const hitX = player.x + player.r * 0.64 > ob.x + pad && player.x - player.r * 0.64 < ob.x + ob.w - pad;
      const hitY = player.y + player.r * 0.66 > ob.y + pad && player.y - player.r * 0.66 < ob.y + ob.h - pad;

      if (hitX && hitY) {
        if (feverTimer > 0 || invulnTimer > 0) {
          burst(ob.x + ob.w / 2, ob.y + ob.h / 2, "#fde047", 12);
          obstacles.splice(i, 1);
          continue;
        }
        if (player.shields > 0) {
          player.shields--;
          invulnTimer = 1.65;
          shakeTimer = 0.22;
          SFX.shieldBreak();
          burst(player.x, player.y, "#4ade80", 16);
          if (selectedChar.id === "julieta") {
            showWaToast("¡Te salvó la bendición de Mamá Julieta! 🛡️🙏");
          } else {
            addFloater(player.x + 12, player.y - 44, "¡Te salvó el escudo! 🛡️", "#4ade80");
          }
          obstacles.splice(i, 1);
          continue;
        }
        shakeTimer = 0.3;
        SFX.hit();
        burst(player.x, player.y, "#f43f5e", 18);
        triggerGameOver();
        return;
      }
      if (ob.x + ob.w < -50) obstacles.splice(i, 1);
    }

    // Particles & floaters
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const fl = floaters[i];
      fl.y -= 42 * dt;
      fl.life -= dt;
      if (fl.life <= 0) floaters.splice(i, 1);
    }

    updateHud();
  }

  // Crisp custom vector art for collectibles (NO faded emojis!)
  function drawCollectible(it, y) {
    ctx.save();
    ctx.translate(it.x, y);
    if (it.kind === "uva") {
      // Glowing purple Colombian uva cluster
      ctx.fillStyle = "rgba(192, 132, 252, 0.26)";
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      const coords = [[-6, -4], [6, -4], [0, -8], [-5, 4], [5, 4], [0, 10], [0, 1]];
      coords.forEach(([gx, gy]) => {
        ctx.fillStyle = "#9333ea";
        ctx.beginPath();
        ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e9d5ff";
        ctx.beginPath();
        ctx.arc(gx - 1.5, gy - 1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(4, -14, 6, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === "bunuelo") {
      // Real crispy golden-brown Colombian buñuelo!
      ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      const grad = ctx.createRadialGradient(-5, -5, 2, 0, 0, 15);
      grad.addColorStop(0, "#fde047");
      grad.addColorStop(0.55, "#d97706");
      grad.addColorStop(1, "#92400e");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(-4.5, -5, 4, 2.2, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Yellow/Blue travel suitcase (Maleta de fin de año!)
      ctx.fillStyle = "rgba(56, 189, 248, 0.26)";
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.5;
      drawRoundRect(ctx, -6, -16, 12, 6, 2);
      ctx.stroke();
      ctx.fillStyle = "#0284c7";
      drawRoundRect(ctx, -13, -10, 26, 22, 5);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(-13, -2, 26, 4);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, -13, -10, 26, 22, 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp custom vector art for obstacles (ZERO translucent emoji bug!)
  function drawObstacle(ob) {
    ctx.save();
    const cx = ob.x + ob.w / 2;
    const cy = ob.y + ob.h / 2;

    if (ob.kind === "polvora") {
      // Red/gold volador firecracker with live sparks
      ctx.fillStyle = "#e11d48";
      drawRoundRect(ctx, ob.x + 8, ob.y + 8, 20, 34, 6);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(ob.x + 8, ob.y + 18, 20, 6);
      ctx.fillRect(ob.x + 8, ob.y + 30, 20, 5);
      // Sparking fuse
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, ob.y + 8);
      ctx.quadraticCurveTo(cx + 8, ob.y - 2, cx + 4, ob.y - 7);
      ctx.stroke();
      ctx.fillStyle = Math.floor(elapsed * 20) % 2 === 0 ? "#fef08a" : "#fb923c";
      ctx.beginPath();
      ctx.arc(cx + 4, ob.y - 8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === "anoviejo") {
      // Colombian Año Viejo doll with hat!
      ctx.fillStyle = "#f97316";
      drawRoundRect(ctx, ob.x + 8, ob.y + 18, 24, 24, 6);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(cx, ob.y + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(cx - 12, ob.y + 2, 24, 4);
      ctx.fillRect(cx - 8, ob.y - 4, 16, 7);
      ctx.fillStyle = "#111";
      ctx.fillRect(cx - 4, ob.y + 10, 2.5, 2.5);
      ctx.fillRect(cx + 2, ob.y + 10, 2.5, 2.5);
    } else {
      // Clean high-contrast pill + full-opacity emoji (fillStyle reset to #fff!)
      ctx.fillStyle = "rgba(225, 29, 72, 0.92)";
      drawRoundRect(ctx, ob.x - 2, ob.y - 2, ob.w + 4, ob.h + 4, 12);
      ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "26px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ob.kind === "moto" ? "🛵" : "💍", cx, cy + 1);
    }

    // Crisp readable label above obstacle
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = "800 11px 'Plus Jakarta Sans', sans-serif";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#0b1026";
    ctx.strokeText(ob.label, cx, ob.y - 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(ob.label, cx, ob.y - 6);
    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (shakeTimer > 0) {
      const mag = shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Warm tropical Melgar Fin de Año night sky
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    if (feverTimer > 0) {
      sky.addColorStop(0, "#3b0764");
      sky.addColorStop(0.55, "#9d174d");
      sky.addColorStop(1, "#d97706");
    } else {
      sky.addColorStop(0, "#0c1438");
      sky.addColorStop(0.55, "#23215c");
      sky.addColorStop(1, "#6b264e");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars
    stars.forEach((s) => {
      const alpha = 0.4 + 0.55 * Math.sin(elapsed * 2.5 + s.tw);
      ctx.fillStyle = `rgba(255,250,220,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Warm moon with halo
    const moonGlow = ctx.createRadialGradient(W - 60, 56, 8, W - 60, 56, 48);
    moonGlow.addColorStop(0, "rgba(254, 243, 199, 0.95)");
    moonGlow.addColorStop(0.45, "rgba(251, 191, 36, 0.25)");
    moonGlow.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(W - 60, 56, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.arc(W - 60, 56, 18, 0, Math.PI * 2);
    ctx.fill();

    // Fireworks (ambient + fever!)
    fireworks.forEach((f) => {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Melgar / Sumapaz mountains
    ctx.fillStyle = "#191c47";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(W * 0.22, groundY - 120, W * 0.48, groundY - 56);
    ctx.quadraticCurveTo(W * 0.76, groundY - 134, W, groundY - 46);
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();

    // Colorful Colombian houses (Barrio La Sultana + Tienda La Sultana + bafle!)
    houses.forEach((h) => {
      const topY = groundY - h.h;
      ctx.fillStyle = h.color;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(h.x, topY, h.w, h.h);
      ctx.globalAlpha = 0.95;
      // Terracotta roof
      ctx.fillStyle = "#9a3412";
      ctx.fillRect(h.x - 4, topY - 8, h.w + 8, 10);
      // Warm lit windows
      ctx.fillStyle = "#fef08a";
      for (let wx = h.x + 14; wx < h.x + h.w - 22; wx += 26) {
        ctx.fillRect(wx, topY + 22, 14, 18);
      }
      // Iconic "TIENDA LA SULTANA" awning sign
      if (h.isTienda) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(h.x + 4, topY + 4, h.w - 8, 14);
        ctx.fillStyle = "#fde047";
        ctx.font = "800 8.5px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("TIENDA LA SULTANA", h.x + h.w / 2, topY + 11);
      }
      // Sidewalk bafle with musical note
      if (h.hasBafle) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(h.x + h.w - 16, groundY - 22, 12, 22);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(h.x + h.w - 10, groundY - 14, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Tropical Melgar palm trees
    palms.forEach((p) => {
      const base = groundY;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(p.x, base);
      ctx.quadraticCurveTo(p.x + 10, base - p.h * 0.5, p.x + 4, base - p.h);
      ctx.stroke();

      ctx.fillStyle = "#15803d";
      for (let a = -2.4; a <= 0.6; a += 0.65) {
        ctx.save();
        ctx.translate(p.x + 4, base - p.h);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(18, 0, 20, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    // Twinkling festive guirnaldas with warm glow
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(W * 0.5, 68, W, 30);
    ctx.stroke();
    const bulbColors = ["#fde047", "#f43f5e", "#4ade80", "#38bdf8"];
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const bx = W * t;
      const by = (1 - t) * (1 - t) * 32 + 2 * (1 - t) * t * 68 + t * t * 30;
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 5 + i);
      ctx.globalAlpha = twinkle * 0.35;
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by + 3, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = twinkle;
      ctx.beginPath();
      ctx.arc(bx, by + 3, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Street + golden curb (La Sultana)
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, groundY, W, 5);

    const dashOff = -(distance % 58);
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    for (let dx = dashOff; dx < W; dx += 58) {
      ctx.fillRect(dx, groundY + 24, 30, 5);
    }

    // Neighborhood sign
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    drawRoundRect(ctx, 12, groundY + 42, 214, 24, 8);
    ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "800 11px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("📍 BARRIO LA SULTANA · MELGAR", 19, groundY + 54);

    // Collectibles
    items.forEach((it) => {
      const bob = Math.sin(elapsed * 6 + it.x * 0.05) * 4;
      drawCollectible(it, it.y + bob);
    });

    // Obstacles
    obstacles.forEach((ob) => drawObstacle(ob));

    // Player shadow
    const shadowScale = Math.max(0.35, 1 - (groundY - player.r - player.y) / 220);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(player.x, groundY + 4, 24 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Player avatar bubble
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(2 - player.squash, player.squash);
    if (invulnTimer > 0 && Math.floor(elapsed * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    if (player.shields > 0 || feverTimer > 0) {
      ctx.strokeStyle = feverTimer > 0 ? "#fde047" : "#4ade80";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const img = avatarImages[selectedChar.id];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -player.r, -player.r, player.r * 2, player.r * 2);
    } else {
      ctx.fillStyle = selectedChar.color;
      ctx.fillRect(-player.r, -player.r, player.r * 2, player.r * 2);
    }
    ctx.restore();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, Math.PI * 2);
    ctx.stroke();

    if (selectedChar.id === "samantha") {
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🛼", 0, player.r + 8);
    }
    ctx.restore();

    // Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life * 1.4);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Crisp outlined floating score / banter popups
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    floaters.forEach((fl) => {
      ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
      ctx.font = "800 14.5px 'Plus Jakarta Sans', sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#0b1026";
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

  // Controls
  canvasWrap.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    requestJump();
  });
  btnJumpBig.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    requestJump();
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      if (running) {
        e.preventDefault();
        requestJump();
      }
    }
  });
  window.addEventListener("resize", () => {
    if (screenGame.classList.contains("active")) resizeCanvas();
  });

  // Navigation
  btnPlay.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);
  btnChangeChar.addEventListener("click", () => showScreen(screenMenu));
  btnBackMenu.addEventListener("click", () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    showScreen(screenMenu);
  });

  btnWhatsApp.addEventListener("click", () => {
    const pts = Math.floor(score).toLocaleString("es-CO");
    const modeTxt = gameMode === "pique" ? "Modo Pique 🔥" : "Modo Familiar 💛";
    const isHttp = window.location.protocol.startsWith("http");
    const linkPart = isHttp ? `\n${window.location.href}` : "";
    const msg = `🎆 ¡Hice ${pts} puntos y recogí ${uvas} uvas con ${selectedChar.name} (${modeTxt}) en "¡Corre que ya son las 12!" — Los Mendoza · La Sultana, Melgar! 🏆\n\n¿Quién de la familia me supera hoy? 👇${linkPart}`;
    if (navigator.share && isHttp) {
      navigator.share({ title: "Los Mendoza · ¡Corre que ya son las 12!", text: msg }).catch((err) => {
        if (err && err.name === "AbortError") return;
        window.location.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
      });
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    }
  });

  btnRankingTop.addEventListener("click", () => {
    modalRank.hidden = false;
    loadModalRecords();
  });
  btnCloseModal.addEventListener("click", () => { modalRank.hidden = true; });
  btnCloseModal2.addEventListener("click", () => { modalRank.hidden = true; });

  // Init
  renderRoster();
  updateSpotlight();
})();
