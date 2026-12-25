"use client";

import { useEffect, useRef } from "react";

// A light on the gold wall of the first photograph. It leans towards the pointer.
export function Sheen() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // where the light is and where it is going, as shares of the photograph; it starts where the style sheet puts it
    let [x, y, toX, toY] = [0.74, 0.32, 0.74, 0.32];
    let frame = 0,
      then = 0;
    const step = (now: number) => {
      const share = 1 - Math.exp(-Math.min(0.05, (now - then) / 1000) * 5.6);
      then = now;
      x += (toX - x) * share;
      y += (toY - y) * share;
      el.style.setProperty("--x", x * 100 + "cqw");
      el.style.setProperty("--y", y * 100 + "cqh");
      frame = Math.hypot(toX - x, toY - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const follow = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      if (e.pointerType === "touch" || box.bottom < 0) return;
      // it never leaves the wall, however far away the pointer is
      const within = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
      [toX, toY] = [within((e.clientX - box.left) / box.width, 0.52, 0.95), within((e.clientY - box.top) / box.height, 0.12, 0.6)];
      if (frame) return;
      then = e.timeStamp;
      frame = requestAnimationFrame(step);
    };
    addEventListener("pointermove", follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", follow);
    };
  }, []);
  return <div ref={ref} className="sheen" aria-hidden="true" />;
}
