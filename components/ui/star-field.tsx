"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; r: number; hue: number; twinkle: number };

const STAR_COUNT = 180;

/**
 * Lightweight canvas star field. Stars drift slowly and respond to pointer
 * parallax on fine pointers. Renders a single static frame when the user
 * prefers reduced motion.
 */
export function StarField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;
    let stars: Star[] = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const seed = (count: number): Star[] =>
      Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: Math.random() * 0.7 + 0.3,
        r: Math.random() * 1.2 + 0.3,
        hue: Math.random() > 0.78 ? 265 : Math.random() > 0.5 ? 190 : 220,
        twinkle: Math.random() * Math.PI * 2,
      }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = seed(STAR_COUNT);
    };

    const draw = (time: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      for (const star of stars) {
        const twinkle = reduced ? 1 : 0.65 + Math.sin(time * 0.001 + star.twinkle) * 0.35;
        const px = star.x * width + pointer.x * 18 * star.z;
        const py = star.y * height + pointer.y * 12 * star.z;
        const alpha = 0.18 + star.z * 0.5 * twinkle;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${star.hue}, 90%, 82%, ${alpha})`;
        ctx.arc(px, py, star.r * star.z, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    window.addEventListener("resize", resize);
    if (window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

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
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
