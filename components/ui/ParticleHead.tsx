// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

/**
 * ParticleHead — canvas-2D holographic particle brain (two hemispheres + cerebellum + brainstem).
 * Fills its parent (parent MUST have an explicit height). No dependencies.
 *
 * Keeps the original particle-system identity: point-cloud rendering, burst dispersion/reconstruction,
 * pointer-driven parallax rotation, bokeh atmosphere, and the same canvas integration contract.
 *
 * Props kept for compatibility:
 * - headX: horizontal anchor (0.5 = centred)
 * - expression: accepted but unused (brain has no facial expressions)
 * - burst: enables click/tap burst interaction (default true)
 */
export default function ParticleHead({ className = '', headX = 0.5, expression = 'auto', burst = true }) {
  const canvasRef = useRef(null);
  // ref, so changing props never rebuilds the point cloud
  const exprRef = useRef(expression);
  exprRef.current = expression;
  const burstEnabledRef = useRef(burst);
  burstEnabledRef.current = burst;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = 1, H = 1, DPR = 1;
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth || 1;
      H = cv.clientHeight || 1;
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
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

    // ---------- BRAIN GEOMETRY ----------
    // Coordinate system: y up-ish in math but we draw with screen y = cy - y*S.
    // Brain centered around y ~ 0.05. x: left/right hemispheres. z: front(+)/back(-).
    const HEM_GAP = 0.078;

    function cerebrumEnvelope(y) {
      // Human-brain-like profile: wider parietal, narrower frontal, temporal lobe bulge, rounded occipital.
      // y ranges roughly -0.56 (temporal base) to 0.66 (crown).
      const t = y;
      const hwBase = 0.50 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.08) / 0.60, 2)));
      const frontalNarrow = 1 - 0.16 * sm(0.05, 0.55, t) * sm(-0.2, 0.55, t);
      const parietalWide = 1 + 0.08 * Math.exp(-Math.pow((t - 0.18) / 0.22, 2));
      const hw = hwBase * frontalNarrow * parietalWide;

      const fdBase = 0.66 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.0) / 0.64, 2)));
      const frontalProj = 1 + 0.10 * sm(-0.25, 0.15, t) * sm(0.45, -0.05, t); // frontal lobe projects forward
      const fd = fdBase * frontalProj;

      const bdBase = 0.62 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.02) / 0.62, 2)));
      const occipital = 1 + 0.08 * Math.exp(-Math.pow((t - 0.0) / 0.28, 2));
      const bd = bdBase * occipital;

      // Temporal lobe bulge (lower sides/front).
      const temporal = 0.085 * Math.exp(-Math.pow((t + 0.26) / 0.16, 2));
      const temporalFront = temporal * (0.75 + 0.25 * sm(-0.4, 0.5, 0.0));

      return {
        hw: hw + temporal,
        fd: fd + temporalFront * 0.45,
        bd: bd + temporal * 0.30,
      };
    }

    function fissure(x, y, z) {
      // Deep medial longitudinal fissure separating hemispheres.
      const ax = Math.abs(x);
      const top = sm(-0.18, 0.60, y);
      const frontBack = 0.72 + 0.28 * Math.cos(z * 0.8);
      const depth = 0.28 * top * frontBack;
      const width = 0.065 + 0.055 * top;
      return depth * Math.exp(-Math.pow(ax / width, 2));
    }

    function lobeWarp(x, y, z) {
      // Broad anatomical shaping.
      let dy = 0;
      let dz = 0;
      const ax = Math.abs(x);

      // Frontal pole slopes down/forward.
      dy += -0.07 * sm(0.15, 0.72, z) * sm(0.25, -0.15, y);
      dz += 0.04 * sm(0.2, 0.7, z) * sm(-0.1, 0.25, y);

      // Occipital lobe rounds back.
      dz += 0.05 * sm(-0.15, -0.65, z);
      dy += -0.015 * sm(-0.2, -0.6, z) * sm(0.2, -0.1, y);

      // Temporal lobes droop and flare.
      dy += -0.06 * sm(0.12, 0.52, ax) * sm(-0.05, -0.42, y);
      dz += 0.015 * sm(0.2, 0.6, ax) * sm(-0.1, -0.35, y) * sm(-0.2, 0.4, z);

      // Parietal dome.
      dy += 0.03 * Math.exp(-Math.pow((y - 0.28) / 0.24, 2)) * Math.exp(-Math.pow(z / 0.45, 2));

      // Slight natural asymmetry (real brains are not perfectly symmetric).
      dy += 0.008 * Math.sin(x * 2.2 + z * 1.3);
      dz += 0.006 * Math.cos(x * 1.7 + y * 2.1);
      return { dy, dz };
    }

    function foldDisp(x, y, z) {
      // Organic cortical folds (gyri/sulci) using domain-warped multi-frequency fields.
      const s = x < 0 ? -1 : 1;
      const lx = x - s * HEM_GAP * 0.45; // local hemisphere coordinate
      const asym = s * 0.37;

      // Domain warp to break up regularity.
      const wx = lx + 0.10 * Math.sin(y * 7.2 + z * 3.1 + asym) + 0.05 * Math.sin(z * 13.0 - y * 4.0);
      const wy = y + 0.08 * Math.sin(lx * 6.4 - z * 4.3 + asym * 0.7) + 0.04 * Math.cos(z * 11.0 + lx * 2.0);
      const wz = z + 0.09 * Math.sin(lx * 5.8 + y * 5.2 - asym) + 0.04 * Math.sin(y * 12.0 - lx * 3.0);

      // Layered gyri/sulci (irregular, not concentric rings).
      const f1 = Math.sin(wx * 10.5 + wy * 2.6) * Math.sin(wy * 8.5 + wz * 3.6) * Math.sin(wz * 7.8 - wx * 2.2);
      const f2 = Math.sin(wx * 17.0 - wz * 6.2 + asym) * Math.sin(wy * 14.5 + wx * 3.2) * 0.72;
      const f3 = Math.sin((wx + wz) * 22.0 + wy * 7.5 + asym * 1.3) * Math.sin(wz * 18.0 - wy * 5.5) * 0.45;
      const f4 = Math.sin(wx * 28.0 + wz * 12.0) * Math.cos(wy * 24.0 - wz * 8.0 + asym) * 0.28;
      const a = f1 * 0.55 + f2 * 0.30 + f3 * 0.20 + f4 * 0.12;

      // Major anatomical sulci landmarks (deep grooves).
      const centralSulcus = -1.15 * Math.exp(-Math.pow(((wy - 0.12) + (wz - 0.02) * 0.72 + Math.abs(lx) * 0.18) / 0.050, 2)) * sm(0.10, 0.40, Math.abs(lx));
      const lateralSulcus = -1.0 * Math.exp(-Math.pow(((wy + 0.06) - Math.abs(lx) * 0.30 + (wz - 0.18) * 0.10) / 0.046, 2)) * sm(0.16, 0.48, Math.abs(lx)) * sm(0.55, -0.15, wz);
      const parietoOccipital = -0.75 * Math.exp(-Math.pow(((wz + 0.18) + wy * 0.28) / 0.060, 2)) * sm(0.10, 0.36, Math.abs(lx)) * sm(0.05, 0.45, wy);
      const precentral = -0.45 * Math.exp(-Math.pow(((wy - 0.24) + (wz - 0.0) * 0.55 + Math.abs(lx) * 0.10) / 0.055, 2)) * sm(0.12, 0.38, Math.abs(lx));
      const temporalGroove = -0.35 * Math.exp(-Math.pow(((wy + 0.22) + Math.abs(lx) * 0.08) / 0.055, 2)) * sm(0.20, 0.52, Math.abs(lx)) * sm(-0.35, 0.35, wz);

      const groove = centralSulcus + lateralSulcus + parietoOccipital + precentral + temporalGroove;
      return { a, groove, centralSulcus, lateralSulcus };
    }

    function brainSurfacePoint(theta, y) {
      // theta: 0..2PI around the brain cross-section.
      const env = cerebrumEnvelope(y);
      if (env.hw <= 0.001) return null;
      const sp = Math.sin(theta);
      const cp = Math.cos(theta);
      const sx = sp >= 0 ? 1 : -1;
      const ax = Math.abs(sp);

      // Base ellipsoid per hemisphere.
      let x = sx * (HEM_GAP * 0.45 + env.hw * Math.pow(ax, 0.86));
      let z = (cp >= 0 ? env.fd : env.bd) * Math.sign(cp) * Math.pow(Math.abs(cp), 0.90);
      let yy = y;

      // Lobe warps.
      const warp = lobeWarp(x, yy, z);
      yy += warp.dy;
      z += warp.dz;

      // Carve medial fissure.
      const fiss = fissure(x, yy, z);
      yy -= fiss * 1.05;
      // Pull hemispheres apart so the fissure reads clearly.
      x += sx * fiss * 0.22;
      // Slight inward wall at fissure for anatomical depth.
      if (ax < 0.12) z -= fiss * 0.08 * sm(0.12, 0.0, ax);

      // Surface normal approximation before folds.
      let nx = x - sx * HEM_GAP * 0.35;
      let ny = (yy - 0.04) * 0.95;
      let nz = z * 0.88;

      // Cortical folds displace along local normal.
      const fd = foldDisp(x, yy, z);
      const disp = (fd.a * 0.040) + fd.groove * 0.014;
      const nn = norm(nx, ny, nz);
      x += nn[0] * disp;
      yy += nn[1] * disp;
      z += nn[2] * disp;

      // Final normal (displaced direction + fold hint).
      const foldShade = fd.a * 0.7 + fd.groove * 0.9;
      const n2 = norm(nx + nn[0] * foldShade * 0.30, ny + nn[1] * foldShade * 0.30, nz + nn[2] * foldShade * 0.30);

      return { x, y: yy, z, nx: n2[0], ny: n2[1], nz: n2[2], fold: fd.a, groove: fd.groove };
    }

    // ---------- POINT STORE ----------
    const pts = [];
    function add(p) {
      // Explosion origin for burst/reconstruction (same concept as original).
      const o = norm(p.x + (R() - 0.5) * 1.4, p.y + 0.1 + (R() - 0.5) * 1.2, p.z + (R() - 0.5) * 1.4);
      const d = 1.5 + R() * 3.6;
      p.bx = o[0] * d;
      p.by = o[1] * d;
      p.bz = o[2] * d;
      p.dl = R();
      p.zf = 0;
      p.sk = R();
      p.st = 0;
      p.sp = 0;
      p.ph = R();
      if (p.tone === undefined) p.tone = 1;
      if (p.alpha === undefined) p.alpha = 1;
      pts.push(p);
      return p;
    }

    // ---------- BUILD CEREBRUM ----------
    const cerebrumYs = [];
    for (let y = -0.54; y <= 0.66; y += 0.016) cerebrumYs.push(y);
    const NA = 240;
    for (let j = 0; j < cerebrumYs.length; j++) {
      const y = cerebrumYs[j];
      const env = cerebrumEnvelope(y);
      const circ = Math.PI * (env.hw * 2 + env.fd + env.bd);
      const stride = Math.max(1, Math.round(NA * 0.022 / Math.max(circ, 0.1)));
      for (let i = 0; i < NA; i++) {
        if ((i + j * 5) % stride !== 0) continue;
        const theta = (i / NA) * Math.PI * 2;
        const p = brainSurfacePoint(theta, y);
        if (!p) continue;
        // Skip deep fissure interior points to keep the two hemispheres readable.
        const fiss = fissure(p.x, p.y, p.z);
        if (Math.abs(p.x) < 0.028 && fiss > 0.06 && p.y > -0.12) continue;

        // Darken sulci, brighten gyri so folds read clearly.
        const grooveDark = clamp(1 - Math.max(0, -p.fold) * 0.42 + p.groove * 0.12, 0.42, 1.35);
        const topGlow = 0.88 + 0.28 * sm(-0.1, 0.58, p.y);
        const lobeShade = 0.95 + 0.08 * sm(-0.2, 0.5, p.z) - 0.06 * sm(-0.15, -0.5, p.y);
        const tone = clamp(grooveDark * topGlow * lobeShade, 0.38, 1.55);

        add({
          x: p.x + (R() - 0.5) * 0.005,
          y: p.y + (R() - 0.5) * 0.005,
          z: p.z + (R() - 0.5) * 0.005,
          nx: p.nx, ny: p.ny, nz: p.nz,
          grp: 0,
          tone,
          fold: p.fold,
          groove: p.groove,
        });
      }
    }
    // ---------- CEREBELLUM ----------
    // Smaller, tightly folded structure under the occipital lobe (distinct texture).
    function cerebellumPoint(theta, phi) {
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const ct = Math.cos(theta), st = Math.sin(theta);
      // Flattened ellipsoid (wider than tall), tucked under occipital lobes.
      const rx = 0.36, ry = 0.145, rz = 0.25;
      let x = rx * cp * st;
      let y = ry * sp;
      let z = rz * cp * ct;

      // Dense parallel folia (horizontal ridges) + slight lateral variation.
      const folia = 0.016 * Math.sin(y * 78.0) + 0.009 * Math.sin(y * 118.0 + x * 10.0) + 0.005 * Math.sin(z * 26.0 + x * 6.0);
      const n0 = norm(x / (rx * rx), y / (ry * ry), z / (rz * rz));
      x += n0[0] * folia;
      y += n0[1] * folia;
      z += n0[2] * folia;

      // Position under posterior cerebrum.
      x *= 1.0;
      y += -0.46;
      z += -0.30;

      // Central vermis groove / slight split.
      const vermis = Math.exp(-Math.pow(x / 0.07, 2)) * 0.03;
      y -= vermis;
      x += (x >= 0 ? 1 : -1) * 0.018;

      const n = norm(n0[0], n0[1] + Math.sin(y * 78.0) * 0.35, n0[2]);
      return { x, y, z, nx: n[0], ny: n[1], nz: n[2], fold: Math.sin(y * 78.0) };
    }

    for (let j = 0; j < 56; j++) {
      const phi = -Math.PI * 0.48 + (j / 55) * Math.PI * 0.96;
      for (let i = 0; i < 140; i++) {
        const theta = (i / 140) * Math.PI * 2;
        if ((i + j * 3) % 2 !== 0) continue;
        const p = cerebellumPoint(theta, phi);
        // keep mostly back/lower volume tucked under cerebrum
        if (p.z > 0.08 && p.y > -0.32) continue;
        const tone = 0.68 + 0.20 * (0.5 + 0.5 * Math.sin(p.y * 78.0));
        add({
          x: p.x + (R() - 0.5) * 0.0035,
          y: p.y + (R() - 0.5) * 0.0035,
          z: p.z + (R() - 0.5) * 0.0035,
          nx: p.nx, ny: p.ny, nz: p.nz,
          grp: 2,
          tone,
          fold: p.fold,
        });
      }
    }

    // ---------- BRAINSTEM ----------
    // Narrow descending structure (midbrain/pons/medulla), integrated under the brain.
    for (let j = 0; j < 40; j++) {
      const t = j / 39;
      const y = -0.30 - t * 0.62;
      // Pons bulge then taper to medulla.
      const pons = 1 + 0.28 * Math.exp(-Math.pow((t - 0.22) / 0.16, 2));
      const r = lerp(0.145, 0.075, Math.pow(t, 0.85)) * pons;
      const zOff = lerp(-0.10, -0.01, t);
      const count = Math.max(16, Math.round(64 * (1 - t * 0.35)));
      for (let i = 0; i < count; i++) {
        if ((i + j * 2) % 2 !== 0) continue;
        const a = (i / count) * Math.PI * 2;
        const rib = 1 + 0.05 * Math.sin(y * 26.0) + 0.025 * Math.sin(a * 5.0);
        const rr = r * rib;
        const x = Math.cos(a) * rr * 1.08;
        const z = Math.sin(a) * rr * 0.92 + zOff;
        const n = norm(Math.cos(a), 0.15, Math.sin(a) * 0.9);
        add({
          x: x + (R() - 0.5) * 0.004,
          y: y + (R() - 0.5) * 0.004,
          z: z + (R() - 0.5) * 0.004,
          nx: n[0], ny: n[1], nz: n[2],
          grp: 2,
          tone: 0.68 + 0.1 * (1 - t),
          fold: Math.sin(y * 30.0),
        });
      }
    }

    // ---------- INTERNAL VOLUME PARTICLES ----------
    // A sparse inner cloud gives holographic depth (visible through translucent surface).
    for (let i = 0; i < 520; i++) {
      const y = -0.38 + R() * 0.88;
      const env = cerebrumEnvelope(y);
      if (env.hw <= 0.05) continue;
      const side = R() < 0.5 ? -1 : 1;
      const rx = env.hw * 0.75 * Math.sqrt(R());
      const rzMax = ((R() < 0.5 ? env.fd : env.bd) * 0.72);
      const rz = (R() * 2 - 1) * rzMax;
      const x = side * (HEM_GAP * 0.45 + rx);
      const z = rz * (0.4 + 0.6 * Math.sqrt(Math.max(0, 1 - Math.pow(rx / Math.max(env.hw, 0.001), 2))));
      // keep out of fissure
      if (Math.abs(x) < 0.05 && y > 0.0) continue;
      add({
        x, y: y + (R() - 0.5) * 0.02, z,
        nx: (R() - 0.5), ny: (R() - 0.5), nz: (R() - 0.5),
        grp: 3,
        tone: 0.28 + R() * 0.22,
        alpha: 0.35 + R() * 0.25,
        core: 1,
      });
    }

    // ---------- ATMOSPHERIC HALO PARTICLES ----------
    // A sparse field around the brain to preserve the "particle cloud" identity.
    for (let i = 0; i < 420; i++) {
      const u = R();
      const a = R() * Math.PI * 2;
      const b = Math.acos(2 * R() - 1);
      const rad = 0.72 + Math.pow(u, 0.5) * 1.15;
      const x = Math.cos(a) * Math.sin(b) * rad * 0.95;
      const y = Math.cos(b) * rad * 0.72 + 0.05;
      const z = Math.sin(a) * Math.sin(b) * rad * 0.95;
      add({
        x, y, z,
        nx: -x, ny: -y, nz: -z,
        grp: 4,
        tone: 0.18 + R() * 0.18,
        alpha: 0.18 + R() * 0.18,
        halo: 1,
      });
    }
    // ---------- DISSOLVING / STREAMING PARTICLES ----------
    // Preserve the original "particles drift away from the back" effect.
    for (const p of pts) {
      const zl = p.grp === 0 ? p.z : (p.grp === 2 ? p.z + 0.2 : p.z);
      p.zf = clamp((-zl - 0.02) / 0.75, 0, 1) * (p.grp === 4 ? 0.35 : 1);
      if (p.grp === 3) p.zf *= 0.15; // internal points mostly stable
      if (p.zf > 0.12 && R() < p.zf * 0.32) {
        p.st = 1;
        p.sp = 0.04 + R() * 0.11;
      }
    }

    // ---------- NEURAL PATHWAYS ----------
    // Curves distributed over the brain surface with traveling electrical pulses.
    function surfaceSnap(x, y, z) {
      // Project a point toward the brain surface envelope for a natural fit.
      const env = cerebrumEnvelope(clamp(y, -0.5, 0.62));
      const side = x < 0 ? -1 : 1;
      const lx = Math.abs(x) - HEM_GAP * 0.45;
      const hx = env.hw <= 0.001 ? 0.001 : env.hw;
      const hz = (z >= 0 ? env.fd : env.bd);
      const nx = lx / Math.max(hx, 0.001);
      const nz = z / Math.max(hz, 0.001);
      // keep point near shell
      const shell = 0.78 + 0.18 * Math.sin(x * 7 + y * 9 + z * 5);
      const sx = side * (HEM_GAP * 0.45 + clamp(nx, -1.2, 1.2) * hx * shell);
      const sz = clamp(nz, -1.2, 1.2) * Math.max(0.08, hz) * shell;
      // sample nearest-ish surface by evaluating brainSurfacePoint at coarse angle
      const theta = Math.atan2(sx, sz);
      const probe = brainSurfacePoint(theta, clamp(y, -0.5, 0.6));
      if (probe) {
        // blend toward actual surface
        return {
          x: lerp(sx, probe.x, 0.65),
          y: lerp(y, probe.y, 0.55),
          z: lerp(sz, probe.z, 0.65),
        };
      }
      return { x: sx, y, z: sz };
    }

    function makePath(seed) {
      // Deterministic-ish pseudo-random based on seed.
      let s = seed * 9301 + 49297;
      const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

      const side = rnd() < 0.5 ? -1 : 1;
      const y0 = -0.25 + rnd() * 0.72;
      const z0 = -0.45 + rnd() * 0.9;
      const x0 = side * (0.12 + rnd() * 0.38);
      const y1 = clamp(y0 + (rnd() - 0.5) * 0.55, -0.35, 0.55);
      const z1 = clamp(z0 + (rnd() - 0.5) * 0.8, -0.55, 0.58);
      const x1 = clamp(x0 + (rnd() - 0.5) * 0.55, -0.58, 0.58);
      // occasional cross-hemisphere bridge
      const cross = rnd() < 0.22;
      const xe = cross ? -x0 * (0.3 + rnd() * 0.7) : x1;

      const steps = 18 + Math.floor(rnd() * 18);
      const ptsArr = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wob1 = Math.sin(t * Math.PI * (1.5 + rnd() * 2.0) + seed) * 0.06;
        const wob2 = Math.cos(t * Math.PI * (1.2 + rnd() * 2.5) + seed * 0.7) * 0.05;
        let x = lerp(x0, xe, t) + wob1;
        let y = lerp(y0, y1, t) + wob2 * 0.6;
        let z = lerp(z0, z1, t) + wob2;
        // keep near cerebrum shell
        y = clamp(y, -0.42, 0.58);
        const p = surfaceSnap(x, y, z);
        // lift slightly outside surface so pulses read clearly
        const lift = 0.012 + 0.01 * Math.sin(t * Math.PI);
        const n = norm(p.x - (p.x < 0 ? -HEM_GAP * 0.3 : HEM_GAP * 0.3), p.y - 0.05, p.z);
        const px = p.x + n[0] * lift;
        const py = p.y + n[1] * lift;
        const pz = p.z + n[2] * lift;
        // Structured scatter vector so pathways stretch/float coherently during dispersion.
        const outward = norm(px + (rnd() - 0.5) * 0.35, py + 0.05 + (rnd() - 0.5) * 0.25, pz + (rnd() - 0.5) * 0.35);
        const scatter = 0.75 + rnd() * 1.15;
        ptsArr.push({
          x: px, y: py, z: pz,
          bx: outward[0] * scatter,
          by: outward[1] * scatter,
          bz: outward[2] * scatter,
          dl: rnd() * 0.55,
        });
      }
      return {
        pts: ptsArr,
        speed: 0.18 + rnd() * 0.32,
        phase: rnd(),
        hue: rnd(), // 0 cyan, 1 electric blue/white
        intensity: 0.82 + rnd() * 0.55,
        pulseCount: 1 + (rnd() < 0.45 ? 1 : 0),
      };
    }

    const pathways = [];
    for (let i = 0; i < 34; i++) pathways.push(makePath(i + 1));

    // Precompute faint pathway base dots (static neural network structure).
    const pathwayBase = [];
    for (const path of pathways) {
      for (let i = 0; i < path.pts.length; i++) {
        const p = path.pts[i];
        if (i % 2 !== 0) continue;
        pathwayBase.push({ x: p.x, y: p.y, z: p.z, tone: 0.22, alpha: 0.18, path });
      }
    }

    // ---------- BOKEH / AMBIENT ----------
    const spr = document.createElement('canvas');
    spr.width = spr.height = 128;
    {
      const b = spr.getContext('2d');
      const gr = b.createRadialGradient(64, 64, 0, 64, 64, 62);
      gr.addColorStop(0, 'rgba(70, 240, 255, 0.55)');
      gr.addColorStop(0.75, 'rgba(70, 240, 255, 0.70)');
      gr.addColorStop(0.92, 'rgba(120, 255, 245, 0.9)');
      gr.addColorStop(1, 'rgba(70, 240, 255, 0)');
      b.fillStyle = gr;
      b.beginPath();
      b.arc(64, 64, 62, 0, 6.3);
      b.fill();
    }
    const bokeh = [];
    for (let i = 0; i < 34; i++) bokeh.push({ x: R(), y: R(), r: 0.012 + Math.pow(R(), 2) * 0.07, a: 0.03 + 0.09 * R(), vx: (R() - .5) * 0.004, vy: -(0.001 + 0.004 * R()) });

    // ---------- RENDER STATE ----------
    const NB = 18;
    const buckets = [];
    for (let i = 0; i < NB; i++) buckets.push({ x: new Float32Array(pts.length * 2 + 2400), y: new Float32Array(pts.length * 2 + 2400), s: new Float32Array(pts.length * 2 + 2400), n: 0 });

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1.5, 1.5);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1.5, 1.5);
    };
    window.addEventListener('pointermove', onMove);

    const CY = 10.5;
    let origin = 0;
    const onDown = (e) => {
      if (!burstEnabledRef.current) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        origin = performance.now() / 1000 - 4;
      }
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
    function projectPoint(x, y, z, nx, ny, nz, c1, s1, ct, st, S, cx, cy, D) {
      // Rotate around Y then slight tilt around X.
      const x1 = x * c1 + z * s1;
      const z1 = -x * s1 + z * c1;
      const nx1 = nx * c1 + nz * s1;
      const nz1 = -nx * s1 + nz * c1;

      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      const ny2 = ny * ct - nz1 * st;
      const nz2 = ny * st + nz1 * ct;

      const k = D / (D - z2);
      return { sx: cx + x1 * S * k, sy: cy - y2 * S * k, z: z2, k, nx: nx1, ny: ny2, nz: nz2 };
    }

    function pushBucket(sx, sy, k, b, buckets, NB) {
      if (b <= 0.02) return;
      const bi = Math.max(0, Math.min(NB - 1, (b * NB * 0.55) | 0));
      const bk = buckets[bi];
      if (bk.n >= bk.x.length) return;
      bk.x[bk.n] = sx;
      bk.y[bk.n] = sy;
      bk.s[bk.n] = k;
      bk.n++;
    }

    let raf = 0;
    let visible = true;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function frame(ms) {
      if (!visible) { raf = 0; return; }
      const t = ms / 1000;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      const cx = W * headX;
      const cy = H * 0.42;
      const S = Math.min(H * 0.30, W * 0.28);
      const D = 6.2;
      const sc = Math.max(0.6, H / 900);

      // Bokeh atmosphere
      for (const b of bokeh) {
        b.x += b.vx * 0.016;
        b.y += b.vy * 0.016;
        if (b.y < -0.1) b.y = 1.1;
        if (b.x < -0.1) b.x = 1.1;
        if (b.x > 1.1) b.x = -0.1;
        const r = b.r * H;
        ctx.globalAlpha = b.a;
        ctx.drawImage(spr, b.x * W + mx * r * 2.5 - r, b.y * H + my * r * 1.5 - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      const cycle = (((t - origin) % CY) + CY) % CY;
      const E = burstEnabledRef.current ? burstAmt(cycle) : 0;
      const burstGlow = E * E;

      // Rotation: subtle continuous + pointer influence.
      const autoYaw = reduceMotion ? 0 : t * 0.22;
      const yaw = autoYaw + Math.sin(t * 0.28) * 0.08 + mx * 0.35;
      const tilt = -0.08 + Math.cos(t * 0.22) * 0.03 + my * 0.16;
      const c1 = Math.cos(yaw), s1 = Math.sin(yaw);
      const ct = Math.cos(tilt), st = Math.sin(tilt);

      // Breathing pulse (subtle) + expansion during burst.
      const breathe = 1 + (reduceMotion ? 0 : (Math.sin(t * 1.8) * 0.012 + Math.sin(t * 0.9 + 0.4) * 0.006));
      const pulse = breathe + burstGlow * 0.12;

      // Light direction
      const L = [-0.45, 0.52, 0.72];
      const L2 = [0.55, -0.15, 0.45]; // secondary fill

      for (const b of buckets) b.n = 0;

      // ---------- DRAW BRAIN POINTS ----------
      for (const p of pts) {
        // Preserve original "dissolving back" behavior.
        if (p.zf > 0 && p.sk < p.zf * 0.45) {
          if (!p.st) continue;
        }

        let x = p.x * pulse;
        let y = p.y * pulse;
        let z = p.z * pulse;
        let nx = p.nx, ny = p.ny, nz = p.nz;

        // Burst/disintegration: synchronized expansion and scatter.
        let q = Math.max(0, Math.min(1, E * 1.45 - p.dl * 0.55));
        q = q * q * (3 - 2 * q);
        if (q > 0) {
          x += p.bx * q;
          y += p.by * q;
          z += p.bz * q;
          const sw = q * (1 - q) * 2.6;
          const cs = Math.cos(sw), sn = Math.sin(sw);
          const xs = x * cs + z * sn;
          z = -x * sn + z * cs;
          x = xs;
        }

        const pr = projectPoint(x, y, z, nx, ny, nz, c1, s1, ct, st, S, cx, cy, D);
        const diff = Math.max(0, pr.nx * L[0] + pr.ny * L[1] + pr.nz * L[2]);
        const fill = Math.max(0, pr.nx * L2[0] + pr.ny * L2[1] + pr.nz * L2[2]) * 0.25;
        const rim = Math.pow(1 - Math.min(1, Math.abs(pr.nz)), 2.6);

        let b;
        if (p.grp === 3) {
          // Internal holographic volume.
          b = (0.10 + 0.18 * diff + 0.10 * rim) * (p.alpha || 0.4);
          b *= 0.8 + 0.3 * clamp((pr.z + 1.2) / 2.4, 0, 1);
        } else if (p.grp === 4) {
          // Atmospheric halo.
          const fade = clamp(1.1 - Math.abs(pr.z) * 0.35, 0.15, 0.9);
          b = (0.08 + 0.10 * diff) * (p.alpha || 0.2) * fade;
          b += (0.02 + 0.06 * burstGlow) * (p.alpha || 0.2);
        } else {
          // Brain surface (cerebrum/cerebellum/brainstem).
          const front = pr.nz >= 0 ? 1 : 0.28;
          b = (0.14 + 0.72 * diff + fill + 0.95 * rim) * front * p.tone;
          b *= 0.78 + 0.28 * clamp((pr.z + 1.2) / 2.4, 0, 1);
          // Sulci read darker, gyri slightly brighter.
          if (p.fold !== undefined) b *= 0.90 + 0.20 * clamp(p.fold, -1, 1);
          // Make cerebellum/brainstem read as a distinct structure.
          if (p.grp === 2) b *= 0.88 + 0.10 * clamp(p.fold || 0, -1, 1);
          // Holographic boost during burst.
          b += burstGlow * 0.10 * (0.4 + rim);
        }

        // Fade points during burst dispersion so they feel like they're flying apart.
        b *= 1 - q * 0.18;

        if (!(p.zf > 0 && p.sk < p.zf * 0.45) && b > 0.02) {
          pushBucket(pr.sx, pr.sy, pr.k, Math.min(b, 1.7), buckets, NB);
        }

        // Streaming particles (original effect): drift away from back/edges.
        if (p.st) {
          const u = ((t * p.sp + p.ph) % 1);
          const fade = 1 - u;
          const bb = (0.16 + 0.45 * diff + 0.45 * rim) * fade * fade * (0.9 + burstGlow * 0.8);
          if (bb > 0.02) {
            const X = pr.sx + u * S * (0.30 + 1.6 * p.dl) * (0.6 + q * 0.8);
            const Y = pr.sy - u * S * (0.10 + 0.45 * (p.dl - 0.3)) + Math.sin(t * 0.9 + p.ph * 20) * u * S * 0.05;
            pushBucket(X, Y, pr.k * 0.8, Math.min(bb, 1.2), buckets, NB);
          }
        }
      }
      // ---------- NEURAL PATHWAYS + ELECTRICAL IMPULSES ----------
      // Persistent network: stays visible and active even when the brain surface disperses.
      const activity = 1 + burstGlow * 2.2; // more active during expansion/reconstruction
      const disperse = clamp((E - 0.35) / 0.65, 0, 1); // earlier, smoother dispersion blend
      const pathwayVis = 0.95 + disperse * 0.25; // keep pathways prominent during dispersion
      for (let pi = 0; pi < pathways.length; pi++) {
        const path = pathways[pi];
        const ptsArr = path.pts;
        const n = ptsArr.length - 1;
        if (n < 2) continue;

        // Faint baseline pathway structure (persistent neural scaffold).
        for (let i = 0; i <= n; i++) {
          const p0 = ptsArr[i];
          let px = p0.x * pulse;
          let py = p0.y * pulse;
          let pz = p0.z * pulse;
          // Structured dispersion: pathways stretch outward with the particle field but remain connected.
          let qn = Math.max(0, Math.min(1, E * 1.35 - (p0.dl || 0) * 0.45));
          qn = qn * qn * (3 - 2 * qn);
          if (qn > 0) {
            px += (p0.bx || 0) * qn;
            py += (p0.by || 0) * qn;
            pz += (p0.bz || 0) * qn;
            const sw = qn * (1 - qn) * 1.4;
            const cs = Math.cos(sw), sn = Math.sin(sw);
            const xs = px * cs + pz * sn;
            pz = -px * sn + pz * cs;
            px = xs;
          }
          // Keep a gentle outward stretch even before full scatter.
          const stretch = 1 + burstGlow * 0.08;
          px *= stretch; py *= stretch; pz *= stretch;

          const pr = projectPoint(px, py, pz, px, py + 0.1, pz, c1, s1, ct, st, S, cx, cy, D);
          const front = pr.nz >= -0.2 ? 1 : 0.42;
          const baseB = (0.11 + 0.10 * front) * (0.85 + 0.35 * path.intensity) * pathwayVis;
          pushBucket(pr.sx, pr.sy, pr.k, Math.min(baseB, 1.1), buckets, NB);
        }

        // Traveling electrical pulses.
        const pulses = path.pulseCount + (burstGlow > 0.25 ? 1 : 0);
        for (let k = 0; k < pulses; k++) {
          const speed = path.speed * (0.95 + 0.35 * Math.sin(t * 0.7 + pi));
          const head = (t * speed * activity * 0.24 + path.phase + k * 0.41) % 1;
          const tailLen = 0.14 + 0.08 * path.intensity + burstGlow * 0.04;
          // draw pulse head + tail
          const samples = 12;
          let prevSx = null, prevSy = null, prevHead = 0;
          for (let sIdx = 0; sIdx < samples; sIdx++) {
            const u = head - (sIdx / samples) * tailLen;
            if (u < 0 || u > 1) { prevSx = null; continue; }
            const fIdx = u * n;
            const i0 = Math.floor(fIdx);
            const i1 = Math.min(n, i0 + 1);
            const ft = fIdx - i0;
            const a = ptsArr[i0];
            const bpt = ptsArr[i1];
            let px = lerp(a.x, bpt.x, ft) * pulse;
            let py = lerp(a.y, bpt.y, ft) * pulse;
            let pz = lerp(a.z, bpt.z, ft) * pulse;

            // Interpolated structured scatter so signals ride the exposed, dispersing network.
            const dl = lerp(a.dl || 0, bpt.dl || 0, ft);
            let qn = Math.max(0, Math.min(1, E * 1.35 - dl * 0.45));
            qn = qn * qn * (3 - 2 * qn);
            if (qn > 0) {
              px += lerp(a.bx || 0, bpt.bx || 0, ft) * qn;
              py += lerp(a.by || 0, bpt.by || 0, ft) * qn;
              pz += lerp(a.bz || 0, bpt.bz || 0, ft) * qn;
              const sw = qn * (1 - qn) * 1.4;
              const cs = Math.cos(sw), sn = Math.sin(sw);
              const xs = px * cs + pz * sn;
              pz = -px * sn + pz * cs;
              px = xs;
            }
            const stretch = 1 + burstGlow * 0.08;
            px *= stretch; py *= stretch; pz *= stretch;

            const pr = projectPoint(px, py, pz, px, py + 0.1, pz, c1, s1, ct, st, S, cx, cy, D);
            const headness = 1 - sIdx / samples;
            const front = pr.nz >= -0.2 ? 1 : 0.42;
            // Bright pulse: white-cyan head, cyan tail (stays strong during dispersion).
            const pulseB = (0.42 + 1.75 * headness * headness) * front * path.intensity * (0.9 + 0.3 * Math.sin(t * 7 + pi)) * (1.0 + disperse * 0.15);
            pushBucket(pr.sx, pr.sy, pr.k * (0.9 + headness * 0.25), Math.min(pulseB, 2.0), buckets, NB);

            // Glow halo around the head of the pulse.
            if (sIdx === 0) {
              for (let g = 0; g < 5; g++) {
                const ang = g * Math.PI * 0.4 + t * 2.2;
                const r = 0.007 + 0.005 * Math.sin(t * 4 + g);
                const gx = px + Math.cos(ang) * r;
                const gy = py + Math.sin(ang) * r;
                const gpr = projectPoint(gx, gy, pz, gx, gy + 0.1, pz, c1, s1, ct, st, S, cx, cy, D);
                pushBucket(gpr.sx, gpr.sy, gpr.k, Math.min(0.72 * path.intensity * front, 1.4), buckets, NB);
              }
            }

            // Connective electrical arc (clearly visible during dispersion).
            if (prevSx !== null) {
              ctx.globalCompositeOperation = 'lighter';
              const alpha = (0.05 + 0.16 * ((headness + prevHead) * 0.5)) * front * pathwayVis;
              ctx.strokeStyle = `rgba(140,255,252,${Math.min(0.42, alpha)})`;
              ctx.lineWidth = (0.8 + 1.8 * headness) * sc;
              ctx.beginPath();
              ctx.moveTo(prevSx, prevSy);
              ctx.lineTo(pr.sx, pr.sy);
              ctx.stroke();
            }
            prevSx = pr.sx; prevSy = pr.sy; prevHead = headness;
          }
        }

        // Occasional synapse burst at random nodes (also follows scatter).
        const syn = (Math.sin(t * (1.1 + path.speed) + pi * 2.1) * 0.5 + 0.5);
        if (syn > 0.955) {
          const idx = Math.floor((Math.sin(pi * 13.7 + t * 0.2) * 0.5 + 0.5) * n);
          const sp = ptsArr[clamp(idx, 0, n)];
          let px = sp.x * pulse;
          let py = sp.y * pulse;
          let pz = sp.z * pulse;
          let qn = Math.max(0, Math.min(1, E * 1.35 - (sp.dl || 0) * 0.45));
          qn = qn * qn * (3 - 2 * qn);
          if (qn > 0) { px += (sp.bx || 0) * qn; py += (sp.by || 0) * qn; pz += (sp.bz || 0) * qn; }
          const stretch = 1 + burstGlow * 0.08;
          px *= stretch; py *= stretch; pz *= stretch;
          const pr = projectPoint(px, py, pz, px, py + 0.1, pz, c1, s1, ct, st, S, cx, cy, D);
          pushBucket(pr.sx, pr.sy, pr.k, 1.9, buckets, NB);
        }
      }
      // ---------- RENDER BINS ----------
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < NB; i++) {
        const f = (i + 1) / NB;
        const bk = buckets[i];

        // Holographic cyan/teal ramp.
        const rC = Math.round(18 + Math.pow(f, 2.6) * 170);
        const gC = Math.round(70 + Math.pow(f, 1.35) * 175);
        const bC = Math.round(95 + Math.pow(f, 0.9) * 150);
        const aC = 0.30 + 0.62 * f;
        ctx.fillStyle = `rgba(${rC},${gC},${bC},${aC})`;

        const sz = (0.78 + 1.45 * f) * sc;
        for (let j = 0; j < bk.n; j++) {
          const s = sz * bk.s[j];
          ctx.fillRect(bk.x[j] - s * 0.5, bk.y[j] - s * 0.5, s, s);
        }

        // Bloom on bright dots (electrical pulses / hot spots)
        if (i >= NB - 3) {
          ctx.fillStyle = `rgba(120,255,245,${0.035 + (i - (NB - 3)) * 0.018})`;
          for (let j = 0; j < bk.n; j++) {
            const s = sz * bk.s[j] * 3.2;
            ctx.fillRect(bk.x[j] - s * 0.5, bk.y[j] - s * 0.5, s, s);
          }
        }
      }

      // Subtle scanline/glow wash for holographic feel (very light).
      ctx.globalCompositeOperation = 'source-over';
      const glowR = S * 1.25;
      const grad = ctx.createRadialGradient(cx, cy - S * 0.05, S * 0.05, cx, cy - S * 0.05, glowR);
      grad.addColorStop(0, `rgba(40,240,255,${0.025 + burstGlow * 0.03})`);
      grad.addColorStop(0.55, `rgba(40,200,255,${0.012 + burstGlow * 0.015})`);
      grad.addColorStop(1, 'rgba(40,200,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - glowR, cy - glowR - S * 0.1, glowR * 2, glowR * 2);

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
  }, [headX]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
}
