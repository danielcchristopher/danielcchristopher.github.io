"use client";
import { useEffect, useState } from "react";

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
      panel: el.querySelector<HTMLElement>(
        ":scope > :is(figure,.decision,.data-pane,.planner-panel)",
      )!,
    }));
    const rows = [
      ...document.querySelectorAll<HTMLElement>(
        ".journey li, .index > a, .end .send",
      ),
    ];
    let frame = 0;
    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      const vh = innerHeight;
      const exit = clamp(scrollY / (hero.offsetHeight * 0.76));
      const positions = scenes.map(({ el, panel }) => {
        const { top, height } = el.getBoundingClientRect();
        const arrival = (offset: number) =>
          clamp((top + offset - vh * 0.5) / (vh * 0.54));
        return {
          top,
          height,
          entry: arrival(panel.offsetTop),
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
      scenes.forEach(({ el }, i) => {
        const { height, top, entry } = positions[i];
        if (top >= vh || top + height <= 0) return;

        el.style.setProperty("--entry", String(entry * entry));

        tabs[i]?.style.setProperty(
          "--passed",
          String(clamp((vh * 0.52 - top) / height)),
        );
      });
      rows.forEach((row, i) => {
        row.style.setProperty(
          "--rise-in",
          String(clamp((distances[i] / vh - 0.72) / 0.28)),
        );
      });
    }
    const resize = new ResizeObserver(schedule);
    function stop() {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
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
