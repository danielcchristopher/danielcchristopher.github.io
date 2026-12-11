"use client";

import { useEffect, useRef } from "react";

export function SiteEffects() {
  const spotlight = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = spotlight.current;
    if (!light) return;

    const preference = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let x = 0;
    let y = 0;

    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (light) delete light.dataset.active;
    }

    function move(event: PointerEvent) {
      if (!light || !preference.matches || document.hidden || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        light.style.setProperty("--spotlight-x", `${x}px`);
        light.style.setProperty("--spotlight-y", `${y}px`);
        light.dataset.active = "true";
        frame = 0;
      });
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    preference.addEventListener("change", hide);

    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", hide);
      preference.removeEventListener("change", hide);
    };
  }, []);

  useEffect(() => {
    const line = progress.current;
    if (!line) return;

    let frame = 0;
    let available = 0;
    function update() {
      if (!line || frame) return;
      frame = requestAnimationFrame(() => {
        const ratio = available > 0 ? Math.max(0, Math.min(1, scrollY / available)) : 0;
        line.style.setProperty("--scroll-progress", String(ratio));
        frame = 0;
      });
    }

    function measure() {
      available = document.documentElement.scrollHeight - innerHeight;
      update();
    }

    const pageSize = new ResizeObserver(measure);
    pageSize.observe(document.body);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      pageSize.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={progress} className="scroll-progress" aria-hidden="true"><span /></div>
      <div ref={spotlight} className="cursor-spotlight" aria-hidden="true" />
    </>
  );
}
