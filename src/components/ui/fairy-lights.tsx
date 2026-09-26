"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Light = {
  x: number;
  y: number;
  r: number;
  depth: number;
  vy: number;
  sway: number;
  phase: number;
  twinkle: number;
  hue: number;
};

/**
 * Canvas of drifting, twinkling gold "fairy lights" (bokeh) that
 * parallax gently with the cursor. Pauses when off-screen or the tab
 * is hidden, and renders a single still frame for reduced-motion users.
 */
export function FairyLights({ className, density = 1 }: { className?: string; density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Pre-render soft glow sprites; drawing images is far cheaper than gradients per frame.
    const makeSprite = (core: string, mid: string, edge: string) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const sctx = sprite.getContext("2d")!;
      const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, core);
      g.addColorStop(0.18, mid);
      g.addColorStop(0.45, `${edge}0.25)`);
      g.addColorStop(1, `${edge}0)`);
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 64, 64);
      return sprite;
    };
    const gold = makeSprite("rgba(255, 244, 214, 1)", "rgba(246, 214, 140, 0.85)", "rgba(220, 170, 80, ");
    const marigold = makeSprite("rgba(255, 226, 180, 1)", "rgba(250, 170, 70, 0.85)", "rgba(242, 130, 40, ");

    let width = 0;
    let height = 0;
    let lights: Light[] = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const make = (spawnBelow = false): Light => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: spawnBelow ? height + 20 : Math.random() * height,
        r: 1.5 + depth * 7,
        depth,
        vy: 0.08 + depth * 0.35,
        sway: 0.3 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.6 + Math.random() * 1.6,
        hue: Math.random(),
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.round(((width * height) / 11000) * density));
      lights = Array.from({ length: count }, () => make());
    };

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      for (const l of lights) {
        const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * l.twinkle + l.phase));
        const px = l.x + Math.sin(t * 0.4 + l.phase) * l.sway * 12 + pointer.x * l.depth * 28;
        const py = l.y + pointer.y * l.depth * 18;
        const size = l.r * 4;
        ctx.globalAlpha = alpha * (0.35 + l.depth * 0.65);
        // A touch of marigold in a few lights
        ctx.drawImage(l.hue > 0.85 ? marigold : gold, px - size / 2, py - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      t += 0.016;
      for (let i = 0; i < lights.length; i++) {
        const l = lights[i];
        l.y -= l.vy;
        if (l.y < -30) lights[i] = make(true);
      }
      draw();
    };

    let raf = 0;
    let running = false;
    const loop = () => {
      step();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    draw();

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [density]);

  return <canvas ref={canvasRef} aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />;
}
