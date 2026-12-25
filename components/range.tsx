"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { publicPath } from "@/lib/paths";
import { at, edges, keyAt, points, quad, span, stretchOf, tune, type Point } from "@/lib/piano";

type Sound = typeof import("@/lib/piano-sound");
const TOP = 330; // the picture on the page starts this far down the original
const view = `0 ${TOP} 1276 1520`;
// the letters A to K are the white keys from middle C, with the black ones on the row above
const letters: Record<string, number> = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72 };

/** Lays a line of type on the lid behind a stretch of keys, in the picture's own perspective: larger as the lid comes nearer. */
function lie(a: number, b: number) {
  const u = (a + b) / 2,
    v = 1.78,
    way = (p: Point, q: Point, mm: number) => [(p[0] - q[0]) / mm, (p[1] - q[1]) / mm];
  // a key is 150 mm long and 23.5 mm wide
  const along = way(at(u, v - 0.1), at(u, v + 0.1), 30),
    down = way(at(u - 0.5, v), at(u + 0.5, v), 23.5);
  return { transform: `matrix(${[...along, ...down, ...at(u, v)].map((n) => n.toFixed(4)).join(" ")})`, fontSize: (64 - (24 * u) / 52) / Math.hypot(...down) };
}

export function Range({ kinds }: { kinds: { kind: string; name: string }[] }) {
  const root = useRef<HTMLElement>(null),
    glow = useRef<SVGSVGElement>(null),
    notes = useRef<SVGGElement>(null),
    names = useRef<SVGSVGElement>(null),
    flight = useRef<SVGSVGElement>(null),
    photo = useRef<HTMLImageElement>(null),
    ivory = useRef<SVGImageElement>(null),
    ctx = useRef<AudioContext>(null),
    sound = useRef<Sound>(null),
    timers = useRef<number[]>([]),
    last = useRef<number | undefined>(undefined),
    finger = useRef(false);
  const [playing, setPlaying] = useState(false),
    [played, setPlayed] = useState(false);

  // a key lights up, a bar of its light slides over the lid as far as the name, and the name answers
  const light = useCallback((note: number) => {
    const g = notes.current;
    if (!g) return;
    const [a, b, front] = span(note),
      kind = stretchOf(note),
      [x, y] = at((a + b) / 2, 1),
      [x2, y2] = at((a + b) / 2, 1.27);
    names.current?.children[kind]?.animate([{ fill: "#fff" }, {}], { duration: 600, easing: "ease-out" });
    for (const [name, shape] of [
      ["key", quad(a, b, front, 1.02)],
      ["beam", quad(a + 0.08, b - 0.08, 1.03, 1.42)],
    ] as const) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      p.setAttribute("points", points(shape));
      p.setAttribute("class", name + (front ? " sharp" : ""));
      p.dataset.kind = kinds[kind].kind;
      p.style.cssText = `--dx:${(x2 - x).toFixed(1)}px;--dy:${(y2 - y).toFixed(1)}px`;
      g.append(p);
      setTimeout(() => p.remove(), 1500);
    }
  }, [kinds]);

  // sound begins inside a press, as browsers ask
  const wake = useCallback(async () => {
    try {
      const first = !ctx.current;
      ctx.current ??= new AudioContext({ latencyHint: "interactive" });
      if (ctx.current.state !== "running") void ctx.current.resume();
      sound.current ??= await import("@/lib/piano-sound");
      if (first) sound.current.tuneUp(ctx.current);
      return sound.current;
    } catch {
      /* The lights work without sound. */
    }
  }, []);
  const press = useCallback(
    (note: number, loud = 0.75) => {
      light(note);
      void wake().then((s) => ctx.current && s?.strike(ctx.current, note, loud));
      setPlayed(true);
    },
    [light, wake],
  );
  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (ctx.current) sound.current?.hush(ctx.current);
    setPlaying(false);
  }, []);
  const play = async () => {
    if (playing) return stop();
    setPlaying(true);
    setPlayed(true);
    const s = await wake(),
      begin = (ctx.current?.currentTime ?? 0) + 0.25;
    // the sound is booked a little ahead, so the rhythm holds while the page is busy
    for (const [t, note, loud] of tune) {
      timers.current.push(
        window.setTimeout(() => ctx.current && s?.strike(ctx.current, note, loud, begin + t), t * 1000),
        window.setTimeout(light, (t + 0.25) * 1000, note),
      );
    }
    timers.current.push(window.setTimeout(setPlaying, (tune.at(-1)![0] + 2) * 1000, false));
  };

  const touch = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect(),
      scale = 1276 / box.width,
      note = keyAt((e.clientX - box.left) * scale, (e.clientY - box.top) * scale + TOP);
    if (note !== undefined && note !== last.current) press(note);
    last.current = note;
  };

  useEffect(() => {
    const hide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hide);
    // fetched when the piano comes near, so the first press answers at once
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void import("@/lib/piano-sound").then((s) => (sound.current = s)).catch(() => {});
      },
      { rootMargin: "500px" },
    );
    near.observe(root.current!);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      near.disconnect();
      stop();
      void ctx.current?.close();
      ctx.current = null;
    };
  }, [stop]);

  // the outline of the white keys follows once the photograph is here
  useEffect(() => {
    const img = photo.current!,
      show = () => ivory.current?.setAttribute("href", publicPath("/photos/piano-keys.webp"));
    if (img.naturalWidth) return show();
    img.addEventListener("load", show, { once: true });
    return () => img.removeEventListener("load", show);
  }, []);

  // The band on the first screen lifts off with the scroll, turns, and lands on the keys.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".open .band"),
      sky = flight.current!,
      section = root.current!,
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!nav || reduced.matches) return;
    const tiles = [...nav.children] as HTMLElement[],
      shapes = [...sky.children] as SVGPolygonElement[];
    const middle = (corners: Point[]): Point => [0, 1].map((k) => corners.reduce((s, c) => s + c[k], 0) / corners.length) as Point;
    const rgb = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    const paint = tiles.map((t, i) => [rgb(getComputedStyle(t).backgroundColor), rgb(getComputedStyle(names.current!.children[i]).fill)]);
    // it swings round over the lid, so that it never passes in front of a face
    const lid = [at(26, 2)[0] - at(26, 1)[0], at(26, 2)[1] - at(26, 1)[1]].map((n, _, all) => n / Math.hypot(...all));
    const turn = Math.atan2(at(52, 0.5)[1] - at(0, 0.5)[1], at(52, 0.5)[0] - at(0, 0.5)[0]);
    let start: Point[][] = [],
      land: Point[][] = [],
      c0: Point = [0, 0],
      c1: Point = [0, 0],
      reach = 1,
      rows = false,
      frame = 0,
      last = NaN,
      across = 0,
      landed = false;
    const measure = () => {
      const o = sky.getBoundingClientRect(),
        p = glow.current!.getBoundingClientRect(),
        s = p.width / 1276;
      const from = tiles.map((t): Point[] => {
        const r = t.getBoundingClientRect();
        const [l, a, b, d] = [r.left - o.left, r.right - o.left, r.top - o.top, r.bottom - o.top];
        return [[l, d], [l, b], [a, b], [a, d]];
      });
      const to = tiles.map((_, i) =>
        quad(edges[i], edges[i + 1], 0, 1).map(([x, y]): Point => [p.left - o.left + x * s, p.top - o.top + (y - TOP) * s]),
      );
      rows = tiles[0].offsetTop !== tiles[7].offsetTop;
      c0 = middle(from.flat());
      c1 = middle(to.flat());
      // both ends are kept as they lie before turning, so that in between the band stays one straight bar
      const back = (c: Point, [x, y]: Point, a: number): Point => [
        (c[0] - x) * Math.cos(a) + (c[1] - y) * Math.sin(a),
        (c[1] - y) * Math.cos(a) - (c[0] - x) * Math.sin(a),
      ];
      start = from.map((q) => q.map((c) => back(c, c0, 0)));
      land = to.map((q) => q.map((c) => back(c, c1, turn)));
      // it has landed after one press of the space bar, and never later than when this room fills the screen
      const top = section.getBoundingClientRect().top + scrollY;
      reach = Math.max(120, Math.min(top - 4, o.top + scrollY + c1[1] - innerHeight * 0.79, rows ? top : innerHeight - 150));
    };
    const soft = (t: number) => Math.min(1, t) ** 2 * (3 - 2 * Math.min(1, t));
    const draw = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, (scrollY - 40) / (reach - 40)));
      if (p === last) return;
      last = p;
      const ease = soft(p),
        bow = Math.sin(Math.PI * ease) * innerWidth * (rows ? 0.44 : 0.19),
        // two rows first slide past each other, then close up into one bar
        [long, wide] = rows ? [1 - (1 - p) ** 16, soft(p * 4)] : [1 - (1 - p) ** 2.4, 1 - (1 - p) ** 2.4],
        angle = turn * ease,
        [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const up = p > 0 && p < 1;
      nav.toggleAttribute("data-away", p > 0);
      nav.style.setProperty("--here", String(Math.max(0, 1 - p * 40)));
      section.toggleAttribute("data-waiting", p < 1);
      section.toggleAttribute("data-named", p > 0.9);
      section.style.setProperty("--land", String(Math.min(1, Math.max(0, (p - 0.97) / 0.03))));
      section.style.setProperty("--passed", String(Math.min(1, Math.max(0, (p - 0.5) / 0.2)))); // they wait until it has passed
      sky.style.visibility = up ? "visible" : "hidden"; // still measurable while out of sight
      if (up)
        shapes.forEach((shape, i) => {
          shape.setAttribute(
            "points",
            points(
              start[i].map((c, k): Point => {
                const x = c[0] + (land[i][k][0] - c[0]) * long,
                  y = c[1] + (land[i][k][1] - c[1]) * wide;
                return [
                  c0[0] + (c1[0] - c0[0]) * ease + lid[0] * bow + x * cos - y * sin,
                  c0[1] + (c1[1] - c0[1]) * ease + lid[1] * bow + x * sin + y * cos,
                ];
              }),
            ),
          );
          shape.setAttribute("fill", `rgb(${paint[i][0].map((n, k) => Math.round(n + (paint[i][1][k] - n) * p))})`);
        });
      if (p === 1 && !landed) {
        landed = true;
        // a silent run over the keys, once, to show that they are alive
        if (scrollY < reach + innerHeight) edges.slice(0, 8).forEach((edge, i) => setTimeout(light, 120 + i * 70, noteNear(edge)));
      }
    };
    const scroll = () => {
      // measured afresh when it sets off, because a tile under the pointer is wider
      if (!nav.hasAttribute("data-away")) measure();
      frame ||= requestAnimationFrame(draw);
    };
    const resize = () => {
      // On a phone the toolbar folds away while the band is in the air. That is no new window.
      if (innerWidth === across && matchMedia("(pointer: coarse)").matches) return;
      across = innerWidth;
      last = NaN;
      nav.removeAttribute("data-away");
      measure();
      draw();
    };
    resize();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", resize);
    return () => {
      removeEventListener("scroll", scroll);
      removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
    };
  }, [light]);

  return (
    <section ref={root} className="range" id="range" aria-labelledby="range-title" data-playing={playing || undefined}>
      <div className="range-words">
        <h2 id="range-title">This is my&nbsp;range.</h2>
        <p>Eight kinds of work, from campaigns to skits in the gym. Each name takes you there.</p>
      </div>
      <div className="range-room">
        <div className="piano">
          <picture>
            <source type="image/avif" srcSet={publicPath("/photos/piano.avif")} />
            <img ref={photo} src={publicPath("/photos/piano.webp")} alt="Daniel Christopher in a dinner jacket at a black piano" width={1276} height={1520} loading="lazy" />
          </picture>
          <svg ref={glow} viewBox={view} aria-hidden="true">
            <mask id="ivory" maskUnits="userSpaceOnUse" x="300" y="860" width="600" height="770">
              <image ref={ivory} x="300" y="860" width="600" height="770" />
            </mask>
            <g className="stretches" mask="url(#ivory)">
              {kinds.map(({ kind }, i) => (
                <polygon key={kind} data-kind={kind} points={points(quad(edges[i], edges[i + 1], -0.03, 1.05))} />
              ))}
            </g>
            <g ref={notes} />
          </svg>
          <svg
            className="keys"
            viewBox={view}
            role="application"
            aria-label="Piano. The letters A to K play one octave."
            tabIndex={0}
            onPointerDown={(e) => {
              last.current = undefined;
              // a finger may only be scrolling past, so it counts once it has tapped
              finger.current = e.pointerType === "touch";
              if (finger.current) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              touch(e);
            }}
            onPointerMove={(e) => !finger.current && e.buttons && touch(e)}
            onClick={(e) => finger.current && touch(e)}
            onKeyDown={(e) => {
              const note = letters[e.key.toLowerCase()],
                box = e.currentTarget.getBoundingClientRect();
              if (note && box.bottom > 0 && box.top < innerHeight && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) press(note);
            }}
          >
            <polygon points={points(quad(-0.1, 52.1, -0.1, 1.1))} />
          </svg>
          <nav aria-label="My range">
            <svg ref={names} className="names" viewBox={view}>
              {kinds.map(({ kind, name }, i) => {
                const { transform, fontSize } = lie(edges[i], edges[i + 1]);
                return (
                  <a key={kind} href={"#" + kind} data-kind={kind} style={{ "--i": i } as CSSProperties} onPointerEnter={() => light(noteNear(edges[i]))}>
                    <polygon points={points(quad(edges[i] + 0.15, edges[i + 1] - 0.15, 1.25, 3.5))} />
                    <text transform={transform} fontSize={fontSize} textAnchor="end" dy=".34em">
                      {name}
                    </text>
                  </a>
                );
              })}
            </svg>
          </nav>
        </div>
      </div>
      <div className="range-play">
        <p>And yes, the piano works. Press a key.</p>
        <button type="button" className="act" data-quiet="" onClick={play}>
          {playing ? "Stop" : "Let it play Bach"}
        </button>
        <p className="note" role="status">
          {played && <span>Click the piano and the letters A to K play it too.</span>}
        </p>
      </div>
      <svg ref={flight} className="flight" aria-hidden="true">
        {kinds.map(({ kind }) => (
          <polygon key={kind} />
        ))}
      </svg>
    </section>
  );
}

/** A C in or near a stretch of keys: eight of them, from one end of the piano to the other. */
const noteNear = (edge: number) => Math.min(108, 24 + 12 * Math.round((edge + 0.5) / 7));
