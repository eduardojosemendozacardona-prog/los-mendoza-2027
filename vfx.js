// MENDOZA KOMBAT — AAA Real-Time Video FX & Procedural Shader Engine
// Zero blurry square textures! Real fractal lightning, sweeping blade arcs, kinetic speed-lines,
// RGB chromatic impact fringes, X-Ray bone fracture webs, volumetric flares, and rising embers.

(() => {
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Deterministic pseudo-random for stable yet crackling per-frame bolts
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  // 1. FRACTAL PLASMA LIGHTNING BOLT (midpoint displacement + branching)
  function buildBoltPoints(x1, y1, x2, y2, displace, seed, depth) {
    let pts = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
    let disp = displace;
    let s = seed;
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        s += 1.37;
        const offset = (hash(s) - 0.5) * 2 * disp;
        next.push({ x: mx + nx * offset, y: my + ny * offset });
        next.push(b);
      }
      pts = next;
      disp *= 0.54;
    }
    return pts;
  }

  function strokePolyline(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  function drawLightningBolt(ctx, x1, y1, x2, y2, opts = {}) {
    const {
      color = "#38bdf8",
      coreColor = "#ffffff",
      width = 4.2,
      displace = 48,
      seed = Math.floor(performance.now() * 0.025),
      branches = 3,
      alpha = 1.0,
      flare = true
    } = opts;

    const mainPts = buildBoltPoints(x1, y1, x2, y2, displace, seed, 4);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer plasma glow (lighter multi-layer — 5x faster than shadowBlur on mobile!)
    ctx.globalAlpha = alpha * 0.32;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 4.4;
    strokePolyline(ctx, mainPts);

    // Mid electric neon
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = width * 1.8;
    strokePolyline(ctx, mainPts);

    // Pure white-hot filament core
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = Math.max(1.2, width * 0.65);
    strokePolyline(ctx, mainPts);

    // Branching sub-bolts
    for (let b = 0; b < branches; b++) {
      const idx = clamp(Math.floor(mainPts.length * (0.25 + b * 0.22)), 1, mainPts.length - 2);
      const origin = mainPts[idx];
      const ang = Math.atan2(y2 - y1, x2 - x1) + (hash(seed + b * 7.1) - 0.5) * 1.45;
      const bLen = Math.hypot(x2 - x1, y2 - y1) * (0.22 + hash(seed + b * 13.3) * 0.22);
      const bx = origin.x + Math.cos(ang) * bLen;
      const by = origin.y + Math.sin(ang) * bLen;
      const subPts = buildBoltPoints(origin.x, origin.y, bx, by, displace * 0.45, seed + b * 31, 3);
      ctx.globalAlpha = alpha * 0.52;
      ctx.strokeStyle = color;
      ctx.lineWidth = width * 1.2;
      strokePolyline(ctx, subPts);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = Math.max(0.8, width * 0.38);
      strokePolyline(ctx, subPts);
    }

    // Impact plasma flare at destination
    if (flare) {
      const g = ctx.createRadialGradient(x2, y2, 2, x2, y2, 82);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.28, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x2, y2, 82, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. DYNAMIC SWEEPING ENERGY SLASH ARC (replaces blurry vfx_slash.jpg!)
  function drawSweepingSlash(ctx, cx, cy, radius, startAng, endAng, progress, color = "#ef4444", coreColor = "#fef08a", thickness = 34) {
    const p = clamp(progress, 0, 1);
    if (p <= 0 || p >= 1) return;
    const head = startAng + (endAng - startAng) * Math.min(1, p * 1.35);
    const tail = startAng + (endAng - startAng) * Math.max(0, (p - 0.22) / 0.78);
    const fade = p < 0.7 ? 1 : (1 - p) / 0.3;
    const segs = 24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalCompositeOperation = "lighter";

    const drawCrescent = (thickMul, fillStyle, alpha) => {
      ctx.save();
      ctx.globalAlpha = fade * alpha;
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const ang = tail + (head - tail) * u;
        const w = Math.sin(u * Math.PI) * thickness * thickMul * (0.4 + 0.6 * u);
        const rOut = radius + w * 0.6;
        const x = Math.cos(ang) * rOut;
        const y = Math.sin(ang) * rOut;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const u = i / segs;
        const ang = tail + (head - tail) * u;
        const w = Math.sin(u * Math.PI) * thickness * thickMul * (0.4 + 0.6 * u);
        const rIn = radius - w * 0.4;
        ctx.lineTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawCrescent(1.85, color, 0.28);
    drawCrescent(1.05, color, 0.85);
    drawCrescent(0.42, coreColor, 0.96);

    // Hot tip flare
    const tx = Math.cos(head) * radius;
    const ty = Math.sin(head) * radius;
    const fg = ctx.createRadialGradient(tx, ty, 1, tx, ty, thickness * 1.45);
    fg.addColorStop(0, "#ffffff");
    fg.addColorStop(0.35, coreColor);
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = fade * 0.95;
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(tx, ty, thickness * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. AAA ARCADE HIT-SPARK & SHOCKWAVE BURST (MK11 / SF6 impact punch!)
  function drawImpactBurst(ctx, x, y, progress, color = "#fde047", scale = 1.0, dirX = 1) {
    const p = clamp(progress, 0, 1);
    if (p >= 1) return;
    const inv = 1 - p;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";

    // Incandescent core flash (first 45%)
    if (p < 0.45) {
      const cf = 1 - p / 0.45;
      const rCore = (36 + p * 50) * scale;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rCore);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.35, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = cf;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rCore, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp double-layer expanding shockwave ring (zero shadowBlur!)
    const ringR = (18 + p * 125) * scale;
    const rot = dirX >= 0 ? -0.18 : 0.18;
    ctx.globalAlpha = inv * 0.35;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.5, (1 - p) * 16 * scale);
    ctx.beginPath();
    ctx.ellipse(0, 0, ringR, ringR * 0.72, rot, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = inv * 0.9;
    ctx.lineWidth = Math.max(1.5, (1 - p) * 6.5 * scale);
    ctx.beginPath();
    ctx.ellipse(0, 0, ringR, ringR * 0.72, rot, 0, Math.PI * 2);
    ctx.stroke();

    // 12 Tapered directional razor sparks
    const count = 12;
    for (let i = 0; i < count; i++) {
      const baseAng = (i / count) * Math.PI * 2 + (dirX >= 0 ? 0 : Math.PI);
      const ang = baseAng + (hash(i * 11.3 + x * 0.01) - 0.5) * 0.35;
      const dist = (14 + p * (85 + hash(i * 5.7) * 75)) * scale;
      const len = (18 + hash(i * 3.1) * 28) * inv * scale;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist;
      const ex = sx + Math.cos(ang) * len;
      const ey = sy + Math.sin(ang) * len;
      ctx.globalAlpha = inv * 0.95;
      ctx.strokeStyle = i % 3 === 0 ? "#ffffff" : color;
      ctx.lineWidth = Math.max(1.2, (3.6 - p * 2.4) * scale);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. KINETIC RADIAL SPEED-LINES (Supers & Fatality Acts 1–2)
  function drawSpeedLines(ctx, w, h, cx, cy, color = "#fde047", intensity = 0.6, t = 0) {
    if (intensity <= 0.01) return;
    const count = 42;
    const maxR = Math.hypot(w, h) * 0.85;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.sin(t * 2.4 + i) * 0.025;
      const innerR = (210 + hash(i * 9.7 + Math.floor(t * 18)) * 170);
      const lw = 1.2 + hash(i * 4.3) * 3.4;
      ctx.globalAlpha = intensity * (0.18 + hash(i * 7.1 + Math.floor(t * 14)) * 0.45);
      ctx.strokeStyle = i % 4 === 0 ? "#ffffff" : color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
      ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. RGB CHROMATIC IMPACT FRINGE & DRAMATIC CINEMA VIGNETTE (Camera-Viewport Accurate!)
  function drawChromaticOverlay(ctx, w, h, intensity = 0.5, tint = "rgba(220,38,38,0.45)", x0 = 0, y0 = 0) {
    const k = clamp(intensity, 0, 1);
    if (k <= 0.01) return;
    ctx.save();
    ctx.translate(x0, y0);
    // RGB edge-split bars aligned strictly to the true visible viewport [x0, x0+w]
    ctx.globalCompositeOperation = "screen";
    const band = Math.round(14 + k * 24);
    const leftGrad = ctx.createLinearGradient(0, 0, band, 0);
    leftGrad.addColorStop(0, `rgba(255, 30, 60, ${0.42 * k})`);
    leftGrad.addColorStop(1, "rgba(255, 30, 60, 0)");
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, band, h);

    const rightGrad = ctx.createLinearGradient(w, 0, w - band, 0);
    rightGrad.addColorStop(0, `rgba(0, 225, 255, ${0.42 * k})`);
    rightGrad.addColorStop(1, "rgba(0, 225, 255, 0)");
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - band, 0, band, h);

    // Dramatic dark/crimson radial vignette across full visible viewport
    ctx.globalCompositeOperation = "source-over";
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.28, w * 0.5, h * 0.5, w * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, tint);
    ctx.globalAlpha = k;
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 6. RISING GLOWING EMBERS & HEAT SPARKS (Camera-Viewport Accurate!)
  function drawEmbers(ctx, w, h, t, color = "#fb923c", count = 28, intensity = 0.8, x0 = 0, y0 = 0) {
    if (intensity <= 0.01) return;
    ctx.save();
    ctx.translate(x0, y0);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const speed = 42 + hash(i * 3.7) * 85;
      const y = h - ((t * speed + hash(i * 19.1) * h) % (h + 40)) + 20;
      const baseX = hash(i * 7.3) * w;
      const x = baseX + Math.sin(t * (1.8 + hash(i * 2.1)) + i) * 34;
      const r = 1.6 + hash(i * 11.9) * 3.2;
      const flicker = 0.45 + 0.55 * Math.sin(t * 9 + i * 2.3);
      ctx.globalAlpha = intensity * flicker * clamp(y / (h * 0.35), 0.15, 1);
      const g = ctx.createRadialGradient(x, y, 0.5, x, y, r * 3.2);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.35, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. X-RAY BONE FRACTURE WEB (zero shadowBlur, 5x faster on mobile!)
  function drawXRayFracture(ctx, x, y, progress, accentColor = "#38bdf8") {
    const p = clamp(progress, 0, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";

    // Intense pulsing X-Ray shockwave halo
    const ringR = 24 + p * 185;
    const rg = ctx.createRadialGradient(0, 0, ringR * 0.65, 0, 0, ringR);
    rg.addColorStop(0, "rgba(0,0,0,0)");
    rg.addColorStop(0.75, accentColor);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = (1 - p * 0.55) * 0.72;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.fill();

    // Jagged branching bone-fracture cracks radiating outward
    const rays = 9;
    const reach = 26 + Math.min(1, p * 2.2) * 125;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + 0.25;
      const ex = Math.cos(ang) * reach * (0.7 + hash(i * 6.3) * 0.45);
      const ey = Math.sin(ang) * reach * (0.7 + hash(i * 9.1) * 0.45);
      const pts = buildBoltPoints(0, 0, ex, ey, 14, i * 17 + 3, 3);

      // Wide crimson outer glow
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 10.5;
      strokePolyline(ctx, pts);

      // Mid crimson fracture
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 4.2;
      strokePolyline(ctx, pts);

      // White-hot crack core
      ctx.globalAlpha = 0.98;
      ctx.strokeStyle = "#fff7ed";
      ctx.lineWidth = 1.6;
      strokePolyline(ctx, pts);
    }

    // Center white flash
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 62);
    cg.addColorStop(0, "#ffffff");
    cg.addColorStop(0.35, "#fde047");
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.92 * (1 - p * 0.35);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. SLEEK HOLOGRAPHIC TACTICAL HUD PANEL (no chunky flat blue boxes!)
  function drawHoloPanel(ctx, x, y, w, h, accentColor, title, lines, t = 0) {
    ctx.save();
    // Translucent dark obsidian backdrop
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, "rgba(4, 10, 22, 0.86)");
    bg.addColorStop(1, "rgba(2, 6, 14, 0.92)");
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Subtle animated holographic scanlines
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    const scanOff = Math.floor((t * 48) % 6);
    for (let sy = y + scanOff; sy < y + h; sy += 6) {
      ctx.fillRect(x, sy, w, 1.5);
    }

    // Thin glowing border + sharp tactical corner brackets
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.globalAlpha = 1;
    ctx.lineWidth = 3.5;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 12;
    const cLen = 18;
    const corners = [
      [x, y, 1, 1], [x + w, y, -1, 1],
      [x, y + h, 1, -1], [x + w, y + h, -1, -1]
    ];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx * cLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * cLen);
      ctx.stroke();
    });

    // Crisp typography (clamped to panel width for mobile portrait!)
    const maxW = Math.max(80, w - 24);
    ctx.shadowBlur = 8;
    ctx.textAlign = "center";
    ctx.font = "900 18px 'Cinzel', serif";
    ctx.fillStyle = accentColor;
    ctx.fillText(title, x + w * 0.5, y + 28, maxW);

    lines.forEach((ln, idx) => {
      ctx.font = ln.font || "700 18px 'Teko', sans-serif";
      ctx.fillStyle = ln.color || "#f8fafc";
      ctx.shadowColor = ln.glow || "rgba(0,0,0,0.9)";
      ctx.fillText(ln.text, x + w * 0.5, y + 54 + idx * 24, maxW);
    });
    ctx.restore();
  }

  // 9. SUNLIT CONCRETE GROUND DUST PUFF (knockdowns, sweeps, landings)
  function drawGroundDust(ctx, x, y, progress, scale = 1.0) {
    const p = clamp(progress, 0, 1);
    if (p >= 1) return;
    const inv = 1 - p;
    ctx.save();
    ctx.translate(x, y);
    for (let i = -2; i <= 2; i++) {
      const px = i * (22 + p * 36) * scale;
      const py = -(6 + Math.abs(i) * 4 + p * 26) * scale;
      const r = (16 + (2 - Math.abs(i)) * 8 + p * 22) * scale;
      const g = ctx.createRadialGradient(px, py, 2, px, py, r);
      g.addColorStop(0, `rgba(226, 214, 194, ${0.46 * inv})`);
      g.addColorStop(0.6, `rgba(180, 165, 145, ${0.22 * inv})`);
      g.addColorStop(1, "rgba(180, 165, 145, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  window.MendozaVFX = {
    drawLightningBolt,
    drawSweepingSlash,
    drawImpactBurst,
    drawSpeedLines,
    drawChromaticOverlay,
    drawEmbers,
    drawXRayFracture,
    drawHoloPanel,
    drawGroundDust
  };
})();
