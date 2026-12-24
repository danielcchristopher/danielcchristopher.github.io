type Tools = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  SplitText: typeof import("gsap/SplitText").SplitText;
};
let ready: Promise<Tools> | undefined;

// Scroll motion is only fetched once somebody moves, so it never slows the first view.
export const firstMove = () =>
  new Promise<void>((go) => {
    const wanted = ["scroll", "pointermove", "pointerdown", "keydown", "wake"];
    const start = () => {
      if (document.documentElement.dataset.gate) return;
      wanted.forEach((name) => removeEventListener(name, start));
      go();
    };
    wanted.forEach((name) => addEventListener(name, start, { passive: true }));
    if (scrollY) start();
  });

export const loadGsap = () =>
  (ready ??= firstMove()
    .then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText")]))
    .then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      // Opening a panel moves everything below it.
      let wait = 0;
      new ResizeObserver(() => {
        clearTimeout(wait);
        wait = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      }).observe(document.body);
      return { gsap, ScrollTrigger, SplitText };
    }));
