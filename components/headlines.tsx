"use client";
import { useEffect } from "react";
import { loadGsap } from "@/lib/gsap";

// Only headings that React never redraws, because splitting replaces their text nodes for a moment.
const sections = [".tale", ".ride", ".site", ".dawn", ".land", ".rest", ".me", ".gym", ".training", ".campaign-section", ".steps", ".advice", ".evidence", ".method", ".end"];

// Section headings arrive word by word as they come into view.
export function Headlines() {
  useEffect(() => {
    let live = true,
      stop = () => {};
    loadGsap()
      .then(({ gsap, SplitText }) => {
        if (!live) return;
        const media = gsap.matchMedia();
        stop = () => media.revert();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          document.querySelectorAll<HTMLElement>(`:is(${sections}) h2`).forEach((title) => {
            // Anything already on screen has been read.
            if (title.getBoundingClientRect().top < innerHeight || title.closest("details")) return;
            const split = SplitText.create(title, { type: "words" });
            gsap.from(split.words, {
              yPercent: 70,
              opacity: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.06,
              scrollTrigger: { trigger: title, start: "top 90%", once: true },
              onComplete: () => split.revert(),
            });
          });
        });
      })
      // Without the library the headings simply stay as they are.
      .catch(() => {});
    return () => {
      live = false;
      stop();
    };
  }, []);
  return null;
}
