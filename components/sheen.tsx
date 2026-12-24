"use client";

import { useEffect, useRef } from "react";

// A light on the gold wall of the first photograph. It crosses the ribs as the doors open, then leans towards the pointer.
export function Sheen() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current,
      page = document.documentElement;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // where the light is and where it is going, as shares of the photograph, and how quickly it gets there
    let [x, y, toX, toY, pace] = [1.2, -0.2, 0.74, 0.32, 0.035];
    let frame = 0;
    const step = () => {
      x += (toX - x) * pace;
      y += (toY - y) * pace;
      el.style.setProperty("--x", el.offsetWidth * x + "px");
      el.style.setProperty("--y", el.offsetHeight * y + "px");
      frame = Math.hypot(toX - x, toY - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const follow = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      if (e.pointerType === "touch" || box.bottom < 0) return;
      // it never leaves the wall, however far away the pointer is
      const within = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
      [toX, toY, pace] = [within((e.clientX - box.left) / box.width, 0.52, 0.95), within((e.clientY - box.top) / box.height, 0.12, 0.6), 0.09];
      frame ||= requestAnimationFrame(step);
    };
    const begin = () => {
      if (page.dataset.gate === "shut") return;
      doors.disconnect();
      frame = requestAnimationFrame(step);
      addEventListener("pointermove", follow, { passive: true });
    };
    const doors = new MutationObserver(begin);
    doors.observe(page, { attributeFilter: ["data-gate"] });
    begin();
    return () => {
      doors.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", follow);
    };
  }, []);
  return <div ref={ref} className="sheen" aria-hidden="true" />;
}
