"use client";
import { useEffect, useRef } from "react";
import { stroke, Arrow } from "./mark";
import { NativeLink } from "./native-link";
import { PrintCover, isPrint } from "./print-cover";
import { portfolioProjects } from "@/lib/portfolio-projects";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => {
  const v = clamp(n);
  return v * v * (3 - 2 * v);
};
export function Kinetic() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!,
      gl = el.getContext("2d");
    if (!gl) return;
    const ctx = gl;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const curve = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    curve.setAttribute("d", stroke);
    const length = curve.getTotalLength();
    const points = Array.from({ length: 171 }, (_, i) =>
      curve.getPointAtLength((1 - i / 170) * length),
    );
    const stage = el.parentElement!;
    let id = 0,
      visible = false,
      w = 0,
      h = 0,
      top = 0,
      py = 0,
      px = 0,
      x = 0,
      y = 0;
    const start = performance.now();
    let pulse = -2000;
    function measure() {
      const ratio = Math.min(
        devicePixelRatio,
        1.65,
        2200 / Math.max(1, el.clientWidth),
      );
      w = el.clientWidth;
      h = el.clientHeight;
      top = stage.offsetHeight;
      el.width = w * ratio;
      el.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      request();
    }
    function paint(now: number) {
      id = 0;
      const still = reduced.matches;
      const entry =
        (innerHeight - stage.getBoundingClientRect().top) / innerHeight;
      const phase = still ? 1 : smooth((entry - 0.01) / 0.51);
      const exit = still ? 0 : smooth((entry - 0.9) / 0.68);
      const blend = phase * (1 - exit);
      const t = still ? 1 : clamp((now - start - 900) / 1350);
      const kick = still ? 1 : clamp((now - pulse) / 1100);
      x += 0.105 * (px - x);
      y += 0.105 * (py - y);
      const ux = still ? 0 : x,
        uy = still ? 0 : y;
      const small = w < 750;
      const size = Math.min(
        w * (small ? 0.0068 : 0.0036),
        top * (small ? 0.0067 : 0.0103),
      );
      const cx = w * (small ? 0.5 : 0.739),
        cy = h - top * (small ? 0.685 : 0.5);
      ctx.clearRect(0, 0, w, h);
      const gold = document.documentElement.dataset.theme === "gold";
      const strands = small ? 23 : 39;
      const wave = entry * 4 + ux * 0.52 + 1.7 * t;
      // Each strand has its own twist and specular band. Its centre follows the actual DC drawing.
      for (let j = 0; j < strands; j++) {
        const line = j / (strands - 1) - 0.5;
        const gradient = ctx.createLinearGradient(
          cx - 58 * size,
          0,
          cx + 58 * size,
          0,
        );
        const colours = gold
          ? ["#886335", "#efc678", "#fff7cb", "#ae7937", "#fff0b0", "#cd9541"]
          : ["#3851dd", "#7196ff", "#d3f5ff", "#426aff", "#c3ecff", "#3962ed"];
        const bright = 0.4 + 0.22 * Math.sin(wave + line * 4);
        [0, 0.11, bright, 0.69, 0.88, 1].forEach((p, i) =>
          gradient.addColorStop(p, colours[i]),
        );
        ctx.strokeStyle = gradient;
        ctx.globalAlpha =
          (0.48 + 0.45 * Math.cos(line * 3.1)) *
          (0.4 + 0.6 * phase) *
          (0.55 + 0.45 * t);
        ctx.lineWidth = small ? 0.9 : 1.12;
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
          const u = i / 170,
            p = points[i];
          const angle = wave + u * 7.3 + line * 1.4;
          const originX = w * (u * 1.12 - 0.06);
          const originY =
            h -
            top -
            (h - top) * 0.32 +
            Math.sin(u * 7 + wave) * top * 0.101 +
            top * line * 0.19 * Math.cos(angle) +
            exit * top * 0.94;
          const spin =
            ux * 0.16 + Math.sin(kick * 6.283) * 0.18 + line * 0.042 - 0.09;
          const dx = p.x - 60 + line * 12 * Math.cos(angle) + uy * 3;
          const dy =
            p.y -
            40 +
            line * 15 * Math.sin(angle) +
            Math.sin(kick * Math.PI) * 6 * Math.cos(u * 11) +
            ux * 4;
          const ax = cx + (dx * Math.cos(spin) - dy * Math.sin(spin)) * size;
          const ay = cy + (dx * Math.sin(spin) + dy * Math.cos(spin)) * size;
          const a = originX + (ax - originX) * blend;
          const b = originY + (ay - originY) * blend;
          if (!i) ctx.moveTo(a, b);
          else ctx.lineTo(a, b);
        }
        ctx.stroke();
      }
      if (
        !still &&
        (Math.abs(ux - px) + Math.abs(uy - py) > 0.004 ||
          (t > 0 && t < 1) ||
          kick < 1)
      )
        request();
    }
    function request() {
      if (!id && visible && !document.hidden) id = requestAnimationFrame(paint);
    }
    function steer(e: PointerEvent) {
      if (reduced.matches) return;
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      request();
    }
    function play() {
      pulse = performance.now();
      request();
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      request();
    });
    io.observe(el);
    const bridge = window.setTimeout(request, 960);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mo = new MutationObserver(request);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const trigger = stage.querySelector("button")!;
    trigger.addEventListener("click", play);
    window.addEventListener("pointermove", steer, { passive: true });
    window.addEventListener("scroll", request, { passive: true });
    document.addEventListener("visibilitychange", request);
    reduced.addEventListener("change", request);
    return () => {
      clearTimeout(bridge);
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("pointermove", steer);
      trigger.removeEventListener("click", play);
      document.removeEventListener("visibilitychange", request);
      reduced.removeEventListener("change", request);
    };
  }, []);
  return (
    <>
      <canvas aria-hidden="true" className="silk" ref={canvas} />
      <button
        className="stir"
        data-cue="turn"
        aria-label="Twist the DC ribbon"
      />
    </>
  );
}
const work = ["planner", "churn", "powerbi", "decision", "loans"].map((k) =>
  portfolioProjects.find((p) => p.visual === k)!,
);
export function PrintWheel() {
  const track = useRef<HTMLDivElement>(null);
  function move(by: number) {
    const row = track.current!,
      card = row.children[0] as HTMLElement;
    const jump = (row.children[1] as HTMLElement).offsetLeft - card.offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    const left =
      by < 0 && row.scrollLeft < 2
        ? end
        : by > 0 && row.scrollLeft >= end - 2
          ? 0
          : row.scrollLeft + by * jump;
    row.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="prints" aria-labelledby="shelf-title">
      <div className="shell">
        <h2 id="shelf-title">
          More to <em>explore</em>
        </h2>
        <div data-cue="shift">
          <button data-cue="back" aria-label="Previous project" onClick={() => move(-1)}>
            <Arrow turn={225} />
          </button>
          <button data-cue="next" aria-label="Next project" onClick={() => move(1)}>
            <Arrow turn={45} />
          </button>
        </div>
      </div>
      <div className="strip" ref={track}>
        {work.map((p) => (
          <NativeLink key={p.id} href={p.href}>
            {isPrint(p.visual) && <PrintCover kind={p.visual} />}
            <span>
              {p.title} <Arrow />
            </span>
          </NativeLink>
        ))}
      </div>
    </section>
  );
}
