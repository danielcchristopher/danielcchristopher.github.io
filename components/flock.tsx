"use client";
import { useEffect, useRef } from "react";
import { stroke } from "./mark";

function silhouette() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", stroke);
  const length = path.getTotalLength();
  return Array.from({ length: 420 }, (_, i) =>
    path.getPointAtLength((length * i) / 419),
  );
}

export function Flock({ side }: { side: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const firstFlight = useRef(true);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let points: DOMPoint[] | undefined;
    let raf = 0,
      start = 0,
      visible = false;
    function draw(now: number) {
      if (!ctx) return;
      if (!start) {
        start = now;
        if (firstFlight.current && !reduced.matches) points = silhouette();
        firstFlight.current = false;
      }
      const progress = reduced.matches ? 1 : Math.min(1, (now - start) / 3100);
      const q = progress * (2 - progress),
        a = side ? 1 - q : q;
      ctx.clearRect(0, 0, 1100, 245);
      ctx.fillStyle = "#151823";
      for (let i = 0; i < 420; i++) {
        const u = i / 420,
          seed = Math.sin(i * 259.439) * 0.5 + 0.5,
          spread = Math.sin(i * 94.13) * Math.cos(i * 19.733);
        let x = 70 + u * 900 + 84 * (a - 0.5) + seed * 37;
        let y =
          122 +
          43 * Math.sin(7 * u + 4 * a) +
          25 * Math.cos(10 * u - 3 * a) +
          spread * (16 + 48 * seed) +
          Math.sin(i * 2.51 + q * 6) * 14;
        if (points && progress < 0.8) {
          const t = Math.min(
            1,
            Math.max(0, (progress - 0.1 - 0.12 * seed) / 0.58),
          );
          const hold = 1 - t * t * (3 - 2 * t);
          const origin = points[i];
          x += (373 + origin.x * 3 + spread * 14 - x) * hold;
          y +=
            (3 + origin.y * 3 + (seed - 0.5) * 22 - y) * hold +
            Math.sin(t * Math.PI) * (u - 0.5) * 100;
        }
        const w = 1.3 + seed * 2.75,
          tip = Math.cos(i * 14 + progress * 64) * w;
        ctx.beginPath();
        ctx.moveTo(x - w, y + tip);
        ctx.lineTo(x, y);
        ctx.lineTo(x + w, y + tip * 0.86);
        ctx.lineTo(x, y + w * 0.52);
        ctx.fill();
      }
      if (progress < 1) raf = requestAnimationFrame(draw);
    }
    const refresh = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      refresh();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", refresh);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, [side]);
  return (
    <canvas
      width="1100"
      height="245"
      className="flock"
      aria-hidden="true"
      ref={ref}
    />
  );
}
