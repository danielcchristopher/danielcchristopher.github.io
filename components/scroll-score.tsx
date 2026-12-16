"use client";
import { useEffect, useState } from "react";
import { deliveryRates as lateRates } from "@/lib/olist-delivery-comparison";

export function CampaignLine() {
  const [english, translate] = useState(false);
  return (
    <div className="campaign-line">
      <blockquote aria-live="polite" lang={english ? "en" : "de"}>
        <span key={String(english)}>
          {english
            ? "“It’s pretty dark here in the morning.”"
            : "„Morgens ist es hier ziemlich dunkel.“"}
        </span>
      </blockquote>
      <button
        type="button"
        data-cue="paper"
        onClick={() => translate(!english)}
      >
        {english ? "Show original" : "Read in English"}{" "}
        <span aria-hidden="true">⇄</span>
      </button>
    </div>
  );
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
// Keep a single layer behind each scene. Coordinates are in CSS pixels.
function paint(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  phase: number,
  pointer: number,
  impulse: number,
  tone: string,
  selected: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ratio = Math.min(devicePixelRatio, 1.5, 1500 / w);
  const width = Math.round(w * ratio),
    height = Math.round(h * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = tone;
  const compact = w <= 920;
  const sweep = phase * 6.28 + pointer * 0.75;
  const lift = Math.sin(sweep) * 0.14 + impulse * 0.08;
  const radius = Math.min(h, w);
  const id = canvas.parentElement?.id;
  const strands = compact ? 16 : 24;
  const dot = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  };
  for (let i = 0; i < strands; i++) {
    const t = i / (strands - 1);
    const bend = Math.sin(sweep + t * 3);
    const highlight = (strands - 1) * (0.5 + 0.46 * Math.sin(sweep));
    const glow = clamp(1 - Math.abs(i - highlight));
    ctx.globalAlpha = 0.13 + 0.23 * (1 - t) + 0.6 * glow;
    ctx.lineWidth = 0.8 + glow;
    ctx.beginPath();
    if (id === "scene-murmuration") {
      // A flock fans out, crosses, then banks behind the pier.
      ctx.moveTo(-0.1 * w, h * (0.84 + lift + 0.22 * t));
      ctx.bezierCurveTo(
        0.38 * w,
        h * (1.26 - t * 0.66),
        (0.39 + lift) * w,
        h * (0.06 + t * 0.88),
        1.12 * w,
        h * (0.32 + lift - 0.3 * t),
      );
    } else if (id === "scene-route") {
      // Split paths and moving waypoints.
      const x = w * (0.55 + 0.13 * t + lift),
        y = h * (0.85 + 0.14 * bend);
      ctx.moveTo(-40, h * (0.12 + t * 0.27 + lift));
      ctx.lineTo(0.22 * w, h * (0.12 + t * 0.27 + lift));
      ctx.bezierCurveTo(
        0.4 * w,
        h * (0.12 + t * 0.27 + lift),
        x - w * 0.18,
        y,
        x,
        y,
      );
      ctx.bezierCurveTo(
        x + w * 0.15,
        y,
        0.95 * w,
        h * (0.98 - 0.26 * t + lift),
        w + 40,
        h * (0.72 - 0.44 * t + lift),
      );
      if (i % 6 === 0) dotOnRoute(ctx, x, y, 4 + t * 4);
    } else if (id === "scene-spiegelruh") {
      // Nested reflections track the mirror.
      ctx.ellipse(
        w * (compact ? 0.59 : 0.74) + radius * lift * 0.48,
        h * (compact ? 0.7 : 0.55),
        radius * (0.38 + t * 0.37),
        radius * (0.25 + t * 0.23 + lift * 0.31),
        sweep * 0.64 + t * 0.45,
        0,
        2 * Math.PI,
      );
    } else {
      // Echo the verified shape of the delivery series.
      const step = w / (lateRates.length - 1);
      const y = (j: number) =>
        h * (0.94 + lift * 0.54 - 0.19 * t - lateRates[j] * (1 + 1.8 * t));
      ctx.moveTo(0, y(0));
      for (let j = 1; j < lateRates.length; j++) {
        ctx.bezierCurveTo(
          (j - 0.5) * step,
          y(j - 1),
          (j - 0.5) * step,
          y(j),
          j * step,
          y(j),
        );
      }
      if (glow > 0) {
        ctx.stroke();
        ctx.globalAlpha = glow * 0.82;
        lateRates.forEach((_, j) =>
          dot(j * step, y(j), j === selected ? 6 : 2.3),
        );
        continue;
      }
    }
    ctx.stroke();
    if (i % 5 === 0) {
      ctx.setLineDash([2, 17]);
      ctx.lineDashOffset = -phase * w * 1.4 - pointer * 75;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.7;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
function dotOnRoute(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, 2 * Math.PI);
}

export function ScrollScore() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const hero = document.querySelector<HTMLElement>(".opening")!;
    const letters = [...hero.querySelectorAll<HTMLElement>(".family span")];
    const tabs = [...document.querySelectorAll<HTMLElement>(".reel-index a")];
    const scenes = [
      ...document.querySelectorAll<HTMLElement>(".films .feature"),
    ].map((el) => ({
      el,
      canvas: el.querySelector<HTMLCanvasElement>("canvas.scene-lines")!,
      panel: el.querySelector<HTMLElement>(
        ":scope > :is(figure,.decision,.data-pane,.planner-panel)",
      )!,
      story: el.querySelector<HTMLElement>(".story")!,
      tone: getComputedStyle(el).getPropertyValue("--tone").trim(),
    }));
    const month = document.querySelector<HTMLInputElement>(".month-bars input");
    const rows = [
      ...document.querySelectorAll<HTMLElement>(
        ".journey li, .index > a, .end .send",
      ),
    ];
    let frame = 0,
      aim = 0,
      pointer = 0,
      pulse = 0;
    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      pointer += (aim - pointer) * 0.16;
      pulse *= 0.88;
      const vh = innerHeight;
      const exit = clamp(scrollY / (hero.offsetHeight * 0.76));
      const positions = scenes.map(({ el, story, panel }) => {
        const { top, height, width } = el.getBoundingClientRect();
        const arrival = (offset: number) =>
          clamp((top + offset - vh * 0.5) / (vh * 0.54));
        return {
          top,
          height,
          width,
          entry: arrival(panel.offsetTop),
          title: arrival(story.offsetTop),
        };
      });
      const distances = rows.map((row) => row.getBoundingClientRect().top);
      hero.style.setProperty("--exit", String(exit));
      letters.forEach((letter, i) => {
        const amount = clamp((exit - 0.018 * i) * 1.3);
        letter.style.setProperty(
          "--wave",
          String(amount * Math.sin(amount * 4 + i * 0.28)),
        );
      });
      scenes.forEach(({ el, canvas, tone }, i) => {
        const { height, width, top, entry, title } = positions[i];
        if (top >= vh || top + height <= 0) return;
        const phase = clamp((vh - top) / (vh + height));
        el.style.setProperty("--entry", String(entry * entry));
        el.style.setProperty("--title-in", String(title));
        tabs[i]?.style.setProperty(
          "--passed",
          String(clamp((vh * 0.52 - top) / height)),
        );
        paint(
          canvas,
          width,
          height,
          phase,
          pointer,
          pulse,
          tone,
          month?.valueAsNumber ?? -1,
        );
      });
      rows.forEach((row, i) => {
        row.style.setProperty(
          "--rise-in",
          String(clamp((distances[i] / vh - 0.72) / 0.28)),
        );
      });
      if (Math.abs(aim - pointer) > 0.002 || pulse > 0.002) schedule();
    }
    function move(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        !(e.target instanceof Element) ||
        !e.target.closest(".films")
      )
        return;
      aim = (2 * e.clientX) / innerWidth - 1;
      schedule();
    }
    function ripple(e: Event) {
      if (
        e.target instanceof Element &&
        e.target.closest(".feature :is(input,button)")
      ) {
        pulse = 1;
        schedule();
      }
    }
    const resize = new ResizeObserver(schedule);
    function stop() {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("click", ripple);
      document.removeEventListener("input", ripple);
      resize.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function start() {
      stop();
      if (reduced.matches) return;
      resize.observe(document.body);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("click", ripple);
      document.addEventListener("input", ripple);
      schedule();
    }
    start();
    reduced.addEventListener("change", start);
    return () => {
      stop();
      reduced.removeEventListener("change", start);
    };
  }, []);
  return null;
}
