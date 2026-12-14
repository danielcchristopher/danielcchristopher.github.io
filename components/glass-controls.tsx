"use client";
import { useEffect, type RefObject } from "react";
export function useLens(bar: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const nav = bar.current?.querySelector<HTMLElement>(".capsule");
    if (!nav) return;
    function place(item: HTMLElement | null) {
      if (!item || !nav) return;
      nav.style.setProperty("--lens-left", item.offsetLeft + "px");
      nav.style.setProperty("--lens-width", item.offsetWidth + "px");
    }
    const reset = () =>
      place(
        nav.querySelector<HTMLElement>(":focus-visible") ??
          nav.querySelector<HTMLElement>("[aria-current]"),
      );
    const choose = (e: Event) => {
      if (e.target instanceof Element) place(e.target.closest("a,button"));
    };
    const surface = matchMedia(
      "(hover:hover) and (prefers-reduced-motion:no-preference)",
    );
    const shine = (e: PointerEvent) => {
      if (!surface.matches) return;
      const box = nav.getBoundingClientRect();
      const x = e.clientX - box.left;
      nav.style.setProperty("--gleam", x + "px");
      const link =
        e.target instanceof Element ? e.target.closest("a,button") : null;
      if (link instanceof HTMLElement)
        nav.style.setProperty(
          "--pull",
          (x - link.offsetLeft - link.offsetWidth / 2) * 0.14 + "px",
        );
    };
    const clear = () => {
      nav.style.removeProperty("--pull");
      nav.style.removeProperty("--gleam");
    };
    nav.addEventListener("pointermove", shine);
    nav.addEventListener("pointerleave", clear);
    const obs = new ResizeObserver(reset);
    obs.observe(nav);
    nav.addEventListener("pointerover", choose);
    nav.addEventListener("focusin", choose);
    nav.addEventListener("pointerleave", reset);
    nav.addEventListener("focusout", reset);
    reset();
    return () => {
      obs.disconnect();
      nav.removeEventListener("pointermove", shine);
      nav.removeEventListener("pointerleave", clear);
      nav.removeEventListener("pointerover", choose);
      nav.removeEventListener("focusin", choose);
      nav.removeEventListener("pointerleave", reset);
      nav.removeEventListener("focusout", reset);
    };
  }, [bar]);
}
