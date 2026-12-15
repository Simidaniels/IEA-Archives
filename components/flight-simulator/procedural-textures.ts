import * as THREE from "three";
import { mulberry32 } from "@/lib/flight-simulator/game-state";
import type { PlanetVisualProperties } from "@/lib/exploration/types";

/**
 * Canvas-generated sprite textures. No external image assets are used by the
 * flight simulator; every glow/nebula sprite is drawn procedurally at runtime
 * and disposed with its owner.
 */

/** Soft round star/glow sprite: bright core falling off to transparent. */
export function makeGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Irregular multi-lobe nebula puff in one muted colour family. */
export function makeNebulaTexture(rgb: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Deterministic lobe placement so the texture is stable between mounts.
    const lobes: Array<{ x: number; y: number; r: number; a: number }> = [
      { x: 0.5, y: 0.52, r: 0.42, a: 0.5 },
      { x: 0.34, y: 0.42, r: 0.26, a: 0.42 },
      { x: 0.66, y: 0.4, r: 0.24, a: 0.38 },
      { x: 0.58, y: 0.68, r: 0.28, a: 0.36 },
      { x: 0.3, y: 0.64, r: 0.2, a: 0.3 },
      { x: 0.72, y: 0.62, r: 0.18, a: 0.28 },
    ];
    for (const lobe of lobes) {
      const gradient = ctx.createRadialGradient(
        lobe.x * size,
        lobe.y * size,
        0,
        lobe.x * size,
        lobe.y * size,
        lobe.r * size,
      );
      gradient.addColorStop(0, `rgba(${rgb},${lobe.a})`);
      gradient.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function finishTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  width: number,
  height: number,
  fill: string,
  alpha: number,
  maxRx: number,
  maxRy: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(rand() * width, rand() * height, 2 + rand() * maxRx, 2 + rand() * maxRy, rand() * Math.PI, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Equirectangular planet surface texture, generated per world type from the
 * dataset's visual properties (seeded, so a planet always looks the same).
 */
export function makePlanetTexture(visual: PlanetVisualProperties): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(visual.seed * 7919 + 17);
  if (!ctx) return finishTexture(canvas);

  ctx.fillStyle = visual.baseColor;
  ctx.fillRect(0, 0, width, height);

  const blotch = (count: number, fill: string, alpha: number, maxRx: number, maxRy: number) => {
    for (let i = 0; i < count; i += 1) ellipse(ctx, rand, width, height, fill, alpha, maxRx, maxRy);
  };

  switch (visual.type) {
    case "gas-giant": {
      const bands = 11;
      for (let b = 0; b < bands; b += 1) {
        const y = (b / bands) * height;
        const bandHeight = height / bands + 6;
        ctx.save();
        ctx.globalAlpha = 0.55 + rand() * 0.4;
        ctx.fillStyle = b % 2 === 0 ? visual.accentColor : visual.baseColor;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= width; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.05 + b * 1.7) * 3);
        }
        ctx.lineTo(width, y + bandHeight);
        ctx.lineTo(0, y + bandHeight);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      blotch(60, visual.accentColor, 0.16, 60, 6);
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = visual.accentColor;
      ctx.beginPath();
      ctx.ellipse(width * 0.66, height * 0.64, 46, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case "ocean": {
      for (let c = 0; c < 7; c += 1) {
        let cx = rand() * width;
        let cy = height * 0.25 + rand() * height * 0.5;
        for (let i = 0; i < 16; i += 1) {
          cx += (rand() - 0.5) * 46;
          cy += (rand() - 0.5) * 26;
          ctx.save();
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = i % 3 === 0 ? "#a89268" : visual.accentColor;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 6 + rand() * 20, 4 + rand() * 12, rand() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      const capTop = ctx.createLinearGradient(0, 0, 0, 26);
      capTop.addColorStop(0, "rgba(240,246,250,0.95)");
      capTop.addColorStop(1, "rgba(240,246,250,0)");
      ctx.fillStyle = capTop;
      ctx.fillRect(0, 0, width, 26);
      const capBottom = ctx.createLinearGradient(0, height - 26, 0, height);
      capBottom.addColorStop(0, "rgba(240,246,250,0)");
      capBottom.addColorStop(1, "rgba(240,246,250,0.95)");
      ctx.fillStyle = capBottom;
      ctx.fillRect(0, height - 26, width, 26);
      break;
    }
    case "volcanic": {
      blotch(90, visual.accentColor, 0.1, 26, 14);
      blotch(140, "#17120f", 0.5, 30, 16);
      ctx.save();
      ctx.strokeStyle = visual.accentColor;
      ctx.shadowColor = visual.accentColor;
      ctx.shadowBlur = 7;
      ctx.lineWidth = 2.2;
      for (let c = 0; c < 9; c += 1) {
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        let x = rand() * width;
        let y = rand() * height;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s += 1) {
          x += (rand() - 0.5) * 120;
          y += (rand() - 0.5) * 60;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "frozen": {
      blotch(70, visual.accentColor, 0.35, 40, 18);
      blotch(40, "#eef6fa", 0.5, 26, 12);
      ctx.save();
      ctx.strokeStyle = visual.accentColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 1.4;
      for (let c = 0; c < 12; c += 1) {
        ctx.beginPath();
        let x = rand() * width;
        let y = rand() * height;
        ctx.moveTo(x, y);
        for (let s = 0; s < 5; s += 1) {
          x += (rand() - 0.5) * 130;
          y += (rand() - 0.5) * 50;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "desert": {
      blotch(120, visual.accentColor, 0.4, 60, 16);
      blotch(60, "#e2c491", 0.3, 40, 10);
      const capTop = ctx.createLinearGradient(0, 0, 0, 18);
      capTop.addColorStop(0, "rgba(245,240,228,0.85)");
      capTop.addColorStop(1, "rgba(245,240,228,0)");
      ctx.fillStyle = capTop;
      ctx.fillRect(0, 0, width, 18);
      break;
    }
    default: {
      blotch(160, visual.accentColor, 0.45, 34, 18);
      blotch(80, "#000000", 0.22, 22, 12);
      for (let c = 0; c < 26; c += 1) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 2 + rand() * 6;
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = "#191713";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
  }

  for (let i = 0; i < 2600; i += 1) {
    ctx.save();
    ctx.globalAlpha = 0.05 + rand() * 0.06;
    ctx.fillStyle = rand() > 0.5 ? "#ffffff" : "#000000";
    ctx.fillRect(rand() * width, rand() * height, 1.6, 1.6);
    ctx.restore();
  }

  return finishTexture(canvas);
}

/** Alpha cloud layer for ocean/terrestrial worlds. */
export function makeCloudTexture(seed: number, coverage: number): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(seed * 31 + 7);
  if (ctx) {
    const clusters = Math.round(30 + coverage * 130);
    for (let i = 0; i < clusters; i += 1) {
      const cx = rand() * width;
      const cy = rand() * height;
      const puffs = 3 + Math.floor(rand() * 5);
      for (let p = 0; p < puffs; p += 1) {
        ctx.save();
        ctx.globalAlpha = 0.1 + rand() * 0.22;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(cx + (rand() - 0.5) * 46, cy + (rand() - 0.5) * 14, 8 + rand() * 26, 4 + rand() * 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finishTexture(canvas);
}

/** Granulated star surface. */
export function makeStarTexture(color: string, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(seed);
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 900; i += 1) {
      ctx.save();
      ctx.globalAlpha = 0.08 + rand() * 0.16;
      ctx.fillStyle = rand() > 0.45 ? "#ffffff" : "#7a4a20";
      ctx.beginPath();
      ctx.ellipse(rand() * 256, rand() * 128, 2 + rand() * 9, 1 + rand() * 5, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  return finishTexture(canvas);
}

/** Repeatable ground-detail texture for descent surface spheres. */
export function makeGroundTexture(baseColor: string, accentColor: string, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(seed * 13 + 3);
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i += 1) ellipse(ctx, rand, 256, 256, accentColor, 0.16 + rand() * 0.3, 10 + rand() * 26, 6 + rand() * 14);
    for (let i = 0; i < 500; i += 1) ellipse(ctx, rand, 256, 256, "#000000", 0.12, 2, 2);
  }
  const texture = finishTexture(canvas);
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 6);
  return texture;
}
