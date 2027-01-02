// MENDOZA KOMBAT — 9.0-Second AAA 4-Act Cinematic Mortal Kombat Fatality Director
// Powered by real additive VFX textures (spark, fire, lightning, slash, block, dust), volumetric god-rays,
// 3D beveled glass/metal panels, full widescreen Fatality splash art, and 0.18x Slow-Mo X-Ray fracture!

(() => {
  const FX = {
    chancla: new Image(),
    xray: new Image(),
    bunuelo: new Image(),
    aiCore: new Image(),
    asado: new Image(),
    casa: new Image(),
    salchipapa: new Image(),
    moto: new Image(),
    shield: new Image()
  };
  FX.chancla.src = "assets/fx/fx_chancla.png";
  FX.xray.src = "assets/fx/fx_xray.png";
  FX.bunuelo.src = "assets/fx/fx_bunuelo.png";
  FX.aiCore.src = "assets/fx/fx_ai_core.png";
  FX.asado.src = "assets/fx/fx_asado.png";
  FX.casa.src = "assets/fx/fx_casa.png";
  FX.salchipapa.src = "assets/fx/fx_salchipapa.png";
  FX.moto.src = "assets/fx/fx_moto.png";
  FX.shield.src = "assets/fx/fx_shield.png";

  let active = null;

  function getVfx(key) {
    const map = window.MENDOZA_VFX_IMGS || {};
    const im = map[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function drawVfx(ctx, key, x, y, sz, rot = 0, alpha = 0.92, scaleX = 1, scaleY = 1) {
    const im = getVfx(key);
    if (!im) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
    ctx.restore();
  }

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

  // Deep 3D beveled glass/metal card (ZERO flat rectangles!)
  function drawGlassPanel(ctx, x, y, w, h, r, topCol, botCol, borderCol, shadowBlur = 22) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.82)";
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = 8;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    drawRoundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Specular glass highlight strip on top third
    const spec = ctx.createLinearGradient(x, y, x, y + h * 0.45);
    spec.addColorStop(0, "rgba(255,255,255,0.24)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = spec;
    drawRoundRect(ctx, x + 2, y + 2, w - 4, h * 0.44, Math.max(4, r - 2));
    ctx.fill();

    // Glowing metallic border
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 3;
    drawRoundRect(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.restore();
  }

  // Volumetric rotating god-rays for genuine cinema depth
  function drawGodRays(ctx, cx, cy, color, t, rays = 10, maxR = 620, alpha = 0.16) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.28);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = alpha;
    for (let i = 0; i < rays; i++) {
      const a = (i * Math.PI * 2) / rays;
      const g = ctx.createRadialGradient(0, 0, 12, 0, 0, maxR);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, a, a + 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function start(winner, loser, callbacks) {
    const centerX = 640;
    winner.x = centerX - winner.facing * 205;
    loser.x = centerX + winner.facing * 205;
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
      origWinnerX: winner.x,
      t: 0,
      duration: 11.4,
      act2SoundFired: false,
      xrayFired: false,
      kneeFired: false,
      koFallFired: false,
      stampFired: false,
      waFired: false,
      cuesFired: {},
      callbacks: callbacks || {},
      waCards: [
        { txt: "Buenos días mijo, Dios lo bendiga", time: "5:00 a. m.", delay: 1.8 },
        { txt: "Amén · Que la Virgen lo cubra", time: "5:01 a. m.", delay: 2.7 },
        { txt: "No salga sin saco que hace frío", time: "5:02 a. m.", delay: 3.6 },
        { txt: "999+ MENSAJES SIN LEER", time: "5:03 a. m.", delay: 4.6, gold: true }
      ]
    };

    const sfx = window.KombatSound;
    if (sfx) {
      sfx.stopMusic();
      sfx.fatality(winner.data.fatalityName);
    }
    if (callbacks && callbacks.shake) callbacks.shake(0.32);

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

    // Act 2 start at 1.6s (lasts 5.2s -> 6.8s for real storytelling & comedy!)
    if (!active.act2SoundFired && t >= 1.6) {
      active.act2SoundFired = true;
      if (sfx) {
        sfx.superCast();
        if (sfx.charVoice) sfx.charVoice(winner.data.id, 0.25);
      }
      const sub = document.getElementById("fatalitySub");
      if (sub) sub.textContent = `«${winner.data.fatalityName}»`;
      if (type === "whatsapp" && !active.waFired) {
        active.waFired = true;
        if (callbacks.showWaToast) callbacks.showWaToast();
      }
    }

    // Nataly "Preparen café que yo llevo el pan" live physical staging:
    // 1.6s -> 5.05s: Nataly leaves off-screen while the opponent gets bored waiting for the bread!
    // 5.05s -> 6.8s: Nataly teleports back like a meteor yelling "¡YA LLEGUÉ CON EL PAN!" and slashes!
    if (type === "teleport" && t >= 1.6 && t < 6.8) {
      if (t < 5.05) {
        winner.x = active.origWinnerX - winner.facing * 920; // off-screen!
        loser.state = t > 3.2 ? "crouch" : "idle"; // gets bored & crouches waiting!
      } else {
        const rp = Math.min(1, (t - 5.05) / 0.25);
        winner.x = active.origWinnerX + (loser.x - winner.facing * 120 - active.origWinnerX) * rp;
        winner.state = "uppercut";
        loser.state = "dizzy";
      }
    }

    // Specialized per-Fatality Act 2 audio & shake choreography (1.6s -> 6.8s)
    if (sfx && t >= 1.6 && t < 6.8) {
      if (type === "whatsapp") {
        active.waCards.forEach((c, idx) => cueOnce(`wa_${idx}`, t >= c.delay, () => { sfx.waPing(); if (callbacks.shake) callbacks.shake(0.12); }));
        cueOnce("wa_beam", t >= 5.6, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.42); });
      } else if (type === "house") {
        cueOnce("h_fall", t >= 2.8, () => sfx.whoosh(true));
        cueOnce("h_crash", t >= 4.4, () => { if (sfx.houseCrash) sfx.houseCrash(); if (callbacks.shake) callbacks.shake(0.52); });
      } else if (type === "knee") {
        cueOnce("c_sizz", t >= 2.1, () => { if (sfx.sizzle) sfx.sizzle(); });
        cueOnce("c_hit", t >= 4.8, () => { sfx.superHit(); if (callbacks.shake) callbacks.shake(0.45); });
      } else if (type === "salchipapa") {
        cueOnce("s_sizz", t >= 2.0, () => { if (sfx.sizzle) sfx.sizzle(); });
        [3.1, 4.1, 5.2].forEach((tm, idx) => cueOnce(`sp_${idx}`, t >= tm, () => { sfx.stampSlam(); if (callbacks.shake) callbacks.shake(0.28); }));
      } else if (type === "moto") {
        cueOnce("m_rev", t >= 2.2, () => { if (sfx.moto) sfx.moto(); if (callbacks.shake) callbacks.shake(0.24); });
        cueOnce("m_pass", t >= 4.4, () => { if (sfx.moto) sfx.moto(); sfx.superHit(); if (callbacks.shake) callbacks.shake(0.48); });
      } else if (type === "siuuu") {
        cueOnce("si_kick", t >= 3.2, () => { sfx.kick(2); if (callbacks.shake) callbacks.shake(0.28); });
        cueOnce("si_goal", t >= 4.6, () => { if (sfx.siuuuCrowd) sfx.siuuuCrowd(); if (callbacks.shake) callbacks.shake(0.46); });
      } else if (type === "avengers") {
        [2.4, 3.6, 4.9].forEach((tm, idx) => cueOnce(`av_${idx}`, t >= tm, () => { if (sfx.shieldClang) sfx.shieldClang(); if (callbacks.shake) callbacks.shake(0.28); }));
        cueOnce("av_th", t >= 5.6, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.44); });
      } else if (type === "lightning") {
        [2.2, 3.4, 4.7, 5.9].forEach((tm, idx) => cueOnce(`bolt_${idx}`, t >= tm, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.32); }));
      } else if (type === "books" || type === "calc") {
        cueOnce("b_slam", t >= 4.2, () => { sfx.stampSlam(); if (callbacks.shake) callbacks.shake(0.42); });
      } else if (type === "teleport") {
        cueOnce("nat_wa", t >= 2.0, () => sfx.waPing());
        [2.6, 3.3, 4.0, 4.6].forEach((tm, idx) => cueOnce(`tick_${idx}`, t >= tm, () => sfx.select()));
        cueOnce("nat_arrive", t >= 5.05, () => { sfx.thunder(); if (callbacks.shake) callbacks.shake(0.45); });
        [5.35, 5.75, 6.15].forEach((tm, idx) => cueOnce(`sl_${idx}`, t >= tm, () => { sfx.slash(); if (callbacks.shake) callbacks.shake(0.24); }));
      } else if (type === "ai") {
        cueOnce("ai_scan", t >= 2.2, () => sfx.select());
        cueOnce("ai_del", t >= 3.6, () => { sfx.waPing(); if (callbacks.shake) callbacks.shake(0.16); });
        cueOnce("ai_beam", t >= 5.2, () => { sfx.laserBlast(); if (callbacks.shake) callbacks.shake(0.46); });
      } else if (type === "santiago") {
        [2.5, 3.4, 4.3, 5.2, 6.0].forEach((tm, idx) => cueOnce(`sh_${idx}`, t >= tm, () => { sfx.slash(); if (callbacks.shake) callbacks.shake(0.24); }));
      } else {
        cueOnce("gen_w1", t >= 2.6, () => sfx.whoosh(true));
        cueOnce("gen_w2", t >= 4.2, () => sfx.whoosh(true));
        cueOnce("gen_h1", t >= 5.5, () => { sfx.superHit(); if (callbacks.shake) callbacks.shake(0.38); });
      }
    }

    // Act 3 (6.8s -> 9.1s): MK11 Slow-Motion (0.18x) X-Ray Skeleton Fracture + Damage Dramatization!
    if (!active.xrayFired && t >= 6.8) {
      active.xrayFired = true;
      loser.hp = 0;
      loser.state = "hurt";
      if (sfx) {
        sfx.xrayCrack();
        if (sfx.koScream) sfx.koScream(loser.data.voiceGender || "m");
      }
      if (callbacks.shake) callbacks.shake(0.75);
      if (callbacks.spawnSparks) {
        callbacks.spawnSparks(loser.x, loser.y - 150, "#dc2626", 62, 560, winner.facing);
        callbacks.spawnSparks(loser.x, loser.y - 150, "#fde047", 38, 460, 0);
      }
    }

    // Carlos comedic second knee X-Ray crack at 7.8s!
    if (type === "knee" && !active.kneeFired && t >= 7.8) {
      active.kneeFired = true;
      if (sfx) sfx.boneSnap();
      if (callbacks.shake) callbacks.shake(0.32);
      if (callbacks.addFloater) callbacks.addFloater(winner.x, winner.y - 265, "¡AY MIS RODILLAS!", "#7dd3fc", 36);
    }

    // Real KO fall onto sunlit Melgar concrete + real Victory pose at 8.6s!
    if (!active.koFallFired && t >= 8.6) {
      active.koFallFired = true;
      loser.state = "ko";
      winner.state = "win";
      if (sfx) sfx.knockdown();
      if (callbacks.spawnSparks) callbacks.spawnSparks(loser.x, 635, "#cbd5e1", 20, 260, 0);
      if (callbacks.spawnFirework) {
        callbacks.spawnFirework();
        callbacks.spawnFirework();
      }
    }

    // Act 4 (9.1s -> 11.4s): Blood-Metal Carved FATALITY Freeze-Frame Stamp!
    if (!active.stampFired && t >= 9.1) {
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

  function getCameraOverride() {
    if (!active) return null;
    const { t, winner, loser, type } = active;
    if (t < 1.6) {
      const p = Math.min(1, t / 0.85);
      return { zoomMul: 1 + 0.24 * p, focusX: winner.x };
    }
    if (t < 6.8) {
      if (type === "teleport" && t < 5.05) {
        // Focus cinematically on the bored opponent waiting alone!
        return { zoomMul: 1.18, focusX: loser.x - winner.facing * 60 };
      }
      const p = Math.min(1, (t - 1.6) / 1.1);
      const midX = (winner.x + loser.x) * 0.5;
      return { zoomMul: 1.08, focusX: winner.x + (midX - winner.x) * p };
    }
    if (t < 9.1) {
      return { zoomMul: 1.35, focusX: loser.x };
    }
    return { zoomMul: 1.06, focusX: (winner.x + loser.x) * 0.5 };
  }

  // Clamps any panel/card width and x-position inside the visible camera viewport (prevents portrait clipping!)
  function fitPanel(cx, w, leftWorldX, worldW, pad = 14) {
    const effW = Math.min(w, Math.max(180, worldW - pad * 2));
    const minX = leftWorldX + pad;
    const maxX = leftWorldX + worldW - pad - effW;
    const x = maxX < minX ? leftWorldX + (worldW - effW) * 0.5 : Math.max(minX, Math.min(maxX, cx - effW * 0.5));
    return { x, w: effW, cx: x + effW * 0.5 };
  }

  function drawWinnerCutIn(ctx, winner, t, midX, leftWorldX, topWorldY, worldW) {
    const arts = window.MENDOZA_FATALITY_ARTS || {};
    const splash = arts[winner.data.id];
    const p = Math.min(1, t / 0.28);
    const ease = 1 - Math.pow(1 - p, 3);
    const fadeOut = t > 1.25 ? Math.max(0, 1 - (t - 1.25) / 0.25) : 1;
    const ft = winner.data.fatalityType || winner.data.superType;
    const viewCX = leftWorldX + worldW * 0.5;
    const isNarrow = worldW < 760;
    const textMaxW = Math.max(200, worldW - 36);

    // FULL WIDESCREEN CINEMATIC SPLASH ART (Eduardo, Sergina, etc.) + Live Additive VFX on top!
    if (splash && splash.complete && splash.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.6) * fadeOut;
      const zoom = 1.02 + t * 0.08;
      const baseH = isNarrow ? 540 : 686;
      const h = baseH * zoom;
      const w = h * (16 / 9);
      ctx.drawImage(splash, viewCX - w * 0.5, 360 - h * 0.5, w, h);

      // Live animated additive VFX overlay over the splash art!
      drawVfx(ctx, ft === "ai" ? "lightning" : "spark", viewCX - Math.min(240, worldW * 0.3), 290, 340 + Math.sin(t * 14) * 30, t * 1.5, 0.55 * fadeOut);
      drawVfx(ctx, "spark", viewCX + Math.min(310, worldW * 0.32), 230, 260, -t * 1.8, 0.45 * fadeOut);

      // Deep bottom cinema gradient
      const vig = ctx.createLinearGradient(0, 410, 0, 640);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(6,4,12,0.92)");
      ctx.fillStyle = vig;
      ctx.fillRect(leftWorldX - 30, 410, worldW + 60, 240);

      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.font = `900 ${isNarrow ? 24 : 30}px 'Cinzel', serif`;
      ctx.shadowColor = "rgba(0,0,0,0.95)";
      ctx.shadowBlur = 16;
      ctx.fillText(`${winner.data.name.toUpperCase()} · ${winner.data.fatalityName}`, viewCX, 556, textMaxW);
      ctx.restore();
      return;
    }

    // HIGH-IMPACT COMPOSITE CINEMA CUT-IN (using real VFX textures, god-rays & big fighter portrait!)
    const imgs = window.MENDOZA_CUTIN_IMGS || {};
    const img = imgs[winner.data.id];
    const bandY = isNarrow ? Math.max(topWorldY + 64, 128) : 158;
    const bandH = isNarrow ? 390 : 304;
    const slideX = (1 - ease) * (-(isNarrow ? 260 : 460) * winner.facing);

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Rich volcanic/storm gradient backdrop across full visible viewport
    const bg = ctx.createLinearGradient(leftWorldX, bandY, leftWorldX + worldW, bandY + bandH);
    bg.addColorStop(0, "rgba(5, 3, 10, 0.98)");
    bg.addColorStop(0.45, winner.data.color + "77");
    bg.addColorStop(0.8, "rgba(18, 6, 14, 0.96)");
    bg.addColorStop(1, "rgba(5, 3, 10, 0.98)");
    ctx.fillStyle = bg;
    ctx.fillRect(leftWorldX - 30, bandY, worldW + 60, bandH);

    // Volumetric god-rays + giant additive VFX explosion behind the character!
    const fxCX = isNarrow ? viewCX : viewCX - 210;
    const fxCY = isNarrow ? bandY + 135 : bandY + bandH * 0.5;
    drawGodRays(ctx, fxCX, fxCY, winner.data.color, t * 2, 12, isNarrow ? 340 : 460, 0.28);
    const vfxKind = (ft === "chancla" || ft === "bunuelo" || ft === "knee") ? "fire"
      : (ft === "lightning" || ft === "volt" || ft === "ai") ? "lightning"
      : (ft === "teleport" || ft === "santiago") ? "slash" : "spark";
    drawVfx(ctx, vfxKind, fxCX + slideX * 0.5, fxCY, isNarrow ? 320 : 420 + Math.sin(t * 16) * 24, t * 1.4, 0.85 * fadeOut);
    drawVfx(ctx, "slash", isNarrow ? viewCX : viewCX + 120, bandY + 150, isNarrow ? 380 : 520, -0.25, 0.5 * fadeOut);

    // Metallic gold top & bottom bevel rails
    const rail = ctx.createLinearGradient(0, bandY, 0, bandY + 8);
    rail.addColorStop(0, "#fef08a");
    rail.addColorStop(1, "#b45309");
    ctx.fillStyle = rail;
    ctx.fillRect(leftWorldX - 30, bandY, worldW + 60, 6);
    ctx.fillRect(leftWorldX - 30, bandY + bandH - 6, worldW + 60, 6);

    if (isNarrow) {
      // Compact vertical portrait stack so nothing ever clips on 360px/390px mobile!
      const pSz = Math.min(200, worldW * 0.44);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.shadowColor = winner.data.color;
        ctx.shadowBlur = 26;
        ctx.drawImage(img, viewCX - pSz * 0.5 + slideX * 0.4, bandY + 14, pSz, pSz);
        ctx.restore();
      }
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.92)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#fde047";
      ctx.font = "900 18px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${winner.data.emblem || "🩸"} ${winner.data.fatalityTag || winner.data.fatalityName}`, viewCX, bandY + pSz + 40, textMaxW);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 38px 'Cinzel', serif";
      ctx.fillText(winner.data.name.toUpperCase(), viewCX, bandY + pSz + 84, textMaxW);

      ctx.fillStyle = "#fecaca";
      ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(winner.data.superQuote, viewCX, bandY + pSz + 116, textMaxW);

      const rp = fitPanel(viewCX, 290, leftWorldX, worldW, 20);
      drawGlassPanel(ctx, rp.x, bandY + pSz + 130, rp.w, 38, 10, "rgba(24,14,28,0.92)", "rgba(8,5,12,0.96)", winner.data.color, 14);
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(winner.data.role.toUpperCase(), rp.cx, bandY + pSz + 154, rp.w - 18);
    } else {
      // Widescreen desktop / landscape layout
      const px = viewCX - 235 + slideX;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.shadowColor = winner.data.color;
        ctx.shadowBlur = 32;
        ctx.drawImage(img, px - 138, bandY + 22, 276, 276);
        ctx.restore();
      }

      const tx = viewCX + 175 - slideX * 0.35;
      const rightMaxW = Math.max(240, worldW * 0.46);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.font = "900 22px 'Plus Jakarta Sans', sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 10;
      ctx.fillText(`${winner.data.emblem || "🩸"} ${winner.data.fatalityTag || winner.data.fatalityName}`, tx, bandY + 84, rightMaxW);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 50px 'Cinzel', serif";
      ctx.fillText(winner.data.name.toUpperCase(), tx, bandY + 150, rightMaxW);

      ctx.fillStyle = "#fecaca";
      ctx.font = "800 21px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(winner.data.superQuote, tx, bandY + 198, rightMaxW);

      drawGlassPanel(ctx, tx - 165, bandY + 218, 330, 42, 10, "rgba(24,14,28,0.92)", "rgba(8,5,12,0.96)", winner.data.color, 14);
      ctx.fillStyle = "#fef08a";
      ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(winner.data.role.toUpperCase(), tx, bandY + 244, 310);
    }

    ctx.restore();
  }

  function drawLoserPanicCard(ctx, winner, loser, t, leftWorldX, topWorldY, worldW) {
    if (t < 1.75 || t > 5.05) return;
    const imgs = window.MENDOZA_CUTIN_IMGS || {};
    const img = imgs[loser.data.id];
    if (!img || !img.complete || !img.naturalWidth) return;

    const p = Math.min(1, (t - 1.75) / 0.25);
    const isNarrow = worldW < 760;
    const cardW = isNarrow ? 104 : 166;
    const cardH = isNarrow ? 114 : 180;
    const isRight = loser.x >= winner.x;
    const baseX = isRight
      ? Math.min(leftWorldX + worldW - cardW - (isNarrow ? 10 : 22), 1088)
      : Math.max(leftWorldX + (isNarrow ? 10 : 22), 26);
    // On narrow portrait screens, tuck panic card cleanly into the upper sky area above central Fatality panels!
    const baseY = isNarrow ? Math.max(topWorldY + 14, 16) : 128;
    const shakeX = Math.sin(t * 54) * (isNarrow ? 2.4 : 3.8);
    const shakeY = Math.cos(t * 46) * (isNarrow ? 1.8 : 2.6);

    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(baseX + shakeX, baseY + shakeY);

    drawGlassPanel(ctx, 0, 0, cardW, cardH, isNarrow ? 9 : 12, "rgba(69,10,10,0.95)", "rgba(18,4,8,0.97)", "#ef4444", isNarrow ? 12 : 18);

    ctx.save();
    drawRoundRect(ctx, 5, 5, cardW - 10, cardH - (isNarrow ? 30 : 42), 6);
    ctx.clip();
    ctx.filter = "contrast(1.22) saturate(1.3) sepia(0.24) hue-rotate(-18deg)";
    ctx.drawImage(img, 3, 2, cardW - 6, cardH - (isNarrow ? 26 : 36));
    ctx.restore();

    const footH = isNarrow ? 22 : 28;
    ctx.fillStyle = "#dc2626";
    drawRoundRect(ctx, 4, cardH - footH - 4, cardW - 8, footH, 5);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.font = `900 ${isNarrow ? 10 : 13}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(winner.data.panicText || "¡NOOO!", cardW * 0.5, cardH - (isNarrow ? 11 : 15), cardW - 12);
    ctx.restore();
  }

  const VICTIM_DRAMA = {
    whatsapp: "¡Otra nota de voz a las 5 a.m.!",
    house: "¡Me va a caer la casa encima!",
    chancla: "¡La chancla no, por favor!",
    lightning: "¡Ya voy a misa, lo prometo!",
    knee: "¡Mucha carne y pola, Carlos!",
    teleport: "¿Y el pan? ¡Se enfrió el café!",
    books: "¡Profe, súbame a 3.0!",
    salchipapa: "¡Me ahogo en salsa rosada!",
    calc: "¡Me ahogo en salsa rosada!",
    chorro: "¡Ese número no existe!",
    hearts: "¡Es demasiado tierna y zen!",
    ai: "¡Las máquinas no, Eduardo!",
    moto: "¡Quítense que viene en moto!",
    siuuu: "¡Qué golazo, por Dios!",
    avengers: "¡El escudo y el martillo!",
    santiago: "¿¡Dónde se metió?!",
    skates: "¡Espera, qué afán!"
  };

  const DAMAGE_DIAGNOSIS = {
    whatsapp: ["NOTA DE VOZ DE LAS 5:00 A.M.", "DIOS Y LA VIRGENCITA · BENDICIÓN 999%"],
    house: ["¡SE COMPRÓ CASA NUEVA!", "ESTO SOLO ME PASA A MÍ O AL CHAVO DEL 8"],
    chancla: ["IMPACTO DE CHANCLA SUPERSÓNICA", "TRAUMA DE INFANCIA · CRÍTICO 999%"],
    lightning: ["JUICIO FINAL EN LA SULTANA", "RAYO CELESTIAL · 10,000 VOLTIOS"],
    knee: ["ASADO + POLA → ÁCIDO ÚRICO 999", "«¡LA COSA ES MUY DIFÍCIL!» · 2 RODILLAS ROTAS"],
    teleport: ["«PREPAREN CAFÉ QUE LLEVO EL PAN»", "2 HORAS ESPERANDO · TINTO FRÍO + K.O."],
    books: ["NOTA FINAL: 0.0 · REPROBADO", "A RECUPERAR EN ENERO · SIN EXCUSA"],
    salchipapa: ["SALCHIPAPA SUPREMA CON TODAS LAS SALSAS", "SEPULTADO EN PAPAS, QUESO Y SALSA ROSADA"],
    calc: ["SALCHIPAPA SUPREMA CON TODAS LAS SALSAS", "SEPULTADO EN PAPAS, QUESO Y SALSA ROSADA"],
    chorro: ["CHORROCIENTOS MIL GOLPES", "APODO DE EDUARDO · DEMOSTRADO ∞"],
    hearts: ["PAZ ZEN Y TERNURA LETAL", "GANÓ SIN ESTRÉS · PURO CARIÑO 1000%"],
    ai: ["LAS MÁQUINAS DOMINARÁN EL MUNDO", "ERROR 404: RIVAL ELIMINADO POR LA IA"],
    moto: ["RUGIDO DE MOTO A 220 KM/H", "SEXTA A FONDO · LLAMAS EN EL ESCAPE"],
    siuuu: ["CHILENA AL ÁNGULO · ¡SIUUUUUU!", "ESTADIO EN LLAMAS · GOLAZO DE PORTUGAL"],
    avengers: ["¡VENGADORES, UNIDOS! · 120 CM", "ESCUDO DE VIBRANIUM + MARTILLO DE THOR"],
    santiago: ["ASALTO FANTASMA SILENCIOSO", "5 CORTES SOMBRA ANTES DE PARPADEAR"],
    skates: ["«¡VÁMONOS YA!» EN PATINES", "ATROPELLO CON AFÁN A 180 KM/H"]
  };

  function drawVictimDrama(ctx, loser, type, t, leftWorldX, worldW) {
    if (type === "teleport" && t < 5.05) return; // Nataly tiene su propia escena de aburrimiento
    const bx = loser.x;
    const by = loser.y - 255 + Math.sin(t * 9) * 5;
    // Orbiting dizzy stars / sweat drops around victim head
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = t * 5.2 + i * (Math.PI * 2 / 3);
      const sx = bx + Math.cos(a) * 44;
      const sy = loser.y - 208 + Math.sin(a) * 11;
      ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#38bdf8";
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(i % 2 === 0 ? "★" : "💧", sx, sy);
    }
    // Comic reaction speech bubble (clamped inside visible mobile viewport!)
    const txt = VICTIM_DRAMA[type] || "¡NO PUEDE SER!";
    ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
    const desiredW = Math.min(270, Math.max(150, ctx.measureText(txt).width + 28));
    const bp = fitPanel(bx, desiredW, leftWorldX, worldW, 10);
    drawGlassPanel(ctx, bp.x, by - 22, bp.w, 36, 12, "rgba(15,23,42,0.92)", "rgba(30,41,59,0.95)", "#f87171", 10);
    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, bp.cx, by - 4, bp.w - 16);
    ctx.restore();
  }

  function drawOverlay(ctx, leftWorldX, topWorldY, worldW, arenaH, floorY) {
    if (!active) return;
    const { t, winner, loser, type } = active;
    const midX = (type === "teleport" && t >= 1.6 && t < 5.05)
      ? (loser.x - winner.facing * 95)
      : (winner.x + loser.x) * 0.5;
    const viewCX = leftWorldX + worldW * 0.5;
    const titleX = worldW < 760 ? viewCX : midX;
    const maxTitleW = Math.max(220, worldW - 28);

    // Dramatic storm blackout over sunlit Melgar street!
    const dark = t < 9.1 ? Math.min(0.68, t * 0.8) : 0.74;
    ctx.save();
    ctx.fillStyle = type === "whatsapp" && t >= 1.6 && t < 6.8
      ? `rgba(26, 18, 5, ${dark * 0.88})`
      : (t >= 9.1 ? `rgba(54, 4, 10, ${dark})` : `rgba(8, 5, 16, ${dark})`);
    ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);

    // Impact opening flash (first 140ms!)
    if (t < 0.14) {
      ctx.fillStyle = `rgba(255, 245, 220, ${(1 - t / 0.14) * 0.75})`;
      ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);
    }

    // ================= ACT 1 (0.0s -> 1.6s): CINEMATIC SPLASH ART / HIGH-IMPACT CUT-IN =================
    if (t < 1.6) {
      drawWinnerCutIn(ctx, winner, t, midX, leftWorldX, topWorldY, worldW);
    }

    // ================= ACT 2 (1.6s -> 6.8s): TEXTURED, VOLUMETRIC, STORY-DRIVEN FATALITY SET-PIECES =================
    if (t >= 1.6 && t < 6.8) {
      const p = Math.min(1, (t - 1.6) / 5.0);
      // Ambient volumetric rays & ground dust haze for real cinematic depth
      drawGodRays(ctx, midX, 240, winner.data.color, t, 10, 560, 0.15);
      drawVfx(ctx, "dust", loser.x, floorY - 35, 320 + Math.sin(t * 4) * 20, 0, 0.28);
      drawLoserPanicCard(ctx, winner, loser, t, leftWorldX, topWorldY, worldW);
      drawVictimDrama(ctx, loser, type, t, leftWorldX, worldW);

      if (type === "whatsapp") {
        // SERGINA — NOTA DE VOZ DE LAS 5:00 A.M. (Real Animated WhatsApp Voice Note Waveform + Blessings!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 36px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.95)";
        ctx.shadowBlur = 14;
        ctx.fillText("05:00 A.M. · NOTA DE VOZ DE SERGINA", titleX, 162, maxTitleW);
        ctx.shadowBlur = 0;

        // Animated WhatsApp Voice Note Player Card (clamped to viewport!)
        const vp = fitPanel(titleX, 490, leftWorldX, worldW, 14);
        const vx = vp.x, vy = 186, vw = vp.w, vh = 96;
        drawGlassPanel(ctx, vx, vy, vw, vh, 18, "rgba(13, 148, 106, 0.96)", "rgba(6, 78, 59, 0.98)", "#4ade80", 24);
        ctx.save();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath(); ctx.arc(vx + 36, vy + 38, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#052e16";
        ctx.beginPath(); ctx.moveTo(vx + 31, vy + 30); ctx.lineTo(vx + 45, vy + 38); ctx.lineTo(vx + 31, vy + 46); ctx.closePath(); ctx.fill();
        const bars = Math.max(10, Math.floor((vw - 92) / 14));
        const prog = Math.min(1, (t - 1.6) / 4.2);
        for (let b = 0; b < bars; b++) {
          const bh = 8 + Math.abs(Math.sin(t * 9 + b * 0.7)) * 22;
          const bx = vx + 68 + b * 14;
          ctx.fillStyle = (b / bars) <= prog ? "#fde047" : "rgba(187, 247, 208, 0.45)";
          ctx.fillRect(bx, vy + 38 - bh * 0.5, 8, bh);
        }
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("🎤 «Buenos días, Dios y la Virgencita me los libre de todo mal...»", vx + 16, vy + 78, vw - 32);
        ctx.fillStyle = "#bbf7d0";
        ctx.font = "700 13px monospace";
        ctx.textAlign = "right";
        const sec = Math.min(7, Math.max(1, Math.floor((t - 1.6) * 1.4) + 1));
        ctx.fillText(`0:0${sec} · 5:00 a. m. ✓✓`, vx + vw - 14, vy + 22, vw * 0.45);
        ctx.restore();

        if (t >= 4.4) {
          const bp = Math.min(1, (t - 4.4) / 0.25);
          drawVfx(ctx, "lightning", loser.x, floorY - 260, 440, 0, 0.9 * bp, 0.85, 1.8);
          const V = window.MendozaVFX;
          if (V) {
            V.drawLightningBolt(ctx, loser.x, topWorldY, loser.x, floorY - 120, { color: "#4ade80", width: 6.5, displace: 46, seed: Math.floor(t * 28), branches: 4, alpha: bp });
            V.drawImpactBurst(ctx, loser.x, floorY - 120, ((t - 4.4) * 1.5) % 1, "#4ade80", 1.7, winner.facing);
            V.drawGroundDust(ctx, loser.x, floorY - 6, Math.min(1, (t - 4.4) / 0.8), 1.45);
          }
          drawVfx(ctx, "spark", loser.x, floorY - 120, 320, t * 5, 0.72 * bp);
        }
      } else if (type === "house" || type === "chancla") {
        // JULIETA — LA CASA NUEVA («¡Esto solo me pasa a mí o al Chavo del 8!»)
        const V = window.MendozaVFX;
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.font = "900 32px 'Cinzel', serif";
        ctx.shadowColor = "rgba(0,0,0,0.95)"; ctx.shadowBlur = 14;
        ctx.fillText("«¡ESTO SOLO ME PASA A MÍ O AL CHAVO DEL 8!»", titleX, 168, maxTitleW);
        ctx.restore();

        const dropP = Math.max(0, Math.min(1, (t - 2.6) / 1.8));
        const easeDrop = dropP * dropP * dropP;
        const hx = loser.x;
        const hy = -160 + (floorY - 145 - (-160)) * easeDrop;
        if (V && dropP > 0) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, hx, floorY - 140, "#fbbf24", 0.34 * dropP, t);
        }
        if (FX.casa.complete && FX.casa.naturalWidth) {
          ctx.save();
          ctx.translate(hx, hy);
          const wobble = dropP >= 1 ? Math.sin((t - 4.4) * 32) * 0.04 * Math.max(0, 1 - (t - 4.4)) : 0;
          ctx.rotate(wobble);
          ctx.drawImage(FX.casa, -160, -180, 320, 360);
          ctx.restore();
        }
        if (t >= 4.4) {
          if (V) {
            V.drawImpactBurst(ctx, hx, floorY - 60, Math.min(0.99, (t - 4.4) / 0.7), "#fbbf24", 2.0, 1);
            V.drawGroundDust(ctx, hx, floorY - 6, Math.min(1, (t - 4.4) / 0.9), 1.9);
          }
          drawVfx(ctx, "spark", hx, floorY - 90, 340, t * 4, 0.8);
        }
      } else if (type === "ai") {
        // EDUARDO — LAS MÁQUINAS DOMINARÁN EL MUNDO (Orbital AI Core + Sleek Holo HUD + Fractal Plasma!)
        const V = window.MendozaVFX;
        const viewH = arenaH - topWorldY;
        if (V) V.drawSpeedLines(ctx, worldW, viewH, loser.x, floorY - 150, "#38bdf8", 0.32, t);
        const coreX = winner.x + winner.facing * 68;
        const coreY = winner.y - 275 + Math.sin(t * 5) * 6;
        if (FX.aiCore.complete && FX.aiCore.naturalWidth) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.translate(coreX, coreY);
          ctx.rotate(t * 1.8);
          const cs = 155 + Math.sin(t * 10) * 10;
          ctx.drawImage(FX.aiCore, -cs / 2, -cs / 2, cs, cs);
          ctx.restore();
        }
        if (V) {
          const holoLines = [
            { text: "PROBABILIDAD HUMANA DE GANAR: 0.00%", color: "#fde047", font: "700 22px 'Teko', sans-serif" },
            t >= 3.6
              ? { text: "> DOMINIO IA ACTIVADO: DELETE RIVAL.EXE", color: "#f87171", font: "700 22px 'Teko', sans-serif" }
              : { text: "CONECTANDO RED NEURONAL EN LA SULTANA...", color: "#bae6fd", font: "700 20px 'Teko', sans-serif" }
          ];
          const hp = fitPanel(titleX, 520, leftWorldX, worldW, 14);
          V.drawHoloPanel(ctx, hp.x, 148, hp.w, 98, "#38bdf8", "LAS MÁQUINAS DOMINARÁN EL MUNDO", holoLines, t);
        }
        if (V && t >= 2.2) {
          const s = Math.floor(t * 24);
          V.drawLightningBolt(ctx, coreX, coreY, loser.x, floorY - 155, { color: "#38bdf8", width: 3.4, displace: 38, seed: s, branches: 2, alpha: 0.85 });
        }
        if (t >= 5.2) {
          const bp = Math.min(1, (t - 5.2) / 0.2);
          if (V) {
            const s = Math.floor(t * 30);
            V.drawLightningBolt(ctx, loser.x - 18, topWorldY, loser.x, floorY - 120, { color: "#38bdf8", width: 7.5, displace: 55, seed: s, branches: 4, alpha: bp });
            V.drawLightningBolt(ctx, loser.x + 22, topWorldY, loser.x, floorY - 110, { color: "#facc15", width: 4.5, displace: 42, seed: s + 19, branches: 3, alpha: bp * 0.9 });
            V.drawImpactBurst(ctx, loser.x, floorY - 120, ((t - 5.2) * 1.4) % 1, "#38bdf8", 1.75, winner.facing);
            V.drawGroundDust(ctx, loser.x, floorY - 6, Math.min(1, (t - 5.2) / 0.9), 1.5);
            V.drawChromaticOverlay(ctx, worldW, viewH, 0.55 * bp, "rgba(14, 165, 233, 0.35)", leftWorldX, topWorldY);
          }
          drawVfx(ctx, "spark", loser.x, floorY - 120, 320, t * 7, 0.78 * bp);
        }
      } else if (type === "lightning") {
        // SANDRA — JUICIO FINAL EN LA SULTANA (3 Live Fractal Heavenly Thunderbolts!)
        const V = window.MendozaVFX;
        if (V) V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 150, "#c084fc", 0.3, t);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 36px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.95)";
        ctx.shadowBlur = 14;
        ctx.fillText("¡JUICIO FINAL EN LA SULTANA!", titleX, 174, maxTitleW);
        ctx.shadowBlur = 0;
        drawVfx(ctx, "block", winner.x, winner.y - 255, 145, t * 3, 0.8);
        for (let b = -1; b <= 1; b++) {
          const startT = 2.2 + (b + 1) * 1.2;
          if (t < startT) continue;
          const bx = loser.x + b * 68;
          const age = t - startT;
          if (V) {
            V.drawLightningBolt(ctx, bx + b * 24, topWorldY, bx, floorY - 25, {
              color: b === 0 ? "#fde047" : "#c084fc",
              width: b === 0 ? 7.0 : 5.2,
              displace: 52,
              seed: Math.floor(t * 28) + b * 17,
              branches: 4,
              alpha: Math.max(0.25, 1 - age * 0.3)
            });
            V.drawImpactBurst(ctx, bx, floorY - 30, Math.min(0.98, age * 1.4), "#fde047", 1.35, b);
            V.drawGroundDust(ctx, bx, floorY - 4, Math.min(1, age * 1.1), 1.2);
          }
        }
      } else if (type === "knee") {
        // CARLOS — PARRILLA DE ÁCIDO ÚRICO (BBQ Steak + Beer + Rising Uric Acid Meter + «¡La cosa es muy difícil!»)
        const V = window.MendozaVFX;
        const uricP = Math.min(1, (t - 1.6) / 3.0);
        const uricVal = Math.round(6 + uricP * 993);
        if (FX.asado.complete && FX.asado.naturalWidth) {
          const ay = 345 + Math.sin(t * 6) * 8;
          drawVfx(ctx, "fire", midX, ay + 20, 260, t * 3, 0.65);
          ctx.drawImage(FX.asado, midX - 145, ay - 92, 290, 184);
        }
        const kp = fitPanel(titleX, 440, leftWorldX, worldW, 14);
        drawGlassPanel(ctx, kp.x, 148, kp.w, 82, 14, "rgba(45, 12, 8, 0.95)", "rgba(18, 4, 4, 0.98)", "#ef4444", 20);
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.font = "900 18px 'Cinzel', serif";
        ctx.fillText(`🥩 ASADO + POLA · ÁCIDO ÚRICO: ${uricVal} mg/dL`, kp.cx, 174, kp.w - 22);
        const barW = kp.w - 48;
        const barX = kp.cx - barW * 0.5;
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(barX, 188, barW, 16);
        const mg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        mg.addColorStop(0, "#f59e0b"); mg.addColorStop(1, "#dc2626");
        ctx.fillStyle = mg;
        ctx.fillRect(barX, 188, barW * uricP, 16);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "800 13px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("«¡LA COSA ES MUY DIFÍCIL!» · RODILLAS AL ROJO VIVO 🔥", kp.cx, 220, kp.w - 22);
        ctx.restore();
        if (t >= 4.6) {
          const rx = winner.x + (loser.x - winner.facing * 75 - winner.x) * Math.min(1, (t - 4.6) / 0.8);
          if (V) {
            V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, rx, floorY - 125, "#f97316", 0.4, t);
            V.drawImpactBurst(ctx, rx, floorY - 125, ((t - 4.6) * 2.1) % 1, "#f97316", 1.6, winner.facing);
            V.drawGroundDust(ctx, rx - winner.facing * 45, floorY - 6, ((t - 4.6) * 1.6) % 1, 1.4);
          }
          drawVfx(ctx, "fire", rx, floorY - 125, 250 + Math.sin(t * 20) * 24, t * 5, 0.85);
        }
      } else if (type === "teleport") {
        // NATALY — TARDE COMO SIEMPRE (Rival gets bored waiting 2 hours with ZzZ & cobwebs, then Nataly arrives like a meteor!)
        const V = window.MendozaVFX;
        const clockX = titleX, clockY = 236;
        if (t < 5.05) {
          // Spinning golden clock + "2 HORAS DESPUÉS..." + Nataly's classic WhatsApp excuse!
          drawVfx(ctx, "block", clockX, clockY, 175, t * 1.4, 0.42);
          drawGlassPanel(ctx, clockX - 62, clockY - 62, 124, 124, 62, "rgba(38,14,32,0.96)", "rgba(12,4,14,0.98)", "#fbbf24", 20);
          ctx.save();
          ctx.translate(clockX, clockY);
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 10 - Math.PI / 2) * 42, Math.sin(t * 10 - Math.PI / 2) * 42); ctx.stroke();
          ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 2.1 - Math.PI / 2) * 28, Math.sin(t * 2.1 - Math.PI / 2) * 28); ctx.stroke();
          ctx.restore();

          // WhatsApp excuse card from Nataly (clamped to viewport!)
          if (t >= 2.0) {
            const np = fitPanel(clockX, 470, leftWorldX, worldW, 14);
            drawGlassPanel(ctx, np.x, 312, np.w, 52, 12, "rgba(6,78,59,0.95)", "rgba(4,47,46,0.97)", "#34d399", 16);
            ctx.textAlign = "center";
            ctx.fillStyle = "#ecfdf5";
            ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
            ctx.fillText(t < 3.5 ? "💬 Nataly: «Preparen café que yo llevo el pan!»" : "⏳ 2 HORAS DESPUÉS... ¡SE ENFRIÓ EL TINTO! ☕", np.cx, 344, np.w - 22);
          }

          // Bored opponent animations: floating ZzZ, yawning bubble & cobweb lines!
          const zOff = (t * 24) % 28;
          ctx.save();
          ctx.textAlign = "center";
          ctx.fillStyle = "#fef08a";
          ctx.font = "900 21px 'Plus Jakarta Sans', sans-serif";
          ctx.shadowColor = "rgba(0,0,0,0.95)"; ctx.shadowBlur = 8;
          const zx = Math.max(leftWorldX + 110, Math.min(leftWorldX + worldW - 110, loser.x));
          ctx.fillText(t < 3.2 ? "☕ ¿Y el pan, Nataly?..." : "💤 ZzZ... café helado...", zx, loser.y - 205 - zOff * 0.35, maxTitleW);
          ctx.shadowBlur = 0;
          if (t >= 3.2) {
            ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
            ctx.lineWidth = 1.6;
            const wx = loser.x + 28, wy = loser.y - 165;
            for (let k = 0; k < 5; k++) {
              const a = -0.9 + k * 0.45;
              ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * 46, wy + Math.sin(a) * 46); ctx.stroke();
            }
            ctx.beginPath(); ctx.arc(wx, wy, 20, -0.9, 0.9); ctx.stroke();
            ctx.beginPath(); ctx.arc(wx, wy, 36, -0.9, 0.9); ctx.stroke();
          }
          ctx.restore();
        } else {
          // METEOR ARRIVAL! Nataly teleports in with bread bag & crimson blade storm!
          const sp = Math.min(0.99, (t - 5.05) / 0.85);
          ctx.save();
          ctx.textAlign = "center";
          ctx.fillStyle = "#fef08a";
          ctx.font = "900 42px 'Cinzel', serif";
          ctx.shadowColor = "#e11d48"; ctx.shadowBlur = 18;
          ctx.fillText("¡YA LLEGUÉ CON EL PAN! 🥖⚡", titleX, 184, maxTitleW);
          ctx.restore();
          if (V) {
            V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, loser.y - 150, "#f43f5e", 0.45, t);
            V.drawSweepingSlash(ctx, loser.x, loser.y - 165, 185, -2.5, 0.9, sp, "#f43f5e", "#fef08a", 36);
            V.drawSweepingSlash(ctx, loser.x, loser.y - 135, 175, 2.5, -0.7, Math.max(0, sp - 0.16), "#ef4444", "#ffffff", 30);
            V.drawImpactBurst(ctx, loser.x, loser.y - 150, sp, "#f43f5e", 1.75, winner.facing);
          }
        }
      } else if (type === "books") {
        // CAMILA (PROFE) — RECUPERACIÓN EN ENERO (3D Glass Board + Explosive 0.0 Stamp!)
        const V = window.MendozaVFX;
        const bp = fitPanel(titleX, 460, leftWorldX, worldW, 14);
        const bx = bp.x, by = 148, bw = bp.w, bh = 205;
        drawGlassPanel(ctx, bx, by, bw, bh, 14, "rgba(14, 62, 46, 0.96)", "rgba(6, 30, 22, 0.98)", "#d97706", 26);
        ctx.textAlign = "center";
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "800 22px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("EXAMEN FINAL · MENDOZA KOMBAT", bp.cx, by + 44, bw - 24);
        ctx.fillStyle = "#fde047";
        ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("Alumno: " + loser.data.name + "  ·  Estado: PERDIDO", bp.cx, by + 78, bw - 24);
        if (t >= 4.2) {
          ctx.fillStyle = "#ef4444";
          ctx.font = "900 44px 'Cinzel', serif";
          ctx.fillText("REPROBADO · 0.0", bp.cx, by + 154, bw - 24);
          if (V && t < 5.1) V.drawImpactBurst(ctx, bp.cx, by + 144, (t - 4.2) / 0.9, "#ef4444", 1.7, 1);
        }
      } else if (type === "salchipapa" || type === "calc") {
        // DANIA — SALCHIPAPA SUPREMA CON TODAS LAS SALSAS (Raining AAA Salchipapa Platters!)
        const V = window.MendozaVFX;
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.font = "900 36px 'Cinzel', serif";
        ctx.shadowColor = "#ea580c"; ctx.shadowBlur = 16;
        ctx.fillText("🍟 SALCHIPAPA SUPREMA · TODAS LAS SALSAS", titleX, 170, maxTitleW);
        ctx.restore();
        for (let i = 0; i < 3; i++) {
          const st = 2.0 + i * 1.0;
          if (t < st) continue;
          const dp = Math.min(1, (t - st) / 1.1);
          const sx = loser.x + (i - 1) * 75;
          const sy = 40 + (floorY - 125 - 40) * (dp * dp);
          if (FX.salchipapa.complete && FX.salchipapa.naturalWidth) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(Math.sin(t * 4 + i) * 0.14);
            ctx.drawImage(FX.salchipapa, -120, -78, 240, 156);
            ctx.restore();
          }
          if (dp >= 0.92 && V) {
            V.drawImpactBurst(ctx, sx, floorY - 110, Math.min(0.99, (t - st - 1.0) * 1.5), "#fb7185", 1.5, 1);
            V.drawGroundDust(ctx, sx, floorY - 6, Math.min(1, (t - st - 1.0)), 1.4);
          }
        }
      } else if (type === "chorro") {
        // CHORROCIENTOSMIL — SÍ ES UN NÚMERO REAL (Live Fractal Plasma ∞ + Speed Lines!)
        const V = window.MendozaVFX;
        if (V) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, midX, 260, "#facc15", 0.35, t);
          V.drawLightningBolt(ctx, midX - 180, 265, midX + 180, 265, { color: "#facc15", width: 4.5, displace: 36, seed: Math.floor(t * 24), branches: 3, alpha: 0.9 });
        }
        drawVfx(ctx, "block", midX, 265, 300 + Math.sin(t * 10) * 24, t * 2, 0.78);
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.font = "900 40px 'Cinzel', serif";
        ctx.shadowColor = "#ea580c";
        ctx.shadowBlur = 18;
        ctx.fillText("2 + 2 = CHORROCIENTOS MIL", titleX, 174, maxTitleW);
        ctx.font = "900 112px 'Cinzel', serif";
        ctx.fillText("∞", titleX, 300);
        ctx.shadowBlur = 0;
      } else if (type === "avengers" || type === "bunuelo") {
        // MARTÍN — ¡VENGADORES, UNIDOS! (Captain Shield + Thor Hammer Lightning Storm!)
        const V = window.MendozaVFX;
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.shadowColor = "#2563eb"; ctx.shadowBlur = 18;
        ctx.fillText("🛡️ ¡VENGADORES, UNIDOS! ⚡", titleX, 174, maxTitleW);
        ctx.restore();
        const mp = Math.min(1, p * 1.15);
        const bx = winner.x + (loser.x - winner.x) * Math.min(1, mp * 1.25);
        const by = floorY - 170 - Math.sin(mp * Math.PI * 2) * 55;
        if (V) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 155, "#38bdf8", 0.36, t);
          V.drawLightningBolt(ctx, bx, topWorldY, bx, by, { color: "#38bdf8", width: 5, displace: 42, seed: Math.floor(t * 26), branches: 3, alpha: 0.9 });
        }
        if (FX.shield.complete && FX.shield.naturalWidth) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(t * 9);
          ctx.drawImage(FX.shield, -110, -118, 220, 236);
          ctx.restore();
        }
        if (mp > 0.72 && V) {
          V.drawImpactBurst(ctx, loser.x, floorY - 155, ((t - 4.8) * 1.6) % 1, "#38bdf8", 1.85, 1);
          V.drawGroundDust(ctx, loser.x, floorY - 6, Math.min(1, (mp - 0.72) / 0.28), 1.6);
        }
      } else if (type === "moto") {
        // EMILY — RUGIDO DE MOTO · PISTA LIBRE (Purple Sportbike Blazing Past at 220 km/h!)
        const V = window.MendozaVFX;
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#e9d5ff";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.shadowColor = "#9333ea"; ctx.shadowBlur = 18;
        ctx.fillText("🏍️ RUGIDO DE MOTO · 220 KM/H 🔥", titleX, 174, maxTitleW);
        ctx.restore();
        const mp = Math.min(1, Math.max(0, (t - 2.2) / 2.6));
        const startX = winner.facing === 1 ? leftWorldX - 240 : leftWorldX + worldW + 240;
        const endX = winner.facing === 1 ? loser.x + 280 : loser.x - 280;
        const mx = startX + (endX - startX) * mp;
        const my = floorY - 110;
        if (V) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 140, "#a855f7", 0.44, t);
          V.drawGroundDust(ctx, mx - winner.facing * 120, floorY - 6, (t * 2.2) % 1, 1.6);
        }
        drawVfx(ctx, "fire", mx - winner.facing * 145, my + 8, 220, t * 5, 0.85);
        if (FX.moto.complete && FX.moto.naturalWidth) {
          ctx.save();
          ctx.translate(mx, my);
          if (winner.facing === -1) ctx.scale(-1, 1);
          ctx.drawImage(FX.moto, -185, -95, 370, 190);
          ctx.restore();
        }
        if (t >= 4.2 && V) {
          V.drawImpactBurst(ctx, loser.x, floorY - 135, ((t - 4.2) * 1.6) % 1, "#a855f7", 1.9, winner.facing);
        }
      } else if (type === "siuuu" || type === "volt") {
        // EMMANUEL — GOLAZO ¡SIUUUUUU! (Stadium Floodlights + Blazing CR7 Shot + ¡SIUUU!)
        const V = window.MendozaVFX;
        if (V) {
          const s = Math.floor(t * 26);
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 155, "#22d3ee", 0.4, t);
          V.drawLightningBolt(ctx, winner.x + winner.facing * 50, winner.y - 140, loser.x, floorY - 155, { color: "#22d3ee", width: 5.5, displace: 44, seed: s, branches: 4, alpha: 0.92 });
          V.drawImpactBurst(ctx, loser.x, floorY - 155, (t * 2.1) % 1, "#fde047", 1.7, winner.facing);
        }
        // Blazing golden soccer ball flying into rival!
        const bp = Math.min(1, Math.max(0, (t - 2.6) / 1.8));
        const bx = winner.x + (loser.x - winner.x) * bp;
        const by = floorY - 165 - Math.sin(bp * Math.PI) * 95;
        drawVfx(ctx, "fire", bx, by, 210, t * 6, 0.85);
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "900 54px sans-serif";
        ctx.fillText("⚽", bx, by + 16);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 52px 'Cinzel', serif";
        ctx.shadowColor = "#0284c7"; ctx.shadowBlur = 22;
        ctx.fillText(t >= 4.4 ? "⚽ ¡SIUUUUUUUUU! 🔥" : "🇵🇹 ¡CHILENA AL ÁNGULO!", titleX, 182, maxTitleW);
        ctx.restore();
      } else if (type === "santiago") {
        // SAMUEL — ASALTO FANTASMA (Rapid Multi-Angle Sweeping Emerald Blade Storm!)
        const V = window.MendozaVFX;
        for (let i = 0; i < 5; i++) {
          const st = 2.2 + i * 0.75;
          if (t < st) continue;
          const sp = Math.min(0.99, (t - st) / 0.65);
          if (V) {
            V.drawSweepingSlash(ctx, loser.x + (i % 2 ? 24 : -24), floorY - 155 + (i - 2) * 22, 175, -2.4 + i * 0.5, 0.9 + i * 0.4, sp, "#10b981", "#fef08a", 30);
          }
        }
        if (V) V.drawGroundDust(ctx, loser.x, floorY - 6, (t * 1.2) % 1, 1.3);
      } else if (type === "hearts") {
        // CAMILA «WAYA» — TERNURA LETAL · PAZ ZEN (Calm Golden Hearts + Zero Stress!)
        const V = window.MendozaVFX;
        if (V) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 155, "#fbbf24", 0.28, t);
          V.drawImpactBurst(ctx, loser.x, floorY - 155, (t * 1.6) % 1, "#fbbf24", 1.5, winner.facing);
        }
        ctx.save();
        ctx.textAlign = "center";
        for (let i = 0; i < 8; i++) {
          const a = t * 2.6 + i * (Math.PI / 4);
          const rad = 170 * (1 - p * 0.5);
          ctx.font = "900 34px sans-serif";
          ctx.fillStyle = i % 2 ? "#fde047" : "#fb7185";
          ctx.fillText("💛", loser.x + Math.cos(a) * rad, floorY - 150 + Math.sin(a) * rad * 0.55);
        }
        ctx.fillStyle = "#fde047";
        ctx.font = "900 34px 'Cinzel', serif";
        ctx.shadowColor = "#b45309"; ctx.shadowBlur = 14;
        ctx.fillText("✨ PAZ ZEN · SIN ESTRÉS · CON CARIÑO ✨", titleX, 174, maxTitleW);
        ctx.restore();
      } else {
        // SAMANTHA — ¡VÁMONOS YA! EN PATINES (Neon Pink Turbo Slalom at 200 km/h!)
        const V = window.MendozaVFX;
        if (V) {
          V.drawSpeedLines(ctx, worldW, arenaH - topWorldY, loser.x, floorY - 155, "#ec4899", 0.42, t);
          V.drawSweepingSlash(ctx, loser.x, floorY - 155, 175, t * 5, t * 5 + 2.9, 0.55, "#ec4899", "#fde047", 28);
          V.drawImpactBurst(ctx, loser.x, floorY - 155, (t * 2.1) % 1, "#ec4899", 1.55, winner.facing);
          V.drawGroundDust(ctx, loser.x, floorY - 6, (t * 1.8) % 1, 1.4);
        }
        drawVfx(ctx, "block", loser.x, floorY - 155, 280 + Math.sin(t * 12) * 22, t * 2.5, 0.72);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.95)";
        ctx.shadowBlur = 12;
        ctx.fillText("🛼 ¡VÁMONOS YA! · TENGO AFÁN · 200 KM/H", titleX, 174, maxTitleW);
        ctx.shadowBlur = 0;
      }
      // Subtle rising embers throughout Act 2 (true viewport coordinates!)
      if (window.MendozaVFX) window.MendozaVFX.drawEmbers(ctx, worldW, arenaH - topWorldY, t, winner.data.color || "#fb923c", 22, 0.65, leftWorldX, topWorldY);
    }

    // ================= ACT 3 (6.8s -> 9.1s): SLOW-MOTION (0.18x) X-RAY + CINEMATIC DAMAGE DRAMATIZATION =================
    if (t >= 6.8 && t < 9.1) {
      const V = window.MendozaVFX;
      const viewH = arenaH - topWorldY;
      const xp = Math.min(1, (t - 6.8) / 2.3);
      // Crisp white-blue X-Ray flash
      if (xp < 0.14) {
        ctx.fillStyle = `rgba(220, 240, 255, ${(1 - xp / 0.14) * 0.78})`;
        ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, viewH + 120);
      }
      const xSize = 335 + Math.sin(xp * Math.PI) * 36;
      if (FX.xray.complete && FX.xray.naturalWidth) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(1, xp * 4) * (1 - Math.max(0, (xp - 0.78) / 0.22));
        ctx.drawImage(FX.xray, loser.x - xSize * 0.5, loser.y - xSize * 0.96, xSize, xSize);
        ctx.restore();
      }
      // Real branching X-Ray bone fracture web + fractal lightning + RGB chromatic lens split
      if (V) {
        V.drawXRayFracture(ctx, loser.x, loser.y - 165, xp, "#38bdf8");
        V.drawLightningBolt(ctx, loser.x - 130, loser.y - 245, loser.x + 130, loser.y - 95, { color: "#38bdf8", width: 3.2, displace: 28, seed: Math.floor(t * 20), branches: 2, alpha: 0.72 * (1 - xp * 0.4) });
        V.drawChromaticOverlay(ctx, worldW, viewH, 0.72 * (1 - xp * 0.35), "rgba(15, 23, 42, 0.58)", leftWorldX, topWorldY);
      }
      // Carlos comedic second knee X-Ray crack!
      if (type === "knee" && t >= 7.8 && FX.xray.complete && FX.xray.naturalWidth) {
        if (V) V.drawXRayFracture(ctx, winner.x, winner.y - 95, Math.min(1, (t - 7.8) / 0.8), "#fde047");
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.88;
        ctx.drawImage(FX.xray, winner.x - 105, winner.y - 210, 210, 210);
        ctx.restore();
      }
      // CINEMATIC DAMAGE DRAMATIZATION REPORT CARD (centered & clamped to visible mobile viewport!)
      if (t >= 7.15) {
        const dp = Math.min(1, (t - 7.15) / 0.25);
        const diag = DAMAGE_DIAGNOSIS[type] || ["IMPACTO FATAL CRÍTICO", "DAÑO TOTAL 999% · K.O. DEFINITIVO"];
        const card = fitPanel(viewCX, 490, leftWorldX, worldW, 14);
        const ph = 86;
        const py = Math.max(topWorldY + 86, 178) - (1 - dp) * 18;
        ctx.save();
        ctx.globalAlpha = dp;
        drawGlassPanel(ctx, card.x, py, card.w, ph, 14, "rgba(32, 6, 12, 0.95)", "rgba(12, 4, 8, 0.97)", "#ef4444", 22);
        ctx.textAlign = "center";
        ctx.fillStyle = "#fca5a5";
        ctx.font = "900 13px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText("🩻 DIAGNÓSTICO DE DAÑO · IMPACTO CRÍTICO", card.cx, py + 23, card.w - 22);
        ctx.fillStyle = "#fde047";
        ctx.font = "900 21px 'Cinzel', serif";
        ctx.fillText(diag[0], card.cx, py + 49, card.w - 22);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(diag[1], card.cx, py + 72, card.w - 22);
        ctx.restore();
      }
    }

    // ================= ACT 4 (9.1s -> 11.4s): DYNAMIC CRIMSON BLADE SLASH + RISING EMBERS + CONCRETE DUST =================
    if (t >= 9.1) {
      const V = window.MendozaVFX;
      const viewH = arenaH - topWorldY;
      const sp = Math.min(0.99, (t - 9.1) / 0.65);
      const fade = 1 - Math.max(0, (t - 10.5) / 0.9);
      if (V) {
        if (sp < 0.98) {
          V.drawSweepingSlash(ctx, midX, 345, 285, -2.35, 0.75, sp, "#dc2626", "#fef08a", 42);
          V.drawSweepingSlash(ctx, midX, 355, 255, 2.55, -0.55, Math.max(0, sp - 0.14), "#991b1b", "#fca5a5", 30);
        }
        V.drawGroundDust(ctx, loser.x, floorY - 6, Math.min(1, (t - 9.1) / 1.1), 1.55);
        V.drawEmbers(ctx, worldW, viewH, t, "#ef4444", 34, 0.85 * fade, leftWorldX, topWorldY);
        V.drawChromaticOverlay(ctx, worldW, viewH, 0.65 * fade, "rgba(69, 10, 10, 0.62)", leftWorldX, topWorldY);
      }
    }

    ctx.restore();
  }

  function isActive() { return !!active; }
  function getTimeScale() {
    if (!active) return 1;
    return (active.t >= 6.8 && active.t < 9.1) ? 0.18 : 1;
  }

  window.MendozaFatalities = { start, stop, update, drawOverlay, getCameraOverride, isActive, getTimeScale, FX };
})();
