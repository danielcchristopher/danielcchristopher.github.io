import type { CSSProperties } from "react";
import { Mark } from "./mark";

/** Folds on a wide screen. A phone shows the middle half. The style sheet counts on this number. */
const folds = 28;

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
    all = [...gate.querySelectorAll<HTMLElement>("i")].filter((fold) => fold.offsetWidth),
    box = (name: string) => document.querySelector(name)!.getBoundingClientRect(),
    put = (on: HTMLElement, styles: Record<string, string | number>) => Object.entries(styles).forEach(([name, value]) => on.style.setProperty(name, String(value)));
  let idle = 0,
    late = 0;
  // On a slow connection the page behind the doors can still be on its way.
  const there = () => document.querySelector(".open .lettering path");
  // The light follows the pointer over the folds.
  const look = (at: number) => all.forEach((fold, i) => put(fold, { "--glow": 0.2 + 0.8 * Math.exp(-(((i + 0.5 - at * all.length) / 4) ** 2)) }));
  const rest = (wait: number) => {
    clearTimeout(idle);
    idle = window.setTimeout(() => {
      delete page.dataset.play;
      all.forEach((fold) => fold.style.removeProperty("--glow"));
    }, wait);
  };
  // While somebody plays with the light, the curtains wait.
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
    const [crest, home, stem] = [".gate-crest", ".bar .monogram", ".open .lettering path"].map(box),
      x = stem.left + stem.width / 2,
      y = stem.top + stem.height / 2,
      sheet = getComputedStyle(document.querySelector(".open .lettering")!),
      size = parseFloat(sheet.width) / 490,
      tilt = new DOMMatrix(sheet.transform),
      // whoever scrolls already wants to go on, so only the others watch the words arrive
      entry = !e || /click|animationend/.test(e.type);
    // The logo goes to its place in the header, and the light between the curtains becomes the first stroke of the signature.
    put(gate, {
      "--x": home.left + home.width / 2 - crest.left - crest.width / 2 + "px",
      "--y": home.top + home.height / 2 - crest.top - crest.height / 2 + "px",
      "--size": home.width / crest.width,
      "--pen": size,
      "--pen-lean": 28.6 + (Math.atan2(tilt.b, tilt.a) * 180) / Math.PI + "deg",
      "--pen-x": x + "px",
      "--pen-y": y + "px",
      "--from-x": innerWidth / 2 - x + "px",
      "--from-y": innerHeight / 2 - y + "px",
      "--long": innerHeight / 147 / size,
    });
    page.dataset.gate = "open";
    if (entry) page.dataset.entry = "";
    gate.inert = true;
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
}

/** Two gold curtains, like the wall in the photograph behind them. */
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
          {Array.from({ length: folds }, (_, i) => (
            <i key={i} style={{ "--k": i < folds / 2 ? folds / 2 - 1 - i : i - folds / 2 } as CSSProperties}>
              <b />
            </i>
          ))}
        </div>
        <div className="gate-seam" aria-hidden="true" />
        <div className="gate-crest" aria-hidden="true">
          <div>
            <Mark />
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
