"use client";
import { useEffect, useRef } from "react";
import { pacer } from "@/lib/pace";
import * as tower from "@/lib/tower";
import type { Shot } from "./studio";

type State = {
  arrived: number;
  /** From 0, exactly as in its picture, to 1. */
  own: number;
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

const been = () => {
  try {
    return Boolean(sessionStorage.gate);
  } catch {
    return false;
  }
};

// One canvas in front of the page draws every visible .spot in its own place, and the hall and the control room behind their words.
// It only draws while something moves. The films in the hall are all that moves on its own, and they can be stopped.
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const stage = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    // The hall is one large scene. It is fetched when a visitor comes near, unless they are saving data: then photographs do.
    const section = document.querySelector<HTMLElement>(".hall");
    if (section && thrifty) section.dataset.still = "";
    const office = document.querySelector<HTMLElement>(".control-room");
    let live = true,
      close = () => {};
    // Whoever presses a block while the tower is still a picture gets that block once the real one stands there.
    let early: [x: number, y: number] | null = null;
    const press = (e: PointerEvent) => {
      const box = e.type === "pointerdown" && !e.button && !e.ctrlKey && e.isPrimary && (e.target as Element).closest('[data-shape="tower"]:not([data-live])')?.getBoundingClientRect();
      early = box ? [e.clientX - box.left, e.clientY - box.top] : null;
    };
    addEventListener("pointerdown", press);
    addEventListener("pointercancel", press);

    async function start() {
      const { openStudio } = await import("./studio");
      if (!live) return;
      const studio = openStudio(stage);
      const spots = [...document.querySelectorAll<HTMLElement>(".spot")];
      const states = new Map<HTMLElement, State>();
      const asked = new Set<string>(),
        ready = new Set<string>();
      /** Until an object is ready its picture stands in, so that nobody trips over the work. */
      const prepare = async (shape: string) => {
        if (asked.has(shape)) return;
        asked.add(shape);
        await studio.warm(shape);
        ready.add(shape);
        if (live) wake();
      };
      const finger = { x: 0, y: 0 },
        eye = { x: 0, y: 0 };
      let frame = 0,
        idle = 0,
        last = 0,
        stirred = 0,
        held: { spot: HTMLElement; x: number; hit?: { id: number; near: number } | null; at: number[] } | null = null,
        // A block of the tower between two fingers: where it was taken, and which way it slides.
        hand: { x: number; y: number; at: number; from: number; dx: number; dy: number; near: number } | null = null;
      const taken = new Map<Element, Shot>();
      let hall: ReturnType<typeof import("./hall-scene").openHall> | undefined,
        controls: ReturnType<typeof import("./control-room-scene").openControlRoom> | undefined,
        ratio = Math.min(devicePixelRatio, 2),
        weak = false;
      // A whole room costs more than one object, so it is drawn a little coarser.
      const pace = pacer(Math.min(ratio, 1.5));
      const door = new IntersectionObserver(
        async ([entry]) => {
          if (!entry.isIntersecting) return;
          door.disconnect();
          try {
            const { openHall } = await import("./hall-scene");
            if (!live) return;
            ratio = Math.min(ratio, 1.5);
            // A canvas loses its picture when its size changes, so the next one follows at once.
            fit();
            draw(performance.now());
            const next = openHall(studio.renderer, studio.reflections, section!);
            await next.ready;
            if (!live) return next.close();
            hall = next;
            // The window may have changed in the meantime.
            hall.measure();
            section!.dataset.live = "";
            wake();
          } catch {
            section!.dataset.still = "";
          }
        },
        { rootMargin: "250% 0px" },
      );
      if (section && !thrifty) door.observe(section);
      const chair = new IntersectionObserver(
        async ([entry]) => {
          if (!entry.isIntersecting) return;
          chair.disconnect();
          try {
            const { openControlRoom } = await import("./control-room-scene");
            if (!live) return;
            const next = openControlRoom(studio.renderer, studio.reflections, office!, wake);
            await next.ready;
            if (!live) return next.close();
            controls = next;
            next.measure();
            office!.dataset.live = "";
            wake();
          } catch {
            // The stills stay on the wall.
          }
        },
        { rootMargin: "150% 0px" },
      );
      if (office && !thrifty) chair.observe(office);

      function draw(now: number) {
        // When it is called directly, the next picture may already be on its way.
        cancelAnimationFrame(frame);
        clearTimeout(idle);
        frame = 0;
        const real = (now - last) / 1000,
          step = Math.min(0.05, Math.max(0, real));
        last = now;
        const still = calm.matches,
          // The canvas reaches further than the window where a phone shows the page behind its bars.
          { top: over, height: tall } = stage.getBoundingClientRect(),
          room = hall && section!.getBoundingClientRect(),
          inside = room && room.bottom > over + 1 && room.top < over + tall - 1,
          desk = controls && office!.getBoundingClientRect(),
          seated = desk && desk.bottom > over + 1 && desk.top < over + tall - 1,
          // With the films stopped and a visitor who only reads, a look now and then is enough. It says nothing about speed.
          stopped = (place: HTMLElement | null) => place?.dataset.films === "off",
          reading = (!inside || stopped(section)) && (!seated || stopped(office)) && now - stirred > 2500 && !controls?.flying();
        if ((inside || seated) && !still && !weak && !reading) {
          // Fewer pixels before fewer pictures a second, and no walk at all where even that is too much.
          const next = pace(real);
          if ((weak = next.weak)) for (const place of [section, office]) if (place) place.dataset.weak = "";
          if (next.ratio !== ratio) {
            ratio = next.ratio;
            fit();
          }
        }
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
        for (const spot of spots) {
          const { shape, turn, act, light, pick, span, roll, resting } = spot.dataset;
          const seen = spot.getBoundingClientRect(),
            box = { left: seen.left, top: seen.top - over, width: seen.width, height: seen.height };
          if (resting || !box.width || box.top + box.height < 0 || box.top > tall) {
            delete spot.dataset.live;
            continue;
          }
          let s = states.get(spot);
          if (!s) {
            // It swings in when it enters with the scroll. Where its picture was already on screen,
            // the object takes its place unnoticed and only then comes to life.
            const middle = box.top + box.height / 2,
                            enters = ready.has(shape!) && (middle < 0 || middle > tall);
            s = { arrived: still || !enters ? 1 : 0, own: shape === "tower" || enters ? 1 : 0, turn: +turn!, spin: 0, speed: 0, act: +act!, light: +light!, pick: pick ? +pick : -9, far: 0, pan: 0, low: 0 };
            states.set(spot, s);
          }
          if (!ready.has(shape!)) {
            void prepare(shape!);
            continue;
          }
          s.arrived = follow(s.arrived, 1, 2.6);
          s.own = follow(s.own, still ? s.own : 1, 1.6);
          const own = s.own * s.own * (3 - 2 * s.own);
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
          const phase = still ? 0 : own * (1 - (2 * (box.top + box.height / 2)) / tall);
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
            own,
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
          if (game && early) {
            const hit = find(spot, { clientX: early[0] + seen.left, clientY: early[1] + seen.top });
            early = null;
            if (hit) tower.take(hit.id, hit.near);
          }
        }
        studio.draw(shots);
        if (inside) hall!.draw(room, over, step, eye, still || weak);
        else hall?.rest();
        if (seated) controls!.draw(desk, over, step, eye, still || weak);
        else controls?.rest();
        if (document.hidden) return;
        if (((inside || seated) && !still && !weak && !reading) || (moving && shots.length)) wake();
        else if (inside || seated) idle = window.setTimeout(wake, 250);
      }
      function wake() {
        clearTimeout(idle);
        if (!frame) frame = requestAnimationFrame(draw);
      }
      const stir = () => {
        stirred = performance.now();
        wake();
      };
      let fitted = "";
      const fit = () => {
        const { clientWidth, clientHeight } = stage,
          next = [clientWidth, clientHeight, ratio].join();
        // A canvas loses its picture when it is given a size, even the same one. The bars of a phone come and go without changing it.
        if (next !== fitted) studio.size(clientWidth, clientHeight, ratio);
        fitted = next;
        hall?.measure();
        controls?.measure();
      };
      const size = () => {
        fit();
        stir();
      };
      // The block under the pointer, when that is the tower.
      const find = (spot: Element | null, { clientX, clientY }: Pick<PointerEvent, "clientX" | "clientY">) => {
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
        stir();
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
        live = false;
        close();
        close = () => {};
        spots.forEach((spot) => delete spot.dataset.live);
      };
      size();
      // One after the other, before the visitor gets there.
      void (async () => {
        for (const { dataset } of [...spots]) if (live && !dataset.resting) await prepare(dataset.shape!);
      })();
      const watch = new MutationObserver((changes) => {
        // Filtering the archive swaps its pictures.
        if (changes.some((c) => c.type === "childList")) spots.splice(0, spots.length, ...document.querySelectorAll<HTMLElement>(".spot"));
        stir();
      });
      watch.observe(document.querySelector("main")!, {
        subtree: true,
        childList: true,
        attributeFilter: ["data-shape", "data-act", "data-light", "data-pick", "data-resting"],
      });
      const events: [EventTarget, string, EventListener][] = [
        [window, "resize", size],
        [window, "scroll", stir],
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
      // The shelf of projects slides inside the page, and that is only heard on the way down to it.
      events.forEach(([target, name, act]) => target.addEventListener(name, act, name === "scroll"));
      const quiet = tower.subscribe(wake);
      close = () => {
        cancelAnimationFrame(frame);
        clearTimeout(idle);
        frame = 1;
        quiet();
        watch.disconnect();
        door.disconnect();
        chair.disconnect();
        events.forEach(([target, name, act]) => target.removeEventListener(name, act, name === "scroll"));
        hall?.close();
        controls?.close();
        studio.close();
      };
    }
    // The words and pictures come first. Nothing turns until someone moves, so the
    // studio waits for that, and a visitor who only reads the opening never downloads it.
    const wanted = thrifty ? ["pointerdown", "keydown"] : ["scroll", "pointermove", "pointerdown", "keydown", "wake"];
    let soon = 0;
    const go = () => {
      // Loading while the doors swing would make them stutter. They send "wake" afterwards.
      if (document.documentElement.dataset.gate) return;
      // Whoever scrolls before the timer runs out would otherwise get two studios on one canvas.
      clearTimeout(soon);
      wanted.forEach((name) => removeEventListener(name, go));
      // No graphics chip, or the studio never arrived: the still pictures stay in place.
      if (live) start().catch(() => (document.documentElement.dataset.flat = ""));
    };
    const begin = () => {
      wanted.forEach((name) => addEventListener(name, go, { passive: true }));
      if (thrifty) return;
      if (scrollY) go();
      // Whoever has been through the doors will need it, so it is there before they scroll.
      else if (been()) soon = window.setTimeout(go, 400);
    };
    if (document.readyState === "complete") begin();
    else addEventListener("load", begin, { once: true });
    return () => {
      live = false;
      removeEventListener("pointerdown", press);
      removeEventListener("pointercancel", press);
      removeEventListener("load", begin);
      wanted.forEach((name) => removeEventListener(name, go));
      close();
    };
  }, []);
  return (
    <div className="veil" aria-hidden="true">
      <canvas ref={canvas} className="stage" />
    </div>
  );
}
