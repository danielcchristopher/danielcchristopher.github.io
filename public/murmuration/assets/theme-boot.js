(function () {
  var root = document.documentElement;
  var theme = 'light';
  var params;
  try {
    params = new URLSearchParams(location.search);
    var asked = params.get('theme');
    if (asked === 'light' || asked === 'dark') theme = asked;
  } catch (error) {}
  root.setAttribute('data-theme', theme);
  root.classList.add('js');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) return;
  root.classList.add('motion');
  var held = params && params.get('motion') === 'paused';
  if (held) root.classList.add('motion-paused');
  /* A short entrance only when the homepage is opened directly */
  var page = location.pathname.split('/').pop();
  if ((page === '' || page === 'index.html') && !held && !(params && params.has('v'))) {
    root.classList.add('entering');
    setTimeout(function () { root.classList.remove('entering'); }, 4000);
  }
})();
