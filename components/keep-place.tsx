"use client";

import { useEffect } from "react";

/** Sections are as tall as the screen, so turning a phone changes the length of the page. This stays with the section being read. */
export function KeepPlace() {
  useEffect(() => {
    const page = document.documentElement;
    let width = page.clientWidth;
    let place: { section: Element; through: number } | undefined;
    let timer = 0;

    const note = () => {
      // The turn itself also scrolls. The place to go back to is the one from before it.
      if (page.clientWidth !== width) return;
      place = undefined;
      // The last match across the top of the screen, which is the innermost one where they are nested.
      for (const section of document.querySelectorAll("main > *, .hall > [id], main [data-step], .end")) {
        const { top, height } = section.getBoundingClientRect();
        if (top <= 0 && top + height > 0) place = { section, through: -top / height };
      }
    };
    const scroll = () => {
      // While the page still glides too, or a turn would go back to where the glide began.
      timer ||= window.setTimeout(() => {
        timer = 0;
        note();
      }, 120);
    };
    const turn = () => {
      if (page.clientWidth === width) return;
      width = page.clientWidth;
      if (!place?.section.isConnected) return;
      const { top, height } = place.section.getBoundingClientRect();
      scrollTo({ top: scrollY + top + place.through * height, behavior: "instant" });
    };

    note();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", turn);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", scroll);
      removeEventListener("resize", turn);
    };
  }, []);

  return null;
}
