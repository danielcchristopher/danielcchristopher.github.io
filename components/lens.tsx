"use client";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

// What sits under each part of the two ads, from the top down. All of it is in the campaign plan on the case page.
const under = [
  { name: "Who it is for", text: "Manchester apprentices, 18 to 24, with access to a bike, who rarely cycle to work", ad: 0, from: 0, to: 0.4 },
  { name: "What this one does", text: "Asks you to picture your first ride", ad: 0, from: 0.4, to: 0.76 },
  { name: "How I can tell", text: "The link carries its own tag, first_ride", ad: 0, from: 0.76, to: 1 },
  { name: "What the test keeps equal", text: "Audience, placement, budget and dates, with matching crops", ad: 1, from: 0, to: 0.55 },
  { name: "What this one does", text: "Answers the practical worries", ad: 1, from: 0.55, to: 0.8 },
  { name: "What I would count", text: "Booking starts for each visit", ad: 1, from: 0.8, to: 1 },
];

// Both ads and where their words start, measured from the corner of the area.
function measure(area: HTMLElement) {
  const box = area.getBoundingClientRect();
  const ads = [...area.querySelectorAll(".campaign-art")].map((ad) => {
    const { left, top, width, height } = ad.getBoundingClientRect();
    return { x: left - box.left, y: top - box.top, width, height, words: ad.querySelector(".campaign-art-copy > *")!.getBoundingClientRect().top - box.top };
  });
  return { box, ads };
}
function move(area: HTMLElement, x: number, y: number) {
  area.style.setProperty("--x", x + "px");
  area.style.setProperty("--y", y + "px");
}
// Which note is nearest, so there is always one to read.
function nearest(x: number, y: number, { ads }: ReturnType<typeof measure>) {
  const away = under.map(({ ad, from, to }) => {
    const at = ads[ad];
    return Math.hypot(Math.max(at.x - x, 0, x - at.x - at.width), Math.max(at.y + from * at.height - y, 0, y - at.y - to * at.height));
  });
  return away.indexOf(Math.min(...away));
}

// A gold lens over the ads. Scrolling carries it from note to note, and a pointer or a tap takes it anywhere.
export function Lens({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [note, setNote] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const at = area.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const carry = () => {
      frame = 0;
      const { box, ads } = measure(at);
      if (held.current || box.bottom < 0 || box.top > innerHeight) return;
      // It rests above the words, so a note and the line it explains can be read together.
      const reach = at.querySelector<HTMLElement>(".glass")!.offsetWidth / 2 + 14;
      const stops = under.map(({ ad, from, to }) => [ads[ad].x + ads[ad].width / 2, Math.min(ads[ad].y + ((from + to) / 2) * ads[ad].height, ads[ad].words - reach)]);
      const along = calm ? 0 : Math.min(Math.max((innerHeight * 0.72 - box.top) / box.height, 0), 1) * (stops.length - 1);
      const i = Math.min(Math.floor(along), stops.length - 2);
      // It rests on every note before it moves on.
      const part = Math.min(Math.max((along - i - 0.3) / 0.4, 0), 1);
      const ease = part * part * (3 - 2 * part);
      move(at, stops[i][0] + (stops[i + 1][0] - stops[i][0]) * ease, stops[i][1] + (stops[i + 1][1] - stops[i][1]) * ease);
      setNote(i + Math.round(part));
    };
    const ask = () => (frame ||= requestAnimationFrame(carry));
    const seen = new IntersectionObserver(([entry]) => {
      removeEventListener("scroll", ask);
      if (entry.isIntersecting) addEventListener("scroll", ask, { passive: true });
      ask();
    });
    seen.observe(at);
    addEventListener("resize", ask);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);
  const aim = ({ clientX, clientY, pointerType }: PointerEvent) => {
    const now = measure(area.current!);
    held.current = pointerType === "mouse";
    // A finger would hide what it points at.
    const x = clientX - now.box.left,
      y = clientY - now.box.top - (held.current ? 0 : 60);
    move(area.current!, x, y);
    setNote(nearest(x, y, now));
  };
  return (
    <div className="lens-stand">
      <div ref={area} className="lensed" onPointerMove={aim} onPointerDown={aim} onPointerLeave={() => (held.current = false)}>
        {children}
        <p className="glass" aria-hidden="true">
          <span key={note}>
            <strong>{under[note].name}</strong>
            {under[note].text}
          </span>
        </p>
      </div>
      <button type="button" className="act" aria-expanded={open} aria-controls="under-the-ads" onClick={() => setOpen(!open)}>
        {open ? "Close the plan" : "Read the plan under the ads"}
      </button>
      <dl id="under-the-ads" hidden={!open}>
        {under.map(({ name, text, ad }, i) => (
          <div key={i}>
            <dt>
              {name}
              <span>{ad ? "Instagram feed" : "Instagram Story"}</span>
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
