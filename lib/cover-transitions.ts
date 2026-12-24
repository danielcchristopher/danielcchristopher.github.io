// The receiving document must register pagereveal before its first paint.
// Native links, scroll restoration and the back button keep their normal behaviour.
export const coverTransitions = String.raw`
(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const inView = (e) => {
    const r = e.getBoundingClientRect();
    return r.width && r.top < innerHeight && r.bottom > 0;
  };
  // A project's picture travels between the page that links to it and its own page.
  function pair(transition, other) {
    if (!transition || !other || quiet.matches) return;
    const target = new URL(other, location.href);
    if (target.origin !== location.origin || target.pathname === location.pathname) return;
    const art = [...document.querySelectorAll('main a')]
      .filter((a) => a.pathname === target.pathname && a.hash === target.hash)
      .map((a) => a.closest('.next-case, .shelf li, section')?.querySelector('.cover, .spot'))
      .concat(document.querySelector('.case-top .spot, .study .follow .spot'))
      .find((e) => e && inView(e));
    if (!art) return;
    // The live object is drawn on a separate canvas, so its still picture makes the journey.
    delete art.dataset.live;
    art.style.viewTransitionName = 'folio-cover';
    transition.finished.finally(() => {
      art.style.removeProperty('view-transition-name');
      // Wakes the stage, so the still and the live object never overlap.
      dispatchEvent(new Event('resize'));
    });
  }
  addEventListener('pageswap', (event) => pair(event.viewTransition, event.activation?.entry?.url));
  addEventListener('pagereveal', (event) => pair(event.viewTransition, window.navigation?.activation?.from?.url));
})();
`;
