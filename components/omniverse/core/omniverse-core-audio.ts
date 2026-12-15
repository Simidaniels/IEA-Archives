export type CoreAudioEvent =
  | { type: "layer-select"; layer: "universe" | "multiverse" | "omniverse" }
  | { type: "reset" }
  | { type: "pulse"; layer: "universe" | "multiverse" | "omniverse"; strength: number }
  | { type: "distortion" }
  | { type: "gateway" };

type Layer = "universe" | "multiverse" | "omniverse";

const MUTE_KEY = "iea.omniverse.core.audio.muted";

function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)); }

function makeNoiseBuffer(ctx: AudioContext, seconds: number, kind: "white" | "pink" = "pink") {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === "white") { data[i] = white * 0.6; continue; }
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
    b6 = white * 0.115926;
  }
  return buf;
}

export class OmniverseCoreAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private fxGain: GainNode | null = null;
  private layerGains: Record<Layer, GainNode | null> = { universe: null, multiverse: null, omniverse: null };
  private loops: AudioNode[] = [];
  private started = false;
  private muted = false;
  private lastPulseAt = 0;
  private lastDistortAt = 0;
  private lastGatewayAt = 0;
  private ambienceTimers: number[] = [];
  private disposed = false;
  private _pendingActivation = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.muted = window.localStorage.getItem(MUTE_KEY) === "1";
    }
  }

  getMuted() { return this.muted; }

  async init() {
    if (this.started || typeof window === "undefined") return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.0001;
    master.connect(ctx.destination);
    this.master = master;

    const ambientGain = ctx.createGain(); ambientGain.gain.value = 0.0001; ambientGain.connect(master); this.ambientGain = ambientGain;
    const fxGain = ctx.createGain(); fxGain.gain.value = 0.85; fxGain.connect(master); this.fxGain = fxGain;

    (["universe", "multiverse", "omniverse"] as Layer[]).forEach((l) => {
      const g = ctx.createGain();
      g.gain.value = l === "universe" ? 0.22 : l === "multiverse" ? 0.2 : 0.24;
      g.connect(ambientGain);
      this.layerGains[l] = g;
    });

    this.buildAmbient(ctx);
    this.started = true;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch { /* will resume on gesture */ }
    }
    // Play activation when running (or once resumed on gesture path)
    if (ctx.state === "running") {
      this.playActivation();
    } else {
      const onResume = () => {
        if (this.disposed || !this.ctx) return;
        if (this.ctx.state === "running") {
          this.playActivation();
          this.ctx.removeEventListener?.("statechange", onResume);
        }
      };
      ctx.addEventListener?.("statechange", onResume);
      // fallback: try once on next user gesture via resume()
      this._pendingActivation = true;
    }
    this.scheduleEvolvingPulses();
  }

  private buildAmbient(ctx: AudioContext) {
    const now = ctx.currentTime;
    // Deep base drone (Omniverse)
    const drone = ctx.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 55;
    const drone2 = ctx.createOscillator();
    drone2.type = "triangle";
    drone2.frequency.value = 110.2;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass"; droneFilter.frequency.value = 220; droneFilter.Q.value = 0.4;
    const droneGain = ctx.createGain(); droneGain.gain.value = 0.18;
    const droneLfo = ctx.createOscillator(); droneLfo.type = "sine"; droneLfo.frequency.value = 0.05;
    const droneLfoGain = ctx.createGain(); droneLfoGain.gain.value = 0.04;
    droneLfo.connect(droneLfoGain); droneLfoGain.connect(droneGain.gain);
    drone.connect(droneFilter); drone2.connect(droneFilter); droneFilter.connect(droneGain); droneGain.connect(this.layerGains.omniverse!);
    drone.start(now); drone2.start(now); droneLfo.start(now);
    this.loops.push(drone, drone2, droneLfo, droneFilter, droneGain, droneLfoGain);

    // Omniverse low rumble noise
    const rumble = ctx.createBufferSource(); rumble.buffer = makeNoiseBuffer(ctx, 6, "pink"); rumble.loop = true;
    const rumbleFilter = ctx.createBiquadFilter(); rumbleFilter.type = "lowpass"; rumbleFilter.frequency.value = 140; rumbleFilter.Q.value = 0.2;
    const rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0.16;
    rumble.connect(rumbleFilter); rumbleFilter.connect(rumbleGain); rumbleGain.connect(this.layerGains.omniverse!);
    rumble.start(now);
    this.loops.push(rumble, rumbleFilter, rumbleGain);

    // Multiverse layered electronic pulse
    const mOsc = ctx.createOscillator(); mOsc.type = "sawtooth"; mOsc.frequency.value = 146.8;
    const mOsc2 = ctx.createOscillator(); mOsc2.type = "sine"; mOsc2.frequency.value = 220;
    const mFilter = ctx.createBiquadFilter(); mFilter.type = "bandpass"; mFilter.frequency.value = 520; mFilter.Q.value = 2.5;
    const mGain = ctx.createGain(); mGain.gain.value = 0.015;
    const mLfo = ctx.createOscillator(); mLfo.type = "sine"; mLfo.frequency.value = 0.18;
    const mLfoGain = ctx.createGain(); mLfoGain.gain.value = 180;
    const mAmpLfo = ctx.createOscillator(); mAmpLfo.type = "triangle"; mAmpLfo.frequency.value = 0.09;
    const mAmpLfoGain = ctx.createGain(); mAmpLfoGain.gain.value = 0.008;
    mLfo.connect(mLfoGain); mLfoGain.connect(mFilter.frequency);
    mAmpLfo.connect(mAmpLfoGain); mAmpLfoGain.connect(mGain.gain);
    mOsc.connect(mFilter); mOsc2.connect(mFilter); mFilter.connect(mGain); mGain.connect(this.layerGains.multiverse!);
    mOsc.start(now); mOsc2.start(now); mLfo.start(now); mAmpLfo.start(now);
    this.loops.push(mOsc, mOsc2, mFilter, mGain, mLfo, mLfoGain, mAmpLfo, mAmpLfoGain);

    // Multiverse echo noise
    const mNoise = ctx.createBufferSource(); mNoise.buffer = makeNoiseBuffer(ctx, 5, "pink"); mNoise.loop = true;
    const mNFilter = ctx.createBiquadFilter(); mNFilter.type = "bandpass"; mNFilter.frequency.value = 1200; mNFilter.Q.value = 1.2;
    const mNGain = ctx.createGain(); mNGain.gain.value = 0.025;
    mNoise.connect(mNFilter); mNFilter.connect(mNGain); mNGain.connect(this.layerGains.multiverse!);
    mNoise.start(now);
    this.loops.push(mNoise, mNFilter, mNGain);

    // Universe crystalline shimmer
    const uOsc = ctx.createOscillator(); uOsc.type = "sine"; uOsc.frequency.value = 880;
    const uOsc2 = ctx.createOscillator(); uOsc2.type = "sine"; uOsc2.frequency.value = 1320.5;
    const uFilter = ctx.createBiquadFilter(); uFilter.type = "highpass"; uFilter.frequency.value = 700;
    const uGain = ctx.createGain(); uGain.gain.value = 0.008;
    const uLfo = ctx.createOscillator(); uLfo.type = "sine"; uLfo.frequency.value = 0.27;
    const uLfoGain = ctx.createGain(); uLfoGain.gain.value = 0.004;
    uLfo.connect(uLfoGain); uLfoGain.connect(uGain.gain);
    uOsc.connect(uFilter); uOsc2.connect(uFilter); uFilter.connect(uGain); uGain.connect(this.layerGains.universe!);
    uOsc.start(now); uOsc2.start(now); uLfo.start(now);
    this.loops.push(uOsc, uOsc2, uFilter, uGain, uLfo, uLfoGain);

    // Universe airy noise
    const uNoise = ctx.createBufferSource(); uNoise.buffer = makeNoiseBuffer(ctx, 7, "white"); uNoise.loop = true;
    const uNFilter = ctx.createBiquadFilter(); uNFilter.type = "bandpass"; uNFilter.frequency.value = 3200; uNFilter.Q.value = 0.7;
    const uNGain = ctx.createGain(); uNGain.gain.value = 0.012;
    const uNLfo = ctx.createOscillator(); uNLfo.type = "sine"; uNLfo.frequency.value = 0.06;
    const uNLfoGain = ctx.createGain(); uNLfoGain.gain.value = 600;
    uNLfo.connect(uNLfoGain); uNLfoGain.connect(uNFilter.frequency);
    uNoise.connect(uNFilter); uNFilter.connect(uNGain); uNGain.connect(this.layerGains.universe!);
    uNoise.start(now); uNLfo.start(now);
    this.loops.push(uNoise, uNFilter, uNGain, uNLfo, uNLfoGain);

    // Electrical hum/buzz (core reactor feel) - subtle, modulated
    const buzz = ctx.createOscillator(); buzz.type = "sawtooth"; buzz.frequency.value = 96;
    const buzz2 = ctx.createOscillator(); buzz2.type = "square"; buzz2.frequency.value = 48.2;
    const buzzFilter = ctx.createBiquadFilter(); buzzFilter.type = "bandpass"; buzzFilter.frequency.value = 420; buzzFilter.Q.value = 3.5;
    const buzzGain = ctx.createGain(); buzzGain.gain.value = 0.012;
    const buzzLfo = ctx.createOscillator(); buzzLfo.type = "sine"; buzzLfo.frequency.value = 0.12;
    const buzzLfoGain = ctx.createGain(); buzzLfoGain.gain.value = 90;
    const buzzAmp = ctx.createOscillator(); buzzAmp.type = "sine"; buzzAmp.frequency.value = 0.07;
    const buzzAmpGain = ctx.createGain(); buzzAmpGain.gain.value = 0.005;
    buzzLfo.connect(buzzLfoGain); buzzLfoGain.connect(buzzFilter.frequency);
    buzzAmp.connect(buzzAmpGain); buzzAmpGain.connect(buzzGain.gain);
    buzz.connect(buzzFilter); buzz2.connect(buzzFilter); buzzFilter.connect(buzzGain); buzzGain.connect(this.ambientGain!);
    buzz.start(now); buzz2.start(now); buzzLfo.start(now); buzzAmp.start(now);
    this.loops.push(buzz, buzz2, buzzFilter, buzzGain, buzzLfo, buzzLfoGain, buzzAmp, buzzAmpGain);

    // Distant electrical crackle bed (very quiet)
    const crackleBed = ctx.createBufferSource(); crackleBed.buffer = makeNoiseBuffer(ctx, 8, "white"); crackleBed.loop = true;
    const cFilter = ctx.createBiquadFilter(); cFilter.type = "highpass"; cFilter.frequency.value = 4200;
    const cGain = ctx.createGain(); cGain.gain.value = 0.0045;
    const cLfo = ctx.createOscillator(); cLfo.type = "sine"; cLfo.frequency.value = 0.19;
    const cLfoGain = ctx.createGain(); cLfoGain.gain.value = 0.0025;
    cLfo.connect(cLfoGain); cLfoGain.connect(cGain.gain);
    crackleBed.connect(cFilter); cFilter.connect(cGain); cGain.connect(this.ambientGain!);
    crackleBed.start(now); cLfo.start(now);
    this.loops.push(crackleBed, cFilter, cGain, cLfo, cLfoGain);
  }

  async resume() {
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") {
      try { await this.ctx.resume(); } catch { /* ignore */ }
    }
    if (this._pendingActivation && this.ctx.state === "running" && !this.disposed) {
      this._pendingActivation = false;
      this.playActivation();
    }
  }

  async toggleMute() {
    this.muted = !this.muted;
    if (typeof window !== "undefined") window.localStorage.setItem(MUTE_KEY, this.muted ? "1" : "0");
    if (!this.ctx || !this.master) return this.muted;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, t, 0.08);
    if (this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(t);
      this.ambientGain.gain.setTargetAtTime(this.muted ? 0 : 0.55, t, 0.08);
    }
    if (!this.muted) await this.resume();
    return this.muted;
  }

  setMuted(muted: boolean) {
    if (this.muted !== muted) void this.toggleMute();
  }

  private scheduleEvolvingPulses() {
    if (!this.ctx || this.disposed) return;
    const tick = () => {
      if (this.disposed || !this.ctx) return;
      if (!this.muted && this.started) {
        // occasional distant electrical pulse (subtle)
        const r = Math.random();
        if (r < 0.35) this.trigger({ type: "pulse", layer: "omniverse", strength: 0.25 + Math.random() * 0.2 });
        else if (r < 0.65) this.trigger({ type: "pulse", layer: "multiverse", strength: 0.2 + Math.random() * 0.2 });
        else this.trigger({ type: "pulse", layer: "universe", strength: 0.15 + Math.random() * 0.15 });
      }
      const next = 2200 + Math.random() * 3200;
      const id = window.setTimeout(tick, next);
      this.ambienceTimers.push(id);
    };
    const id = window.setTimeout(tick, 1800);
    this.ambienceTimers.push(id);
  }

  private playActivation() {
    if (!this.ctx || !this.master || !this.ambientGain || !this.fxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const master = this.master;
    const ambient = this.ambientGain;
    const fx = this.fxGain;
    const muted = this.muted;
    const targetMaster = muted ? 0 : 0.72;
    const targetAmbient = muted ? 0 : 0.55;

    // master/ambient ramp in (activation swell then steady)
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(muted ? 0 : 0.0001, t);
    if (!muted) {
      master.gain.exponentialRampToValueAtTime(0.9, t + 0.35);
      master.gain.exponentialRampToValueAtTime(targetMaster, t + 1.8);
    }
    ambient.gain.cancelScheduledValues(t);
    ambient.gain.setValueAtTime(muted ? 0 : 0.0001, t);
    if (!muted) {
      ambient.gain.exponentialRampToValueAtTime(0.35, t + 0.8);
      ambient.gain.exponentialRampToValueAtTime(targetAmbient, t + 2.4);
    }

    // low mechanical rumble
    const rumble = ctx.createBufferSource(); rumble.buffer = makeNoiseBuffer(ctx, 2.2, "pink");
    const rumbleFilter = ctx.createBiquadFilter(); rumbleFilter.type = "lowpass"; rumbleFilter.frequency.setValueAtTime(90, t); rumbleFilter.frequency.exponentialRampToValueAtTime(220, t + 0.8); rumbleFilter.frequency.exponentialRampToValueAtTime(120, t + 2.0);
    const rumbleGain = ctx.createGain(); rumbleGain.gain.setValueAtTime(0.0001, t); rumbleGain.gain.exponentialRampToValueAtTime(0.35, t + 0.25); rumbleGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    rumble.connect(rumbleFilter); rumbleFilter.connect(rumbleGain); rumbleGain.connect(fx);
    rumble.start(t); rumble.stop(t + 2.2);

    // electrical rising charge
    const charge = ctx.createOscillator(); charge.type = "sawtooth"; charge.frequency.setValueAtTime(70, t); charge.frequency.exponentialRampToValueAtTime(920, t + 0.9); charge.frequency.exponentialRampToValueAtTime(180, t + 1.4);
    const charge2 = ctx.createOscillator(); charge2.type = "square"; charge2.frequency.setValueAtTime(140, t); charge2.frequency.exponentialRampToValueAtTime(1100, t + 0.85); charge2.frequency.exponentialRampToValueAtTime(220, t + 1.35);
    const chargeFilter = ctx.createBiquadFilter(); chargeFilter.type = "bandpass"; chargeFilter.frequency.setValueAtTime(300, t); chargeFilter.frequency.exponentialRampToValueAtTime(2600, t + 0.9); chargeFilter.Q.value = 5;
    const chargeGain = ctx.createGain(); chargeGain.gain.setValueAtTime(0.0001, t); chargeGain.gain.exponentialRampToValueAtTime(0.09, t + 0.2); chargeGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    charge.connect(chargeFilter); charge2.connect(chargeFilter); chargeFilter.connect(chargeGain); chargeGain.connect(fx);
    charge.start(t); charge2.start(t); charge.stop(t + 1.6); charge2.stop(t + 1.6);

    // electrical crackle
    const crackle = ctx.createBufferSource(); crackle.buffer = makeNoiseBuffer(ctx, 1.4, "white");
    const crackleFilter = ctx.createBiquadFilter(); crackleFilter.type = "highpass"; crackleFilter.frequency.setValueAtTime(2200, t); crackleFilter.frequency.linearRampToValueAtTime(5200, t + 0.6);
    const crackleGain = ctx.createGain(); crackleGain.gain.setValueAtTime(0.0001, t); crackleGain.gain.exponentialRampToValueAtTime(0.035, t + 0.15); crackleGain.gain.setValueAtTime(0.02, t + 0.7); crackleGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
    crackle.connect(crackleFilter); crackleFilter.connect(crackleGain); crackleGain.connect(fx);
    crackle.start(t + 0.05); crackle.stop(t + 1.45);

    // activation pulse hit
    const hit = ctx.createOscillator(); hit.type = "sine"; hit.frequency.setValueAtTime(58, t + 0.22); hit.frequency.exponentialRampToValueAtTime(42, t + 1.2);
    const hitGain = ctx.createGain(); hitGain.gain.setValueAtTime(0.0001, t + 0.22); hitGain.gain.exponentialRampToValueAtTime(0.28, t + 0.28); hitGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    const hitFilter = ctx.createBiquadFilter(); hitFilter.type = "lowpass"; hitFilter.frequency.value = 220;
    hit.connect(hitFilter); hitFilter.connect(hitGain); hitGain.connect(fx);
    hit.start(t + 0.22); hit.stop(t + 1.5);
  }

  private canFx(kind: string, ms: number) {
    const now = performance.now();
    const map = { pulse: this.lastPulseAt, distortion: this.lastDistortAt, gateway: this.lastGatewayAt } as Record<string, number>;
    if (now - (map[kind] ?? 0) < ms) return false;
    if (kind === "pulse") this.lastPulseAt = now;
    if (kind === "distortion") this.lastDistortAt = now;
    if (kind === "gateway") this.lastGatewayAt = now;
    return true;
  }

  trigger(event: CoreAudioEvent) {
    if (!this.ctx || !this.fxGain || !this.started || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const out = this.fxGain;

    if (event.type === "layer-select") {
      const freq = event.layer === "universe" ? 880 : event.layer === "multiverse" ? 440 : 110;
      const type: OscillatorType = event.layer === "universe" ? "sine" : event.layer === "multiverse" ? "triangle" : "sawtooth";
      const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(freq * (event.layer === "omniverse" ? 0.75 : 1.5), t + 0.25);
      const filter = ctx.createBiquadFilter(); filter.type = event.layer === "omniverse" ? "lowpass" : "bandpass"; filter.frequency.value = event.layer === "universe" ? 2200 : event.layer === "multiverse" ? 900 : 260;
      const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(event.layer === "omniverse" ? 0.12 : 0.07, t + 0.03); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(filter); filter.connect(gain); gain.connect(out);
      osc.start(t); osc.stop(t + 0.75);
      return;
    }

    if (event.type === "reset") {
      const osc = ctx.createOscillator(); osc.type = "sine"; osc.frequency.setValueAtTime(520, t); osc.frequency.exponentialRampToValueAtTime(180, t + 0.2);
      const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.04, t + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain); gain.connect(out); osc.start(t); osc.stop(t + 0.4);
      return;
    }

    if (event.type === "pulse") {
      if (!this.canFx("pulse", 700)) return;
      const base = event.layer === "universe" ? 660 : event.layer === "multiverse" ? 280 : 70;
      const osc = ctx.createOscillator(); osc.type = event.layer === "omniverse" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(base, t); osc.frequency.exponentialRampToValueAtTime(Math.max(40, base * 0.7), t + 0.35);
      const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = event.layer === "universe" ? 2600 : event.layer === "multiverse" ? 1200 : 260;
      const gain = ctx.createGain();
      const vol = 0.03 + clamp(event.strength, 0, 1) * (event.layer === "omniverse" ? 0.1 : 0.05);
      gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(vol, t + 0.04); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(filter); filter.connect(gain); gain.connect(out);
      osc.start(t); osc.stop(t + 1.0);
      if (event.layer === "omniverse") {
        const noise = ctx.createBufferSource(); noise.buffer = makeNoiseBuffer(ctx, 1.2, "pink"); noise.loop = false;
        const nf = ctx.createBiquadFilter(); nf.type = "lowpass"; nf.frequency.value = 180;
        const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.08, t + 0.05); ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        noise.connect(nf); nf.connect(ng); ng.connect(out); noise.start(t); noise.stop(t + 1.2);
      }
      return;
    }

    if (event.type === "distortion") {
      if (!this.canFx("distortion", 1200)) return;
      const noise = ctx.createBufferSource(); noise.buffer = makeNoiseBuffer(ctx, 0.6, "white"); noise.loop = false;
      const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.setValueAtTime(900, t); filter.frequency.exponentialRampToValueAtTime(220, t + 0.35); filter.Q.value = 6;
      const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      noise.connect(filter); filter.connect(gain); gain.connect(out); noise.start(t); noise.stop(t + 0.5);
      return;
    }

    if (event.type === "gateway") {
      if (!this.canFx("gateway", 1500)) return;
      const osc = ctx.createOscillator(); osc.type = "sine"; osc.frequency.setValueAtTime(220, t); osc.frequency.exponentialRampToValueAtTime(1200, t + 0.18); osc.frequency.exponentialRampToValueAtTime(320, t + 0.6);
      const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.04, t + 0.04); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1000; filter.Q.value = 2;
      osc.connect(filter); filter.connect(gain); gain.connect(out); osc.start(t); osc.stop(t + 0.75);
    }
  }

  dispose() {
    this.disposed = true;
    for (const id of this.ambienceTimers) window.clearTimeout(id);
    this.ambienceTimers = [];
    const ctx = this.ctx;
    const master = this.master;
    const fx = this.fxGain;
    if (ctx && master) {
      try {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value || 0.0001), t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        // subtle shutdown blip
        if (fx && ctx.state !== "closed") {
          const osc = ctx.createOscillator(); osc.type = "sawtooth"; osc.frequency.setValueAtTime(220, t); osc.frequency.exponentialRampToValueAtTime(55, t + 0.2);
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
          const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 600;
          osc.connect(f); f.connect(g); g.connect(fx); osc.start(t); osc.stop(t + 0.28);
        }
      } catch {}
    }
    const loops = this.loops;
    this.loops = [];
    const close = () => {
      for (const n of loops) { try { (n as any).stop?.(); } catch {} try { (n as any).disconnect?.(); } catch {} }
      try { ctx?.close(); } catch {}
    };
    // allow fade-out to be audible, then close
    setTimeout(close, 320);
    this.ctx = null; this.master = null; this.ambientGain = null; this.fxGain = null;
    this.layerGains = { universe: null, multiverse: null, omniverse: null };
    this.started = false;
  }
}
