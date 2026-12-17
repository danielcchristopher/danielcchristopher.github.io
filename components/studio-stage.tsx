"use client";
import { useEffect } from "react";

// Share one small drawing surface. Static views cover slow connections,
// offscreen chapters, reduced motion, context loss and unsupported GPUs.
export function StudioStage() {
  useEffect(() => {
    const stages = [
      ...document.querySelectorAll<HTMLElement>("[data-sculpture]"),
    ];
    const reduce = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active)",
    );
    let live = true;
    const canvas = document.createElement("canvas");
    let engine: ReturnType<typeof import("./objects").studio> | undefined;
    let requested = false,
      frame = 0,
      last = 0,
      active: HTMLElement | undefined;
    let phase = 0,
      x = 0,
      y = 0,
      aimX = 0,
      aimY = 0;
    function schedule() {
      if (live && !document.hidden && !reduce.matches && !frame)
        frame = requestAnimationFrame(draw);
    }
    function remove() {
      canvas.remove();
      active = undefined;
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function draw(now: number) {
      frame = 0;
      const dt = Math.min(64, now - last);
      last = now;
      const mid = innerHeight * 0.52;
      const items = stages.map((el) => {
        const r = el.getBoundingClientRect();
        const offset = mid - r.top - r.height / 2;
        return { el, r, offset };
      });
      const closest = items.reduce((a, b) =>
        Math.abs(a.offset) < Math.abs(b.offset) ? a : b,
      );
      const { el, r, offset } = closest;
      if (Math.abs(offset) > innerHeight + r.height) {
        remove();
        return;
      }
      if (!requested) {
        if (r.top > innerHeight * 1.32) return;
        requested = true;
        void import("./objects")
          .then(({ studio }) => {
            if (!live) return;
            engine = studio(canvas);
            schedule();
          })
          .catch(remove);
      }
      if (!engine || r.bottom < 0 || r.top > innerHeight || !r.width) return;
      const goal = Math.max(
        -1,
        Math.min(1, offset / ((innerHeight + r.height) * 0.49)),
      );
      // Time based exponential damping behaves the same at 60 and 120 Hz.
      const follow = 1 - Math.exp(-dt / 86);
      if (active !== el) {
        active = el;
        phase = goal;
        x = y = aimX = aimY = 0;
        el.appendChild(canvas);
      }
      phase += (goal - phase) * follow;
      x += (aimX - x) * follow;
      y += (aimY - y) * follow;
      // CSS scales the composite. Never reallocate the GL buffer while scrolling.
      const width = el.clientWidth,
        height = el.clientHeight;
      const dpr = Math.min(1.75, devicePixelRatio, 1024 / width);
      engine.render(
        el.dataset.sculpture!,
        Math.round(width * dpr),
        Math.round(height * dpr),
        phase,
        x,
        y,
      );
      if (
        Math.abs(goal - phase) + Math.abs(aimX - x) + Math.abs(aimY - y) >
        0.001
      )
        schedule();
    }
    function move(event: PointerEvent) {
      if (!active || event.pointerType !== "mouse") return;
      const r = active.getBoundingClientRect();
      const u = (event.clientX - r.left) / r.width,
        v = (event.clientY - r.top) / r.height;
      const weight = Math.max(0, Math.min(1, Math.min(u, v, 1 - u, 1 - v) * 6));
      const nx = (2 * u - 1) * weight,
        ny = (2 * v - 1) * weight;
      if (nx === aimX && ny === aimY) return;
      aimX = nx;
      aimY = ny;
      schedule();
    }
    function preference() {
      if (reduce.matches) remove();
      else schedule();
    }
    function lost() {
      remove();
      engine?.dispose();
      engine = undefined;
    }
    const resize = new ResizeObserver(schedule);
    stages.forEach((el) => resize.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pointermove", move, { passive: true });
    reduce.addEventListener("change", preference);
    canvas.addEventListener("webglcontextlost", lost);
    schedule();
    return () => {
      live = false;
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointermove", move);
      reduce.removeEventListener("change", preference);
      canvas.removeEventListener("webglcontextlost", lost);
      lost();
    };
  }, []);
  return null;
}
