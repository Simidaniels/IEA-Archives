import type * as B from "@babylonjs/core";

export type CoreAudioEvent =
  | { type: "layer-select"; layer: "universe" | "multiverse" | "omniverse" }
  | { type: "reset" }
  | { type: "pulse"; layer: "universe" | "multiverse" | "omniverse"; strength: number }
  | { type: "distortion" }
  | { type: "gateway" };

export type CoreLayerId = "universe" | "multiverse" | "omniverse";

export type CoreSelection = {
  title: string;
  description: string;
  layer?: CoreLayerId;
};

type BABYLON = typeof import("@babylonjs/core");

const A = {
  amber: { r: 1, g: 0.616, b: 0 },
  molten: { r: 1, g: 0.416, b: 0 },
  gold: { r: 1, g: 0.761, b: 0.278 },
  deep: { r: 0.784, g: 0.475, b: 0.071 },
  dark: { r: 0.502, g: 0.251, b: 0 },
};

const U = {
  primary: { r: 0, g: 0.749, b: 1 },      // #00BFFF
  secondary: { r: 0.22, g: 0.91, b: 1 },   // #38E8FF
  highlight: { r: 0.647, g: 0.953, b: 1 }, // #A5F3FF
  deep: { r: 0.027, g: 0.345, b: 0.522 },  // #075985
};

const M = {
  primary: { r: 0.576, g: 0.2, b: 0.918 },   // #9333EA
  secondary: { r: 0.71, g: 0.424, b: 1 },    // #B56CFF
  highlight: { r: 0.878, g: 0.702, b: 1 },   // #E0B3FF
  deep: { r: 0.345, g: 0.11, b: 0.529 },     // #581C87
};

function layerColor(layer: CoreLayerId, variant: "primary" | "secondary" | "highlight" | "deep" = "primary") {
  if (layer === "universe") return U[variant];
  if (layer === "multiverse") return M[variant];
  // omniverse
  if (variant === "primary") return A.amber;
  if (variant === "secondary") return A.molten;
  if (variant === "highlight") return A.gold;
  return A.deep;
}
function layerPick(layer: CoreLayerId) {
  const v = ["primary", "secondary", "highlight"] as const;
  return layerColor(layer, v[Math.floor(Math.random() * v.length)]!);
}

function c3(BB: BABYLON, k: { r: number; g: number; b: number }, s = 1) {
  return new BB.Color3(k.r * s, k.g * s, k.b * s);
}
function c4(BB: BABYLON, k: { r: number; g: number; b: number }, a = 1) {
  return new BB.Color4(k.r, k.g, k.b, a);
}
function rand(a: number, b: number) { return a + Math.random() * (b - a); }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]!; }

export const CORE_LAYERS: Record<CoreLayerId, { label: string; short: string; description: string; index: string }> = {
  universe: {
    index: "01",
    label: "UNIVERSE",
    short: "Inner structure",
    description: "Individual realities and the structures contained within them.",
  },
  multiverse: {
    index: "02",
    label: "MULTIVERSE",
    short: "Interconnected structure",
    description: "Interconnected universes and the relationships between their realities.",
  },
  omniverse: {
    index: "03",
    label: "OMNIVERSE",
    short: "Outer structure",
    description: "The complete structure of existence, extending beyond established observation.",
  },
};

const OBSERVATIONS: CoreSelection[] = [
  { title: "Lattice Convergence", description: "Interconnected pathways converge here in a pattern that does not repeat. The structure appears to compute without a readable output.", layer: "universe" },
  { title: "Energy Relay Node", description: "A luminous junction transmitting pulses across multiple layers. Its rhythm is stable, but its destination is not.", layer: "multiverse" },
  { title: "Orbital Memory Ring", description: "A rotating formation carrying fragmented geometric records. The fragments align only during brief reconstruction cycles.", layer: "multiverse" },
  { title: "Signal Fracture", description: "A region of holographic interference. Data pathways flicker and reform, suggesting observation affects the structure.", layer: "omniverse" },
  { title: "Core Resonance", description: "The central formation intensifies when surrounding nodes synchronize. The cause of synchronization remains unresolved.", layer: "universe" },
  { title: "Dimensional Fragment", description: "A detached architectural fragment following an orbital path. It may be debris, or it may be a probe.", layer: "omniverse" },
  { title: "Unknown Substructure", description: "Dense internal geometry with no mapped purpose. The I.E.A. classifies this formation as observed but unexplained.", layer: "universe" },
  { title: "Transmission Pathway", description: "A light-bearing channel moving energy outward from the core. The signal fades before reaching the outer shell.", layer: "multiverse" },
];

export class OmniverseCoreRuntime {
  private canvas: HTMLCanvasElement;
  private onSelect: (sel: CoreSelection | null) => void;
  private onFps?: (fps: number) => void;
  private onAudioEvent?: (event: CoreAudioEvent) => void;
  private engine: B.Engine | null = null;
  private scene: B.Scene | null = null;
  private camera: B.ArcRotateCamera | null = null;
  private disposed = false;
  private resizeObs: ResizeObserver | null = null;
  private animTime = 0;
  private pickMeta = new WeakMap<object, CoreSelection>();
  private pulseNodes: { mesh: B.AbstractMesh; base: number; phase: number; speed: number }[] = [];
  private orbiters: { mesh: B.TransformNode; radius: number; speed: number; phase: number; yAmp: number; tilt: number }[] = [];
  private rings: { mesh: B.TransformNode; speed: number; axis: "x" | "y" | "z"; wobble: number }[] = [];
  private fragments: { mesh: B.AbstractMesh; basePos: B.Vector3; baseScale: number; phase: number; orbitR: number; orbitSpeed: number; angle: number }[] = [];
  private flowParticles: { mesh: B.AbstractMesh; angle: number; radius: number; y: number; speed: number; inward: boolean; life: number; maxLife: number }[] = [];
  private beams: { mesh: B.AbstractMesh; phase: number }[] = [];
  private glow: B.GlowLayer | null = null;
  private coreMat: B.StandardMaterial | null = null;
  private scanLine: B.Mesh | null = null;
  private reducedMotion = false;
  private activeLayer: CoreLayerId | null = null;
  private layerMats: { mat: B.StandardMaterial; layer: CoreLayerId; baseAlpha: number; baseEmissive: number }[] = [];
  private layerPulse = 0;

  constructor(canvas: HTMLCanvasElement, opts: { onSelect: (sel: CoreSelection | null) => void; onFps?: (fps: number) => void; reducedMotion?: boolean; onAudioEvent?: (event: CoreAudioEvent) => void }) {
    this.canvas = canvas;
    this.onSelect = opts.onSelect;
    this.onFps = opts.onFps;
    this.reducedMotion = !!opts.reducedMotion;
    this.onAudioEvent = opts.onAudioEvent;
  }

  async start() {
    const BB = await import("@babylonjs/core");
    if (this.disposed) return;

    const engine = new BB.Engine(this.canvas, true, { preserveDrawingBuffer: false, stencil: false, antialias: true, adaptToDeviceRatio: true });
    this.engine = engine;
    const scene = new BB.Scene(engine);
    this.scene = scene;
    scene.clearColor = new BB.Color4(0.012, 0.02, 0.043, 1);
    scene.fogMode = BB.Scene.FOGMODE_EXP2;
    scene.fogDensity = 0.0045;
    scene.fogColor = new BB.Color3(0.01, 0.015, 0.025);
    scene.imageProcessingConfiguration.contrast = 1.15;
    scene.imageProcessingConfiguration.exposure = 1.15;

    const camera = new BB.ArcRotateCamera("coreCam", -Math.PI / 2.4, Math.PI / 2.35, 34, BB.Vector3.Zero(), scene);
    camera.attachControl(this.canvas, true);
    camera.lowerRadiusLimit = 14;
    camera.upperRadiusLimit = 70;
    camera.wheelPrecision = 18;
    camera.panningSensibility = 0; // keep centered
    camera.minZ = 0.1;
    camera.maxZ = 300;
    camera.inertia = 0.9;
    this.camera = camera;

    const glow = new BB.GlowLayer("glow", scene, { blurKernelSize: 48 });
    glow.intensity = 1.1;
    this.glow = glow;

    const hemi = new BB.HemisphericLight("hemi", new BB.Vector3(0.1, 1, 0.2), scene);
    hemi.intensity = 0.18;
    hemi.diffuse = c3(BB, A.gold, 0.7);
    hemi.groundColor = c3(BB, A.dark, 0.2);

    const key = new BB.PointLight("key", new BB.Vector3(0, 0, 0), scene);
    key.intensity = 5.5;
    key.diffuse = c3(BB, A.amber, 1.0);
    key.range = 120;

    const rim = new BB.PointLight("rim", new BB.Vector3(18, 10, -18), scene);
    rim.intensity = 1.2;
    rim.diffuse = c3(BB, A.gold, 0.7);
    rim.range = 140;

    this.buildCore(BB, scene);
    this.buildShells(BB, scene);
    this.buildRings(BB, scene);
    this.buildNodeNetwork(BB, scene);
    this.buildMultiverseClusters(BB, scene);
    this.buildFragments(BB, scene);
    this.buildPanels(BB, scene);
    this.buildFlowParticles(BB, scene);
    this.buildBackground(BB, scene);

    let fpsAccum = 0;
    let fpsCount = 0;
    scene.onBeforeRenderObservable.add(() => {
      if (this.disposed) return;
      const dt = Math.min(engine.getDeltaTime() * 0.001, 0.05);
      this.animTime += dt;
      this.tick(BB, dt);
      fpsAccum += engine.getFps();
      fpsCount++;
      if (fpsCount >= 30 && this.onFps) { this.onFps(fpsAccum / fpsCount); fpsAccum = 0; fpsCount = 0; }
    });

    scene.onPointerObservable.add((pi: B.PointerInfo) => {
      if (pi.type !== BB.PointerEventTypes.POINTERPICK) return;
      const pickInfo = pi.pickInfo;
      if (pickInfo?.hit && pickInfo.pickedMesh) {
        const meta = this.pickMeta.get(pickInfo.pickedMesh) ?? this.pickMeta.get(pickInfo.pickedMesh.parent as object);
        if (meta?.layer) {
          this.focusLayer(meta.layer);
          this.onAudioEvent?.({ type: "layer-select", layer: meta.layer });
        }
        this.onSelect(meta ?? null);
      } else {
        // clicking empty space does not force-reset layer (user may be exploring); do nothing
      }
    });

    this.resizeObs = new ResizeObserver(() => { if (!this.disposed) engine.resize(); });
    this.resizeObs.observe(this.canvas);
    engine.runRenderLoop(() => { if (!this.disposed) scene.render(); });
  }
  private mat(BB: BABYLON, name: string, color: { r: number; g: number; b: number }, opts?: { alpha?: number; emissive?: number; wire?: boolean; spec?: number; layer?: CoreLayerId }) {
    const m = new BB.StandardMaterial(name, this.scene!);
    m.diffuseColor = c3(BB, color, 0.25);
    m.emissiveColor = c3(BB, color, opts?.emissive ?? 1.1);
    m.specularColor = c3(BB, A.gold, opts?.spec ?? 0.2);
    m.alpha = opts?.alpha ?? 1;
    m.wireframe = !!opts?.wire;
    m.backFaceCulling = false;
    if (opts?.layer) this.layerMats.push({ mat: m, layer: opts.layer, baseAlpha: m.alpha, baseEmissive: opts?.emissive ?? 1.1 });
    return m;
  }

  private registerMat(mat: B.StandardMaterial, layer: CoreLayerId, baseAlpha: number, baseEmissive: number) {
    this.layerMats.push({ mat, layer, baseAlpha, baseEmissive });
  }

  private buildCore(BB: BABYLON, scene: B.Scene) {
    // UNIVERSE layer (innermost)
    const coreMat = new BB.StandardMaterial("coreMat", scene);
    coreMat.emissiveColor = c3(BB, U.secondary, 1.6);
    coreMat.diffuseColor = c3(BB, U.deep, 0.25);
    coreMat.specularColor = c3(BB, U.highlight, 0.5);
    coreMat.alpha = 0.96;
    this.coreMat = coreMat;
    this.registerMat(coreMat, "universe", 0.96, 1.6);
    const core = BB.MeshBuilder.CreateIcoSphere("core", { radius: 2.6, subdivisions: 4, flat: false }, scene);
    core.material = coreMat;
    this.pickMeta.set(core, { ...OBSERVATIONS[4]!, layer: "universe", title: "Universe Core", description: CORE_LAYERS.universe.description });

    const inner = BB.MeshBuilder.CreateIcoSphere("coreInner", { radius: 1.5, subdivisions: 3, flat: true }, scene);
    const innerMat = this.mat(BB, "coreInnerMat", U.primary, { emissive: 2.2, alpha: 0.55, wire: true, layer: "universe" });
    inner.material = innerMat;
    this.pickMeta.set(inner, { ...OBSERVATIONS[6]!, layer: "universe" });

    const coreShell = BB.MeshBuilder.CreateIcoSphere("coreShell", { radius: 3.4, subdivisions: 2, flat: true }, scene);
    const shellMat = this.mat(BB, "coreShellMat", U.secondary, { emissive: 0.9, alpha: 0.22, wire: true, layer: "universe" });
    coreShell.material = shellMat;
    this.rings.push({ mesh: coreShell, speed: 0.08, axis: "y", wobble: 0.02 });
    this.rings.push({ mesh: inner, speed: -0.18, axis: "x", wobble: 0.04 });

    // bright nucleus spikes
    for (let i = 0; i < 18; i++) {
      const spike = BB.MeshBuilder.CreateCylinder(`spike${i}`, { height: rand(2.2, 4.8), diameterTop: 0.0, diameterBottom: rand(0.06, 0.16), tessellation: 6 }, scene);
      spike.material = this.mat(BB, `spikeMat${i}`, pick([U.primary, U.secondary, U.highlight]), { emissive: 1.6, alpha: 0.75, layer: "universe" });
      spike.position.y = rand(0.2, 1.2);
      spike.rotation.z = Math.PI / 2;
      const pivot = new BB.TransformNode(`spikeP${i}`, scene);
      spike.parent = pivot;
      pivot.rotation.x = rand(0, Math.PI * 2);
      pivot.rotation.y = rand(0, Math.PI * 2);
      pivot.rotation.z = rand(0, Math.PI * 2);
      this.rings.push({ mesh: pivot, speed: rand(-0.12, 0.12), axis: pick(["x", "y", "z"]), wobble: 0.01 });
      this.pickMeta.set(spike, { ...OBSERVATIONS[0]!, layer: "universe" });
    }
  }

  private buildShells(BB: BABYLON, scene: B.Scene) {
    const shellDefs = [
      { r: 5.2, sub: 2, alpha: 0.12, speed: 0.03, axis: "y" as const, color: U.primary, layer: "universe" as const },
      { r: 6.8, sub: 3, alpha: 0.09, speed: -0.022, axis: "x" as const, color: M.primary, layer: "multiverse" as const },
      { r: 8.6, sub: 2, alpha: 0.07, speed: 0.015, axis: "z" as const, color: M.secondary, layer: "multiverse" as const },
      { r: 10.5, sub: 1, alpha: 0.06, speed: -0.01, axis: "y" as const, color: M.highlight, layer: "multiverse" as const },
      { r: 14.5, sub: 1, alpha: 0.05, speed: 0.008, axis: "z" as const, color: A.deep, layer: "omniverse" as const },
      { r: 18.0, sub: 1, alpha: 0.04, speed: -0.006, axis: "x" as const, color: A.gold, layer: "omniverse" as const },
    ];
    shellDefs.forEach((sd, i) => {
      const shell = BB.MeshBuilder.CreateIcoSphere(`shell${i}`, { radius: sd.r, subdivisions: sd.sub, flat: true }, scene);
      shell.material = this.mat(BB, `shellMat${i}`, sd.color, { emissive: 0.55, alpha: sd.alpha, wire: true, layer: sd.layer });
      this.rings.push({ mesh: shell, speed: sd.speed, axis: sd.axis, wobble: 0.008 });
      this.pickMeta.set(shell, { ...OBSERVATIONS[i % OBSERVATIONS.length]!, layer: sd.layer });
    });
  }

  private buildRings(BB: BABYLON, scene: B.Scene) {
    const defs = [
      { d: 12, t: 0.06, rx: Math.PI / 2, ry: 0, speed: 0.16, color: A.amber },
      { d: 15, t: 0.05, rx: Math.PI / 2.6, ry: 0.5, speed: -0.11, color: A.gold },
      { d: 18.5, t: 0.08, rx: Math.PI / 3.2, ry: 1.1, speed: 0.08, color: A.molten },
      { d: 22, t: 0.04, rx: Math.PI / 1.9, ry: 0.2, speed: -0.06, color: A.deep },
      { d: 26, t: 0.1, rx: Math.PI / 2.2, ry: 1.8, speed: 0.045, color: A.amber },
      { d: 30, t: 0.035, rx: Math.PI / 3.8, ry: 2.4, speed: -0.035, color: A.gold },
      { d: 11, t: 0.03, rx: 0.3, ry: 0.8, speed: 0.2, color: A.gold },
      { d: 20, t: 0.025, rx: 1.0, ry: 0.1, speed: -0.09, color: A.amber },
    ];
    defs.forEach((d, i) => {
      const torus = BB.MeshBuilder.CreateTorus(`ring${i}`, { diameter: d.d, thickness: d.t, tessellation: 120 }, scene);
      torus.material = this.mat(BB, `ringMat${i}`, d.color, { emissive: 1.3, alpha: 0.85 });
      torus.rotation.x = d.rx;
      torus.rotation.y = d.ry;
      this.rings.push({ mesh: torus, speed: d.speed, axis: i % 2 === 0 ? "y" : "z", wobble: 0.005 });
      this.pickMeta.set(torus, OBSERVATIONS[2]!);

      // ring markers
      const markerCount = 8 + i * 2;
      for (let m = 0; m < markerCount; m++) {
        const a = (m / markerCount) * Math.PI * 2;
        const marker = BB.MeshBuilder.CreateBox(`rm${i}_${m}`, { width: 0.12, height: 0.35, depth: 0.12 }, scene);
        marker.material = this.mat(BB, `rmMat${i}_${m}`, m % 3 === 0 ? A.gold : A.amber, { emissive: 1.8, alpha: 0.9 });
        marker.position = new BB.Vector3(Math.cos(a) * d.d / 2, 0, Math.sin(a) * d.d / 2);
        marker.parent = torus;
        this.pulseNodes.push({ mesh: marker, base: 0.9, phase: a + i, speed: 0.8 + (m % 4) * 0.2 });
      }
    });
  }
  private buildNodeNetwork(BB: BABYLON, scene: B.Scene) {
    // Thousands of points via thin instances
    const base = BB.MeshBuilder.CreateSphere("nodeBase", { diameter: 0.12, segments: 4 }, scene);
    const nodeMat = this.mat(BB, "nodeMat", M.secondary, { emissive: 1.8, alpha: 0.95, layer: "multiverse" });
    base.material = nodeMat;
    base.isPickable = false;

    const count = 1800;
    const matrices: number[] = [];
    const positions: B.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      // distribute on layered shells with some noise
      const shell = pick([4.5, 5.5, 6.8, 8.2, 9.8, 11.5, 13.5]);
      const r = shell + rand(-0.8, 0.8);
      const theta = rand(0, Math.PI * 2);
      const phi = Math.acos(rand(-1, 1));
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.cos(phi) * 0.72;
      const z = r * Math.sin(phi) * Math.sin(theta);
      const s = rand(0.35, 1.4);
      const m = BB.Matrix.Compose(new BB.Vector3(s, s, s), BB.Quaternion.Identity(), new BB.Vector3(x, y, z));
      matrices.push(...m.asArray());
      positions.push(new BB.Vector3(x, y, z));
    }
    base.thinInstanceSetBuffer("matrix", new Float32Array(matrices), 16, true);
    base.thinInstanceRefreshBoundingInfo(false);

    // Interconnected pathways (lines) between nearby nodes - sample subset
    const lineMat = this.mat(BB, "lineMat", M.primary, { emissive: 0.9, alpha: 0.18, layer: "multiverse" });
    lineMat.alpha = 0.16;
    const pairs: [B.Vector3, B.Vector3][] = [];
    const maxLines = 260;
    for (let i = 0; i < positions.length && pairs.length < maxLines; i += 7) {
      const a = positions[i];
      if (!a) continue;
      // find a nearby point
      let best = -1;
      let bestD = Infinity;
      for (let j = i + 1; j < Math.min(positions.length, i + 120); j += 3) {
        const bpos = positions[j];
        if (!bpos) continue;
        const dx = a.x - bpos.x; const dy = a.y - bpos.y; const dz = a.z - bpos.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < 16 && d > 1.2 && d < bestD) { bestD = d; best = j; }
      }
      const bbest = best >= 0 ? positions[best] : undefined;
      if (a && bbest) pairs.push([a, bbest]);
    }
    // create line systems in batches
    const batchSize = 40;
    for (let b = 0; b < pairs.length; b += batchSize) {
      const chunk = pairs.slice(b, b + batchSize);
      const lines = chunk.map((p) => [p[0], p[1]]);
      const ls = BB.MeshBuilder.CreateLineSystem(`ls${b}`, { lines, updatable: false }, scene);
      ls.color = new BB.Color3(M.secondary.r, M.secondary.g * 0.85, M.secondary.b);
      ls.alpha = 0.22;
      ls.isPickable = false;
      this.beams.push({ mesh: ls, phase: b * 0.2 });
    }

    // A few bright "energy" tubes
    for (let i = 0; i < 28; i++) {
      const a = pick(positions);
      const b = a.scale(rand(0.35, 0.75));
      const tube = BB.MeshBuilder.CreateTube(`et${i}`, { path: [a, b], radius: 0.03, tessellation: 6, updatable: false }, scene);
      tube.material = this.mat(BB, `etMat${i}`, pick([U.secondary, M.secondary, A.gold]), { emissive: 1.6, alpha: 0.55, layer: "multiverse" });
      tube.isPickable = false;
      this.beams.push({ mesh: tube, phase: rand(0, Math.PI * 2) });
    }
  }

  private buildFragments(BB: BABYLON, scene: B.Scene) {
    for (let i = 0; i < 42; i++) {
      const type = i % 4;
      let mesh: B.Mesh;
      const size = rand(0.25, 0.9);
      if (type === 0) mesh = BB.MeshBuilder.CreateBox(`frag${i}`, { width: size, height: size * rand(0.5, 1.8), depth: size * rand(0.4, 1.2) }, scene);
      else if (type === 1) mesh = BB.MeshBuilder.CreatePolyhedron(`frag${i}`, { type: 1, size: size * 0.8 }, scene);
      else if (type === 2) mesh = BB.MeshBuilder.CreateIcoSphere(`frag${i}`, { radius: size * 0.55, subdivisions: 1, flat: true }, scene);
      else mesh = BB.MeshBuilder.CreateTorus(`frag${i}`, { diameter: size * 1.6, thickness: size * 0.12, tessellation: 24 }, scene);
      const orbitR = rand(7, 16);
      const angle = rand(0, Math.PI * 2);
      const y = rand(-5, 5);
      mesh.position = new BB.Vector3(Math.cos(angle) * orbitR, y, Math.sin(angle) * orbitR);
      mesh.rotation = new BB.Vector3(rand(0, Math.PI), rand(0, Math.PI), rand(0, Math.PI));
      const layer = orbitR < 9 ? "universe" : orbitR < 15 ? "multiverse" : "omniverse";
      mesh.material = this.mat(BB, `fragMat${i}`, layerPick(layer), { emissive: 1.2, alpha: 0.7, wire: Math.random() > 0.45, layer });
      this.pickMeta.set(mesh, { ...(pick(OBSERVATIONS) ?? OBSERVATIONS[0]!), layer });
      this.fragments.push({ mesh, basePos: mesh.position.clone(), baseScale: 1, phase: rand(0, Math.PI * 2), orbitR, orbitSpeed: rand(0.02, 0.09) * (Math.random() > 0.5 ? 1 : -1), angle });
      this.orbiters.push({ mesh, radius: orbitR, speed: rand(0.02, 0.08) * (Math.random() > 0.5 ? 1 : -1), phase: angle, yAmp: rand(0.1, 0.8), tilt: rand(-0.4, 0.4) });
    }
  }
  private buildPanels(BB: BABYLON, scene: B.Scene) {
    for (let i = 0; i < 18; i++) {
      const w = rand(0.8, 1.8);
      const h = rand(0.4, 0.9);
      const plane = BB.MeshBuilder.CreatePlane(`panel${i}`, { width: w, height: h, sideOrientation: BB.Mesh.DOUBLESIDE }, scene);
      const mat = this.mat(BB, `panelMat${i}`, pick([A.gold, A.amber, A.deep]), { emissive: 0.9, alpha: 0.12 });
      plane.material = mat;
      const r = rand(8, 15);
      const a = rand(0, Math.PI * 2);
      const y = rand(-6, 6);
      plane.position = new BB.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      plane.rotation = new BB.Vector3(rand(-0.6, 0.6), -a + Math.PI / 2, rand(-0.3, 0.3));
      this.pickMeta.set(plane, OBSERVATIONS[6]!);
      this.pulseNodes.push({ mesh: plane, base: 0.12, phase: rand(0, Math.PI * 2), speed: rand(0.3, 0.8) });

      // frame
      const frame = BB.MeshBuilder.CreatePlane(`panelF${i}`, { width: w + 0.06, height: h + 0.06, sideOrientation: BB.Mesh.DOUBLESIDE }, scene);
      frame.position = plane.position.clone();
      frame.rotation = plane.rotation.clone();
      frame.material = this.mat(BB, `panelFMat${i}`, layerColor(r < 11 ? "multiverse" : "omniverse", 'secondary'), { emissive: 0.7, alpha: 0.06, wire: true, layer: r < 11 ? "multiverse" : "omniverse" });
      frame.isPickable = false;
    }
  }

  private buildFlowParticles(BB: BABYLON, scene: B.Scene) {
    // small luminous particles (moving in/out)
    const count = 260;
    for (let i = 0; i < count; i++) {
      const p = BB.MeshBuilder.CreateSphere(`fp${i}`, { diameter: rand(0.04, 0.12), segments: 4 }, scene);
      const inward = Math.random() > 0.5;
      const pLayer = inward ? ("universe" as const) : ("multiverse" as const);
      p.material = this.mat(BB, `fpMat${i}`, layerPick(pLayer), { emissive: 2.0, alpha: rand(0.35, 0.9), layer: pLayer });
      p.isPickable = false;
      const radius = inward ? rand(12, 22) : rand(2.5, 5);
      const angle = rand(0, Math.PI * 2);
      const y = rand(-8, 8);
      p.position = new BB.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      this.flowParticles.push({ mesh: p, angle, radius, y, speed: rand(0.15, 0.55), inward, life: rand(0, 4), maxLife: rand(3, 6) });
    }
  }

  private buildBackground(BB: BABYLON, scene: B.Scene) {
    // distant star dust / ambient particles
    const base = BB.MeshBuilder.CreateSphere("bgBase", { diameter: 0.18, segments: 3 }, scene);
    base.material = this.mat(BB, "bgMat", A.deep, { emissive: 0.6, alpha: 0.28, layer: "omniverse" });
    base.isPickable = false;
    const count = 600;
    const matrices: number[] = [];
    for (let i = 0; i < count; i++) {
      const r = rand(35, 95);
      const t = rand(0, Math.PI * 2);
      const p = Math.acos(rand(-1, 1));
      const x = r * Math.sin(p) * Math.cos(t);
      const y = r * Math.cos(p) * 0.55;
      const z = r * Math.sin(p) * Math.sin(t);
      const s = rand(0.2, 1.2);
      const m = BB.Matrix.Compose(new BB.Vector3(s, s, s), BB.Quaternion.Identity(), new BB.Vector3(x, y, z));
      matrices.push(...m.asArray());
    }
    base.thinInstanceSetBuffer("matrix", new Float32Array(matrices), 16, true);

    // scan line ring
    const scan = BB.MeshBuilder.CreateTorus("scan", { diameter: 24, thickness: 0.03, tessellation: 96 }, scene);
    scan.material = this.mat(BB, "scanMat", A.gold, { emissive: 1.4, alpha: 0.12, layer: "omniverse" });
    scan.isPickable = false;
    this.scanLine = scan;
  }

  private tick(BB: BABYLON, dt: number) {
    const t = this.animTime;
    const motion = this.reducedMotion ? 0.15 : 1;

    // core pulse
    if (this.coreMat) {
      const pulse = 1.35 + Math.sin(t * 1.2) * 0.18 + Math.sin(t * 2.6) * 0.06;
      this.coreMat.emissiveColor = c3(BB, U.secondary, pulse);
    }

    // rotate rings/shells
    for (const r of this.rings) {
      const s = r.speed * dt * motion;
      if (r.axis === "x") r.mesh.rotation.x += s;
      else if (r.axis === "y") r.mesh.rotation.y += s;
      else r.mesh.rotation.z += s;
      r.mesh.rotation.y += Math.sin(t * 0.2) * r.wobble * dt * motion;
    }

    // pulse nodes
    for (const p of this.pulseNodes) {
      const v = p.base + (Math.sin(t * p.speed + p.phase) * 0.5 + 0.5) * 0.25;
      const mat = (p.mesh.material as B.StandardMaterial | null);
      if (mat) mat.emissiveColor = c3(BB, A.amber, 0.8 + (Math.sin(t * p.speed + p.phase) * 0.5 + 0.5) * 1.4);
      if ((p.mesh as any).scaling) (p.mesh as any).scaling.setAll(0.9 + v * 0.15);
    }

    // orbiters / fragments
    for (const o of this.orbiters) {
      o.phase += o.speed * dt * motion;
      const mesh = o.mesh as B.AbstractMesh;
      if (!mesh.position) continue;
      if (!mesh.metadata) mesh.metadata = { baseY: mesh.position.y };
      const baseY = (mesh.metadata.baseY as number) ?? mesh.position.y;
      if (mesh.metadata.clusterOrbit) {
        const cx = (mesh.metadata.centerX as number) ?? 0;
        const cz = (mesh.metadata.centerZ as number) ?? 0;
        mesh.position.x = cx + Math.cos(o.phase) * o.radius;
        mesh.position.z = cz + Math.sin(o.phase) * o.radius;
        mesh.position.y = baseY + Math.sin(o.phase * 1.3 + o.tilt) * o.yAmp;
      } else {
        mesh.position.x = Math.cos(o.phase) * o.radius;
        mesh.position.z = Math.sin(o.phase) * o.radius;
        mesh.position.y = baseY + Math.sin(o.phase * 1.3 + o.tilt) * o.yAmp;
      }
      mesh.rotation.y += dt * 0.25 * motion;
      mesh.rotation.x += dt * 0.12 * motion;
    }

    // layer highlight / dimming
    const active = this.activeLayer;
    for (const lm of this.layerMats) {
      const isActive = !active || lm.layer === active;
      const targetAlpha = isActive ? lm.baseAlpha : lm.baseAlpha * 0.18;
      const targetEm = isActive ? lm.baseEmissive : lm.baseEmissive * 0.25;
      lm.mat.alpha += (targetAlpha - lm.mat.alpha) * Math.min(1, dt * 2.5);
      // gently nudge emissive toward target by scaling color
      const cur = lm.mat.emissiveColor;
      const boost = (isActive && active) ? 1.25 : 1.0;
      const targetScale = targetEm * boost;
      const r = Math.max(0.001, cur.r + cur.g + cur.b);
      // keep hue, adjust intensity approximately
      const desired = targetScale * 0.33;
      const factor = desired / (r / 3);
      const f = 1 + (Math.min(2.5, Math.max(0.2, factor)) - 1) * Math.min(1, dt * 2.0);
      cur.scaleInPlace(f);
    }

    // unified pulse wave (travels universe -> multiverse -> omniverse)
    const wave = (t * 0.22) % 6;
    this.layerPulse = wave;
    if (this.coreMat) {
      const universeBoost = wave < 1.5 ? (1 - wave / 1.5) * 0.8 : 0;
      const pulse = 1.35 + Math.sin(t * 1.2) * 0.18 + Math.sin(t * 2.6) * 0.06 + universeBoost;
      this.coreMat.emissiveColor = c3(BB, A.gold, pulse);
    }
    if (wave > 1.2 && wave < 2.2 && this.glow) this.glow.intensity = 1.25;
    if (wave > 2.8 && wave < 3.6 && this.glow) this.glow.intensity = 1.35;

    // reconstruction cycle (periodic scatter/return)
    const cycle = (t * 0.18) % 1; // 0..1
    const reconstruct = Math.sin(t * 0.35) > 0.92;
    for (let i = 0; i < this.fragments.length; i++) {
      const f = this.fragments[i];
      if (!f) continue;
      const mat = f.mesh.material as B.StandardMaterial | null;
      if (reconstruct && i % 3 === 0) {
        const sc = 1 + Math.sin(t * 2 + f.phase) * 0.25;
        f.mesh.scaling.setAll(sc);
        if (mat) mat.alpha = 0.25 + (Math.sin(t * 3 + f.phase) * 0.5 + 0.5) * 0.5;
      } else {
        f.mesh.scaling.setAll(1);
        if (mat && mat.alpha < 0.65) mat.alpha = Math.min(0.75, mat.alpha + dt * 0.4);
      }
    }

    // beams energy pulse
    for (const b of this.beams) {
      const mat = (b.mesh.material as B.StandardMaterial | null);
      const pulse = (Math.sin(t * 1.8 + b.phase) * 0.5 + 0.5);
      if (mat) {
        mat.emissiveColor = c3(BB, A.amber, 0.6 + pulse * 1.6);
        mat.alpha = 0.15 + pulse * 0.45;
      } else if ((b.mesh as any).alpha !== undefined) {
        (b.mesh as any).alpha = 0.05 + pulse * 0.25;
      }
    }

    // flow particles in/out
    for (const p of this.flowParticles) {
      p.life += dt * motion;
      p.angle += dt * 0.12 * motion;
      if (p.inward) {
        p.radius -= dt * p.speed * 2.2 * motion;
        if (p.radius < 2.2 || p.life > p.maxLife) { p.radius = rand(14, 24); p.life = 0; p.y = rand(-8, 8); }
      } else {
        p.radius += dt * p.speed * 2.0 * motion;
        if (p.radius > 24 || p.life > p.maxLife) { p.radius = rand(2.5, 5); p.life = 0; p.y = rand(-4, 4); }
      }
      p.mesh.position.x = Math.cos(p.angle) * p.radius;
      p.mesh.position.z = Math.sin(p.angle) * p.radius;
      p.mesh.position.y = p.y + Math.sin(t * 0.8 + p.angle) * 0.4;
      const mat = p.mesh.material as B.StandardMaterial;
      mat.alpha = 0.2 + (1 - Math.abs((p.radius - 12) / 12)) * 0.6;
    }

    // scan line / interference
    if (this.scanLine) {
      this.scanLine.rotation.x = Math.PI / 2 + Math.sin(t * 0.25) * 0.5;
      this.scanLine.rotation.y = t * 0.12 * motion;
      this.scanLine.position.y = Math.sin(t * 0.35) * 5;
      const sm = this.scanLine.material as B.StandardMaterial;
      sm.alpha = 0.06 + (Math.sin(t * 1.2) * 0.5 + 0.5) * 0.1;
    }

    if (this.glow) this.glow.intensity = 1.0 + Math.sin(t * 0.7) * 0.12;
  }

  private buildMultiverseClusters(BB: BABYLON, scene: B.Scene) {
    // MULTIVERSE layer: multiple interconnected "universe formations"
    const clusterCount = 6;
    for (let i = 0; i < clusterCount; i++) {
      const angle = (i / clusterCount) * Math.PI * 2;
      const radius = 9.5;
      const y = Math.sin(angle * 2) * 1.8;
      const cx = Math.cos(angle) * radius;
      const cz = Math.sin(angle) * radius;
      const center = new BB.Vector3(cx, y, cz);

      const core = BB.MeshBuilder.CreateIcoSphere(`mvCore${i}`, { radius: 0.9, subdivisions: 2, flat: true }, scene);
      core.position = center.clone();
      core.material = this.mat(BB, `mvCoreMat${i}`, pick([M.primary, M.secondary, M.highlight]), { emissive: 1.5, alpha: 0.75, layer: "multiverse" });
      this.pickMeta.set(core, { title: `Universe Formation ${i + 1}`, description: CORE_LAYERS.multiverse.description, layer: "multiverse" });
      this.pulseNodes.push({ mesh: core, base: 0.75, phase: i, speed: 0.9 + i * 0.05 });

      const shell = BB.MeshBuilder.CreateIcoSphere(`mvShell${i}`, { radius: 1.5, subdivisions: 1, flat: true }, scene);
      shell.position = center.clone();
      shell.material = this.mat(BB, `mvShellMat${i}`, M.secondary, { emissive: 0.8, alpha: 0.18, wire: true, layer: "multiverse" });
      this.rings.push({ mesh: shell, speed: 0.12 * (i % 2 === 0 ? 1 : -1), axis: i % 3 === 0 ? "x" : "y", wobble: 0.01 });
      this.pickMeta.set(shell, { title: `Universe Formation ${i + 1}`, description: CORE_LAYERS.multiverse.description, layer: "multiverse" });

      // mini orbiting ring
      const ring = BB.MeshBuilder.CreateTorus(`mvRing${i}`, { diameter: 3.2, thickness: 0.03, tessellation: 64 }, scene);
      ring.position = center.clone();
      ring.rotation.x = Math.PI / (2 + i * 0.15);
      ring.rotation.y = angle;
      ring.material = this.mat(BB, `mvRingMat${i}`, M.highlight, { emissive: 1.1, alpha: 0.55, layer: "multiverse" });
      this.rings.push({ mesh: ring, speed: 0.18 * (i % 2 === 0 ? -1 : 1), axis: "z", wobble: 0.01 });

      // connection to center (universe core)
      const toCenter = BB.MeshBuilder.CreateTube(`mvLinkC${i}`, { path: [center, new BB.Vector3(cx * 0.35, y * 0.2, cz * 0.35)], radius: 0.025, tessellation: 6 }, scene);
      toCenter.material = this.mat(BB, `mvLinkCMat${i}`, i % 2 === 0 ? U.secondary : M.secondary, { emissive: 1.0, alpha: 0.28, layer: "multiverse" });
      this.beams.push({ mesh: toCenter, phase: i * 0.7 });

      // connection to next cluster
      const j = (i + 1) % clusterCount;
      const angle2 = (j / clusterCount) * Math.PI * 2;
      const next = new BB.Vector3(Math.cos(angle2) * radius, Math.sin(angle2 * 2) * 1.8, Math.sin(angle2) * radius);
      const bridge = BB.MeshBuilder.CreateTube(`mvBridge${i}`, { path: [center, next], radius: 0.02, tessellation: 6 }, scene);
      bridge.material = this.mat(BB, `mvBridgeMat${i}`, M.primary, { emissive: 0.9, alpha: 0.2, layer: "multiverse" });
      this.beams.push({ mesh: bridge, phase: i * 0.5 + 0.3 });

      // small satellites around cluster
      for (let k = 0; k < 4; k++) {
        const sa = (k / 4) * Math.PI * 2;
        const sr = 2.1;
        const sat = BB.MeshBuilder.CreateSphere(`mvSat${i}_${k}`, { diameter: 0.16, segments: 4 }, scene);
        sat.position = new BB.Vector3(center.x + Math.cos(sa) * sr, center.y + Math.sin(sa * 1.3) * 0.4, center.z + Math.sin(sa) * sr);
        sat.material = this.mat(BB, `mvSatMat${i}_${k}`, M.highlight, { emissive: 1.7, alpha: 0.8, layer: "multiverse" });
        this.orbiters.push({ mesh: sat, radius: sr, speed: 0.25 + k * 0.04, phase: sa, yAmp: 0.25, tilt: 0 });
        // make satellite orbit around cluster center
        sat.metadata = { baseY: center.y, centerX: center.x, centerZ: center.z, clusterOrbit: true };
      }
    }
  }

  focusLayer(layer: CoreLayerId | null) {
    this.activeLayer = layer;
    if (!this.camera) return;
    if (!layer) {
      this.setCameraTarget(-Math.PI / 2.4, Math.PI / 2.35, 34, 0, 0, 0);
      return;
    }
    if (layer === "universe") {
      this.setCameraTarget(-Math.PI / 2.2, Math.PI / 2.45, 12, 0, 0, 0);
    } else if (layer === "multiverse") {
      this.setCameraTarget(-Math.PI / 2.8, Math.PI / 2.3, 24, 2, 0, 0);
    } else {
      this.setCameraTarget(-Math.PI / 2.1, Math.PI / 2.5, 42, 0, 0, 0);
    }
  }

  private setCameraTarget(alpha: number, beta: number, radius: number, tx: number, ty: number, tz: number) {
    if (!this.camera) return;
    this.camera.alpha = alpha;
    this.camera.beta = beta;
    this.camera.radius = radius;
    this.camera.target.x = tx;
    this.camera.target.y = ty;
    this.camera.target.z = tz;
  }

  resetView() {
    if (!this.camera) return;
    this.activeLayer = null;
    this.camera.alpha = -Math.PI / 2.4;
    this.camera.beta = Math.PI / 2.35;
    this.camera.radius = 34;
    this.camera.target.set(0, 0, 0);
    this.onSelect(null);
    this.onAudioEvent?.({ type: "reset" });
  }

  dispose() {
    this.disposed = true;
    this.resizeObs?.disconnect();
    this.resizeObs = null;

    try { this.scene?.dispose(); } catch {}
    try { this.engine?.dispose(); } catch {}
    this.scene = null;
    this.engine = null;
  }
}

