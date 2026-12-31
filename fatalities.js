// MENDOZA KOMBAT — 8.8-Second 4-Act Cinematic Mortal Kombat 11 Fatality Director
// Act 1 (0.0–1.4s): Cinema letterbox + storm blackout + zoom onto victor + catchphrase
// Act 2 (1.4–5.0s): 3.6 FULL SECONDS of huge, crisp, readable 15-character set-pieces (ZERO emojis!)
// Act 3 (5.0–6.8s): 1.8s Slow-Motion (0.18x) MK11 X-Ray Skeleton Fracture + bone-shatter DSP audio
// Act 4 (6.8–8.8s): Crimson Freeze-Frame (real KO sprite + real Victory sprite!) + blood-metal FATALITY stamp

(() => {
  const FX = {
    chancla: new Image(),
    xray: new Image(),
    bunuelo: new Image(),
    aiCore: new Image()
  };
  FX.chancla.src = "assets/fx/fx_chancla.png";
  FX.xray.src = "assets/fx/fx_xray.png";
  FX.bunuelo.src = "assets/fx/fx_bunuelo.png";
  FX.aiCore.src = "assets/fx/fx_ai_core.png";

  let active = null;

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

  function start(winner, loser, callbacks) {
    const centerX = 640;
    winner.x = centerX - winner.facing * 195;
    loser.x = centerX + winner.facing * 195;
    winner.y = 640;
    loser.y = 640;
    winner.vx = 0; winner.vy = 0;
    loser.vx = 0; loser.vy = 0;
    winner.state = "super";
    loser.state = "dizzy";

    active = {
      winner,
      loser,
      type: winner.data.fatalityType || winner.data.superType,
      t: 0,
      duration: 8.85,
      act2SoundFired: false,
      xrayFired: false,
      kneeFired: false,
      koFallFired: false,
      stampFired: false,
      waFired: false,
      cuesFired: {},
      callbacks: callbacks || {},
      waCards: [
        { txt: "Buenos días mijo, Dios lo bendiga", time: "5:00 a. m.", delay: 1.55 },
        { txt: "Amén · Que la Virgen lo cubra", time: "5:01 a. m.", delay: 2.15 },
        { txt: "No salga sin saco que hace frío", time: "5:02 a. m.", delay: 2.75 },
        { txt: "999+ MENSAJES SIN LEER", time: "5:03 a. m.", delay: 3.4, gold: true }
      ]
    };

    const sfx = window.KombatSound;
    if (sfx) {
      sfx.stopMusic();
      sfx.fatality(winner.data.fatalityName);
    }

    const barTop = document.getElementById("cineBarTop");
    const barBot = document.getElementById("cineBarBot");
    if (barTop && barBot) {
      barTop.classList.add("show");
      barBot.classList.add("show");
    }

    const sub = document.getElementById("fatalitySub");
    if (sub) {
      sub.textContent = `«${winner.data.fatalityName}» — ${winner.data.superQuote}`;
      sub.classList.add("show");
    }
  }

  function stop() {
    active = null;
    ["cineBarTop", "cineBarBot", "fatalityStamp", "fatalitySub"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("show");
    });
  }

  function cueOnce(key, cond, fn) {
    if (cond && !active.cuesFired[key]) {
      active.cuesFired[key] = true;
      fn();
    }
  }

  function update(dt) {
    if (!active) return false;
    active.t += dt;
    const { t, winner, loser, type, callbacks } = active;
    const sfx = window.KombatSound;

    // Act 2 audio cue at 1.45s + clean short title inside bottom letterbox bar
    if (!active.act2SoundFired && t >= 1.45) {
      active.act2SoundFired = true;
      if (sfx) sfx.superCast();
      const sub = document.getElementById("fatalitySub");
      if (sub) sub.textContent = `«${winner.data.fatalityName}»`;
      if (type === "whatsapp" && !active.waFired) {
        active.waFired = true;
        if (callbacks.showWaToast) callbacks.showWaToast();
      }
    }

    // Act 2 specialized per-Fatality audio choreography (ZERO 3.5s silence!)
    if (sfx && t >= 1.45 && t < 5.0) {
      if (type === "whatsapp") {
        active.waCards.forEach((c, idx) => cueOnce(`wa_${idx}`, t >= c.delay, () => sfx.waPing()));
        cueOnce("wa_beam", t >= 4.25, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.32); });
      } else if (type === "lightning") {
        [2.0, 2.75, 3.5].forEach((tm, idx) => cueOnce(`bolt_${idx}`, t >= tm, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.25); }));
      } else if (type === "books") {
        cueOnce("b_slam", t >= 3.1, () => { sfx.stampSlam(); if (callbacks.shake) callbacks.shake(0.32); });
      } else if (type === "calc") {
        cueOnce("c_slam", t >= 3.3, () => { sfx.stampSlam(); if (callbacks.shake) callbacks.shake(0.32); });
      } else if (type === "uvas") {
        [1.7, 2.45, 3.2, 4.0].forEach((tm, idx) => cueOnce(`bell_${idx}`, t >= tm, () => sfx.bellChime()));
      } else if (type === "teleport") {
        [2.1, 2.8, 3.4].forEach((tm, idx) => cueOnce(`tick_${idx}`, t >= tm, () => sfx.select()));
        [3.8, 4.05, 4.35].forEach((tm, idx) => cueOnce(`sl_${idx}`, t >= tm, () => sfx.slash()));
      } else if (type === "ai") {
        cueOnce("ai_scan", t >= 2.2, () => sfx.select());
        cueOnce("ai_del", t >= 3.2, () => sfx.waPing());
        cueOnce("ai_beam", t >= 4.0, () => { sfx.laserBlast(); if (callbacks.shake) callbacks.shake(0.35); });
      } else if (type === "volt") {
        cueOnce("v_zap1", t >= 2.5, () => sfx.electricZap());
        cueOnce("v_zap2", t >= 3.9, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.3); });
      } else {
        cueOnce("gen_w1", t >= 2.3, () => sfx.whoosh(true));
        cueOnce("gen_h1", t >= 3.8, () => { sfx.superHit(); if (callbacks.shake) callbacks.shake(0.28); });
      }
    }

    // Act 3 trigger (5.0s): MK11 Slow-Motion X-Ray Skeleton Fracture!
    if (!active.xrayFired && t >= 5.0) {
      active.xrayFired = true;
      loser.hp = 0;
      loser.state = "hurt";
      if (sfx) {
        sfx.xrayCrack();
        if (sfx.koScream) sfx.koScream(loser.data.voiceGender || "m");
      }
      if (callbacks.shake) callbacks.shake(0.65);
      if (callbacks.spawnSparks) {
        callbacks.spawnSparks(loser.x, loser.y - 140, "#dc2626", 52, 520, winner.facing);
        callbacks.spawnSparks(loser.x, loser.y - 140, "#fde047", 30, 420, 0);
      }
    }

    // Carlos comedic second knee X-Ray crack at 5.85s!
    if (type === "knee" && !active.kneeFired && t >= 5.85) {
      active.kneeFired = true;
      if (sfx) sfx.boneSnap();
      if (callbacks.shake) callbacks.shake(0.28);
      if (callbacks.addFloater) callbacks.addFloater(winner.x, winner.y - 265, "¡AY MIS RODILLAS!", "#7dd3fc", 36);
    }

    // Real KO fall onto wet asphalt + real Victory pose at 6.35s!
    if (!active.koFallFired && t >= 6.35) {
      active.koFallFired = true;
      loser.state = "ko";
      winner.state = "win";
      if (sfx) sfx.knockdown();
      if (callbacks.spawnSparks) callbacks.spawnSparks(loser.x, 635, "#94a3b8", 14, 220, 0);
      if (callbacks.spawnFirework) {
        callbacks.spawnFirework();
        callbacks.spawnFirework();
      }
    }

    // Act 4 trigger (6.8s): Blood-Metal FATALITY Stamp!
    if (!active.stampFired && t >= 6.8) {
      active.stampFired = true;
      const sub = document.getElementById("fatalitySub");
      if (sub) sub.classList.remove("show");
      if (sfx) sfx.fatalityStamp(winner.data.name);
      const stamp = document.getElementById("fatalityStamp");
      if (stamp) {
        const titleEl = stamp.querySelector(".fat-name");
        const winEl = stamp.querySelector(".fat-win");
        if (titleEl) titleEl.textContent = winner.data.fatalityName;
        if (winEl) winEl.textContent = `${winner.data.name.toUpperCase()} WINS`;
        stamp.classList.add("show");
      }
    }

    if (t >= active.duration) {
      const doneCb = callbacks.onComplete;
      stop();
      if (doneCb) doneCb();
      return false;
    }
    return true;
  }

  // Smooth MK11 cinematic camera choreography
  function getCameraOverride() {
    if (!active) return null;
    const { t, winner, loser } = active;
    if (t < 1.4) {
      const p = Math.min(1, t / 0.9);
      return { zoomMul: 1 + 0.22 * p, focusX: winner.x };
    }
    if (t < 5.0) {
      // Frame the big Act 2 cinematic set-piece centered cleanly so nothing clips on mobile or TV!
      const p = Math.min(1, (t - 1.4) / 1.2);
      const midX = (winner.x + loser.x) * 0.5;
      return { zoomMul: 1.08, focusX: winner.x + (midX - winner.x) * p };
    }
    if (t < 6.8) {
      // Tight dramatic zoom onto loser for MK11 X-Ray Skeleton Fracture!
      return { zoomMul: 1.28, focusX: loser.x };
    }
    // Act 4: Iconic wide freeze-frame showing victor's Victory Pose + rival's real KO pose!
    return { zoomMul: 1.06, focusX: (winner.x + loser.x) * 0.5 };
  }

  function drawWinnerCutIn(ctx, winner, t, midX) {
    const arts = window.MENDOZA_FATALITY_ARTS || {};
    const splash = arts[winner.data.id];
    const p = Math.min(1, t / 0.34);
    const ease = 1 - Math.pow(1 - p, 3);
    const fadeOut = t > 1.2 ? Math.max(0, 1 - (t - 1.2) / 0.25) : 1;

    // FULL CINEMATIC SPLASH ART (Street Fighter 6 / MK1 style!) when available
    if (splash && splash.complete && splash.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.4) * fadeOut;
      const zoom = 1.0 + t * 0.06;
      const w = 1180 * zoom;
      const h = 664 * zoom;
      ctx.drawImage(splash, midX - w * 0.5, 360 - h * 0.5, w, h);
      // Subtle dramatic bottom vignette for crisp title readability
      const vig = ctx.createLinearGradient(0, 420, 0, 640);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(6,4,12,0.88)");
      ctx.fillStyle = vig;
      ctx.fillRect(midX - 660, 420, 1320, 220);

      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.font = "900 26px 'Cinzel', serif";
      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 12;
      ctx.fillText(`${winner.data.name.toUpperCase()} · ${winner.data.fatalityName}`, midX, 558);
      ctx.restore();
      return;
    }

    const imgs = window.MENDOZA_CUTIN_IMGS || {};
    const img = imgs[winner.data.id];
    const bandY = 178;
    const bandH = 264;
    const slideX = (1 - ease) * (-420 * winner.facing);

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Dramatic diagonal cinema speed-band in winner's signature color
    const bg = ctx.createLinearGradient(midX - 540, bandY, midX + 540, bandY + bandH);
    bg.addColorStop(0, "rgba(6, 4, 12, 0.96)");
    bg.addColorStop(0.5, winner.data.color + "55");
    bg.addColorStop(1, "rgba(6, 4, 12, 0.96)");
    ctx.fillStyle = bg;
    ctx.fillRect(midX - 660, bandY, 1320, bandH);

    // Glowing gold/crimson speed borders
    ctx.fillStyle = winner.data.color;
    ctx.fillRect(midX - 660, bandY, 1320, 5);
    ctx.fillRect(midX - 660, bandY + bandH - 5, 1320, 5);

    // Dynamic anime/arcade speed lines
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const ly = bandY + 18 + i * 21;
      const lx = midX - 520 + ((t * 950 + i * 130) % 920);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 110, ly);
      ctx.stroke();
    }

    // GIANT REAL PHOTO of the Winner (270px!) with thematic Fatality aura!
    const px = midX - 245 + slideX;
    const py = bandY - 10;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = winner.data.color;
      ctx.shadowBlur = 28;
      ctx.drawImage(img, px - 135, py, 275, 275);
      ctx.restore();
    }

    // Thematic Fatality Emblem / FX prop right beside the giant portrait
    const ft = winner.data.fatalityType || winner.data.superType;
    if (ft === "chancla" && FX.chancla.complete && FX.chancla.naturalWidth) {
      ctx.save();
      ctx.translate(px + 125, bandY + 65);
      ctx.rotate(t * 9);
      ctx.drawImage(FX.chancla, -54, -54, 108, 108);
      ctx.restore();
    } else if (ft === "ai" && FX.aiCore.complete && FX.aiCore.naturalWidth) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.translate(px + 125, bandY + 65);
      ctx.rotate(t * 3);
      ctx.drawImage(FX.aiCore, -58, -58, 116, 116);
      ctx.restore();
    } else if (ft === "bunuelo" && FX.bunuelo.complete && FX.bunuelo.naturalWidth) {
      ctx.save();
      ctx.translate(px + 125, bandY + 65);
      ctx.rotate(t * 4);
      ctx.drawImage(FX.bunuelo, -52, -52, 104, 104);
      ctx.restore();
    }

    // Giant Fatality Banner Typography on right half of the cut-in
    const tx = midX + 165 - slideX * 0.4;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "900 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${winner.data.emblem || "🩸"} ${winner.data.fatalityTag || winner.data.fatalityName}`, tx, bandY + 72);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px 'Cinzel', serif";
    ctx.shadowColor = "rgba(0,0,0,0.95)";
    ctx.shadowBlur = 14;
    ctx.fillText(winner.data.name.toUpperCase(), tx, bandY + 132);
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fecaca";
    ctx.font = "800 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(winner.data.superQuote, tx, bandY + 178);

    // Height & Role badge
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    drawRoundRect(ctx, tx - 140, bandY + 198, 280, 34, 8);
    ctx.fill();
    ctx.strokeStyle = winner.data.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.font = "800 14px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${winner.data.role.toUpperCase()}`, tx, bandY + 220);

    ctx.restore();
  }

  function drawLoserPanicCard(ctx, winner, loser, t, leftWorldX, worldW) {
    if (t < 1.65 || t > 4.95) return;
    const imgs = window.MENDOZA_CUTIN_IMGS || {};
    const img = imgs[loser.data.id];
    if (!img || !img.complete || !img.naturalWidth) return;

    const p = Math.min(1, (t - 1.65) / 0.25);
    const cardW = 166;
    const cardH = 178;
    // Place on the loser's outer corner near top-right/top-left so it NEVER blocks center action!
    const isRight = loser.x >= winner.x;
    const baseX = isRight ? Math.min(leftWorldX + worldW - cardW - 22, 1088) : Math.max(leftWorldX + 22, 26);
    const baseY = 128;
    const shakeX = Math.sin(t * 52) * 3.5;
    const shakeY = Math.cos(t * 44) * 2.5;

    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(baseX + shakeX, baseY + shakeY);

    // Crimson panic frame
    ctx.fillStyle = "rgba(32, 4, 8, 0.94)";
    drawRoundRect(ctx, 0, 0, cardW, cardH, 12);
    ctx.fill();
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Rival's real portrait tinted with dramatic pain/shock glow
    ctx.save();
    drawRoundRect(ctx, 6, 6, cardW - 12, cardH - 42, 8);
    ctx.clip();
    ctx.filter = "contrast(1.18) saturate(1.25) sepia(0.22) hue-rotate(-18deg)";
    ctx.drawImage(img, 4, 2, cardW - 8, cardH - 36);
    ctx.restore();

    // Shock sweat drops + panic comic lines around face
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath(); ctx.arc(24, 34, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cardW - 22, 46, 5, 0, Math.PI * 2); ctx.fill();

    // Panic caption strip
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(4, cardH - 34, cardW - 8, 28);
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 13px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(winner.data.panicText || "¡NOOO!", cardW * 0.5, cardH - 15);
    ctx.restore();
  }

  function drawOverlay(ctx, leftWorldX, topWorldY, worldW, arenaH, floorY) {
    if (!active) return;
    const { t, winner, loser, type } = active;
    const midX = (winner.x + loser.x) * 0.5;

    const dark = t < 6.8 ? Math.min(0.64, t * 0.75) : 0.72;
    ctx.save();
    ctx.fillStyle = type === "whatsapp" && t >= 1.4 && t < 5.0
      ? `rgba(28, 18, 6, ${dark * 0.85})`
      : (t >= 6.8 ? `rgba(52, 4, 10, ${dark})` : `rgba(8, 4, 14, ${dark})`);
    ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);

    // ================= ACT 1 (0.0s -> 1.4s): GIANT THEMATIC WINNER CUT-IN PORTRAIT! =================
    if (t < 1.42) {
      drawWinnerCutIn(ctx, winner, t, midX);
    }

    // ================= ACT 2: 3.6 FULL SECONDS OF BIG, READABLE SET-PIECES (1.4s -> 5.0s) =================
    if (t >= 1.4 && t < 5.0) {
      drawLoserPanicCard(ctx, winner, loser, t, leftWorldX, worldW);
      const p = Math.min(1, (t - 1.4) / 3.4);

      if (type === "whatsapp") {
        // SERGINA — CADENA DE LAS 5:00 A.M. (Big crystal-clear WhatsApp avalanche aimed at rival, keeping Sergina's face 100% clear!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 40px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 12;
        ctx.fillText("05:00 A.M. · BENDICIONES DE SERGINA", midX, 148);
        ctx.shadowBlur = 0;

        const waBaseX = midX + winner.facing * 92;
        active.waCards.forEach((card, idx) => {
          if (t < card.delay) return;
          const cp = Math.min(1, (t - card.delay) / 0.42);
          const targetY = 198 + idx * 64;
          const cy = targetY - (1 - cp) * 44;
          const cx = waBaseX + (idx % 2 === 0 ? -14 : 14);
          ctx.save();
          ctx.globalAlpha = cp;
          ctx.fillStyle = card.gold ? "rgba(180, 83, 9, 0.97)" : "rgba(7, 94, 84, 0.97)";
          ctx.strokeStyle = card.gold ? "#fde047" : "#25d366";
          ctx.lineWidth = 3.5;
          drawRoundRect(ctx, cx - 198, cy - 25, 396, 52, 13);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "800 18px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(card.txt, cx - 178, cy - 2);
          ctx.fillStyle = "#86efac";
          ctx.font = "700 12.5px sans-serif";
          ctx.fillText(`Sergina · ${card.time} ✓✓`, cx - 178, cy + 17);
          ctx.restore();
        });
        if (t >= 4.25) {
          ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
          ctx.fillRect(loser.x - 105, -80, 210, floorY + 80);
          ctx.fillStyle = "rgba(254, 240, 138, 0.78)";
          ctx.fillRect(loser.x - 42, -80, 84, floorY + 80);
        }
      } else if (type === "chancla") {
        // JULIETA — LA SENTENCIA DE LA CHANCLA (Huge 210px painted hellfire boomerang!)
        let cx, cy;
        if (p < 0.55) {
          const sp = p / 0.55;
          cx = winner.x + (loser.x + winner.facing * 260 - winner.x) * sp;
          cy = floorY - 190 - Math.sin(sp * Math.PI) * 90;
        } else {
          const sp = (p - 0.55) / 0.45;
          cx = (loser.x + winner.facing * 260) + (loser.x - (loser.x + winner.facing * 260)) * sp;
          cy = floorY - 175;
        }
        const grad = ctx.createLinearGradient(winner.x, floorY - 180, cx, cy);
        grad.addColorStop(0, "rgba(249, 115, 22, 0)");
        grad.addColorStop(0.55, "rgba(249, 115, 22, 0.5)");
        grad.addColorStop(1, "rgba(253, 224, 71, 0.92)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 24;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(winner.x, floorY - 180);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        if (FX.chancla.complete && FX.chancla.naturalWidth) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 14);
          ctx.drawImage(FX.chancla, -108, -108, 216, 216);
          ctx.restore();
        }
      } else if (type === "ai") {
        // EDUARDO — PROMPT FATAL · IA SUPREMA (Elevated Neural Core + Sky Terminal — ZERO fighter/reticle overlap!)
        const coreY = 148 + Math.sin(t * 5) * 8;
        if (FX.aiCore.complete && FX.aiCore.naturalWidth) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.translate(midX, coreY);
          ctx.rotate(t * 1.6);
          const cs = 212 + Math.sin(t * 9) * 10;
          ctx.drawImage(FX.aiCore, -cs / 2, -cs / 2, cs, cs);
          ctx.restore();
        }
        // Target reticle cleanly framing rival without touching terminal
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3.5;
        ctx.strokeRect(loser.x - 95, loser.y - 250, 190, 240);
        // Clean elevated AI Terminal HUD in the upper sky
        ctx.fillStyle = "rgba(4, 15, 32, 0.94)";
        drawRoundRect(ctx, midX - 215, 232, 430, 88, 12);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = "#38bdf8";
        ctx.font = "800 17px monospace";
        ctx.fillText("> IA SUPREMA: ANALIZANDO RIVAL...", midX, 259);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 19px monospace";
        ctx.fillText("PROBABILIDAD DE GANAR: 0.00%", midX, 285);
        if (t >= 3.2) {
          ctx.fillStyle = "#ef4444";
          ctx.font = "900 18px monospace";
          ctx.fillText("> EJECUTANDO: DELETE RIVAL.EXE", midX, 309);
        }
        if (t >= 4.0) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
          ctx.fillRect(loser.x - 75, coreY + 40, 150, floorY - coreY);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(loser.x - 24, coreY + 40, 48, floorY - coreY);
        }
      } else if (type === "lightning") {
        // SANDRA — JUICIO FINAL EN LA SULTANA (3 Big Biblical Thunderbolts!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 40px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("¡JUICIO FINAL EN LA SULTANA!", midX, 180);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(winner.x, winner.y - 275, 72, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let b = -1; b <= 1; b++) {
          if (t < 2.0 + (b + 1) * 0.75) continue;
          const bx = loser.x + b * 75;
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 22;
          ctx.beginPath();
          for (let s = 0; s <= 8; s++) {
            const px = bx + (s === 0 || s === 8 ? 0 : Math.sin(t * 40 + s * 7 + b) * 36);
            const py = -80 + (floorY + 80) * (s / 8);
            s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 7;
          ctx.stroke();
        }
      } else if (type === "knee") {
        // CARLOS — CRUJIDO DE MENISCO (Big Knee Lock-On + Slow-Mo Charge!)
        const rx = winner.x + winner.facing * 24;
        const ry = winner.y - 78;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(rx, ry, 42 + Math.sin(t * 22) * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.font = "900 34px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText(t < 3.6 ? "CARGANDO RODILLA DE CRISTAL..." : "¡EMBISTE DEL MENISCO!", midX, 200);
        if (t >= 3.8) {
          winner.x = loser.x - winner.facing * 98;
        }
      } else if (type === "teleport") {
        // NATALY — YA VOY SALIENDO (Huge Ornate Clock 8:00 -> 12:00 + Crimson Slashes!)
        const times = ["08:00 PM", "09:30 PM", "11:00 PM", "11:59 PM", "12:00 AM"];
        const idx = Math.min(times.length - 1, Math.floor(p * times.length));
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 8;
        ctx.fillStyle = "rgba(18, 8, 16, 0.92)";
        ctx.beginPath();
        ctx.arc(midX, 270, 128, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = idx === 4 ? "#ef4444" : "#fef08a";
        ctx.font = "900 42px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText(times[idx], midX, 278);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "800 20px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(idx < 4 ? "«Ya voy saliendo, espéreme 5 minuticos...»" : "¡LLEGUÉ A MEDIANOCHE!", midX, 326);
        if (t >= 3.8) {
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 10;
          for (let k = 0; k < 4; k++) {
            const a = k * 0.78 + 0.3;
            ctx.beginPath();
            ctx.moveTo(loser.x - Math.cos(a) * 180, loser.y - 140 - Math.sin(a) * 180);
            ctx.lineTo(loser.x + Math.cos(a) * 180, loser.y - 140 + Math.sin(a) * 180);
            ctx.stroke();
          }
        }
      } else if (type === "books") {
        // LA PROFE — RECUPERACIÓN EN ENERO (Big Chalkboard + Giant REPROBADO 0.0 Stamp!)
        ctx.fillStyle = "#14532d";
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 12;
        ctx.fillRect(midX - 245, 165, 490, 235);
        ctx.strokeRect(midX - 245, 165, 490, 235);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "800 26px monospace";
        ctx.textAlign = "center";
        ctx.fillText("EXAMEN FINAL · LA SULTANA", midX, 215);
        ctx.font = "700 20px monospace";
        ctx.fillText("CALIFICACIÓN DEFINITIVA:", midX, 255);
        if (t >= 3.1) {
          ctx.save();
          ctx.translate(midX, 325);
          ctx.rotate(-0.1);
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 8;
          ctx.strokeRect(-185, -42, 370, 84);
          ctx.fillStyle = "#ef4444";
          ctx.font = "900 42px 'Cinzel', serif";
          ctx.fillText("REPROBADO · 0.0", 0, 14);
          ctx.restore();
        }
      } else if (type === "calc") {
        // DANIA — EMBARGO DE LA DIAN (Big Official DIAN Invoice + Rising Debt + EMBARGADO Stamp!)
        ctx.fillStyle = "#fefce8";
        ctx.strokeStyle = "#ca8a04";
        ctx.lineWidth = 6;
        drawRoundRect(ctx, midX - 230, 165, 460, 255, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#111827";
        ctx.font = "900 24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FACTURA OFICIAL · DIAN COLOMBIA", midX, 208);
        const debt = Math.min(999999999, Math.floor(p * 1.15 * 999999999)).toLocaleString("es-CO");
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 40px monospace";
        ctx.fillText(`$${debt}`, midX, 275);
        if (t >= 3.3) {
          ctx.save();
          ctx.translate(midX, 355);
          ctx.rotate(-0.1);
          ctx.strokeStyle = "#b91c1c";
          ctx.lineWidth = 8;
          ctx.strokeRect(-165, -36, 330, 72);
          ctx.fillStyle = "#b91c1c";
          ctx.font = "900 44px 'Cinzel', serif";
          ctx.fillText("EMBARGADO", 0, 14);
          ctx.restore();
        }
      } else if (type === "chorro") {
        // CHORROCIENTOSMIL — SÍ ES UN NÚMERO REAL (Big Math Storm + CHORROCIENTOS MIL HITS!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("2 + 2 = CHORROCIENTOS MIL", midX, 195);
        const hitsLabel = t < 3.4 ? `${Math.floor(p * 999999).toLocaleString("es-CO")} HITS` : "¡CHORROCIENTOS MIL HITS!";
        ctx.fillStyle = "#ef4444";
        ctx.font = "900 50px 'Teko', sans-serif";
        ctx.fillText(hitsLabel, midX, 260);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(loser.x, loser.y - 140, 50 + p * 165, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.font = "900 135px 'Cinzel', serif";
        ctx.fillText("∞", loser.x, loser.y - 110);
      } else if (type === "bunuelo") {
        // MARTÍN — BUÑUELO VOLCÁNICO (Huge 260px Painted Magma Buñuelo Meteor!)
        const by = 40 + Math.min(1, p * 1.15) * (floorY - 190);
        const bsz = 150 + p * 135;
        ctx.fillStyle = "#fde047";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("¡BUÑUELO VOLCÁNICO DE FIN DE AÑO!", midX, 165);
        if (FX.bunuelo.complete && FX.bunuelo.naturalWidth) {
          ctx.save();
          ctx.translate(loser.x, by);
          ctx.rotate(t * 5);
          ctx.drawImage(FX.bunuelo, -bsz / 2, -bsz / 2, bsz, bsz);
          ctx.restore();
        }
      } else if (type === "uvas") {
        // EMILY — LAS DOCE CAMPANADAS
        const rad = Math.max(16, 220 * (1 - p));
        ctx.fillStyle = "#e9d5ff";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText(`CAMPANADA #${Math.min(12, Math.max(1, Math.ceil(p * 12)))} · MEDIANOCHE`, midX, 180);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + t * 3.5;
          const ox = loser.x + Math.cos(a) * rad;
          const oy = loser.y - 140 + Math.sin(a) * rad;
          ctx.fillStyle = "#c084fc";
          ctx.beginPath();
          ctx.arc(ox, oy, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else if (type === "volt") {
        // EMMANUEL — SOBRECARGA DE PILA
        ctx.fillStyle = "#22d3ee";
        ctx.font = "900 40px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("¡VOLTAJE AL 1,000,000%!", midX, 185);
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(140, 220);
        ctx.lineTo(loser.x, loser.y - 150);
        ctx.lineTo(1140, 260);
        ctx.lineTo(loser.x, loser.y - 120);
        ctx.lineTo(180, 480);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        // SAMANTHA, CAMILA WAYA, SANTIAGO — Elemental Cyclone
        const col = winner.data.color || "#fbbf24";
        ctx.fillStyle = col;
        ctx.font = "900 40px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText(`¡${winner.data.fatalityName}!`, midX, 185);
        for (let r = 0; r < 6; r++) {
          const ry = floorY - 30 - r * 48;
          const rw = 80 + r * 28 + Math.sin(t * 18 + r) * 16;
          ctx.strokeStyle = col;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.ellipse(loser.x, ry, rw, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // ================= ACT 3: 1.8s SLOW-MO MK11 X-RAY SKELETON FRACTURE (5.0s -> 6.65s) =================
    if (t >= 5.0 && t < 6.65 && FX.xray.complete && FX.xray.naturalWidth) {
      const xp = (t - 5.0) / 1.65;
      const alpha = xp < 0.14 ? xp / 0.14 : Math.max(0, 1 - (xp - 0.65) / 0.35);
      ctx.fillStyle = `rgba(18, 2, 6, ${alpha * 0.76})`;
      ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.min(1, alpha * 1.18);
      const xSize = 335 + Math.sin(t * 28) * 10;
      ctx.drawImage(FX.xray, loser.x - xSize / 2, loser.y - 315, xSize, xSize);

      // Carlos comedic DOUBLE X-RAY on his own knee at 5.85s!
      if (type === "knee" && t >= 5.8) {
        ctx.drawImage(FX.xray, winner.x - 105, winner.y - 185, 210, 210);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  window.MendozaFatalities = {
    FX,
    start,
    stop,
    update,
    drawOverlay,
    getCameraOverride,
    isActive: () => !!active,
    getTimeScale: () => (active && active.t >= 5.0 && active.t < 6.75 ? 0.18 : 1)
  };
})();
