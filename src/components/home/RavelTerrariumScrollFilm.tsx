"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile top continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Renders a 1600x900 botanical glass-terrarium scroll film faithful to Ravel's 5-act cadence:
 * 0–3.5s: Layered cream-stone & moss hills with crimson Fittonia vein/droplet leading the eye.
 * 3.5–6.2s: Deep cobalt condensation wave (#0a2a9c) inside glass walls ("Condensa.").
 * 6.2–9.2s: Warm ochre mineral & akadama dunes (#7a4a00) with Dragon Stone & Spider Wood ("Enraíza.").
 * 9.2–12.2s: Rapid zoom-out revealing soldered copper/tin glass facets ("Espera.").
 * 12.2–15.0s: Full warm studio reveal of the complete living geometric terrarium ("Un / mundo.").
 */
function renderTerrariumSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.save();
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Act weights
  const w1 = 1 - seg(t, 2.8, 4.4); // Cream hills + moss opening
  const w2 = seg(t, 3.0, 4.6) * (1 - seg(t, 5.8, 7.1)); // Cobalt condensation beat
  const w3 = seg(t, 5.8, 7.2) * (1 - seg(t, 8.8, 10.2)); // Ochre mineral dunes beat
  const w4 = seg(t, 8.8, 10.5) * (1 - seg(t, 11.8, 13.1)); // Glass facet reveal
  const w5 = seg(t, 11.5, 13.6); // Full tabletop terrarium reveal

  // Subtle botanical daylight halo
  const halo = ctx.createRadialGradient(W * 0.54, H * 0.28, 40, W * 0.54, H * 0.42, 760);
  halo.addColorStop(0, "rgba(255, 250, 245, 0.42)");
  halo.addColorStop(1, "rgba(255, 250, 245, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // ACT 1: Cream terraced hills, moss mounds, LECA drainage strata & crimson botanical trail
  if (w1 > 0.005) {
    ctx.save();
    ctx.globalAlpha = w1;
    const shiftX = t * 95;

    // Back warm clay hills
    ctx.fillStyle = "#d9c8ba";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) {
      const y = 515 + Math.sin((x + shiftX * 0.4) * 0.0042) * 58 + Math.cos(x * 0.009) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Mid-ground velvety cushion moss hill
    ctx.fillStyle = "#3f5e44";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 30) {
      const y = 600 + Math.sin((x + shiftX * 0.7) * 0.0052 + 1.1) * 52;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground stratified substrate & LECA gravel band
    ctx.fillStyle = "#2b211c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 28) {
      const y = 720 + Math.sin((x + shiftX) * 0.0065 + 2.2) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle LECA drainage pebbles at very bottom
    ctx.fillStyle = "#8a5a3a";
    for (let i = 0; i < 28; i++) {
      const px = ((i * 73 - shiftX * 0.8) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const py = 835 + ((i * 19) % 48);
      ctx.beginPath();
      ctx.ellipse(px, py, 24 + (i % 9), 15 + (i % 6), 0.15 * (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Stylized botanical fern silhouettes on hill crest
    const fernPositions = [310, 1080, 1290];
    ctx.strokeStyle = "#243b28";
    ctx.lineWidth = 4;
    for (const fxBase of fernPositions) {
      const fx = fxBase - shiftX * 0.45;
      const fy = 580;
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(fx, fy + 25);
        ctx.quadraticCurveTo(fx + b * 24, fy - 42, fx + b * 54, fy - 76 + Math.abs(b) * 14);
        ctx.stroke();
      }
    }

    // Crimson Fittonia thread & dew-orb rolling across the moss landscape
    const orbX = 820 + t * 210;
    const orbY = 560 - Math.sin(t * 1.45) * 85;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, 670);
    ctx.bezierCurveTo(320, 650, 560, 610, orbX, orbY);
    ctx.stroke();

    // Rolling crimson botanical sphere (homage to Ravel yarn ball)
    ctx.save();
    ctx.translate(orbX, orbY);
    ctx.rotate(t * 2.4);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 3;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.arc(0, k * 14, 58 - Math.abs(k) * 8, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ACT 2: Cobalt condensation wave & closed-ecosystem rain cycle ("Condensa.")
  if (w2 > 0.005) {
    ctx.save();
    ctx.globalAlpha = w2;
    const phase = (t - 3.0) * 1.1;

    // Deep cobalt condensation tide
    const waveGrad = ctx.createLinearGradient(0, 340, 0, H);
    waveGrad.addColorStop(0, "#1438b8");
    waveGrad.addColorStop(0.55, "#0a2a9c");
    waveGrad.addColorStop(1, "#071a64");
    ctx.fillStyle = waveGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y =
        500 +
        Math.sin(x * 0.005 + phase * 1.6) * 76 +
        Math.cos(x * 0.011 - phase) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Secondary translucent mist ripple
    ctx.fillStyle = "rgba(236, 224, 216, 0.16)";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 28) {
      const y = 620 + Math.sin(x * 0.0065 - phase * 1.3) * 44;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Crisp condensation droplets across the glass wall
    for (let i = 0; i < 36; i++) {
      const dx = ((i * 139 + 60) % (W - 80)) + 40;
      const dy = ((i * 97 + phase * 22) % (H - 120)) + 60;
      const r = 4 + (i % 7) * 2.1;
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.beginPath();
      ctx.arc(dx - r * 0.3, dy - r * 0.3, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson thread arcing gracefully above the mist crest
    const bx = 560 + Math.sin(phase) * 90;
    const by = 415 - Math.cos(phase * 1.2) * 55;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-20, 560);
    ctx.quadraticCurveTo(280, 320, bx, by);
    ctx.stroke();

    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(bx, by, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ACT 3: Ochre mineral dunes, akadama strata, Dragon Stone & roots ("Enraíza.")
  if (w3 > 0.005) {
    ctx.save();
    ctx.globalAlpha = w3;
    const drift = (t - 6.0) * 80;

    // Warm ochre dune ridge 1
    ctx.fillStyle = "#c99645";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 28) {
      const y = 480 + Math.sin((x + drift * 0.5) * 0.0044) * 68;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Rich akadama ochre layer
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 26) {
      const y = 605 + Math.cos((x + drift * 0.85) * 0.0058) * 52;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Activated charcoal dark seam at base
    ctx.fillStyle = "#1d1815";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 28) {
      const y = 760 + Math.sin((x + drift) * 0.007) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Dragon Stone (Ohko) angular hardscape silhouette
    ctx.fillStyle = "#5c4028";
    ctx.beginPath();
    ctx.moveTo(1010 - drift * 0.3, 660);
    ctx.lineTo(1115 - drift * 0.3, 410);
    ctx.lineTo(1235 - drift * 0.3, 455);
    ctx.lineTo(1310 - drift * 0.3, 675);
    ctx.closePath();
    ctx.fill();

    // Crimson root line weaving through mineral layers
    const rx = 1040 + (t - 6.8) * 130;
    const ry = 590 + Math.sin(t * 2.1) * 38;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-20, 620);
    ctx.bezierCurveTo(460, 520, 760, 700, rx, ry);
    ctx.stroke();

    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(rx, ry, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ACT 4: Rapid pullback revealing soldered geometric glass frame ("Espera.")
  if (w4 > 0.005) {
    ctx.save();
    ctx.globalAlpha = w4;
    const zoomOut = seg(t, 8.9, 12.2);
    const scale = 1.65 - zoomOut * 0.65;

    ctx.translate(W * 0.5, H * 0.52);
    ctx.scale(scale, scale);

    // Stacked landscape bands compressed inside a geometric terrarium pane
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, -320);
    ctx.lineTo(290, -110);
    ctx.lineTo(235, 290);
    ctx.lineTo(-235, 290);
    ctx.lineTo(-290, -110);
    ctx.closePath();
    ctx.clip();

    // Band 1: Cobalt mist sky inside glass
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-320, -340, 640, 260);
    // Band 2: Moss & tropical foliage
    ctx.fillStyle = "#335439";
    ctx.fillRect(-320, -80, 640, 175);
    // Band 3: Ochre substrate & LECA
    ctx.fillStyle = "#7a4a00";
    ctx.fillRect(-320, 95, 640, 110);
    ctx.fillStyle = "#1d1815";
    ctx.fillRect(-320, 205, 640, 110);

    // Crimson botanical thread winding inside the pane
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-250, 160);
    ctx.bezierCurveTo(-100, -40, 90, 140, 240, -120);
    ctx.stroke();
    ctx.restore();

    // Dark soldered copper/tin geometric frame lines
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, -320);
    ctx.lineTo(290, -110);
    ctx.lineTo(235, 290);
    ctx.lineTo(-235, 290);
    ctx.lineTo(-290, -110);
    ctx.closePath();
    ctx.stroke();

    // Internal glass facets + specular highlight
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -320);
    ctx.lineTo(-95, -55);
    ctx.lineTo(-235, 290);
    ctx.moveTo(0, -320);
    ctx.lineTo(95, -55);
    ctx.lineTo(235, 290);
    ctx.moveTo(-290, -110);
    ctx.lineTo(-95, -55);
    ctx.lineTo(95, -55);
    ctx.lineTo(290, -110);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.moveTo(0, -320);
    ctx.lineTo(95, -55);
    ctx.lineTo(-25, 290);
    ctx.lineTo(-95, -55);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // ACT 5: Full studio reveal — the complete living Wardian terrarium on a warm tabletop ("Un / mundo.")
  if (w5 > 0.005) {
    ctx.save();
    ctx.globalAlpha = w5;
    const settle = easeOutCubic(seg(t, 11.8, 14.5));

    // Warm sunlit oak tabletop plane
    ctx.fillStyle = "#d9c6b8";
    ctx.fillRect(0, 675, W, H - 675);
    ctx.fillStyle = "#c9b3a3";
    ctx.fillRect(0, 675, W, 6);

    // Soft studio shadow under the terrarium
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 692, 270, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Central hero Wardian Glass Terrarium
    ctx.save();
    ctx.translate(W * 0.5, 455 + (1 - settle) * 35);
    const sc = 0.88 + settle * 0.12;
    ctx.scale(sc, sc);

    // Glass house silhouette clip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, -245);
    ctx.lineTo(215, -95);
    ctx.lineTo(215, 225);
    ctx.lineTo(-215, 225);
    ctx.lineTo(-215, -95);
    ctx.closePath();
    ctx.clip();

    // Subtle interior glass tint
    const innerGrad = ctx.createLinearGradient(0, -245, 0, 225);
    innerGrad.addColorStop(0, "rgba(255,255,255,0.52)");
    innerGrad.addColorStop(0.6, "rgba(220,234,226,0.34)");
    innerGrad.addColorStop(1, "rgba(44,32,26,0.22)");
    ctx.fillStyle = innerGrad;
    ctx.fillRect(-230, -250, 460, 490);

    // Layer 1: LECA pebbles drainage
    ctx.fillStyle = "#8a5a3a";
    ctx.fillRect(-220, 175, 440, 55);
    // Layer 2: Activated charcoal line
    ctx.fillStyle = "#181513";
    ctx.fillRect(-220, 155, 440, 22);
    // Layer 3: Tropical substrate mound
    ctx.fillStyle = "#4d3524";
    ctx.beginPath();
    ctx.moveTo(-220, 158);
    ctx.quadraticCurveTo(-50, 95, 110, 118);
    ctx.quadraticCurveTo(185, 130, 220, 148);
    ctx.lineTo(220, 162);
    ctx.lineTo(-220, 162);
    ctx.closePath();
    ctx.fill();

    // Lush cushion moss hills inside
    ctx.fillStyle = "#34593b";
    ctx.beginPath();
    ctx.ellipse(-95, 118, 92, 34, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#47704c";
    ctx.beginPath();
    ctx.ellipse(55, 126, 108, 30, 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Dragon Stone focal rock
    ctx.fillStyle = "#7a5838";
    ctx.beginPath();
    ctx.moveTo(45, 122);
    ctx.lineTo(95, 10);
    ctx.lineTo(155, 38);
    ctx.lineTo(175, 128);
    ctx.closePath();
    ctx.fill();

    // Miniature fern fronds & Fittonia crimson accents
    const drawLeafCluster = (lx: number, ly: number, color: string, size: number) => {
      ctx.fillStyle = color;
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI * 0.85 + (a / 4) * Math.PI * 0.7;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, -size, size * 0.42, size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    drawLeafCluster(-85, 92, "#24472c", 48);
    drawLeafCluster(-15, 102, "#35613d", 42);
    drawLeafCluster(20, 115, "#c8101a", 24);
    drawLeafCluster(-132, 106, "#58805c", 32);

    // Glass specular sheen
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(-185, -100);
    ctx.lineTo(-90, -180);
    ctx.lineTo(-20, 225);
    ctx.lineTo(-125, 225);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crisp dark architectural Wardian metal frame
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, -245);
    ctx.lineTo(215, -95);
    ctx.lineTo(215, 225);
    ctx.lineTo(-215, 225);
    ctx.lineTo(-215, -95);
    ctx.closePath();
    ctx.stroke();

    // Roof ridge & swing door mullion
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-215, -95);
    ctx.lineTo(215, -95);
    ctx.moveTo(0, -245);
    ctx.lineTo(0, -95);
    ctx.moveTo(-75, -95);
    ctx.lineTo(-75, 225);
    ctx.moveTo(75, -95);
    ctx.lineTo(75, 225);
    ctx.stroke();

    // Crimson finial orb sitting atop the Wardian apex (Ravel pom-pom echo)
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, -256, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Companion closed apothecary jar (left) and cobalt mist mister (right)
    ctx.save();
    ctx.globalAlpha = w5 * 0.92;
    // Left mini cloche jar
    ctx.fillStyle = "#8f6b47";
    ctx.fillRect(350, 502, 72, 22);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(326, 524, 120, 152, [44, 44, 16, 16]);
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#34593b";
    ctx.beginPath();
    ctx.ellipse(386, 622, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4d3524";
    ctx.fillRect(334, 636, 104, 34);

    // Right compact ceramic LED bamboo base + globe
    ctx.fillStyle = "#c79a6b";
    ctx.fillRect(1135, 650, 155, 24);
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1265, 650);
    ctx.lineTo(1265, 480);
    ctx.lineTo(1205, 480);
    ctx.stroke();
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.arc(1202, 594, 54, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10, 42, 156, 0.14)";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  ctx.restore();
}

export default function RavelTerrariumScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const vCanvas = document.createElement("canvas");
    vCanvas.width = 1600;
    vCanvas.height = 900;
    const vCtx = vCanvas.getContext("2d");
    if (!vCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let stageH = window.innerHeight || 900;
    let cssW = window.innerWidth || 1280;
    let cssH = window.innerHeight || 900;
    let isMobile = cssW <= 760 || cssH > cssW;
    let railH = Math.max(120, (railRef.current?.clientHeight || stageH * 0.34) - 22);

    let sCurrent = 0;
    let lastRenderedS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth || 1280;
      cssH = window.innerHeight || 900;
      stageH = cssH;
      isMobile = cssW <= 760 || (cssH > cssW && cssW <= 900);

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (railRef.current) {
        railH = Math.max(80, railRef.current.clientHeight - 22);
      }
      lastRenderedS = -999;
    }

    function applyOverlay(
      el: HTMLDivElement | null,
      s: number,
      timings: [number, number, number, number]
    ) {
      if (!el) return;
      const [inFrom, inTo, outFrom, outTo] = timings;
      const visible = s >= inFrom - 0.05 && s <= outTo + 0.05;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      const lines = el.querySelectorAll<HTMLElement>(".ln > span");
      lines.forEach((span, idx) => {
        const gap = (inTo - inFrom) * 0.18 * idx;
        const a = easeOutCubic(seg(s, inFrom + gap, inTo + gap));
        const b = seg(s, outFrom, outTo);
        const yPct = (1 - a - b * b) * 112;
        span.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      });

      const fadeBtns = el.querySelectorAll<HTMLElement>("[data-fade-btn]");
      fadeBtns.forEach((btn) => {
        const a = easeOutCubic(seg(s, inFrom, inTo));
        const b = seg(s, outFrom, outTo);
        btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
      });
    }

    function drawFrame(s: number) {
      if (!ctx || !vCtx) return;

      let t = evalFilmTime(clamp(s, 0, 6));
      if (reducedMotion) {
        if (s < 0.9) t = 0;
        else if (s < 2.5) t = 5.04;
        else if (s < 4.0) t = 7.62;
        else if (s < 5.0) t = 11.0;
        else t = 15.0;
      }

      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      renderTerrariumSceneToVirtual(vCtx, t);

      if (isMobile) {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cssW, cssH);

        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const drawW = cssW / zoom;
        const drawH = (drawW * 9) / 16;
        const dx = clamp(cssW / 2 - pan * drawW, cssW - drawW, 0);
        const dy = cssH - drawH;

        ctx.drawImage(vCanvas, dx, dy, drawW, drawH);

        // Seamless 13% top fade gradient into frame sky color
        const gradH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy - 1, cssW, gradH + 2);
      } else {
        const scale = Math.max(cssW / 1600, cssH / 900);
        const drawW = 1600 * scale;
        const drawH = 900 * scale;
        const dx = (cssW - drawW) * 0.5;
        const dy = (cssH - drawH) * 0.5;
        ctx.drawImage(vCanvas, dx, dy, drawW, drawH);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = Math.max(0, window.scrollY / Math.max(1, stageH));
      if (reducedMotion) {
        sCurrent = goal;
      } else {
        const diff = goal - sCurrent;
        if (Math.abs(diff) < 0.0003) {
          sCurrent = goal;
        } else {
          sCurrent += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(sCurrent - lastRenderedS) > 0.0001) {
        lastRenderedS = sCurrent;

        if (sCurrent <= 7.1) {
          drawFrame(sCurrent);
          applyOverlay(s0Ref.current, sCurrent, [-1, -0.5, 0.3, 0.55]);
          applyOverlay(s1Ref.current, sCurrent, [1.4, 1.65, 2.05, 2.25]);
          applyOverlay(s2Ref.current, sCurrent, [2.85, 3.1, 3.55, 3.75]);
          applyOverlay(s3Ref.current, sCurrent, [4.2, 4.32, 4.55, 4.68]);
          applyOverlay(s4Ref.current, sCurrent, [5.15, 5.5, 9, 10]);
        }

        // Fixed right-edge botanical progress rail
        if (railRef.current && ballRef.current) {
          const p = clamp(sCurrent / 6, 0, 1);
          ballRef.current.style.transform = `translate3d(0, ${(p * railH).toFixed(
            1
          )}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;
          railRef.current.style.opacity = sCurrent > 6.3 ? "0" : "1";
        }

        window.dispatchEvent(
          new CustomEvent("miterrario-film-scroll", { detail: { s: sCurrent } })
        );
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Crimson Botanical Progress Rail + Rolling Sphere */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={ballRef} className="ravel-rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M5 8.5 Q12 4 19 8.5 M4.5 12 Q12 8.5 19.5 12 M5 15.5 Q12 12.5 19 15.5 M8.5 4.8 Q13.5 12 8.5 19.2 M15.5 4.8 Q10.5 12 15.5 19.2"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Botanical Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Secuencia interactiva de un ecosistema en capas de musgo, condensación cobalto y sustrato ocre que se revela dentro de un terrario geométrico de cristal"
          />

          {/* s0: Opening Headline (already in place at top) */}
          <div ref={s0Ref} id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>en un cristal.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Ecosistemas vivos y terrarios decorativos para interiores.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt Condensation Cycle Beat */}
          <div ref={s1Ref} id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Condensa.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>El ciclo eterno del agua sin regar.</span>
                </span>
              </p>
              <div data-fade-btn="">
                <a href="#urnas-cerradas" className="more">
                  Ver urnas cerradas
                </a>
              </div>
            </div>
          </div>

          {/* s2: Ochre Substrate & Mineral Strata Beat */}
          <div ref={s2Ref} id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Enraíza.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Capas minerales que respiran solas.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Glass Facet Pullback Beat */}
          <div ref={s3Ref} id="s3" className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </div>
          </div>

          {/* s4: Final Open Reveal */}
          <div ref={s4Ref} id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-center justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>mundo.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "14em" }}
            >
              <span className="ln">
                <span>Toda una selva viva sobre tu escritorio.</span>
              </span>
            </p>

            <div
              data-fade-btn=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#calculadora" className="btn">
                Calcular mi terrario
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
