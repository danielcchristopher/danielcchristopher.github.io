import type { CSSProperties } from "react";
import { Mark } from "./mark";

/** Ribs on a wide screen. A phone shows the middle half. The style sheet counts on this number. */
const ribs = 28;

/**
 * Runs before the first paint, as text in the page, so it can use nothing from outside.
 * Home only, once per visit, never with reduced motion or a link to a section.
 */
function gatekeeper() {
  const page = document.documentElement;
  try {
    if (sessionStorage.gate || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.gate = 1;
  } catch {
    return;
  }
  page.dataset.gate = "shut";
  const gate = document.querySelector<HTMLElement>(".gate")!,
    all = [...gate.querySelectorAll<HTMLElement>("i")].filter((rib) => rib.offsetWidth),
    box = (name: string) => document.querySelector(name)!.getBoundingClientRect(),
    put = (on: HTMLElement, styles: Record<string, string | number>) => Object.entries(styles).forEach(([name, value]) => on.style.setProperty(name, String(value)));
  let idle = 0,
    late = 0,
    last = -1;
  // On a slow connection the page behind the doors can still be on its way.
  const there = () => document.querySelector(".open .lettering path");
  // Where the face is behind the doors, as a share of the window.
  const face = () => {
    const photo = box(".open .figure");
    return (photo.left + photo.width * (innerWidth < 861 && innerHeight > 500 ? 0.3 : 0.37)) / innerWidth;
  };
  // The ribs around this place turn and light up, so that a visitor can look through them.
  const look = (at: number) => {
    const nearest = Math.floor(at * all.length);
    if (nearest === last) return;
    last = nearest;
    all.forEach((rib, i) => {
      const near = (reach: number) => Math.exp(-(((i + 0.5 - at * all.length) / reach) ** 2));
      put(rib, { "--turn": (i < all.length / 2 ? -72 : 72) * near(2.6) + "deg", "--glow": 0.16 + 0.84 * near(5) });
    });
  };
  const rest = (wait: number) => {
    clearTimeout(idle);
    idle = window.setTimeout(() => {
      if (!there()) return rest(200);
      delete page.dataset.play;
      look(face());
    }, wait);
  };
  // While somebody plays with the ribs, the doors wait.
  const lean = (e: PointerEvent) => {
    page.dataset.play = "";
    look(e.clientX / innerWidth);
    rest(700);
  };
  const open = (e?: Event) => {
    if (e?.type === "animationend" && (e as AnimationEvent).animationName !== "gate-fill") return;
    clearTimeout(late);
    if (!there()) {
      late = window.setTimeout(open, 200, e);
      return;
    }
    clearTimeout(idle);
    wanted.forEach((name) => removeEventListener(name, open));
    moves.forEach((name) => removeEventListener(name, lean as EventListener));
    const { clientX, detail } = (e ?? {}) as MouseEvent,
      here = face(),
      from = detail && clientX ? clientX / innerWidth : here,
      now = all.map((rib) => getComputedStyle(rib).transform),
      [crest, home, stem] = [".gate-crest", ".bar .monogram", ".open .lettering path"].map(box),
      x = stem.left + stem.width / 2,
      y = stem.top + stem.height / 2,
      sheet = getComputedStyle(document.querySelector(".open .lettering")!),
      size = parseFloat(sheet.width) / 490,
      tilt = new DOMMatrix(sheet.transform),
      // whoever scrolls already wants to go on, so only the others watch the words arrive
      entry = !e || /click|animationend/.test(e.type);
    // A wave runs out from the press and turns every rib exactly edge on to the eye. Left of the face they leave into the black, right of it they lean like the seams of the real wall.
    all.forEach((rib, i) => {
      const at = (i + 0.5) / all.length,
        wall = at > here + 0.05;
      put(rib, {
        transform: now[i],
        "--wait": Math.abs(at - from) * 0.42 + "s",
        "--turn": (Math.atan2(1400, (at - 0.5) * innerWidth) * 180) / Math.PI - (at < 0.5 ? 180 : 0) + "deg",
        "--lean": wall ? -9 - (9 * (1 - at)) / (1 - here) + "deg" : "0deg",
        "--away": wall ? "0px" : "-12vw",
      });
    });
    // The logo goes to its place in the header, and the light on one rib becomes the first stroke of the signature.
    put(gate, {
      "--x": home.left + home.width / 2 - crest.left - crest.width / 2 + "px",
      "--y": home.top + home.height / 2 - crest.top - crest.height / 2 + "px",
      "--size": home.width / crest.width,
      "--pen": size,
      "--pen-lean": 28.6 + (Math.atan2(tilt.b, tilt.a) * 180) / Math.PI + "deg",
      "--pen-x": x + "px",
      "--pen-y": y + "px",
      "--from-x": ((Math.floor((x / innerWidth) * all.length) + 0.31) / all.length) * innerWidth - x + "px",
      "--from-y": innerHeight / 2 - y + "px",
      "--long": innerHeight / 147 / size,
    });
    page.dataset.gate = "open";
    if (entry) page.dataset.entry = "";
    gate.inert = true;
    void gate.offsetWidth; // the ribs start from the angle they have now
    all.forEach((rib) => rib.style.removeProperty("transform"));
    setTimeout(
      () => {
        delete page.dataset.gate;
        delete page.dataset.play;
        if ((e && e.type !== "animationend") || scrollY) setTimeout(() => dispatchEvent(new Event("wake")), entry ? 1000 : 100);
      },
      entry ? 2050 : 1300,
    );
  };
  const wanted = ["click", "keydown", "wheel", "touchmove", "animationend"],
    moves = ["pointermove", "pointerdown"];
  late = window.setTimeout(open, 7000);
  wanted.forEach((name) => addEventListener(name, open, { passive: true }));
  moves.forEach((name) => addEventListener(name, lean as EventListener, { passive: true }));
  rest(1150);
}

/** Two doors made of upright gold ribs, like the wall in the photograph behind them. */
export function Gate() {
  return (
    <>
      <div className="gate">
        <svg width="0" height="0" aria-hidden="true">
          <linearGradient id="gate-gold" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="100" y2="80">
            <stop stopColor="#fff3d3" />
            <stop offset=".3" stopColor="#e8bf78" />
            <stop offset=".52" stopColor="#a8752c" />
            <stop offset=".68" stopColor="#f6d79b" />
            <stop offset="1" stopColor="#b98638" />
          </linearGradient>
        </svg>
        <div className="gate-ribs" aria-hidden="true">
          {Array.from({ length: ribs }, (_, i) => (
            <i key={i} style={{ "--i": i } as CSSProperties}>
              <b />
            </i>
          ))}
        </div>
        <div className="gate-crest" aria-hidden="true">
          <div>
            <Mark />
            <div>
              <div>
                <Mark />
              </div>
            </div>
          </div>
        </div>
        <button type="button">
          <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path className="gate-shackle" d="M5 9V6a4 4 0 0 1 8 0v3" />
            <rect x="2" y="9" width="14" height="10" rx="2.5" fill="currentColor" stroke="none" />
          </svg>
          <span>Unlock</span>
        </button>
        <div className="gate-pen" aria-hidden="true" />
      </div>
      <script dangerouslySetInnerHTML={{ __html: `(${gatekeeper.toString()})()` }} />
    </>
  );
}
