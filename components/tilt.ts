export function tilt() {
  const media = matchMedia(
    "(hover:hover) and (prefers-reduced-motion:no-preference)",
  );
  let last: HTMLElement | null = null;
  function move(e: PointerEvent) {
    const target = e.target;
    const el =
      target instanceof Element && media.matches
        ? target.closest<HTMLElement>(
            ".plate,.project-tile .project-photo,.scene.spiegelruh,.opening,.audience",
          )
        : null;
    if (last && last !== el) {
      for (const p of ["--pitch", "--pan", "--drift", "--rise", "--px", "--py"])
        last.style.removeProperty(p);
    }
    last = el;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    if (el.matches(".opening,.audience")) {
      el.style.setProperty("--px", x * 22 + "px");
      el.style.setProperty("--py", y * 14 + "px");
    } else {
      el.style.setProperty("--pan", x * 10 + "deg");
      el.style.setProperty("--pitch", -y * 10 + "deg");
      el.style.setProperty("--drift", -x * 6 + "%");
      el.style.setProperty("--rise", -y * 6 + "%");
    }
  }
  document.addEventListener("pointermove", move, { passive: true });
  return () => document.removeEventListener("pointermove", move);
}
