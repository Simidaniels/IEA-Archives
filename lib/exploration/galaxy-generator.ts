import type { GalaxyMorphology, GalaxyType } from "./types";
import { DEFAULT_MORPHOLOGY } from "./types";

/**
 * Pure, deterministic procedural galaxy generator. Given a galaxy's
 * morphology it returns typed arrays ready for BufferGeometry — no three.js
 * scene objects and no Math.random, so output is identical for a given seed
 * on server, client and between mounts (SSR / strict-mode safe).
 *
 * Coordinate convention: the disc lies in the XY plane (x, y in-plane,
 * z = vertical thickness), matching the pre-existing flight-scene galaxies.
 * Positions are scaled by `radius` (unit disc by default).
 */

export type QualityTier = "low" | "medium" | "high";
export type GalaxyBudgetKind = "hero" | "distant" | "backdrop" | "map";

/** Point budgets per tier and role. Dust/nebula/halo/globular layers are
 * carved out of these totals (see generateGalaxy). */
export const GALAXY_QUALITY_BUDGETS: Record<
  QualityTier,
  Record<GalaxyBudgetKind, number>
> = {
  low: { hero: 8000, distant: 1600, backdrop: 1200, map: 500 },
  medium: { hero: 20000, distant: 4500, backdrop: 2500, map: 800 },
  high: { hero: 45000, distant: 9000, backdrop: 4000, map: 1200 },
};

export type ResolvedMorphology = Required<GalaxyMorphology>;

export interface PointLayer {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  brightness: Float32Array;
  phases: Float32Array;
  count: number;
}

export interface GalaxyLayers {
  stars: PointLayer;
  dust: PointLayer;
  nebula: PointLayer;
  halo: PointLayer;
  globular: PointLayer;
}

export interface GeneratedGalaxy {
  morphology: ResolvedMorphology;
  layers: GalaxyLayers;
  totalPoints: number;
  /** Bounding radius of the star positions (= radius * ~1.05). */
  boundingRadius: number;
}

/** mulberry32 — duplicated here so this module stays dependency-free. */
function mulberry32(seed: number): () => number {
  let value = seed | 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximate standard normal from seeded uniforms. */
function gauss(rand: () => number): number {
  return (rand() + rand() + rand() + rand() - 2) / 0.57735026919;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Blackbody-ish stops: [temperature K, r, g, b]. */
const BLACKBODY: Array<[number, number, number, number]> = [
  [2600, 1.0, 0.36, 0.16],
  [3400, 1.0, 0.52, 0.26],
  [4300, 1.0, 0.68, 0.4],
  [5200, 1.0, 0.82, 0.57],
  [6200, 1.0, 0.93, 0.77],
  [7500, 1.0, 0.98, 0.93],
  [10000, 0.86, 0.91, 1.0],
  [15000, 0.72, 0.82, 1.0],
  [25000, 0.62, 0.76, 1.0],
];

/** Colour for a star of the given temperature (K), written into `out`. */
function blackbody(tempK: number, out: [number, number, number]): void {
  const t = clamp(tempK, 2600, 25000);
  for (let i = 1; i < BLACKBODY.length; i += 1) {
    const hi = BLACKBODY[i]!;
    if (t <= hi[0]) {
      const lo = BLACKBODY[i - 1]!;
      const f = (t - lo[0]) / (hi[0] - lo[0]);
      out[0] = lo[1] + (hi[1] - lo[1]) * f;
      out[1] = lo[2] + (hi[2] - lo[2]) * f;
      out[2] = lo[3] + (hi[3] - lo[3]) * f;
      return;
    }
  }
  const last = BLACKBODY[BLACKBODY.length - 1]!;
  out[0] = last[1];
  out[1] = last[2];
  out[2] = last[3];
}

/** Resolve optional morphology fields to concrete values (per-type defaults). */
export function resolveMorphology(
  morph: GalaxyMorphology | undefined,
  fallbackSeed?: number,
): ResolvedMorphology {
  const m: GalaxyMorphology = morph ?? {};
  const type: GalaxyType = m.type ?? DEFAULT_MORPHOLOGY.type;
  const out: ResolvedMorphology = {
    ...DEFAULT_MORPHOLOGY,
    ...m,
    type,
    seed: m.seed ?? fallbackSeed ?? DEFAULT_MORPHOLOGY.seed,
  };
  const has = (k: keyof GalaxyMorphology) => m[k] !== undefined;
  switch (type) {
    case "elliptical":
      if (!has("armCount")) out.armCount = 0;
      if (!has("starPopulation")) out.starPopulation = 0.08;
      if (!has("dustAmount")) out.dustAmount = 0.04;
      if (!has("nebulaDensity")) out.nebulaDensity = 0;
      if (!has("bulgeFlattening")) out.bulgeFlattening = 0.6;
      if (!has("bulgeRadius")) out.bulgeRadius = 0.5;
      if (!has("diskThickness")) out.diskThickness = 0.25;
      if (!has("rotationSpeed")) out.rotationSpeed = 0.002;
      break;
    case "lenticular":
      if (!has("armCount")) out.armCount = 0;
      if (!has("starPopulation")) out.starPopulation = 0.2;
      if (!has("dustAmount")) out.dustAmount = 0.12;
      if (!has("nebulaDensity")) out.nebulaDensity = 0.03;
      if (!has("bulgeRadius")) out.bulgeRadius = 0.3;
      if (!has("bulgeFlattening")) out.bulgeFlattening = 0.55;
      if (!has("diskThickness")) out.diskThickness = 0.1;
      if (!has("rotationSpeed")) out.rotationSpeed = 0.005;
      break;
    case "ring":
      if (!has("armCount")) out.armCount = 0;
      if (!has("starPopulation")) out.starPopulation = 0.45;
      if (!has("dustAmount")) out.dustAmount = 0.25;
      if (!has("nebulaDensity")) out.nebulaDensity = 0.3;
      if (!has("bulgeRadius")) out.bulgeRadius = 0.25;
      if (!has("diskThickness")) out.diskThickness = 0.05;
      break;
    case "irregular":
      if (!has("armCount")) out.armCount = 0;
      if (!has("starPopulation")) out.starPopulation = 0.7;
      if (!has("dustAmount")) out.dustAmount = 0.7;
      if (!has("nebulaDensity")) out.nebulaDensity = 0.7;
      if (!has("bulgeRadius")) out.bulgeRadius = 0.18;
      if (!has("bulgeFlattening")) out.bulgeFlattening = 0.9;
      if (!has("diskThickness")) out.diskThickness = 0.18;
      if (!has("rotationSpeed")) out.rotationSpeed = 0.004;
      break;
    case "barred-spiral":
      if (!has("barLength") || out.barLength <= 0) out.barLength = 0.38;
      break;
    case "spiral":
      if (!has("barLength")) out.barLength = 0;
      break;
  }
  out.armCount = clamp(Math.round(out.armCount), 0, 6);
  out.armTightness = clamp(out.armTightness, 5, 45);
  out.armSpread = clamp(out.armSpread, 0, 1);
  out.barLength = clamp(out.barLength, 0, 0.8);
  out.bulgeRadius = clamp(out.bulgeRadius, 0.02, 0.6);
  out.bulgeFlattening = clamp(out.bulgeFlattening, 0.3, 1);
  out.diskThickness = clamp(out.diskThickness, 0.01, 0.35);
  out.tiltDeg = clamp(out.tiltDeg, 0, 90);
  out.starPopulation = clamp(out.starPopulation, 0, 1);
  out.dustAmount = clamp(out.dustAmount, 0, 1);
  out.nebulaDensity = clamp(out.nebulaDensity, 0, 1);
  out.rotationSpeed = clamp(out.rotationSpeed, 0, 0.05);
  return out;
}

function emptyLayer(count: number): PointLayer {
  return {
    positions: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    sizes: new Float32Array(count),
    brightness: new Float32Array(count),
    phases: new Float32Array(count),
    count,
  };
}

interface Fractions {
  bulge: number;
  bar: number;
  arm: number;
  disk: number;
  ring: number;
  clump: number;
  diffuse: number;
  halo: number;
  dust: number;
  nebula: number;
  globular: number;
}

function fractionsFor(m: ResolvedMorphology): Fractions {
  const f: Fractions = {
    bulge: 0, bar: 0, arm: 0, disk: 0, ring: 0, clump: 0, diffuse: 0,
    halo: 0.03, dust: 0, nebula: 0, globular: 0.012,
  };
  switch (m.type) {
    case "spiral":
      f.bulge = 0.2; f.arm = 0.5; f.disk = 0.27;
      f.dust = 0.11 * m.dustAmount; f.nebula = 0.035 * m.nebulaDensity;
      break;
    case "barred-spiral":
      f.bulge = 0.16; f.bar = 0.17; f.arm = 0.42; f.disk = 0.22;
      f.dust = 0.11 * m.dustAmount; f.nebula = 0.035 * m.nebulaDensity;
      break;
    case "elliptical":
      f.bulge = 0.94; f.halo = 0.05;
      break;
    case "lenticular":
      f.bulge = 0.42; f.disk = 0.53; f.halo = 0.04;
      f.dust = 0.03 * m.dustAmount;
      break;
    case "ring":
      f.bulge = 0.24; f.ring = 0.58; f.disk = 0.12; f.halo = 0.03;
      f.dust = 0.05 * m.dustAmount; f.nebula = 0.03 * m.nebulaDensity;
      break;
    case "irregular":
      f.bulge = 0.12; f.clump = 0.62; f.diffuse = 0.2; f.halo = 0.03;
      f.nebula = 0.05 * m.nebulaDensity;
      break;
  }
  return f;
}

export interface GenerateOptions {
  tier?: QualityTier;
  kind?: GalaxyBudgetKind;
  /** Scale positions so the disc radius equals this (unit disc by default). */
  radius?: number;
  /** Explicit point total; overrides tier/kind budget. */
  totalPoints?: number;
}

/**
 * Generate one galaxy. Deterministic for a given (morphology.seed, tier,
 * kind, radius). Star positions are sampled from the galaxy's structure:
 * logarithmic arms (r = a·e^(b·θ)) with radius-widening scatter, a central
 * bar with arms from its ends, a Sersic-like bulge, exponential disk,
 * de Vaucouleurs-like elliptical body, ring, or clumpy irregular profile.
 */
export function generateGalaxy(
  morphInput: GalaxyMorphology | undefined,
  options: GenerateOptions = {},
): GeneratedGalaxy {
  const m = resolveMorphology(morphInput);
  const tier: QualityTier = options.tier ?? "medium";
  const kind: GalaxyBudgetKind = options.kind ?? "hero";
  const radius = options.radius ?? 1;
  const total = Math.max(
    16,
    Math.round(options.totalPoints ?? GALAXY_QUALITY_BUDGETS[tier][kind]),
  );
  const rand = mulberry32(m.seed);
  const fr = fractionsFor(m);

  const dustCount = Math.round(total * fr.dust);
  const nebulaCount = Math.round(total * fr.nebula);
  const haloCount = Math.round(total * fr.halo);
  const globCount = Math.round(total * fr.globular);
  const starCount = Math.max(1, total - dustCount - nebulaCount - haloCount - globCount);

  const stars = emptyLayer(starCount);
  const dust = emptyLayer(dustCount);
  const nebula = emptyLayer(nebulaCount);
  const halo = emptyLayer(haloCount);
  const globular = emptyLayer(globCount);

  const coreRgb = hexToRgb(m.coreColor);
  const armRgb = hexToRgb(m.armColor);
  const tmp: [number, number, number] = [0, 0, 0];

  // --- structure helpers (unit disc, XY plane) ---
  const arms = Math.max(1, m.armCount || 2);
  const totalWind = clamp(55 / m.armTightness, 1.8, 5.2);
  const rStart = m.type === "barred-spiral" ? Math.max(0.12, m.barLength * 0.85) : 0.13;
  const armOffset = (arm: number) =>
    (arm / arms) * Math.PI * 2 + (m.type === "barred-spiral" ? 0 : 0.4);
  const armTheta = (arm: number, r: number) => {
    const lr = clamp(Math.log(Math.max(r, rStart) / rStart) / Math.log(1 / rStart), 0, 1.15);
    return armOffset(arm) + totalWind * lr;
  };
  const vertical = (u: number, flare = 1) =>
    gauss(rand) * m.diskThickness * (0.12 + 0.5 * u) * flare;

  const writeStar = (
    layer: PointLayer, i: number,
    x: number, y: number, z: number,
    tempK: number, bright: number, sizeBase: number,
  ) => {
    blackbody(tempK + (rand() - 0.5) * 900, tmp);
    const v = 0.82 + rand() * 0.36;
    layer.positions[i * 3] = x * radius;
    layer.positions[i * 3 + 1] = y * radius;
    layer.positions[i * 3 + 2] = z * radius;
    layer.colors[i * 3] = tmp[0] * bright * v;
    layer.colors[i * 3 + 1] = tmp[1] * bright * v;
    layer.colors[i * 3 + 2] = tmp[2] * bright * v;
    // Power-law sizes: many dim/small, few bright/large.
    layer.sizes[i] = sizeBase * (0.45 + Math.pow(rand(), 3) * 2.4);
    layer.brightness[i] = bright * v;
    layer.phases[i] = rand() * Math.PI * 2;
  };

  // Irregular clump centres (seeded, asymmetric, offset core).
  const clumps: Array<{ x: number; y: number; s: number; w: number }> = [];
  if (m.type === "irregular") {
    let wsum = 0;
    for (let c = 0; c < 9; c += 1) {
      const a = rand() * Math.PI * 2;
      const rr = c === 0 ? 0.1 : Math.pow(rand(), 0.7) * 0.72;
      const s = 0.07 + rand() * 0.13;
      const w = 0.5 + rand();
      wsum += w;
      clumps.push({ x: Math.cos(a) * rr + 0.08, y: Math.sin(a) * rr - 0.05, s, w });
    }
    for (const c of clumps) c.w /= wsum;
  }

  // --- main star populations ---
  const bulgeEnd = fr.bulge;
  const barEnd = bulgeEnd + fr.bar;
  const armEnd = barEnd + fr.arm;
  const ringEnd = armEnd + fr.ring;
  const clumpEnd = ringEnd + fr.clump;
  const diskEnd = clumpEnd + fr.disk;

  for (let i = 0; i < starCount; i += 1) {
    const pick = rand();
    let x = 0, y = 0, z = 0;
    let tempK = 5800;
    let bright = 0.7;

    if (pick < bulgeEnd) {
      // Bulge / elliptical body: concentrated, flattened ellipsoid.
      const concentrated =
        m.type === "elliptical"
          ? Math.pow(rand(), 2.1) * Math.min(m.bulgeRadius * 2.1, 0.95)
          : Math.pow(rand(), 1.9) * m.bulgeRadius;
      const a = rand() * Math.PI * 2;
      const flat = m.type === "elliptical" ? 1 : m.bulgeFlattening;
      x = Math.cos(a) * concentrated;
      y = Math.sin(a) * concentrated * (m.type === "elliptical" ? 0.82 : 1);
      z = clamp(
        gauss(rand) * concentrated * flat * (m.type === "elliptical" ? 0.62 : 0.5),
        -0.6,
        0.6,
      );
      if (m.type === "irregular") { x += 0.08; y -= 0.05; }
      // Old population: warm yellow-orange → red outward.
      tempK = 5200 - concentrated * 2600 + (rand() - 0.5) * 700;
      bright = 0.85 - clamp(concentrated, 0, 1) * 0.35;
    } else if (pick < barEnd) {
      // Central bar along X; arms emerge from its ends (see arm offsets).
      const t = rand() * 2 - 1;
      const s = Math.sign(t) * Math.pow(Math.abs(t), 0.75) * m.barLength;
      x = s;
      y = gauss(rand) * 0.045 * (1 - Math.abs(s) / Math.max(m.barLength, 0.01) * 0.4);
      z = vertical(Math.abs(s) / Math.max(m.barLength, 0.01)) * 0.7;
      tempK = 4800 + rand() * 1400;
      bright = 0.8;
    } else if (pick < armEnd) {
      // Logarithmic spiral arm with radius-widening Gaussian scatter.
      const arm = Math.floor(rand() * arms);
      const u = rStart + Math.pow(rand(), 0.8) * (1 - rStart);
      const theta = armTheta(arm, u) + gauss(rand) * m.armSpread * (0.03 + 0.16 * u);
      x = Math.cos(theta) * u + gauss(rand) * m.armSpread * 0.02;
      y = Math.sin(theta) * u + gauss(rand) * m.armSpread * 0.02;
      z = vertical(u);
      // Young blue-white in arms, scaled by population balance.
      tempK = 6200 + m.starPopulation * 9000 * rand() + rand() * 2000;
      bright = 0.55 + rand() * 0.55;
    } else if (pick < ringEnd) {
      const theta = rand() * Math.PI * 2;
      const rr = 0.62 + gauss(rand) * 0.07;
      x = Math.cos(theta) * rr;
      y = Math.sin(theta) * rr;
      z = vertical(rr) * 0.6;
      tempK = 5600 + m.starPopulation * 7000 * rand();
      bright = 0.65 + rand() * 0.4;
    } else if (pick < clumpEnd && clumps.length > 0) {
      let cp = rand();
      let c = clumps[clumps.length - 1]!;
      for (const cand of clumps) { if (cp < cand.w) { c = cand; break; } cp -= cand.w; }
      x = c.x + gauss(rand) * c.s;
      y = c.y + gauss(rand) * c.s;
      z = gauss(rand) * c.s * m.diskThickness * 2.2;
      tempK = 6000 + m.starPopulation * 9000 * rand();
      bright = 0.5 + rand() * 0.6;
    } else if (pick < diskEnd) {
      // Smooth exponential disk (inter-arm population).
      const rr = clamp(-Math.log(1 - rand() * 0.96) * 0.34, 0.02, 1);
      const theta = rand() * Math.PI * 2;
      x = Math.cos(theta) * rr;
      y = Math.sin(theta) * rr;
      z = vertical(rr);
      tempK = 4200 + m.starPopulation * 5200 * rand() + rand() * 1200;
      bright = 0.45 + rand() * 0.45;
    } else {
      // Diffuse irregular field / residual.
      const a = rand() * Math.PI * 2;
      const rr = Math.pow(rand(), 0.6) * 0.85;
      x = Math.cos(a) * rr + 0.05;
      y = Math.sin(a) * rr;
      z = gauss(rand) * 0.09;
      tempK = 4500 + m.starPopulation * 6000 * rand();
      bright = 0.4 + rand() * 0.4;
    }

    writeStar(stars, i, clamp(x, -1.12, 1.12), clamp(y, -1.12, 1.12), z, tempK, bright, 1);

    // Mild tint from the morphology's declared core/arm colours.
    if (pick < bulgeEnd) {
      stars.colors[i * 3] = stars.colors[i * 3]! * 0.75 + coreRgb[0] * bright * 0.25;
      stars.colors[i * 3 + 1] = stars.colors[i * 3 + 1]! * 0.75 + coreRgb[1] * bright * 0.25;
      stars.colors[i * 3 + 2] = stars.colors[i * 3 + 2]! * 0.75 + coreRgb[2] * bright * 0.25;
    } else if (pick >= barEnd && pick < armEnd) {
      stars.colors[i * 3] = stars.colors[i * 3]! * 0.85 + armRgb[0] * bright * 0.15;
      stars.colors[i * 3 + 1] = stars.colors[i * 3 + 1]! * 0.85 + armRgb[1] * bright * 0.15;
      stars.colors[i * 3 + 2] = stars.colors[i * 3 + 2]! * 0.85 + armRgb[2] * bright * 0.15;
    }
  }

  // --- dust lanes: inner edge of each arm (dark, rendered non-additively) ---
  for (let i = 0; i < dustCount; i += 1) {
    const arm = Math.floor(rand() * arms);
    const u = rStart + 0.04 + Math.pow(rand(), 0.85) * (0.92 - rStart);
    const theta = armTheta(arm, u) - (0.05 + 0.1 * u) + gauss(rand) * 0.03;
    const rr = u * (0.94 + gauss(rand) * 0.015);
    const shade = 0.1 + rand() * 0.22;
    dust.positions[i * 3] = Math.cos(theta) * rr * radius;
    dust.positions[i * 3 + 1] = Math.sin(theta) * rr * radius;
    dust.positions[i * 3 + 2] = vertical(u) * 0.45 * radius;
    dust.colors[i * 3] = shade * 0.95;
    dust.colors[i * 3 + 1] = shade * 0.72;
    dust.colors[i * 3 + 2] = shade * 0.48;
    dust.sizes[i] = 2.6 + rand() * 2.2;
    dust.brightness[i] = shade;
    dust.phases[i] = rand() * Math.PI * 2;
  }

  // --- H-II regions: pink/magenta knots on the arms / clumps ---
  for (let i = 0; i < nebulaCount; i += 1) {
    let x: number, y: number, u: number;
    if (m.type === "irregular" && clumps.length > 0) {
      const c = clumps[Math.floor(rand() * clumps.length)]!;
      x = c.x + gauss(rand) * c.s * 0.7;
      y = c.y + gauss(rand) * c.s * 0.7;
      u = Math.hypot(x, y);
    } else {
      const arm = Math.floor(rand() * arms);
      u = rStart + 0.05 + Math.pow(rand(), 0.9) * (0.9 - rStart);
      const theta = armTheta(arm, u) + gauss(rand) * m.armSpread * (0.02 + 0.08 * u);
      x = Math.cos(theta) * u;
      y = Math.sin(theta) * u;
    }
    const pink = rand();
    const b = 0.35 + rand() * 0.5;
    nebula.positions[i * 3] = x * radius;
    nebula.positions[i * 3 + 1] = y * radius;
    nebula.positions[i * 3 + 2] = vertical(clamp(u, 0, 1)) * radius;
    nebula.colors[i * 3] = b;
    nebula.colors[i * 3 + 1] = (0.42 + pink * 0.3) * b;
    nebula.colors[i * 3 + 2] = (0.62 + pink * 0.3) * b;
    nebula.sizes[i] = 2 + rand() * 2.6;
    nebula.brightness[i] = b;
    nebula.phases[i] = rand() * Math.PI * 2;
  }

  // --- halo: faint old spherical envelope ---
  for (let i = 0; i < haloCount; i += 1) {
    const a = rand() * Math.PI * 2;
    const ph = Math.acos(rand() * 2 - 1);
    const rr = Math.pow(rand(), 0.5) * 1.05;
    const x = Math.sin(ph) * Math.cos(a) * rr;
    const y = Math.sin(ph) * Math.sin(a) * rr;
    const z = Math.cos(ph) * rr * 0.85;
    writeStar(halo, i, x, y, z, 3400 + rand() * 1600, 0.16 + rand() * 0.25, 0.8);
  }

  // --- globular clusters: tight clumps across bulge/halo (old, warm) ---
  if (globCount > 0) {
    let idx = 0;
    while (idx < globCount) {
      const a = rand() * Math.PI * 2;
      const rr = 0.12 + Math.pow(rand(), 1.4) * 0.85;
      const cx = Math.cos(a) * rr;
      const cy = Math.sin(a) * rr;
      const cz = gauss(rand) * rr * 0.4;
      const per = 5 + Math.floor(rand() * 8);
      const sigma = 0.004 + rand() * 0.007;
      for (let k = 0; k < per && idx < globCount; k += 1, idx += 1) {
        writeStar(
          globular, idx,
          cx + gauss(rand) * sigma, cy + gauss(rand) * sigma, cz + gauss(rand) * sigma,
          4200 + rand() * 1600, 0.5 + rand() * 0.5, 0.7,
        );
      }
    }
  }

  return {
    morphology: m,
    layers: { stars, dust, nebula, halo, globular },
    totalPoints: starCount + dustCount + nebulaCount + haloCount + globCount,
    boundingRadius: radius * 1.12,
  };
}

/**
 * A deterministic point on the galaxy's structure (unit disc, XY plane),
 * for placing systems / markers along arms, in the bulge, on a ring, etc.
 * `index` picks successive structure locations; systems keep their dataset
 * ids regardless of where they are drawn.
 */
export function structurePoint(
  morphInput: GalaxyMorphology | undefined,
  index: number,
): { x: number; y: number } {
  const m = resolveMorphology(morphInput);
  const rand = mulberry32(m.seed * 31 + index * 1013 + 7);
  switch (m.type) {
    case "spiral":
    case "barred-spiral": {
      const arms = Math.max(1, m.armCount || 2);
      const arm = ((index % arms) + arms) % arms;
      const rStart = m.type === "barred-spiral" ? Math.max(0.12, m.barLength * 0.85) : 0.13;
      const totalWind = clamp(55 / m.armTightness, 1.8, 5.2);
      const frac = 0.25 + ((index * 0.37 + 0.3) % 0.65);
      const lr = clamp(Math.log(frac / rStart) / Math.log(1 / rStart), 0, 1.15);
      const theta =
        (arm / arms) * Math.PI * 2 +
        (m.type === "barred-spiral" ? 0 : 0.4) +
        totalWind * lr +
        (rand() - 0.5) * 0.04;
      return { x: Math.cos(theta) * frac, y: Math.sin(theta) * frac };
    }
    case "elliptical": {
      const a = rand() * Math.PI * 2;
      const rr = Math.pow(rand(), 1.6) * 0.7;
      return { x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.82 };
    }
    case "ring": {
      const a = rand() * Math.PI * 2;
      return { x: Math.cos(a) * 0.62, y: Math.sin(a) * 0.62 };
    }
    case "lenticular": {
      const a = rand() * Math.PI * 2;
      const rr = index % 2 === 0 ? Math.pow(rand(), 2) * 0.25 : 0.3 + rand() * 0.55;
      return { x: Math.cos(a) * rr, y: Math.sin(a) * rr };
    }
    case "irregular": {
      const a = rand() * Math.PI * 2;
      const rr = Math.pow(rand(), 0.7) * 0.75;
      return { x: Math.cos(a) * rr + 0.08, y: Math.sin(a) * rr - 0.05 };
    }
  }
}
