// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

/**
 * ParticleHead (Cosmic Eye) — canvas-2D 3D particle cosmic eye.
 * TRANSPARENT canvas (no background): the page behind it shows through.
 * It must fill the WHOLE hero (position: absolute; inset: 0), because burst/dispersion flies
 * particles across the entire area; any smaller wrapper would clip it.
 *
 * Props kept for OmniverseHero integration:
 *   headX / headY : eye centre as a fraction of the canvas width / height
 *   scale         : eye size multiplier
 *   lookAngle     : base gaze direction in screen degrees (0=right, 90=up, 180=left, 270=down)
 *   lookTurn      : 0-1, how strongly the gaze turns toward lookAngle
 */
export default function ParticleHead({ className = '', headX = 0.86, headY = 0.37, scale = 1, lookAngle = 210, lookTurn = 0.8 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let W = 1, H = 1, DPR = 1;
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth || 1; H = cv.clientHeight || 1;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const norm = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    const R = Math.random;
    const TAU = Math.PI * 2;
    const seeded = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

    // ---------- POINT STORE ----------
    // col: 0 = gold/amber, 1 = blue/cyan (iris/cosmic), 2 = white/cyan-hot
    const pts = [];
    function add(p) {
      const o = norm(p.x + (R() - 0.5) * 1.6, p.y + (R() - 0.5) * 1.6, p.z + (R() - 0.5) * 1.6);
      const d = 1.8 + R() * 4.2;
      p.bx = o[0] * d; p.by = o[1] * d; p.bz = o[2] * d;
      p.dl = R();
      p.zf = 0; p.sk = R(); p.st = 0; p.sp = 0; p.ph = R();
      if (p.tone === undefined) p.tone = 1;
      if (p.col === undefined) p.col = 0;
      if (p.alpha === undefined) p.alpha = 1;
      if (p.keep === undefined) p.keep = 0;
      pts.push(p);
      return p;
    }

    // ---------- COSMIC EYE GEOMETRY (PRESERVED) ----------
    // Eye faces +z. Sphere radius R0.
    const R0 = 0.78;
    const irisOuter = 0.46;
    const irisInner = 0.145;

    function spherePoint(theta, phi, rx = R0, ry = R0, rz = R0) {
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const ct = Math.cos(theta), st = Math.sin(theta);
      return { x: rx * cp * st, y: ry * sp, z: rz * cp * ct };
    }

    // SCLERA / EYEBALL
    for (let j = 0; j < 72; j++) {
      const phi = -Math.PI * 0.48 + (j / 71) * Math.PI * 0.96;
      const cp = Math.cos(phi);
      const count = Math.max(18, Math.floor(120 * Math.abs(cp)));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * TAU;
        const p = spherePoint(theta, phi, R0, R0 * 0.96, R0);
        const frontDist = Math.hypot(p.x, p.y);
        const frontFacing = p.z > 0.25;
        if (frontFacing && frontDist < irisOuter * 1.02) continue;
        const n1 = Math.sin(theta * 8 + phi * 6) * Math.sin(phi * 12 - theta * 3);
        const n2 = Math.cos(theta * 18 + phi * 10) * 0.4;
        const disp = 1 + (n1 * 0.012 + n2 * 0.006);
        const x = p.x * disp, y = p.y * disp, z = p.z * disp;
        const nn = norm(x, y * 1.02, z);
        const edge = sm(0.35, 0.95, frontDist);
        const back = sm(0.3, -0.8, p.z);
        const vein = Math.max(0, Math.sin(theta * 22 + phi * 13) * Math.sin(theta * 7 - phi * 19));
        const tone = clamp(0.28 + edge * 0.25 + back * 0.12 + vein * 0.06, 0.18, 0.72);
        const col = (back > 0.55 && R() < 0.25) ? 1 : 0;
        add({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], grp: 0, tone, col, keep: 0.35 });
      }
    }

    // IRIS
    for (let ring = 0; ring < 52; ring++) {
      const t = ring / 51;
      const r = lerp(irisInner * 0.92, irisOuter * 1.0, t);
      const count = Math.max(24, Math.floor(40 + r * 280));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + t * 0.35;
        const fibre = Math.sin(a * 60 + t * 10) * 0.5 + Math.sin(a * 24 - t * 22) * 0.35 + Math.sin(a * 110 + r * 8) * 0.15;
        const fibre2 = Math.sin(a * 42 + t * 30);
        const rr = r + fibre * 0.008 + (R() - 0.5) * 0.006;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        const bowl = -0.06 * (1 - sm(0.0, 1.0, t)) + 0.02 * Math.pow(t, 2);
        const z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) + bowl - 0.01;
        const nn = norm(x * 0.7, y * 0.7, z * 1.2);
        const innerGlow = sm(0.22, 0.0, t);
        const outerDark = sm(0.72, 1.0, t);
        const mid = Math.exp(-Math.pow((t - 0.45) / 0.22, 2));
        const radialStr = 0.55 + 0.45 * Math.max(0, fibre2);
        let tone = 0.45 + mid * 0.35 + innerGlow * 0.55 + radialStr * 0.25 - outerDark * 0.18;
        tone *= 0.85 + 0.3 * Math.abs(Math.sin(a * 12 + t * 5));
        let col = 1;
        if (innerGlow > 0.35) col = 2;
        else if (R() < 0.08 + mid * 0.08) col = 0;
        if (outerDark > 0.5 && R() < 0.4) { col = 0; tone *= 0.75; }
        add({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], grp: 1, tone: clamp(tone, 0.15, 1.8), col, keep: 0.85, iris: 1, ir: t, ia: a });
      }
    }

    // PUPIL
    for (let ring = 0; ring < 18; ring++) {
      const t = ring / 17;
      const r = lerp(0.0, irisInner * 0.96, t);
      const count = Math.max(10, Math.floor(12 + r * 140));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + t * 0.2;
        const rr = r + (R() - 0.5) * 0.01;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        const z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) - 0.055 - (1 - t) * 0.015;
        const nn = norm(x * 0.4, y * 0.4, z);
        const edge = sm(0.72, 1.0, t);
        const tone = 0.03 + edge * 0.12 + R() * 0.02;
        add({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], grp: 1, tone, col: 1, keep: 0.95, pupil: 1 });
      }
    }

    // LUMINOUS INNER RING
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      const wob = Math.sin(a * 18) * 0.004 + (R() - 0.5) * 0.006;
      const r = irisInner * (0.98 + wob);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) - 0.015;
      const nn = norm(x, y, z);
      add({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], grp: 1, tone: 1.5 + R() * 0.5, col: 2, keep: 0.9, ring: 1 });
    }

    // IRIS OUTER LIMBAL RING
    for (let i = 0; i < 220; i++) {
      const a = (i / 220) * TAU;
      const r = irisOuter * (0.98 + (R() - 0.5) * 0.015);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const z = Math.sqrt(Math.max(0, R0 * R0 - Math.min(x * x + y * y, R0 * R0 * 0.99))) - 0.005;
      const nn = norm(x, y, z);
      const gold = R() < 0.45;
      add({ x, y, z, nx: nn[0], ny: nn[1], nz: nn[2], grp: 1, tone: 0.75 + R() * 0.35, col: gold ? 0 : 1, keep: 0.8 });
    }

    // CORNEA SPECULAR HIGHLIGHTS
    for (let i = 0; i < 60; i++) {
      const a = R() * TAU;
      const rr = Math.sqrt(R()) * 0.09;
      const x = -0.16 + Math.cos(a) * rr;
      const y = 0.18 + Math.sin(a) * rr * 0.7;
      const z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) + 0.01;
      add({ x, y, z, nx: -0.2, ny: 0.25, nz: 1, grp: 1, tone: 1.8 + R() * 0.8, col: 2, keep: 0.9 });
    }
    for (let i = 0; i < 28; i++) {
      const a = R() * TAU;
      const rr = Math.sqrt(R()) * 0.035;
      const x = 0.12 + Math.cos(a) * rr;
      const y = -0.1 + Math.sin(a) * rr;
      const z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) + 0.008;
      add({ x, y, z, nx: 0.15, ny: -0.12, nz: 1, grp: 1, tone: 1.2 + R() * 0.5, col: 2, keep: 0.9 });
    }

    // ---------- BACKWARD COSMIC STRUCTURE (asymmetrical, multidimensional) ----------
    // No circular/spherical shell. The eye is the forward node; the structure extends behind it into depth (-z).
    function addPath(points, opts) {
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const t = points.length > 1 ? i / (points.length - 1) : 0;
        const n = norm(p.x, p.y, p.z - 0.5);
        const tone = (opts.toneBase || 0.5) * (0.65 + 0.45 * Math.abs(Math.sin(t * Math.PI * (opts.waves || 2) + (opts.phase || 0))));
        const col = opts.colorFn ? opts.colorFn(i, t, p) : (opts.col || 0);
        add({
          x: p.x, y: p.y, z: p.z,
          nx: n[0], ny: n[1], nz: n[2],
          grp: opts.grp ?? 2,
          tone,
          col,
          keep: opts.keep ?? 0.04,
          filament: 1,
          ft: t,
          fph: opts.phase || 0,
          flow: opts.flow ?? 0.12,
          back: 1,
          depth: p.depth ?? (-p.z),
          pulseSeed: opts.pulseSeed || 0,
        });
      }
    }

    function makeBranch(origin, dir, len, steps, spread, phase, depthBias, colBias) {
      const pts = [];
      let x = origin.x, y = origin.y, z = origin.z;
      let dx = dir.x, dy = dir.y, dz = dir.z;
      for (let i = 0; i < steps; i++) {
        const t = i / Math.max(1, steps - 1);
        const wob = Math.sin(t * 5.5 + phase) * spread;
        const wob2 = Math.cos(t * 7.2 + phase * 1.3) * spread * 0.7;
        const wob3 = Math.sin(t * 11.0 + phase * 0.6) * spread * 0.35;
        x += dx * (len / steps) + wob * 0.02;
        y += dy * (len / steps) + wob2 * 0.02;
        z += dz * (len / steps) - Math.abs(depthBias) * (len / steps) * 0.35;
        dx += (seeded(i * 13 + phase * 10) - 0.5) * 0.08;
        dy += (seeded(i * 17 + phase * 10) - 0.5) * 0.08;
        dz += (-0.06 + (seeded(i * 19 + phase * 10) - 0.5) * 0.03);
        const dl = Math.hypot(dx, dy, dz) || 1;
        dx /= dl; dy /= dl; dz /= dl;
        pts.push({ x: x + wob3 * 0.03, y: y + wob * 0.02, z: z, depth: -z });
      }
      addPath(pts, {
        grp: 2,
        toneBase: 0.34 + (1 - Math.min(1, Math.abs(depthBias))) * 0.22,
        phase,
        waves: 3,
        flow: 0.08 + seeded(phase * 7) * 0.12,
        keep: 0.03,
        pulseSeed: phase * 0.37,
        colorFn: (i, t) => {
          const r = seeded(i * 31 + phase * 19);
          if (r < 0.10 + colBias * 0.1) return 1;
          if (r > 0.94) return 2;
          return 0;
        }
      });
      return pts;
    }

    // Irregular anchor fragments behind the eye (incomplete, NOT a halo/ring)
    for (let k = 0; k < 90; k++) {
      const a = (k / 90) * TAU;
      const skip = (Math.sin(a * 3.7) * 0.5 + 0.5);
      if (skip > 0.72) continue;
      const r = 0.72 + 0.12 * Math.sin(a * 5.3 + 0.4) + 0.06 * Math.sin(a * 13.0);
      const x = Math.cos(a) * r * (1.0 + 0.15 * Math.sin(a * 2.1));
      const y = Math.sin(a) * r * (0.85 + 0.2 * Math.cos(a * 1.7));
      const z = -0.62 - 0.18 * Math.abs(Math.sin(a * 2.6)) - 0.08 * Math.sin(a * 9.0);
      if (Math.hypot(x, y) < 0.35) continue;
      const n = norm(x, y, z);
      add({ x, y, z, nx: n[0], ny: n[1], nz: n[2], grp: 2, tone: 0.28 + 0.18 * Math.sin(a * 4.0), col: (k % 9 === 0 ? 1 : 0), keep: 0.10, filament: 1, ft: 0, fph: a, back: 1, depth: -z, flow: 0.06, pulseSeed: a });
    }

    // Primary backward trunks (asymmetrical count/length/angle)
    const trunkDefs = [
      { ox: 0.10, oy: 0.18, oz: -0.72, dx: 0.18, dy: 0.22, dz: -0.96, len: 3.8, steps: 90, spread: 0.22, phase: 0.2, depthBias: 1.0, colBias: 0.1 },
      { ox: -0.22, oy: -0.05, oz: -0.74, dx: -0.34, dy: -0.08, dz: -0.94, len: 3.2, steps: 82, spread: 0.26, phase: 1.1, depthBias: 0.9, colBias: 0.2 },
      { ox: 0.28, oy: -0.18, oz: -0.68, dx: 0.52, dy: -0.28, dz: -0.80, len: 2.4, steps: 68, spread: 0.30, phase: 2.3, depthBias: 0.7, colBias: 0.0 },
      { ox: -0.05, oy: -0.32, oz: -0.70, dx: -0.10, dy: -0.55, dz: -0.83, len: 2.8, steps: 74, spread: 0.24, phase: 3.4, depthBias: 0.8, colBias: 0.15 },
      { ox: 0.35, oy: 0.06, oz: -0.66, dx: 0.72, dy: 0.10, dz: -0.68, len: 2.0, steps: 58, spread: 0.28, phase: 4.2, depthBias: 0.6, colBias: 0.0 },
      { ox: -0.34, oy: 0.22, oz: -0.68, dx: -0.66, dy: 0.36, dz: -0.66, len: 2.6, steps: 70, spread: 0.25, phase: 5.1, depthBias: 0.75, colBias: 0.25 },
      { ox: 0.02, oy: 0.34, oz: -0.70, dx: 0.06, dy: 0.62, dz: -0.78, len: 1.9, steps: 54, spread: 0.20, phase: 6.0, depthBias: 0.6, colBias: 0.05 },
      { ox: -0.12, oy: 0.10, oz: -0.78, dx: -0.12, dy: 0.12, dz: -0.99, len: 4.6, steps: 100, spread: 0.18, phase: 7.2, depthBias: 1.1, colBias: 0.18 },
      { ox: 0.18, oy: -0.28, oz: -0.72, dx: 0.28, dy: -0.48, dz: -0.83, len: 2.2, steps: 60, spread: 0.27, phase: 8.1, depthBias: 0.7, colBias: 0.08 },
    ];

    const trunkPoints = [];
    for (let ti = 0; ti < trunkDefs.length; ti++) {
      const d = trunkDefs[ti];
      const o = { x: d.ox, y: d.oy, z: d.oz };
      const dir = norm(d.dx, d.dy, d.dz);
      const pts = makeBranch(o, { x: dir[0], y: dir[1], z: dir[2] }, d.len, d.steps, d.spread, d.phase, d.depthBias, d.colBias);
      trunkPoints.push(pts);
    }

    // Secondary branches sprouting from trunks (unequal, fractal-like)
    for (let ti = 0; ti < trunkPoints.length; ti++) {
      const pts = trunkPoints[ti];
      const branchCount = 2 + (ti % 3);
      for (let b = 0; b < branchCount; b++) {
        const idx = Math.floor((0.25 + 0.55 * seeded(ti * 20 + b * 7)) * (pts.length - 1));
        const base = pts[Math.max(0, Math.min(pts.length - 1, idx))];
        const prev = pts[Math.max(0, idx - 1)];
        const ddx = base.x - prev.x, ddy = base.y - prev.y, ddz = base.z - prev.z;
        const dl = Math.hypot(ddx, ddy, ddz) || 1;
        const nx = ddx / dl, ny = ddy / dl, nz = ddz / dl;
        const sx = (seeded(ti * 40 + b * 11) - 0.5) * 1.4;
        const sy = (seeded(ti * 40 + b * 13) - 0.5) * 1.2;
        const sz = -0.35 - seeded(ti * 40 + b * 17) * 0.8;
        const dir = norm(nx * 0.4 + sx, ny * 0.4 + sy, nz * 0.5 + sz);
        const len = 0.8 + seeded(ti * 50 + b * 19) * 1.8;
        const steps = Math.floor(28 + len * 18);
        makeBranch(base, { x: dir[0], y: dir[1], z: dir[2] }, len, steps, 0.18 + seeded(ti + b) * 0.16, ti * 10 + b * 2.7 + 0.5, 0.5, b % 2 === 0 ? 0.15 : 0.0);
      }
    }

    // Tertiary fine tendrils (wispy extensions, some very far)
    for (let k = 0; k < 26; k++) {
      const a = seeded(k * 3.1) * TAU;
      const rad = 0.55 + seeded(k * 5.7) * 0.55;
      const ox = Math.cos(a) * rad * (0.8 + seeded(k * 2.3) * 0.6);
      const oy = Math.sin(a) * rad * 0.7 * (seeded(k * 4.9) - 0.2);
      const oz = -0.75 - seeded(k * 6.3) * 0.6;
      const dir = norm(ox * 0.35 + (seeded(k * 9.1) - 0.5) * 0.8, oy * 0.35 + (seeded(k * 8.2) - 0.5) * 0.7, -0.8 - seeded(k * 7.4));
      const len = 0.9 + seeded(k * 11.2) * 2.6;
      const steps = Math.floor(24 + len * 16);
      makeBranch({ x: ox, y: oy, z: oz }, { x: dir[0], y: dir[1], z: dir[2] }, len, steps, 0.14 + seeded(k * 13.0) * 0.18, k * 1.9, 0.5, k % 4 === 0 ? 0.3 : 0.05);
    }

    // Backward-flowing particle field (depth layers, not a sphere)
    for (let i = 0; i < 1200; i++) {
      const t = seeded(i * 1.7);
      const depth = 0.7 + Math.pow(t, 0.75) * 4.2;
      const spreadX = 0.35 + depth * (0.28 + 0.18 * Math.sin(depth * 1.3 + 0.4)) + 0.25 * seeded(i * 2.9);
      const spreadY = 0.28 + depth * (0.22 + 0.14 * Math.cos(depth * 1.1 + 1.2)) + 0.20 * seeded(i * 3.7);
      const ax = (seeded(i * 5.3) * 2 - 1);
      const ay = (seeded(i * 7.1) * 2 - 1);
      const biasX = 0.18 + 0.12 * Math.sin(depth * 0.7);
      const biasY = -0.08 + 0.06 * Math.cos(depth * 0.5);
      const x = ax * spreadX + biasX;
      const y = ay * spreadY + biasY;
      const z = -depth + (seeded(i * 9.9) - 0.5) * 0.25;
      if (z > -0.45 && Math.hypot(x, y) < 0.95) continue;
      const densityFade = sm(5.2, 1.2, depth);
      if (seeded(i * 11.3) > 0.35 + densityFade * 0.75) continue;
      const n = norm(x, y, z - 0.3);
      const tone = (0.10 + 0.28 * densityFade) * (0.6 + 0.4 * seeded(i * 13.7));
      const rcol = seeded(i * 17.9);
      const col = rcol < 0.18 ? 1 : (rcol > 0.94 ? 2 : 0);
      add({ x, y, z, nx: n[0], ny: n[1], nz: n[2], grp: 3, tone, col, keep: 0.01, cloud: 1, back: 1, depth: depth, flow: 0.05 + seeded(i * 15.1) * 0.16, flowPh: seeded(i * 21.3) });
    }

    // Deep distant fragments (very far, faint, asymmetrical)
    for (let i = 0; i < 260; i++) {
      const depth = 3.5 + seeded(i * 2.2) * 4.5;
      const side = seeded(i * 3.4) > 0.45 ? 1 : -1;
      const x = side * (0.3 + seeded(i * 4.8) * depth * 0.35) + (seeded(i * 5.6) - 0.5) * 0.8;
      const y = (seeded(i * 6.2) - 0.5) * (0.6 + depth * 0.25);
      const z = -depth;
      const col = seeded(i * 8.4) < 0.25 ? 1 : 0;
      add({ x, y, z, nx: 0, ny: 0, nz: 1, grp: 4, tone: 0.05 + 0.08 * seeded(i * 9.1), col, keep: 0.0, dust: 1, back: 1, depth, flow: 0.03 + seeded(i * 10.5) * 0.05, flowPh: seeded(i * 12.7) });
    }


    // ---------- DISSOLVING / STREAMING ----------
    for (const p of pts) {
      const depth = p.depth || (p.grp === 1 ? (p.z - 0.2) : Math.max(0, -p.z));
      p.zf = clamp((depth - 0.2) / 2.2, 0, 1);
      if (p.grp === 0) p.zf *= 0.20; // sclera mostly stable
      if (p.grp === 1) p.zf *= 0.05; // eye stays recognisable
      if (p.grp === 2) p.zf *= 0.55;
      if (p.grp === 3) p.zf *= 0.75;
      if (p.grp === 4) p.zf *= 0.85;
      p.zf *= (1 - (p.keep || 0) * 0.9);
      if (p.zf > 0.10 && R() < p.zf * 0.28 && p.grp >= 2) {
        p.st = 1; p.sp = 0.03 + R() * 0.10;
      }
      if (!p.st && p.grp >= 3 && R() < 0.18) { p.st = 1; p.sp = 0.015 + R() * 0.05; p.zf = Math.max(p.zf, 0.12); }
    }

    // ---------- RENDER STATE ----------
    const NB = 16;
    function makeBuckets(n) {
      const arr = [];
      for (let i = 0; i < NB; i++) arr.push({ x: new Float32Array(n), y: new Float32Array(n), s: new Float32Array(n), n: 0 });
      return arr;
    }
    const maxN = pts.length * 3;
    const goldBuckets = makeBuckets(maxN);
    const blueBuckets = makeBuckets(maxN);
    const hotBuckets = makeBuckets(maxN);

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1.5, 1.5);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1.5, 1.5);
    };
    window.addEventListener('pointermove', onMove);

    const CY = 10.5; let origin = 0;
    const onDown = (e) => {
      const r = cv.getBoundingClientRect();
      const S0 = Math.min(r.height * 0.33, r.width * 0.28) * scale;
      const ccx = r.left + r.width * headX + S0 * 0.04;
      const ccy = r.top + r.height * headY + S0 * 0.03;
      const dx = e.clientX - ccx, dy = e.clientY - ccy;
      if (Math.hypot(dx, dy) < S0 * 1.8) origin = performance.now() / 1000 - 4;
    };
    window.addEventListener('pointerdown', onDown);

    const eo = x => 1 - Math.pow(1 - x, 3);
    const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    function burstAmt(ph) {
      if (ph < 4) return 0;
      if (ph < 5.2) return eo((ph - 4) / 1.2);
      if (ph < 6.4) return 1;
      if (ph < 9) return 1 - eio((ph - 6.4) / 2.6);
      return 0;
    }

    // look direction
    const _la = lookAngle * Math.PI / 180;
    const _kx = lookTurn * Math.cos(_la);
    const _ky = lookTurn * Math.sin(_la);
    const baseTilt = Math.asin(clamp(-_ky * 0.35, -0.55, 0.55));
    const baseYaw = Math.asin(clamp(_kx * 0.45, -0.7, 0.7));

    function push(buckets, sx, sy, ss, b) {
      const bi = Math.max(0, Math.min(NB - 1, (b * NB * 0.62) | 0));
      const bk = buckets[bi];
      const n = bk.n;
      if (n >= bk.x.length) return;
      bk.x[n] = sx; bk.y[n] = sy; bk.s[n] = ss; bk.n = n + 1;
    }

    let raf = 0, visible = true;

    function frame(ms) {
      if (!visible) { raf = 0; return; }
      const t = ms / 1000;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      const S = Math.min(H * 0.33, W * 0.28) * scale;
      const cx = W * headX + S * 0.04;
      const cy = H * headY + S * 0.03;
      const D = 6.0;
      const sc = Math.max(0.6, H / 900) * (0.55 + 0.5 * scale);

      const E = burstAmt((((t - origin) % CY) + CY) % CY);
      const burstGlow = E * E;

      // Eye gaze
      const gazeYaw = baseYaw + Math.sin(t * 0.45) * 0.10 + Math.sin(t * 0.17 + 1.2) * 0.06 + mx * 0.18;
      const gazePitch = baseTilt + Math.cos(t * 0.38) * 0.06 + Math.sin(t * 0.21) * 0.03 + my * 0.12;
      const yaw = gazeYaw * 0.55 + Math.sin(t * 0.25) * 0.04;
      const tilt = gazePitch * 0.55 + Math.cos(t * 0.22) * 0.02;
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const ctilt = Math.cos(tilt), stilt = Math.sin(tilt);

      const irisShiftX = clamp(gazeYaw * 0.09 + mx * 0.025, -0.12, 0.12);
      const irisShiftY = clamp(-gazePitch * 0.08 - my * 0.02, -0.10, 0.10);

      const breathe = 1 + Math.sin(t * 1.6) * 0.012 + Math.sin(t * 0.7 + 0.5) * 0.006;
      const pulse = breathe + burstGlow * 0.08;
      const irisPulse = 0.9 + 0.18 * Math.sin(t * 1.3) + 0.08 * Math.sin(t * 3.7 + 0.4);
      const energyPulse = 0.85 + 0.2 * Math.sin(t * 0.9) + 0.1 * Math.sin(t * 2.3 + 1.0);

      const L = [-0.45, 0.50, 0.78];
      const L2 = [0.55, -0.2, 0.45];

      for (const b of goldBuckets) b.n = 0;
      for (const b of blueBuckets) b.n = 0;
      for (const b of hotBuckets) b.n = 0;

      for (const p of pts) {
        if (p.zf > 0 && p.sk < p.zf * 0.5 && !p.st) continue;

        let x = p.x, y = p.y, z = p.z;
        let nx = p.nx, ny = p.ny, nz = p.nz;

        // Iris/pupil follow gaze
        if (p.iris || p.pupil || p.ring) {
          x += irisShiftX;
          y += irisShiftY;
          const rr = Math.sqrt(x * x + y * y);
          const maxR = R0 * 0.995;
          if (rr > maxR) { x *= maxR / rr; y *= maxR / rr; }
          z = Math.sqrt(Math.max(0.05, R0 * R0 - x * x - y * y)) + (p.pupil ? -0.06 : (p.ring ? -0.015 : -0.01));
          nx = x * 0.7; ny = y * 0.7; nz = z * 1.2;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        }

        // Backward structure motion: flow away from eye into depth, organic drift
        if (p.back && p.grp >= 2) {
          const flow = (p.flow || 0.08);
          const ph = (p.flowPh || p.ph || 0);
          // flow backward: particles slowly drift in -z and recycle
          const drift = ((t * flow + ph) % 1);
          const depthBase = p.depth || Math.max(0.5, -p.z);
          // subtle backward travel
          z -= drift * 0.35;
          // gentle lateral organic motion
          x += Math.sin(t * 0.45 + ph * 8 + depthBase * 0.4) * (0.012 + depthBase * 0.006);
          y += Math.cos(t * 0.38 + ph * 6 + depthBase * 0.35) * (0.01 + depthBase * 0.005);
          // recycle when too far back (keeps structure continuous)
          const maxBack = 5.2;
          const zz = -z;
          if (zz > maxBack) z += (maxBack - 0.7);
          if (zz < 0.45) z -= 0.0;
        }

        // gentle motion for near filaments
        if (p.grp === 2 && p.filament && !p.back) {
          const w = Math.sin(t * 0.8 + p.fph + p.ft * 4.0) * 0.03;
          const w2 = Math.cos(t * 0.6 + p.fph * 1.4 + p.ft * 6.0) * 0.02;
          x += w * 0.5; y += w2 * 0.5;
        }

        // Breathing for eye only
        if (p.grp <= 1) {
          x *= (1 + (breathe - 1) * 0.45);
          y *= (1 + (breathe - 1) * 0.45);
          z *= (1 + (breathe - 1) * 0.45);
        } else {
          // subtle expansion of structure
          x *= (1 + (breathe - 1) * 0.15);
          y *= (1 + (breathe - 1) * 0.15);
        }

        // Burst dispersion
        let q = Math.max(0, Math.min(1, E * 1.45 - p.dl * 0.55));
        q = q * q * (3 - 2 * q);
        const qEff = q * (1 - (p.keep || 0) * 0.9);
        if (qEff > 0.001) {
          // backward structures extend and fragment further into space
          const backBoost = p.back ? (1.0 + (p.depth || 1) * 0.12) : 1.0;
          x += p.bx * qEff * (0.9 + 0.2 * backBoost);
          y += p.by * qEff * (0.9 + 0.2 * backBoost);
          z += (p.bz - (p.back ? 0.8 : 0)) * qEff * backBoost;
          const sw = qEff * (1 - qEff) * 1.8;
          const csw = Math.cos(sw), snw = Math.sin(sw);
          const xs = x * csw + z * snw;
          z = -x * snw + z * csw; x = xs;
        }

        // Rotate world
        const x1 = x * cyaw + z * syaw;
        const z1 = -x * syaw + z * cyaw;
        const nx1 = nx * cyaw + nz * syaw;
        const nz1 = -nx * syaw + nz * cyaw;
        const y2 = y * ctilt - z1 * stilt;
        const z2 = y * stilt + z1 * ctilt;
        const ny2 = ny * ctilt - nz1 * stilt;
        const nz2 = ny * stilt + nz1 * ctilt;

        const k = D / (D - z2);
        const sx = cx + x1 * S * k;
        const sy = cy - y2 * S * k;

        const diff = Math.max(0, nx1 * L[0] + ny2 * L[1] + nz2 * L[2]);
        const fill = Math.max(0, nx1 * L2[0] + ny2 * L2[1] + nz2 * L2[2]) * 0.25;
        const rim = Math.pow(1 - Math.min(1, Math.abs(nz2)), 2.8);
        const front = nz2 >= 0 ? 1 : 0.28;

        let b;
        if (p.grp === 1) {
          if (p.pupil) {
            b = (0.03 + 0.08 * diff + 0.15 * rim) * p.tone;
          } else {
            b = (0.16 + 0.75 * diff + fill + 0.9 * rim) * front * p.tone;
            b *= irisPulse;
            if (p.ring) b *= 1.4 + 0.4 * Math.sin(t * 2.2);
          }
          b *= 0.85 + 0.2 * clamp((z2 + 1.2) / 2.4, 0, 1);
        } else if (p.grp === 0) {
          b = (0.12 + 0.62 * diff + fill + 0.65 * rim) * front * p.tone;
          b *= 0.8 + 0.25 * clamp((z2 + 1.2) / 2.4, 0, 1);
          b += burstGlow * 0.08 * rim;
        } else if (p.grp === 2) {
          const depth = p.depth || Math.max(0, -p.z);
          const depthFade = sm(5.5, 0.4, depth);
          b = (0.18 + 0.55 * diff + 0.55 * rim) * p.tone * energyPulse * (0.55 + 0.45 * depthFade);
          b *= 0.8 + 0.25 * clamp((z2 + 2.0) / 4.0, 0, 1);
          // electrical pulse traveling backwards through the formation
          const pulsePos = ((t * 0.55 + (p.pulseSeed || 0) * 0.2) % 1) * 4.8;
          const pulseDist = Math.abs(depth - pulsePos);
          const ep = Math.exp(-pulseDist * pulseDist * 2.8);
          b += ep * 0.9 * (0.6 + 0.4 * Math.sin(t * 8 + (p.fph || 0)));
          b += burstGlow * 0.18;
        } else if (p.grp === 3) {
          const depth = p.depth || Math.max(0, -p.z);
          const depthFade = sm(5.0, 0.8, depth);
          b = (0.10 + 0.28 * diff + 0.30 * rim) * p.tone * (0.45 + 0.55 * depthFade);
          b *= 0.75 + 0.35 * clamp((z2 + 2.0) / 4.0, 0, 1);
          b *= 0.9 + 0.25 * Math.sin(t * 0.8 + (p.flowPh || p.ph) * 6);
          // occasional pulse echo in field
          const pulsePos = ((t * 0.35 + (p.flowPh || 0)) % 1) * 4.5;
          const ep = Math.exp(-Math.pow((depth - pulsePos) * 0.9, 2));
          b += ep * 0.18;
          b += burstGlow * 0.10;
        } else {
          const depth = p.depth || Math.max(0, -p.z);
          const depthFade = sm(8.0, 2.5, depth);
          b = p.tone * (0.25 + 0.35 * depthFade) * (0.5 + 0.5 * Math.sin(t * 0.6 + p.ph * 8));
          b += burstGlow * 0.05;
        }

        b = b * (1 + 1.1 * qEff) + 0.12 * qEff;
        b = Math.min(b, 2.2);

        if (!(p.zf > 0 && p.sk < p.zf * 0.5 && !p.st) && b > 0.02) {
          const ss = Math.min(k, 1.5) * (1 + 0.7 * qEff);
          const buckets = p.col === 1 ? blueBuckets : (p.col === 2 ? hotBuckets : goldBuckets);
          push(buckets, sx, sy, ss, b);
        }

        // Streaming particles (drift further back / outward)
        if (p.st) {
          const u = ((t * p.sp + (p.ph || 0)) % 1);
          const fade = 1 - u;
          const bb = (0.14 + 0.40 * diff + 0.40 * rim) * fade * fade * (0.8 + burstGlow * 0.9);
          if (bb > 0.02) {
            const outward = 0.25 + 1.4 * p.dl;
            const backDir = p.back ? -1 : (p.x >= 0 ? 1 : -0.7);
            const X = sx + u * S * outward * (0.45 + q * 0.8) * backDir;
            const Y = sy - u * S * (0.08 + 0.45 * (p.dl - 0.3)) + Math.sin(t * 0.9 + p.ph * 20) * u * S * 0.05;
            const buckets = p.col === 1 ? blueBuckets : (p.col === 2 ? hotBuckets : goldBuckets);
            push(buckets, X, Y, Math.min(k, 1.4) * (0.75 - (p.depth || 0) * 0.03), Math.min(bb, 1.2));
          }
        }
      }

      // ---------- RENDER BINS ----------
      ctx.globalCompositeOperation = 'lighter';

      function renderBuckets(buckets, colorFn) {
        for (let i = 0; i < NB; i++) {
          const f = (i + 1) / NB;
          const bk = buckets[i];
          if (bk.n === 0) continue;
          ctx.fillStyle = colorFn(f);
          const sz = (0.8 + 1.45 * f) * sc;
          for (let j = 0; j < bk.n; j++) {
            const s = sz * bk.s[j];
            ctx.fillRect(bk.x[j] - s * 0.5, bk.y[j] - s * 0.5, s, s);
          }
          if (i >= NB - 2) {
            ctx.fillStyle = colorFn(f, true);
            for (let j = 0; j < bk.n; j++) {
              const s = sz * bk.s[j] * 3.0;
              ctx.fillRect(bk.x[j] - s * 0.5, bk.y[j] - s * 0.5, s, s);
            }
          }
        }
      }

      // Gold / amber
      renderBuckets(goldBuckets, (f, bloom) => {
        if (bloom) return 'rgba(255,170,50,0.06)';
        const r = Math.round(100 + Math.pow(f, 1.0) * 155);
        const g = Math.round(45 + Math.pow(f, 1.45) * 160);
        const b = Math.round(10 + Math.pow(f, 2.4) * 55);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + (0.32 + 0.62 * f) + ')';
      });

      // Blue / cyan
      renderBuckets(blueBuckets, (f, bloom) => {
        if (bloom) return 'rgba(80,210,255,0.055)';
        const r = Math.round(20 + Math.pow(f, 2.2) * 90);
        const g = Math.round(70 + Math.pow(f, 1.35) * 170);
        const b = Math.round(130 + Math.pow(f, 0.7) * 125);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + (0.30 + 0.64 * f) + ')';
      });

      // White / cyan-hot highlights
      renderBuckets(hotBuckets, (f, bloom) => {
        if (bloom) return 'rgba(180,245,255,0.07)';
        const r = Math.round(170 + Math.pow(f, 0.8) * 85);
        const g = Math.round(210 + Math.pow(f, 0.7) * 45);
        const b = Math.round(220 + Math.pow(f, 0.5) * 35);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + (0.30 + 0.68 * f) + ')';
      });

      // Soft central iris glow
      ctx.globalCompositeOperation = 'source-over';
      const glowR = S * 0.55;
      const grad = ctx.createRadialGradient(cx + irisShiftX * S * 0.25, cy - irisShiftY * S * 0.25, S * 0.02, cx, cy, glowR);
      grad.addColorStop(0, 'rgba(70,180,255,' + (0.025 + burstGlow * 0.03) + ')');
      grad.addColorStop(0.35, 'rgba(40,120,220,' + (0.015 + burstGlow * 0.015) + ')');
      grad.addColorStop(1, 'rgba(40,120,220,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);

      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(cv);

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [headX, headY, scale, lookAngle, lookTurn]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%', background: 'transparent' }}
    />
  );
}
