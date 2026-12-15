"use client";

import { useEffect, useRef } from "react";

/**
 * Small oscilloscope-style canvas. Draws a synthetic carrier waveform that
 * drifts slowly. Renders a single frame for reduced-motion users.
 */
export function SignalWaveform({ className, amplitude = 1 }: { className?: string; amplitude?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      const mid = height / 2;
      const t = reduced ? 0 : time * 0.0018;

      ctx.strokeStyle = "rgba(77, 232, 255, 0.12)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(width, mid);
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = "rgba(77, 232, 255, 0.9)";
      ctx.lineWidth = 1.4;
      ctx.shadowColor = "rgba(77, 232, 255, 0.6)";
      ctx.shadowBlur = 8;
      for (let x = 0; x <= width; x += 2) {
        const p = x / width;
        const envelope = Math.sin(p * Math.PI) * 0.8 + 0.2;
        const y =
          mid +
          Math.sin(p * 46 + t * 6) * mid * 0.32 * amplitude * envelope +
          Math.sin(p * 13 - t * 2.4) * mid * 0.16 * amplitude;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      raf = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    if (reduced) {
      draw(0);
      running = false;
    } else {
      raf = window.requestAnimationFrame(draw);
    }
    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [amplitude]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
