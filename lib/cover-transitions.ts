// The receiving document must register pagereveal before its first paint.
// Native links, scroll restoration and the back button keep their normal behaviour.
export const coverTransitions = String.raw`
(() => {
  const film = new URLSearchParams(location.search).get('view')==='film';
  if (film) document.documentElement.dataset.earlyFilm='';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  function pair(transition, other) {
    if (!transition || !other || quiet.matches) return;
    const target = new URL(other, location.href);
    if(target.origin !== location.origin || target.pathname === location.pathname) return;
    let art;
    const matches = a => a.pathname === target.pathname && a.hash === target.hash;
    const cover = [...document.querySelectorAll('.project-tile-link, .story h3 a, .strip a, .archive-glimpse, .sleeve-controls a')].find(a=>{
      if(!matches(a)) return false;
      const rect = a.getBoundingClientRect();
      return rect.top < innerHeight && rect.bottom > 0 && rect.right > 0 && rect.left < innerWidth;
    });
    if (cover) {
      if (cover.closest('.story')) art=cover.closest('.feature').querySelector('figure,.decision,.data-pane');
      else if (cover.closest('.deck')) art=cover.closest('.deck').querySelector('.sleeves [aria-pressed="true"]');
      else if (!cover.closest('.compact-list')) art=cover.firstElementChild;
    } else if (target.pathname.endsWith('/work/') || target.pathname === '/') {
      art=document.querySelector('.case-opening-artwork, .marketing-project:target .evidence-preview');
    }
    if (!art || !art.getClientRects().length) return;
    art.style.viewTransitionName='folio-cover';
    transition.finished.finally(()=>art.style.removeProperty('view-transition-name'));
  }
  addEventListener('pageswap',event=>pair(event.viewTransition,event.activation?.entry?.url));
  addEventListener('pagereveal',event=>{
    const previous=window.navigation?.activation?.from?.url;
    if (film && previous && history.state?.filmCover===previous) {
      const tile=[...document.querySelectorAll('.project-tile-link')].find(a=>a.href===previous);
      if(tile) tile.closest('.project-grid').scrollLeft=tile.parentElement.offsetLeft;
    }
    pair(event.viewTransition,previous);
  });
})();
`;
