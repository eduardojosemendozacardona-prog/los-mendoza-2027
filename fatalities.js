// MENDOZA KOMBAT — 4-Act Cinematic Mortal Kombat Fatality Director (Zero Emojis!)
// Act 1 (0.0–0.95s): Cinema letterbox bars + storm blackout + zoom onto victor + quote
// Act 2 (0.95–2.45s): Bespoke 15-character choreography with painted props & custom canvas VFX
// Act 3 (2.45–3.65s): Slow-motion (0.2x) + MK11 X-Ray Skeleton Fracture Flash + bone crunch
// Act 4 (3.65–5.10s): High-contrast crimson Freeze-Frame + carved blood-metal FATALITY stamp!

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

  let active = null; // current cinematic state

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
    // Position fighters cleanly for cinematic framing
    const centerX = 640;
    winner.x = centerX - winner.facing * 170;
    loser.x = centerX + winner.facing * 170;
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
      duration: 5.15,
      xrayFired: false,
      stampFired: false,
      waFired: false,
      kneeFired: false,
      callbacks: callbacks || {},
      // Pre-seeded props for smooth deterministic choreography
      waCards: [
        { txt: "Buenos días mijo, Dios lo bendiga", time: "5:00 a. m.", dx: -95, delay: 0.98 },
        { txt: "Amén · Que la Virgen lo cubra", time: "5:01 a. m.", dx: 85, delay: 1.18 },
        { txt: "No salga sin saco que hace frío", time: "5:02 a. m.", dx: -40, delay: 1.38 },
        { txt: "Bendiciones en este nuevo día", time: "5:03 a. m.", dx: 60, delay: 1.56 },
        { txt: "999+ MENSAJES SIN LEER", time: "5:04 a. m.", dx: 0, delay: 1.76, gold: true }
      ]
    };

    const sfx = window.KombatSound;
    if (sfx) {
      sfx.stopMusic();
      sfx.fatality(winner.data.fatalityName);
    }

    // Show cinema letterbox bars cleanly via CSS transition
    const barTop = document.getElementById("cineBarTop");
    const barBot = document.getElementById("cineBarBot");
    if (barTop && barBot) {
      barTop.classList.add("show");
      barBot.classList.add("show");
    }

    // Show Fatality title banner during Acts 1–3
    const sub = document.getElementById("fatalitySub");
    if (sub) {
      sub.textContent = `«${winner.data.fatalityName}»`;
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

  function update(dt) {
    if (!active) return false;
    active.t += dt;
    const { t, winner, loser, type, callbacks } = active;
    const sfx = window.KombatSound;

    // Act 2 trigger: Sergina WhatsApp toast
    if (type === "whatsapp" && !active.waFired && t >= 1.0) {
      active.waFired = true;
      if (callbacks.showWaToast) callbacks.showWaToast();
    }

    // Act 3 trigger (2.45s): MK11 X-Ray Skeleton Fracture + Slow-Motion Impact!
    if (!active.xrayFired && t >= 2.45) {
      active.xrayFired = true;
      loser.hp = 0;
      loser.state = "hurt";
      if (sfx) sfx.xrayCrack();
      if (callbacks.shake) callbacks.shake(0.55);
      if (callbacks.spawnSparks) {
        callbacks.spawnSparks(loser.x, loser.y - 140, "#dc2626", 46, 520, winner.facing);
        callbacks.spawnSparks(loser.x, loser.y - 140, "#fde047", 28, 420, 0);
      }
    }

    // Carlos comedic second knee crack at 3.05s!
    if (type === "knee" && !active.kneeFired && t >= 3.05) {
      active.kneeFired = true;
      if (sfx) sfx.punch();
      if (callbacks.addFloater) callbacks.addFloater(winner.x, winner.y - 245, "¡AY MIS RODILLAS!", "#7dd3fc", 30);
    }

    // Transition loser to KO tumble after X-Ray at 3.25s
    if (t >= 3.25 && loser.state !== "ko") {
      loser.state = "ko";
      winner.state = "win";
      if (callbacks.spawnFirework) {
        callbacks.spawnFirework();
        callbacks.spawnFirework();
      }
    }

    // Act 4 trigger (3.65s): Hide bottom subtitle, slam Blood-Metal FATALITY Stamp!
    if (!active.stampFired && t >= 3.65) {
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

  // Camera zoom & focus override for dramatic MK11 framing
  function getCameraOverride() {
    if (!active) return null;
    const { t, winner, loser } = active;
    if (t < 0.95) {
      const p = Math.min(1, t / 0.65);
      return { zoomMul: 1 + 0.24 * p, focusX: winner.x };
    }
    if (t < 2.45) {
      const p = (t - 0.95) / 1.5;
      return { zoomMul: 1.18, focusX: winner.x + (loser.x - winner.x) * Math.min(1, p * 1.15) };
    }
    if (t < 3.65) {
      return { zoomMul: 1.34, focusX: loser.x };
    }
    return { zoomMul: 1.12, focusX: (winner.x + loser.x) * 0.5 };
  }

  // Draw bespoke 15-character cinematic layer + X-Ray Skeleton + Crimson Freeze-Frame
  function drawOverlay(ctx, leftWorldX, topWorldY, worldW, arenaH, floorY) {
    if (!active) return;
    const { t, winner, loser, type } = active;

    const dark = t < 3.65 ? Math.min(0.62, t * 0.9) : 0.72;
    ctx.save();
    ctx.fillStyle = type === "whatsapp" && t >= 0.95 && t < 2.5
      ? `rgba(28, 18, 6, ${dark * 0.85})`
      : (t >= 3.65 ? `rgba(52, 4, 10, ${dark})` : `rgba(8, 4, 14, ${dark})`);
    ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);

    // ================= ACT 2: BESPOKE 15-CHARACTER CHOREOGRAPHY (0.90s -> 2.45s) =================
    if (t >= 0.9 && t < 2.46) {
      const p = Math.min(1, (t - 0.9) / 1.55);

      if (type === "whatsapp") {
        // SERGINA — CADENA DE LAS 5:00 A.M. (Stacked WhatsApp Chat Avalanche!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 38px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("05:00 A.M. · BENDICIONES", loser.x, 225);
        active.waCards.forEach((card, idx) => {
          if (t < card.delay) return;
          const cp = Math.min(1, (t - card.delay) / 0.36);
          const targetY = floorY - 56 - idx * 58;
          const cy = 240 + cp * (targetY - 240);
          const cx = loser.x + card.dx * 0.45;
          ctx.save();
          ctx.fillStyle = card.gold ? "rgba(180, 83, 9, 0.96)" : "rgba(7, 94, 84, 0.96)";
          ctx.strokeStyle = card.gold ? "#fde047" : "#25d366";
          ctx.lineWidth = 2.5;
          drawRoundRect(ctx, cx - 155, cy - 23, 310, 46, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "800 14.5px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(card.txt, cx - 140, cy - 2);
          ctx.fillStyle = "#86efac";
          ctx.font = "700 11px sans-serif";
          ctx.fillText(`Sergina · ${card.time} ✓✓`, cx - 140, cy + 14);
          ctx.restore();
        });
        if (t >= 2.15) {
          ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
          ctx.fillRect(loser.x - 85, -80, 170, floorY + 80);
          ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
          ctx.fillRect(loser.x - 35, -80, 70, floorY + 80);
        }
      } else if (type === "chancla") {
        // JULIETA — LA SENTENCIA DE LA CHANCLA (Painted Hellfire Boomerang Chancla + Tapered Glow Trail!)
        let cx, cy;
        if (p < 0.55) {
          const sp = p / 0.55;
          cx = winner.x + (loser.x + winner.facing * 220 - winner.x) * sp;
          cy = floorY - 155 - Math.sin(sp * Math.PI) * 55;
        } else {
          const sp = (p - 0.55) / 0.45;
          cx = (loser.x + winner.facing * 220) + (loser.x - (loser.x + winner.facing * 220)) * sp;
          cy = floorY - 165;
        }
        const grad = ctx.createLinearGradient(winner.x, floorY - 155, cx, cy);
        grad.addColorStop(0, "rgba(249, 115, 22, 0)");
        grad.addColorStop(0.6, "rgba(249, 115, 22, 0.45)");
        grad.addColorStop(1, "rgba(253, 224, 71, 0.85)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 18;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(winner.x, floorY - 155);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        if (FX.chancla.complete && FX.chancla.naturalWidth) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 22);
          ctx.drawImage(FX.chancla, -78, -78, 156, 156);
          ctx.restore();
        }
      } else if (type === "ai") {
        // EDUARDO — PROMPT FATAL · IA SUPREMA (Painted Neural Core + Holographic Scan + Orbital Beam!)
        const coreY = 175 + Math.sin(t * 6) * 10;
        if (FX.aiCore.complete && FX.aiCore.naturalWidth) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.translate(loser.x, coreY);
          ctx.rotate(t * 2.2);
          const cs = 220 + Math.sin(t * 12) * 14;
          ctx.drawImage(FX.aiCore, -cs / 2, -cs / 2, cs, cs);
          ctx.restore();
        }
        // AI Neural HUD Scanner Box over rival
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.strokeRect(loser.x - 105, loser.y - 265, 210, 255);
        ctx.fillStyle = "rgba(6, 18, 36, 0.88)";
        drawRoundRect(ctx, loser.x - 155, 295, 310, 56, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.font = "800 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText("> IA SUPREMA: ANALIZANDO RIVAL...", loser.x, 316);
        ctx.fillStyle = "#fde047";
        ctx.fillText(t < 2.2 ? "PROBABILIDAD DE GANAR: 0.00%" : "EJECUTANDO: DELETE RIVAL.EXE", loser.x, 338);
        // Neural beam lock-on
        if (t >= 2.15) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.42)";
          ctx.fillRect(loser.x - 65, coreY + 40, 130, floorY - coreY);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(loser.x - 18, coreY + 40, 36, floorY - coreY);
        }
      } else if (type === "lightning") {
        // SANDRA — JUICIO FINAL EN LA SULTANA (3 Biblical Heaven Thunderbolts!)
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(winner.x, winner.y - 265, 60, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let b = -1; b <= 1; b++) {
          if (t < 1.3 + (b + 1) * 0.35) continue;
          const bx = loser.x + b * 68;
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 18;
          ctx.beginPath();
          for (let s = 0; s <= 8; s++) {
            const px = bx + (s === 0 || s === 8 ? 0 : Math.sin(t * 45 + s * 7 + b) * 32);
            const py = -80 + (floorY + 80) * (s / 8);
            s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 6;
          ctx.stroke();
        }
      } else if (type === "knee") {
        // CARLOS — CRUJIDO DE MENISCO (Target reticle on knee + seismic lunge + Double X-Ray!)
        const rx = winner.x + winner.facing * 24;
        const ry = winner.y - 75;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(rx, ry, 34 + Math.sin(t * 25) * 6, 0, Math.PI * 2);
        ctx.stroke();
        if (t >= 2.0) {
          winner.x = loser.x - winner.facing * 92;
        }
      } else if (type === "teleport") {
        // NATALY — YA VOY SALIENDO (Giant Midnight Clock 8:00 -> 11:59 -> 12:00 + 4 Shadow Clones!)
        const times = ["08:00 PM", "09:30 PM", "11:00 PM", "11:59 PM", "12:00 AM"];
        const idx = Math.min(times.length - 1, Math.floor(p * times.length));
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 6;
        ctx.fillStyle = "rgba(18, 8, 16, 0.85)";
        ctx.beginPath();
        ctx.arc(loser.x, 260, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = idx === 4 ? "#ef4444" : "#fef08a";
        ctx.font = "900 32px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText(times[idx], loser.x, 268);
        // Crimson slash streaks around rival at midnight
        if (t >= 1.95) {
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 8;
          for (let k = 0; k < 4; k++) {
            const a = k * 0.78 + 0.3;
            ctx.beginPath();
            ctx.moveTo(loser.x - Math.cos(a) * 160, loser.y - 140 - Math.sin(a) * 160);
            ctx.lineTo(loser.x + Math.cos(a) * 160, loser.y - 140 + Math.sin(a) * 160);
            ctx.stroke();
          }
        }
      } else if (type === "books") {
        // LA PROFE — RECUPERACIÓN EN ENERO (Chalkboard + Giant Red REPROBADO 0.0 Stamp!)
        ctx.fillStyle = "#14532d";
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 10;
        ctx.fillRect(loser.x - 190, 180, 380, 190);
        ctx.strokeRect(loser.x - 190, 180, 380, 190);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 22px monospace";
        ctx.textAlign = "center";
        ctx.fillText("EXAMEN FINAL · LA SULTANA", loser.x, 225);
        if (t >= 1.95) {
          ctx.save();
          ctx.translate(loser.x, 290);
          ctx.rotate(-0.14);
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 7;
          ctx.strokeRect(-145, -36, 290, 72);
          ctx.fillStyle = "#ef4444";
          ctx.font = "900 34px 'Cinzel', serif";
          ctx.fillText("REPROBADO · 0.0", 0, 10);
          ctx.restore();
        }
      } else if (type === "calc") {
        // DANIA — EMBARGO DE LA DIAN (Giant Tax Bill + Rising Debt $999.999.999 + EMBARGADO Stamp!)
        ctx.fillStyle = "#fefce8";
        ctx.strokeStyle = "#ca8a04";
        ctx.lineWidth = 5;
        drawRoundRect(ctx, loser.x - 170, 175, 340, 210, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#111827";
        ctx.font = "900 20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FACTURA OFICIAL · DIAN", loser.x, 212);
        const debt = Math.min(999999999, Math.floor(p * 999999999)).toLocaleString("es-CO");
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 30px monospace";
        ctx.fillText(`$${debt}`, loser.x, 265);
        if (t >= 2.0) {
          ctx.save();
          ctx.translate(loser.x, 325);
          ctx.rotate(-0.12);
          ctx.strokeStyle = "#b91c1c";
          ctx.lineWidth = 7;
          ctx.strokeRect(-130, -28, 260, 56);
          ctx.fillStyle = "#b91c1c";
          ctx.font = "900 34px 'Cinzel', serif";
          ctx.fillText("EMBARGADO", 0, 11);
          ctx.restore();
        }
      } else if (type === "chorro") {
        // CHORROCIENTOSMIL — SÍ ES UN NÚMERO REAL (Math Storm + CHORROCIENTOS MIL HITS + Giant ∞!)
        ctx.fillStyle = "#fde047";
        ctx.font = "900 28px 'Cinzel', serif";
        ctx.textAlign = "center";
        ctx.fillText("2 + 2 = CHORROCIENTOS MIL", loser.x, 200);
        const hitsLabel = t < 2.0 ? `${Math.floor(p * 999999).toLocaleString("es-CO")} HITS` : "CHORROCIENTOS MIL HITS";
        ctx.fillStyle = "#ef4444";
        ctx.font = "900 38px 'Teko', sans-serif";
        ctx.fillText(hitsLabel, loser.x, 252);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(loser.x, loser.y - 140, 45 + p * 145, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.font = "900 110px 'Cinzel', serif";
        ctx.fillText("∞", loser.x, loser.y - 115);
      } else if (type === "bunuelo") {
        // MARTÍN — BUÑUELO VOLCÁNICO (Painted Giant Magma Buñuelo Meteor!)
        const by = 40 + Math.min(1, p * 1.25) * (floorY - 165);
        const bsz = 110 + p * 125;
        if (FX.bunuelo.complete && FX.bunuelo.naturalWidth) {
          ctx.save();
          ctx.translate(loser.x, by);
          ctx.rotate(t * 7);
          ctx.drawImage(FX.bunuelo, -bsz / 2, -bsz / 2, bsz, bsz);
          ctx.restore();
        }
      } else if (type === "uvas") {
        // EMILY — LAS DOCE CAMPANADAS (12 Glowing Violet Midnight Orbs Converging!)
        const rad = Math.max(12, 190 * (1 - p));
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + t * 4;
          const ox = loser.x + Math.cos(a) * rad;
          const oy = loser.y - 140 + Math.sin(a) * rad;
          ctx.fillStyle = "#c084fc";
          ctx.beginPath();
          ctx.arc(ox, oy, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      } else if (type === "volt") {
        // EMMANUEL — SOBRECARGA DE PILA (Wall-to-Wall Cyan Electric Pinball!)
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(140, 220);
        ctx.lineTo(loser.x, loser.y - 150);
        ctx.lineTo(1140, 260);
        ctx.lineTo(loser.x, loser.y - 120);
        ctx.lineTo(180, 480);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        // SAMANTHA (skates), CAMILA WAYA (hearts), SANTIAGO (turbo) — Elemental Vortex Cyclone!
        const col = winner.data.color || "#fbbf24";
        for (let r = 0; r < 6; r++) {
          const ry = floorY - 30 - r * 42;
          const rw = 65 + r * 24 + Math.sin(t * 20 + r) * 14;
          ctx.strokeStyle = col;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(loser.x, ry, rw, 16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // ================= ACT 3: MK11 X-RAY SKELETON FRACTURE FLASH (2.45s -> 3.55s) =================
    if (t >= 2.45 && t < 3.55 && FX.xray.complete && FX.xray.naturalWidth) {
      const xp = (t - 2.45) / 1.1;
      const alpha = xp < 0.18 ? xp / 0.18 : Math.max(0, 1 - (xp - 0.55) / 0.55);
      // High-contrast dark-red flash behind skeleton
      ctx.fillStyle = `rgba(18, 2, 6, ${alpha * 0.72})`;
      ctx.fillRect(leftWorldX - 40, topWorldY - 40, worldW + 80, arenaH - topWorldY + 120);

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.min(1, alpha * 1.15);
      const xSize = 270 + Math.sin(t * 36) * 8;
      ctx.drawImage(FX.xray, loser.x - xSize / 2, loser.y - 280, xSize, xSize);

      // Carlos comedic DOUBLE X-RAY on his own knee at 3.05s!
      if (type === "knee" && t >= 2.95) {
        ctx.drawImage(FX.xray, winner.x - 85, winner.y - 160, 170, 170);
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
    getTimeScale: () => (active && active.t >= 2.45 && active.t < 3.65 ? 0.22 : 1)
  };
})();
