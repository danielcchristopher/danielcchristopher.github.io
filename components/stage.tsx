"use client";
import { useEffect, useRef } from "react";
import * as tower from "@/lib/tower";
import type { Shot } from "./studio";

type State = {
  arrived: number;
  turn: number;
  spin: number;
  speed: number;
  act: number;
  light: number;
  pick: number;
  far: number;
  pan: number;
  low: number;
};

// One canvas in front of the page draws every visible .spot in its own place.
// It only draws while something moves, and nothing moves on its own for long.
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const stage = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let live = true,
      close = () => {};

    async function start() {
      const { openStudio } = await import("./studio");
      if (!live) return;
      let studio: ReturnType<typeof openStudio>;
      try {
        studio = openStudio(stage);
      } catch {
        // No graphics chip, so the still pictures stay in place.
        document.documentElement.dataset.flat = "";
        return;
      }
      const spots = [...document.querySelectorAll<HTMLElement>(".spot")];
      const states = new Map<HTMLElement, State>();
      const built = new Set<string>();
      const finger = { x: 0, y: 0 },
        eye = { x: 0, y: 0 };
      let frame = 0,
        last = 0,
        held: { spot: HTMLElement; x: number; hit?: { id: number; near: number } | null; at: number[] } | null = null,
        // A block of the tower between two fingers: where it was taken, and which way it slides.
        hand: { x: number; y: number; at: number; from: number; dx: number; dy: number; near: number } | null = null;
      const taken = new Map<Element, Shot>();

      function draw(now: number) {
        frame = 0;
        const step = Math.min(0.05, (now - last) / 1000);
        last = now;
        const still = calm.matches;
        const ease = (from: number, to: number, pace: number) =>
          still || Math.abs(to - from) < 0.0008 ? to : from + (to - from) * (1 - Math.exp(-step * pace));
        let moving = false;
        const follow = (from: number, to: number, pace: number) => {
          const next = ease(from, to, pace);
          if (next !== to) moving = true;
          return next;
        };
        eye.x = follow(eye.x, still ? 0 : finger.x, 5);
        eye.y = follow(eye.y, still ? 0 : finger.y, 5);
        const shots: Shot[] = [];
        let busy = false;
        // Whatever is on screen when the studio opens is already in its place.
        const first = !states.size;
        for (const spot of spots) {
          const { shape, turn, act, light, pick, span, roll, resting } = spot.dataset;
          const box = spot.getBoundingClientRect();
          if (resting || !box.width || box.bottom < 0 || box.top > innerHeight) {
            delete spot.dataset.live;
            continue;
          }
          // Build one object per frame so the page never stalls.
          if (!built.has(shape!)) {
            if (busy) {
              moving = true;
              continue;
            }
            busy = true;
            built.add(shape!);
            studio.get(shape!);
          }
          let s = states.get(spot);
          if (!s) {
            s = { arrived: still || first ? 1 : 0, turn: +turn!, spin: 0, speed: 0, act: +act!, light: +light!, pick: pick ? +pick : -9, far: 0, pan: 0, low: 0 };
            states.set(spot, s);
          }
          s.arrived = follow(s.arrived, 1, 2.6);
          // A clapperboard snaps. Everything else takes its time.
          s.act = follow(s.act, +act!, shape === "clapper" ? 18 : 2.2);
          s.turn = follow(s.turn, +turn!, 2.4);
          s.light = follow(s.light, +light!, 3);
          s.pick = pick ? follow(s.pick, +pick, 9) : -9;
          if (held?.spot !== spot) {
            s.spin += s.speed * step;
            s.speed = follow(s.speed, 0, 2.4);
          }
          // -1 as it enters from below, 1 as it leaves at the top.
          const phase = still ? 0 : 1 - (2 * (box.top + box.height / 2)) / innerHeight;
          const upright = shape === "orders",
            game = shape === "tower";
          if (game && tower.step(step, still)) moving = true;
          const shot: Shot = {
            id: shape!,
            box,
            turn:
              s.turn + s.spin + eye.x * (game ? 0 : upright ? 0.1 : 0.22) +
              (upright ? 0 : (game ? 0 : phase * 0.35) - (1 - s.arrived) * 1.5),
            // The camera backs away as the tower grows, with room above it for a block in the air.
            span: game ? [3.4, tower.height() + 1.7] : span?.split(",").map(Number),
            middle: game ? tower.height() * 0.42 + 0.2 : undefined,
            across: game && (box.width > 860 || innerHeight < 500) ? 0.68 : 0.5,
            phase: roll ? phase * 1.4 : 0,
            x: eye.x,
            y: eye.y,
            act: s.act,
            pick: s.pick,
            light: s.light,
          };
          if (game) {
            const { far, pan, low } = /^fall/.test(tower.look().state) ? studio.fit(shot, tower.blocks) : { far: 0, pan: 0, low: 0 };
            Object.assign(shot, { far: (s.far = follow(s.far, far, 3)), pan: (s.pan = follow(s.pan, pan, 3)), low: (s.low = follow(s.low, low, 3)) });
          }
          shots.push(shot);
          taken.set(spot, shot);
          spot.dataset.live = "";
        }
        studio.draw(shots);
        if (moving && shots.length + Number(busy) && !document.hidden) wake();
      }
      function wake() {
        if (frame) return;
        frame = requestAnimationFrame(draw);
      }
      const size = () => {
        studio.size(stage.clientWidth, stage.clientHeight, Math.min(devicePixelRatio, 2));
        wake();
      };
      // The block under the pointer, when that is the tower.
      const find = (spot: Element | null, { clientX, clientY }: PointerEvent) => {
        const shot = spot && taken.get(spot);
        return shot?.id === "tower" ? studio.point({ ...shot, box: spot!.getBoundingClientRect() }, clientX, clientY) : null;
      };
      const point = (e: PointerEvent) => {
        if (!e.isPrimary) return;
        const over = (e.target as Element).closest?.<HTMLElement>('[data-shape="tower"]');
        if (hand) {
          const { x, y, dx, dy, from } = hand;
          tower.pull(from + ((e.clientX - x) * dx + (e.clientY - y) * dy) / Math.max(dx * dx + dy * dy, 3600));
        } else if (over && !held && e.pointerType === "mouse") {
          tower.mark(find(over, e)?.id ?? -1);
          over.style.cursor = tower.bright() < 0 ? "" : "pointer";
        }
        if (held) {
          const s = states.get(held.spot)!;
          const by = (e.clientX - held.x) * 0.011;
          held.x = e.clientX;
          s.spin += by;
          s.speed = by * 40;
        }
        if (e.pointerType !== "touch") {
          finger.x = (e.clientX / innerWidth) * 2 - 1;
          finger.y = 1 - (e.clientY / innerHeight) * 2;
        }
        wake();
      };
      // Any object that is not a link can be turned by hand.
      const grab = (e: PointerEvent) => {
        const spot = (e.target as Element).closest<HTMLElement>(".spot");
        // Only the first finger or the main button takes hold.
        if (!e.isPrimary || e.button || e.ctrlKey || !spot || !states.has(spot) || spot.closest("a, li")) return;
        const hit = find(spot, e);
        if (hit && tower.grab(hit.id)) hand = { ...hit, x: e.clientX, y: e.clientY, at: e.timeStamp, from: tower.blocks[hit.id].out };
        else held = { spot, x: e.clientX, hit, at: [e.clientX, e.clientY, e.timeStamp] };
        wake();
        if (e.pointerType === "mouse") e.preventDefault();
      };
      // A picture in the archive becomes the real object when someone points at it.
      const rouse = (e: Event) => {
        const spot = (e.target as Element).closest("li")?.querySelector<HTMLElement>(".spot[data-resting]");
        if (spot) delete spot.dataset.resting;
      };
      const drop = (e: Event) => {
        const { type, timeStamp, clientX, clientY, isPrimary } = e as PointerEvent;
        if (isPrimary === false) return;
        // A tap slides the block out towards the visitor. Scrolling away cancels, and lets go.
        const tapped = ([x, y, at]: number[]) => type === "pointerup" && timeStamp - at < 500 && Math.hypot(clientX - x, clientY - y) < 8;
        if (hand) tower.drop(tapped([hand.x, hand.y, hand.at]) ? hand.near : 0);
        // While one block is in the air, a tap on another chooses it to go next.
        else if (held?.hit && tapped(held.at)) tower.take(held.hit.id, held.hit.near);
        held = hand = null;
        wake();
      };
      // Lost graphics memory brings the still pictures back.
      const lost = () => {
        document.documentElement.dataset.flat = "";
        close();
        close = () => {};
        spots.forEach((spot) => delete spot.dataset.live);
      };
      size();
      const watch = new MutationObserver((changes) => {
        // Filtering the archive swaps its pictures.
        if (changes.some((c) => c.type === "childList")) spots.splice(0, spots.length, ...document.querySelectorAll<HTMLElement>(".spot"));
        wake();
      });
      watch.observe(document.querySelector("main")!, {
        subtree: true,
        childList: true,
        attributeFilter: ["data-shape", "data-act", "data-light", "data-pick", "data-resting"],
      });
      const events: [EventTarget, string, EventListener][] = [
        [window, "resize", size],
        [window, "scroll", wake],
        [window, "pointermove", point as EventListener],
        [window, "pointerdown", grab as EventListener],
        [window, "pointerover", rouse],
        [window, "focusin", rouse],
        [window, "pointerup", drop],
        [window, "pointercancel", drop],
        [document, "visibilitychange", wake],
        [calm, "change", wake],
        [stage, "webglcontextlost", lost],
      ];
      events.forEach(([target, name, act]) => target.addEventListener(name, act));
      const quiet = tower.subscribe(wake);
      close = () => {
        cancelAnimationFrame(frame);
        frame = 1;
        quiet();
        watch.disconnect();
        events.forEach(([target, name, act]) => target.removeEventListener(name, act));
        studio.close();
      };
    }
    // The words and pictures come first. Nothing turns until someone moves, so the
    // studio waits for that, and a visitor who only reads the opening never downloads it.
    const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const wanted = thrifty ? ["pointerdown", "keydown"] : ["scroll", "pointermove", "pointerdown", "keydown", "wake"];
    const go = () => {
      // Loading while the doors swing would make them stutter. They send "wake" afterwards.
      if (document.documentElement.dataset.gate) return;
      wanted.forEach((name) => removeEventListener(name, go));
      if (live) start();
    };
    const begin = () => {
      wanted.forEach((name) => addEventListener(name, go, { passive: true }));
      if (scrollY && !thrifty) go();
    };
    if (document.readyState === "complete") begin();
    else addEventListener("load", begin, { once: true });
    return () => {
      live = false;
      removeEventListener("load", begin);
      wanted.forEach((name) => removeEventListener(name, go));
      close();
    };
  }, []);
  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}
