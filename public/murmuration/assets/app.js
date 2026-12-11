/* Theme, header, reveals, the review screen, the flock and the entrance. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const internalPage = /^[a-z]+\.html(?:[?#]|$)/i;

  /* Theme: carried in the address, never stored */
  const theme = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');
  const cookieChoice = () => {
    try { const choice = new URLSearchParams(location.search).get('cookies'); return choice === 'essential' || choice === 'optional' ? '&cookies=' + choice : ''; }
    catch (error) { return ''; }
  };
  /* Pause motion travels with the theme and the cookie choice */
  const paused = () => root.classList.contains('motion-paused');
  const carry = () => cookieChoice() + (paused() ? '&motion=paused' : '');
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  function syncTheme() {
    const current = theme();
    toggles.forEach(button => button.setAttribute('aria-pressed', String(current === 'dark')));
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!internalPage.test(href)) return;
      const [beforeHash, hash] = href.split('#');
      link.setAttribute('href', beforeHash.split('?')[0] + '?theme=' + current + '&v=1' + carry() + (hash ? '#' + hash : ''));
    });
    try {
      const url = new URL(location.href);
      url.searchParams.set('theme', current);
      history.replaceState(history.state, '', url);
    } catch (error) { /* some views refuse address changes */ }
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  toggles.forEach(button => button.addEventListener('click', () => {
    const flip = () => { root.dataset.theme = theme() === 'dark' ? 'light' : 'dark'; syncTheme(); };
    if (!document.startViewTransition || still) { flip(); return; }
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-wipe');
    const wipe = document.startViewTransition(flip);
    wipe.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.7, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    wipe.finished.finally(() => root.classList.remove('theme-wipe'));
  }));
  syncTheme();
  document.addEventListener('cookiechoice', syncTheme);

  /* Cookie banner: slides in once the page has settled, so the first look stays clear */
  const banner = document.querySelector('#cookie-banner');
  if (banner && !banner.hidden) {
    let raised = false, timer = 0;
    const raise = () => {
      if (raised) return;
      raised = true;
      clearTimeout(timer);
      removeEventListener('scroll', onScrollRaise);
      banner.classList.add('is-up');
    };
    /* On phones it waits for the first scroll (or six seconds) so both routes on the first screen stay clear */
    const onScrollRaise = () => { if (scrollY > 120) raise(); };
    const settle = () => {
      if (matchMedia('(max-width: 720px)').matches) {
        addEventListener('scroll', onScrollRaise, { passive: true });
        timer = setTimeout(raise, 6000);
        onScrollRaise();
      } else timer = setTimeout(raise, still ? 0 : 1200);
    };
    if (root.classList.contains('entering')) {
      const watch = new MutationObserver(() => {
        if (root.classList.contains('entering')) return;
        watch.disconnect();
        settle();
      });
      watch.observe(root, { attributes: true, attributeFilter: ['class'] });
    } else settle();
  }

  /* Header gains a rule once the page moves */
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Sections fade in once */
  const reveals = document.querySelectorAll('.reveal, .process');
  if (!still && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    }), { threshold: .15 });
    reveals.forEach(element => seen.observe(element));
    document.querySelectorAll('.process li').forEach((item, index) => item.style.setProperty('--n', index));
  } else {
    reveals.forEach(element => element.classList.add('is-in'));
  }

  /* Scroll story: the pinned screen turns and changes with each step */
  const story = document.querySelector('.story');
  if (story) {
    const steps = [...story.querySelectorAll('.story-step')];
    const views = [...story.querySelectorAll('.story-view')];
    const screen = story.querySelector('[data-story-screen]');
    const stage = story.querySelector('.story-stage');
    const title = story.querySelector('[data-story-title]');
    const titles = ['Applications', 'Jamie Reed', 'Decision', 'Member'];
    const badges = ['New application', 'Checks passed', 'Ready for a decision', 'Membership opened'];
    const badge = story.querySelector('[data-story-badge]');
    const rail = story.querySelector('.story-steps');
    const angles = [{ ry: -16, rx: 7 }, { ry: 13, rx: 4 }, { ry: -9, rx: -3 }, { ry: 3, rx: 0 }];
    let active = -1;
    /* Phones and tablets: each step carries its own small screen, so nothing is pinned or overlapping */
    steps.forEach((step, i) => {
      if (!views[i]) return;
      const card = document.createElement('div');
      card.className = 'app-window story-card';
      card.setAttribute('aria-hidden', 'true');
      card.innerHTML = '<div class="app-top"><span class="app-dots"><i></i><i></i><i></i></span><span class="app-title"></span><span class="app-org">Harbourfield Credit Union</span></div>';
      card.querySelector('.app-title').textContent = titles[i];
      const view = views[i].cloneNode(true);
      view.removeAttribute('data-view');
      view.classList.remove('is-active');
      card.append(view);
      step.append(card);
    });
    const cardViews = steps.map(step => step.querySelector('.story-card .story-view')).filter(Boolean);
    if (still || !('IntersectionObserver' in window)) cardViews.forEach(view => view.classList.add('is-active'));
    else {
      const playCard = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-active');
        playCard.unobserve(entry.target);
      }), { threshold: .12 });
      cardViews.forEach(view => playCard.observe(view));
    }
    function update() {
      const narrow = innerWidth <= 960;
      if (narrow) {
        if (active !== 'narrow') { active = 'narrow'; steps.forEach(step => step.classList.add('is-active')); }
        return;
      }
      if (active === 'narrow') active = -1;
      const stageBox = stage.getBoundingClientRect();
      const line = narrow ? stageBox.bottom + (innerHeight - stageBox.bottom) * .35 : innerHeight * .55;
      let index = 0;
      steps.forEach((step, i) => { if (step.getBoundingClientRect().top < line) index = i; });
      const box = steps[index].getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (line - box.top) / box.height));
      if (index !== active) {
        active = index;
        steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
        views.forEach((view, i) => view.classList.toggle('is-active', i === index));
        title.textContent = titles[index];
        badge.textContent = `Step ${index + 1} of 4 · ${badges[index]}`;
        if (!still) { badge.classList.remove('is-changing'); void badge.offsetWidth; badge.classList.add('is-changing'); }
      }
      const railBox = rail.getBoundingClientRect();
      rail.style.setProperty('--story-progress', Math.max(0, Math.min(1, (line - railBox.top) / railBox.height)).toFixed(3));
      if (!still) {
        const angle = angles[index];
        const sway = (progress - .5) * (narrow ? 4 : 8);
        screen.style.setProperty('--ry', (angle.ry * (narrow ? .55 : 1) + sway).toFixed(2) + 'deg');
        screen.style.setProperty('--rx', (angle.rx * (narrow ? .55 : 1)).toFixed(2) + 'deg');
      }
    }
    let storyFrame = 0;
    addEventListener('scroll', () => { if (!storyFrame) storyFrame = requestAnimationFrame(() => { storyFrame = 0; update(); }); }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* Depth: panels, photos and the hero visual turn gently with the scroll */
  const profiles = { hero: { x: 7, y: -9, ty: -24 }, panel: { x: 12, y: -14, ty: 0 }, photo: { x: 8, y: 10, ty: 0 } };
  const tilted = [...document.querySelectorAll('[data-tilt]')].map(element => ({
    element, profile: profiles[element.dataset.tilt] || profiles.panel,
    img: element.matches('[data-parallax]') ? element : null,
    now: { rx: 0, ry: 0, ty: 0, py: 0 }, aim: { rx: 0, ry: 0, ty: 0, py: 0 }
  }));
  const pointer = { x: 0, y: 0 };
  let depthFrame = 0;
  function aimAll() {
    const half = innerHeight / 2;
    tilted.forEach(item => {
      const box = item.element.getBoundingClientRect();
      const centre = box.top + box.height / 2;
      const c = Math.max(-1, Math.min(1, (centre - half) / (half + box.height / 2)));
      const p = item.profile;
      const lean = item.element.dataset.tilt === 'hero' ? 1 : 0;
      item.aim.rx = c * p.x - pointer.y * 3 * lean;
      item.aim.ry = c * p.y + pointer.x * 5 * lean;
      item.aim.ty = Math.min(0, c) * p.ty;
      item.aim.py = c * -28;
    });
  }
  function settle() {
    depthFrame = 0;
    let moving = false;
    tilted.forEach(item => {
      ['rx', 'ry', 'ty', 'py'].forEach(key => {
        const gap = item.aim[key] - item.now[key];
        if (Math.abs(gap) > .01) moving = true;
        item.now[key] += gap * .1;
      });
      const style = item.element.style;
      style.setProperty('--rx', item.now.rx.toFixed(2) + 'deg');
      style.setProperty('--ry', item.now.ry.toFixed(2) + 'deg');
      style.setProperty('--ty', item.now.ty.toFixed(1) + 'px');
      if (item.img) style.setProperty('--py', item.now.py.toFixed(1) + 'px');
    });
    if (moving) depthFrame = requestAnimationFrame(settle);
  }
  const wakeDepth = () => { aimAll(); if (!depthFrame) depthFrame = requestAnimationFrame(settle); };
  if (!still && tilted.length) {
    addEventListener('scroll', wakeDepth, { passive: true });
    addEventListener('resize', wakeDepth);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', event => {
        pointer.x = event.clientX / innerWidth - .5;
        pointer.y = event.clientY / innerHeight - .5;
        wakeDepth();
      }, { passive: true });
    }
    wakeDepth();
  }

  /* Phones: lists of short cards become one swipeable row with dots, instead of a wall of stacked text */
  const swipeQuery = matchMedia('(max-width: 720px)');
  document.querySelectorAll('.process, .columns, .facts-light').forEach(list => {
    const items = [...list.children];
    if (items.length < 2) return;
    const dots = document.createElement('div');
    dots.className = 'swipe-dots';
    dots.setAttribute('aria-hidden', 'true');
    items.forEach(() => dots.append(document.createElement('i')));
    list.after(dots);
    const heading = list.closest('section')?.querySelector('h2');
    const mark = () => {
      const step = items[1].offsetLeft - items[0].offsetLeft || 1;
      const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      const at = end ? items.length - 1 : Math.min(items.length - 1, Math.round(list.scrollLeft / step));
      [...dots.children].forEach((dot, i) => dot.classList.toggle('is-on', i === at));
    };
    const apply = () => {
      const on = swipeQuery.matches;
      list.classList.toggle('swipe', on);
      /* Lists keep their own role; a plain div becomes a named group. A dl keeps its definition list meaning */
      const generic = list.tagName === 'DIV';
      if (on) {
        list.tabIndex = 0;
        if (generic) list.setAttribute('role', 'group');
        if (heading && list.tagName !== 'DL') list.setAttribute('aria-label', heading.textContent.trim());
      } else {
        list.removeAttribute('tabindex'); list.removeAttribute('aria-label');
        if (generic) list.removeAttribute('role');
      }
      mark();
    };
    list.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    swipeQuery.addEventListener('change', apply);
    addEventListener('resize', () => requestAnimationFrame(mark), { passive: true });
    apply();
  });

  /* Rows and columns turn up into place as they arrive */
  const arrivals = document.querySelectorAll('[data-flip], [data-stagger]');
  arrivals.forEach(group => [...group.children].forEach((child, index) => child.style.setProperty('--n', index)));
  if (!still && 'IntersectionObserver' in window) {
    const seenGroup = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      seenGroup.unobserve(entry.target);
    }), { threshold: .2 });
    arrivals.forEach(group => seenGroup.observe(group));
  } else {
    arrivals.forEach(group => group.classList.add('is-in'));
  }

  /* Header steps aside on the way down and returns on the way up */
  if (header && !still) {
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY;
      if (document.querySelector('dialog[open]')) return;
      if (Math.abs(y - last) < 6) return;
      header.classList.toggle('is-hidden', y > last && y > 300);
      last = y;
    }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  }

  /* The hero list keeps working while you read */
  const list = document.querySelector('[data-live-list]');
  if (list && !still) {
    const row = (initials, name, detail, chip, tone) => {
      const item = document.createElement('li');
      item.innerHTML = '<span class="avatar"></span><span class="who"><b></b><small></small></span><span class="chip"></span>';
      item.querySelector('.avatar').textContent = initials;
      item.querySelector('b').textContent = name;
      item.querySelector('small').textContent = detail;
      const badge = item.querySelector('.chip');
      badge.textContent = chip;
      if (tone) badge.classList.add(tone);
      return item;
    };
    const setChip = (item, text, tone) => {
      const badge = item.querySelector('.chip');
      badge.textContent = text;
      badge.className = 'chip is-changing' + (tone ? ' ' + tone : '');
    };
    const rows = () => [...list.children];
    const toast = document.querySelector('[data-toast]');
    let toastTimer = 0;
    const notify = (initials, title, detail) => {
      if (!toast) return;
      toast.querySelector('[data-toast-avatar]').textContent = initials;
      toast.querySelector('[data-toast-title]').textContent = title;
      toast.querySelector('[data-toast-detail]').textContent = detail;
      toast.classList.add('is-showing');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-showing'), 3200);
    };
    const beats = [
      () => { setChip(rows()[1], 'Approved', 'chip-ok'); notify('PS', 'Application approved', 'Priya Shah · Membership and savings'); },
      () => {
        const last = rows()[rows().length - 1];
        last.classList.add('is-leaving');
        setTimeout(() => last.remove(), 520);
        const fresh = row('AK', 'Amira Khan', 'Membership · just now', 'New', 'chip-info');
        fresh.classList.add('is-arriving');
        list.prepend(fresh);
        notify('AK', 'New application', 'Amira Khan · Membership');
      },
      () => { setChip(rows().find(item => item.classList.contains('is-selected')), 'Ready to decide', 'chip-warn'); notify('JR', 'Checks passed', 'Jamie Reed · Ready to decide'); },
      () => setChip(rows()[0], 'Checks', ''),
    ];
    let beat = 0;
    const timer = setInterval(() => {
      if (document.hidden || paused()) return;
      beats[beat++]();
      if (beat >= beats.length) clearInterval(timer);
    }, 4200);
    setTimeout(() => { if (!paused()) notify('JR', 'New application', 'Jamie Reed · Membership'); }, 1800);
  }

  /* One booking button on screen at a time */
  let bookingInView = () => false;
  const headerCta = document.querySelector('.bar-cta');
  const pageCtas = [...document.querySelectorAll('main [data-book-introduction]')];
  if (headerCta && pageCtas.length && 'IntersectionObserver' in window) {
    const inView = new Set();
    const watch = new IntersectionObserver(entries => {
      entries.forEach(entry => (entry.isIntersecting ? inView.add(entry.target) : inView.delete(entry.target)));
      headerCta.classList.toggle('is-tucked', inView.size > 0);
      updateDock();
    }, { threshold: .6 });
    pageCtas.forEach(cta => watch.observe(cta));
    bookingInView = () => inView.size > 0;
  }

  /* Phones: a glass booking bar when no other booking button is on screen */
  function updateDock() {
    const dock = document.querySelector('[data-dock]');
    if (!dock) return;
    const banner = document.querySelector('#cookie-banner');
    const narrow = innerWidth <= 960;
    const bannerOpen = banner && !banner.hidden;
    const footer = document.querySelector('.site-footer');
    const footerShowing = footer && footer.getBoundingClientRect().top < innerHeight;
    const headerAway = header && header.classList.contains('is-hidden');
    const show = narrow && scrollY > 240 && !bannerOpen && !footerShowing && !bookingInView() && !headerAway;
    if (show) dock.hidden = false;
    dock.classList.toggle('is-up', show);
  }
  addEventListener('scroll', () => requestAnimationFrame(updateDock), { passive: true });
  addEventListener('resize', updateDock);
  document.addEventListener('click', () => setTimeout(updateDock, 50));

  /* Platform tabs: a highlight slides to the chosen tab */
  document.querySelectorAll('.capability-controls').forEach(group => {
    const thumb = document.createElement('span');
    thumb.className = 'tab-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    group.prepend(thumb);
    group.classList.add('has-thumb');
    const place = () => {
      const chosen = group.querySelector('[aria-pressed="true"]');
      if (!chosen) return;
      thumb.style.width = chosen.offsetWidth + 'px';
      thumb.style.height = chosen.offsetHeight + 'px';
      thumb.style.transform = `translate(${chosen.offsetLeft}px, ${chosen.offsetTop}px)`;
    };
    if (still) thumb.style.transition = 'none';
    place();
    group.addEventListener('click', () => requestAnimationFrame(place));
    new ResizeObserver(place).observe(group);
    document.fonts && document.fonts.ready.then(place);
  });

  /* Panels lean towards the mouse */
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt="panel"]').forEach(panel => {
      panel.addEventListener('pointermove', event => {
        const box = panel.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        panel.style.setProperty('--hy', (x * 6).toFixed(2) + 'deg');
        panel.style.setProperty('--hx', (y * -5).toFixed(2) + 'deg');
      });
      panel.addEventListener('pointerleave', () => { panel.style.setProperty('--hy', '0deg'); panel.style.setProperty('--hx', '0deg'); });
    });
  }

  /* Savings cards fill once their photo is seen */
  const photos = document.querySelectorAll('.media');
  if ('IntersectionObserver' in window && !still) {
    const seenPhoto = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-seen');
      seenPhoto.unobserve(entry.target);
    }), { threshold: .4 });
    photos.forEach(photo => seenPhoto.observe(photo));
  } else photos.forEach(photo => photo.classList.add('is-seen'));

  /* The flock over the hero photo */
  function flock(canvas, options) {
    const context = canvas.getContext('2d');
    const cell = 24, range2 = 24 * 24, personal = 9;
    let width = 0, height = 0, count = 0, columns = 0, rows = 0;
    let px, py, vx, vy, next, heads;
    let time = Math.random() * 1e4, frame = 0, visible = true;
    const predator = { x: -1e4, y: -1e4, until: 0 };

    function seed(total) {
      px = new Float32Array(total); py = new Float32Array(total);
      vx = new Float32Array(total); vy = new Float32Array(total);
      next = new Int32Array(total);
      for (let i = 0; i < total; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * Math.min(width, height) * .25;
        px[i] = width * .45 + Math.cos(a) * r * 1.5; py[i] = height * .32 + Math.sin(a) * r * .6;
        vx[i] = 1.6 + Math.random() * .5; vy[i] = (Math.random() - .5) * .6;
      }
      count = total;
    }
    function resize() {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      width = box.width; height = box.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const target = Math.round(Math.min(options.max, width * height / 220));
      if (target !== count) seed(target);
      columns = Math.ceil(width / cell) + 1; rows = Math.ceil(height / cell) + 1;
      heads = new Int32Array(columns * rows);
    }
    function step(settle) {
      time += 16;
      const t = time / 1000;
      const ax0 = settle ? width * .45 : width * (.45 + .22 * Math.sin(t * .19) + .08 * Math.sin(t * .47));
      const ay0 = settle ? height * .32 : height * (.32 + .12 * Math.sin(t * .27 + 1));
      const hunting = performance.now() < predator.until;
      heads.fill(-1);
      for (let i = 0; i < count; i++) {
        const c = Math.min(columns - 1, Math.max(0, px[i] / cell | 0)) + Math.min(rows - 1, Math.max(0, py[i] / cell | 0)) * columns;
        next[i] = heads[c]; heads[c] = i;
      }
      for (let i = 0; i < count; i++) {
        const x = px[i], y = py[i];
        const cx = Math.min(columns - 1, Math.max(0, x / cell | 0)), cy = Math.min(rows - 1, Math.max(0, y / cell | 0));
        let n = 0, sx = 0, sy = 0, svx = 0, svy = 0, kx = 0, ky = 0;
        for (let oy = -1; oy <= 1; oy++) {
          const r = cy + oy; if (r < 0 || r >= rows) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const col = cx + ox; if (col < 0 || col >= columns) continue;
            for (let j = heads[col + r * columns]; j !== -1; j = next[j]) {
              if (j === i) continue;
              const dx = px[j] - x, dy = py[j] - y, d2 = dx * dx + dy * dy;
              if (d2 > range2) continue;
              n++; sx += px[j]; sy += py[j]; svx += vx[j]; svy += vy[j];
              if (d2 < personal * personal && d2 > .01) { const d = Math.sqrt(d2), s = (personal - d) / personal; kx -= dx / d * s; ky -= dy / d * s; }
            }
          }
        }
        let ax = (ax0 - x) * .0005, ay = (ay0 - y) * .0005;
        if (n) { ax += (sx / n - x) * .005 + (svx / n - vx[i]) * .05; ay += (sy / n - y) * .005 + (svy / n - vy[i]) * .05; }
        ax += kx * .35; ay += ky * .35;
        if (hunting) {
          const dx = x - predator.x, dy = y - predator.y, d2 = dx * dx + dy * dy;
          if (d2 < 110 * 110 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 110) * 1.1; ax += dx / d * f; ay += dy / d * f; }
        }
        if (x < 30) ax += .15; else if (x > width - 30) ax -= .15;
        if (y < 20) ay += .15; else if (y > height * .7) ay -= .18;
        let nx = vx[i] + ax, ny = vy[i] + ay;
        const speed = Math.hypot(nx, ny) || 1, top = options.speed, low = top * .5;
        if (speed > top) { nx = nx / speed * top; ny = ny / speed * top; } else if (speed < low) { nx = nx / speed * low; ny = ny / speed * low; }
        vx[i] = nx; vy[i] = ny;
        px[i] = Math.min(width + 10, Math.max(-10, x + nx)); py[i] = Math.min(height + 10, Math.max(-10, y + ny));
      }
    }
    function draw() {
      context.clearRect(0, 0, width, height);
      context.fillStyle = options.colour ? options.colour() : 'rgba(12, 14, 18, .85)';
      for (let i = 0; i < count; i++) context.fillRect(px[i] - .9, py[i] - .9, 1.8, 1.8);
    }
    function loop() {
      frame = 0;
      if (!visible || document.hidden || paused()) return;
      step(); draw();
      frame = requestAnimationFrame(loop);
    }
    const start = () => { if (!frame && visible && !document.hidden && !still && !paused()) frame = requestAnimationFrame(loop); };
    resize();
    for (let i = 0; i < (still ? 240 : 90); i++) step(still);
    draw();
    new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; start(); }).observe(canvas);
    document.addEventListener('visibilitychange', start);
    document.addEventListener('motionchange', start);
    start();
    const chase = (clientX, clientY) => {
      const box = canvas.getBoundingClientRect();
      if (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom) return;
      predator.x = clientX - box.left; predator.y = clientY - box.top; predator.until = performance.now() + 800;
    };
    chase.redraw = draw;
    return chase;
  }

  const photo = document.querySelector('[data-flock]');
  if (photo) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    photo.append(canvas);
    const chase = flock(canvas, { max: innerWidth < 720 ? 260 : 520, speed: 2.1 });
    if (!still) {
      addEventListener('pointermove', event => chase(event.clientX, event.clientY), { passive: true });
      addEventListener('touchmove', event => chase(event.touches[0].clientX, event.touches[0].clientY), { passive: true });
      addEventListener('touchstart', event => chase(event.touches[0].clientX, event.touches[0].clientY), { passive: true });
    }
  }

  /* Footer: the wordmark rises and a second, quieter flock drifts past it */
  const sky = document.querySelector('[data-footer-sky]');
  if (sky) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    sky.append(canvas);
    let ink = '', chaseSky = null;
    const readInk = () => { ink = getComputedStyle(root).getPropertyValue('--ink').trim() || '#0f2233'; if (chaseSky) chaseSky.redraw(); };
    readInk();
    chaseSky = flock(canvas, { max: innerWidth < 720 ? 90 : 200, speed: 1.6, colour: () => ink });
    new MutationObserver(readInk).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    if (!still) sky.addEventListener('pointermove', event => chaseSky(event.clientX, event.clientY), { passive: true });
    if (!still && 'IntersectionObserver' in window) {
      const rise = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        sky.classList.add('is-in');
        rise.disconnect();
      }, { threshold: .4 });
      rise.observe(sky);
    } else sky.classList.add('is-in');
  }

  /* Entrance: the logo draws itself in the middle of the screen, then glides into its place in the header as the page appears */
  if (root.classList.contains('entering') && scrollY > 8) root.classList.remove('entering');
  if (root.classList.contains('entering')) {
    const brandLink = document.querySelector('.site-header .brand');
    const cover = document.createElement('div');
    cover.className = 'entrance';
    cover.setAttribute('aria-hidden', 'true');
    const lockup = document.createElement('div');
    lockup.className = 'entrance-lockup';
    lockup.setAttribute('aria-hidden', 'true');
    lockup.innerHTML = '<svg class="entrance-mark" viewBox="0 0 20 20"><circle class="entrance-ring" cx="10" cy="10" r="8" pathLength="100"/><circle class="entrance-arc" cx="10" cy="10" r="8" pathLength="100"/></svg>'
      + '<span class="entrance-words"><span class="entrance-word"><span>Murmuration</span></span> <span class="entrance-word"><span>Solutions</span></span></span>';
    const natural = brandLink ? brandLink.getBoundingClientRect().width : 200;
    const scale = Math.max(1.5, Math.min(2.8, innerWidth * .74 / (natural || 200)));
    lockup.style.setProperty('--s', scale.toFixed(3));
    document.body.append(cover, lockup);
    root.classList.add('intro-brand');
    const place = () => {
      const box = lockup.getBoundingClientRect();
      lockup.style.left = (innerWidth - box.width) / 2 + 'px';
      lockup.style.top = (innerHeight - box.height) / 2 + 'px';
    };
    place();
    const timers = [];
    let done = false;
    const curve = 'cubic-bezier(.65, 0, .25, 1)';
    const cleanUp = () => {
      root.classList.remove('entering', 'intro-brand', 'intro-crossfade');
      cover.remove();
      lockup.remove();
    };
    const finish = skipped => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      skipEvents.forEach(type => removeEventListener(type, skip));
      if (!skipped) { cleanUp(); return; }
      root.classList.add('intro-crossfade');
      root.classList.remove('entering', 'intro-brand');
      [cover, lockup].forEach(layer => {
        layer.getAnimations({ subtree: true }).forEach(animation => animation.pause());
        layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
      });
      setTimeout(cleanUp, 240);
    };
    const skip = () => finish(true);
    const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    skipEvents.forEach(type => addEventListener(type, skip, { passive: true }));
    const fly = () => {
      if (done) return;
      place();
      const from = lockup.getBoundingClientRect();
      const to = brandLink ? brandLink.getBoundingClientRect() : { left: 24, top: 24, width: from.width / scale, height: from.height / scale };
      const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      const k = to.width / from.width;
      lockup.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }],
        { duration: 900, easing: curve, fill: 'forwards' });
      cover.animate([{ transform: 'none' }, { transform: 'translateY(calc(-100% - 22vh))' }],
        { duration: 900, easing: curve, fill: 'forwards' });
      timers.push(setTimeout(() => root.classList.remove('entering'), 160));
      timers.push(setTimeout(() => finish(false), 920));
    };
    const go = () => timers.push(setTimeout(fly, 1420));
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 300))]).then(() => { if (done) return; place(); go(); });
    else go();
    timers.push(setTimeout(() => finish(true), 3600));
  }

  /* Switching: the stage line draws and each stage lights as you pass it */
  const timeline = document.querySelector('[data-timeline]');
  if (timeline) {
    const stages = [...timeline.children];
    timeline.classList.add('is-tracking');
    const light = () => {
      const line = innerHeight * .62;
      const box = timeline.getBoundingClientRect();
      timeline.style.setProperty('--line-progress', Math.max(0, Math.min(1, (line - box.top) / box.height)).toFixed(3));
      stages.forEach(stage => stage.classList.toggle('is-lit', still || stage.getBoundingClientRect().top + 30 < line));
    };
    let lightFrame = 0;
    addEventListener('scroll', () => { if (!lightFrame) lightFrame = requestAnimationFrame(() => { lightFrame = 0; light(); }); }, { passive: true });
    addEventListener('resize', light);
    light();
  }

  /* For members: the phone plays through a payment arriving */
  const phoneStage = document.querySelector('.phone-stage');
  if (phoneStage && !still && 'IntersectionObserver' in window) {
    const balance = phoneStage.querySelector('[data-count]');
    const finalValue = parseFloat(balance.dataset.count);
    const money = value => '£' + value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    balance.textContent = money(finalValue - 50);
    const play = () => {
      phoneStage.classList.add('is-playing');
      setTimeout(() => {
        const begin = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - begin) / 900);
          balance.textContent = money(finalValue - 50 + 50 * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 1400);
      setTimeout(() => phoneStage.classList.add('is-toasting'), 2600);
      setTimeout(() => phoneStage.classList.remove('is-toasting'), 6800);
    };
    const seenPhone = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      seenPhone.disconnect();
      play();
    }, { threshold: .45 });
    seenPhone.observe(phoneStage);
  }

  /* Shared: fade a short label out, change it, fade it back */
  const pendingText = new WeakMap();
  const swapText = (element, text) => {
    if (!element) return;
    const pending = pendingText.get(element);
    if ((pending ? pending.text : element.textContent) === text) return;
    if (pending) clearTimeout(pending.timer);
    if (still) { pendingText.delete(element); element.textContent = text; return; }
    element.classList.add('is-swapping');
    pendingText.set(element, { text, timer: setTimeout(() => {
      element.textContent = text;
      element.classList.remove('is-swapping');
      pendingText.delete(element);
    }, 270) });
  };

  /* Page progress: a line under the header and a ring on the back to top button */
  const toTop = document.querySelector('[data-to-top]');
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--page-progress', max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : '0');
    if (toTop) toTop.classList.toggle('is-shown', scrollY > innerHeight * 1.2);
  };
  let progressFrame = 0;
  addEventListener('scroll', () => { if (!progressFrame) progressFrame = requestAnimationFrame(() => { progressFrame = 0; progress(); }); }, { passive: true });
  addEventListener('resize', progress);
  progress();
  if (toTop) toTop.addEventListener('click', event => {
    event.preventDefault();
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    const brand = document.querySelector('.site-header .brand');
    if (brand) brand.focus({ preventScroll: true });
  });

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Main buttons lean a few pixels towards the pointer */
  if (!still && finePointer) {
    document.querySelectorAll('main .button:not(.button-small)').forEach(button => {
      button.classList.add('is-magnetic');
      button.addEventListener('pointermove', event => {
        const box = button.getBoundingClientRect();
        button.style.setProperty('--magx', (((event.clientX - box.left) / box.width - .5) * 8).toFixed(1) + 'px');
        button.style.setProperty('--magy', (((event.clientY - box.top) / box.height - .5) * 6).toFixed(1) + 'px');
      });
      button.addEventListener('pointerleave', () => { button.style.removeProperty('--magx'); button.style.removeProperty('--magy'); });
    });
  }

  /* A soft light follows the pointer across the dark band */
  if (!still && finePointer) {
    document.querySelectorAll('.band-dark').forEach(band => {
      band.addEventListener('pointermove', event => {
        const box = band.getBoundingClientRect();
        band.style.setProperty('--sx', (event.clientX - box.left) + 'px');
        band.style.setProperty('--sy', (event.clientY - box.top) + 'px');
        band.style.setProperty('--spot', '1');
      });
      band.addEventListener('pointerleave', () => band.style.setProperty('--spot', '0'));
    });
  }

  /* Platform: events travel in from each area to the member in the middle */
  const hub = document.querySelector('[data-hub]');
  if (hub) {
    const nodes = [...hub.querySelectorAll('.hub-node')];
    const pulses = [...hub.querySelectorAll('.pulse')];
    const caption = document.querySelector('[data-hub-caption]');
    const detail = hub.querySelector('[data-hub-detail]');
    let index = 0, timer = 0, visible = false;
    const show = (i, first) => {
      nodes.forEach((node, k) => node.classList.toggle('is-on', k === i));
      pulses.forEach(pulse => pulse.classList.remove('is-on'));
      if (!still && !first) requestAnimationFrame(() => requestAnimationFrame(() => pulses[i].classList.add('is-on')));
      const update = () => { swapText(caption, nodes[i].dataset.caption); swapText(detail, nodes[i].dataset.detail); };
      if (first || still) update(); else setTimeout(update, 420);
    };
    show(0, true);
    if (!still && 'IntersectionObserver' in window) {
      const run = () => {
        clearInterval(timer);
        if (visible && !document.hidden && !paused()) timer = setInterval(() => { index = (index + 1) % nodes.length; show(index); }, 2300);
      };
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; run(); }, { threshold: .3 }).observe(hub);
      document.addEventListener('visibilitychange', run);
      document.addEventListener('motionchange', run);
    }
  }

  /* Switching: drag between today and after the move */
  const compare = document.querySelector('[data-compare]');
  if (compare) {
    const range = compare.querySelector('.compare-range');
    let touched = false;
    const set = value => {
      const v = Math.max(0, Math.min(100, value));
      compare.style.setProperty('--split', v.toFixed(2) + '%');
      range.value = String(Math.round(v));
      range.setAttribute('aria-valuetext', `${100 - Math.round(v)} percent after the move`);
    };
    const fromPointer = event => {
      const box = compare.getBoundingClientRect();
      set((event.clientX - box.left) / box.width * 100);
    };
    compare.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      touched = true;
      compare.setPointerCapture(event.pointerId);
      compare.classList.add('is-dragging');
      fromPointer(event);
    });
    compare.addEventListener('pointermove', event => { if (compare.classList.contains('is-dragging')) fromPointer(event); });
    const stop = () => compare.classList.remove('is-dragging');
    compare.addEventListener('pointerup', stop);
    compare.addEventListener('pointercancel', stop);
    range.addEventListener('input', () => { touched = true; set(Number(range.value)); });
    set(35);
    if (!still && 'IntersectionObserver' in window) {
      const hint = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        hint.disconnect();
        const keys = [35, 66, 20, 35], length = 2200;
        let begin = 0;
        const tick = now => {
          if (touched) return;
          const t = Math.min(1, (now - begin) / length), part = Math.min(keys.length - 2, Math.floor(t * (keys.length - 1)));
          const local = t * (keys.length - 1) - part, eased = local < .5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
          set(keys[part] + (keys[part + 1] - keys[part]) * eased);
          if (t < 1) requestAnimationFrame(tick);
        };
        setTimeout(() => { begin = performance.now(); requestAnimationFrame(tick); }, 500);
      }, { threshold: .6 });
      hint.observe(compare);
    }
  }

  /* For members: try the app in another credit union's name and colour */
  const studio = document.querySelector('[data-studio]');
  const screen = document.querySelector('.phone-screen');
  if (studio && screen) {
    const card = screen.querySelector('.phone-balance');
    const stage = document.querySelector('.phone-stage');
    const status = studio.querySelector('[data-studio-status]');
    let paintTimer = 0, toastTimer = 0, painting = false;
    let target = studio.querySelector('input[name="studio-colour"]:checked').value;
    studio.addEventListener('submit', event => event.preventDefault());
    studio.addEventListener('change', event => {
      const name = studio.querySelector('input[name="studio-name"]:checked').value;
      const swatch = studio.querySelector('input[name="studio-colour"]:checked');
      if (event.target.name === 'studio-colour') {
        clearTimeout(paintTimer);
        if (painting) screen.style.setProperty('--app', target);
        target = swatch.value;
        if (still) screen.style.setProperty('--app', target);
        else {
          painting = true;
          card.style.setProperty('--app-next', target);
          card.classList.remove('is-repainting');
          void card.offsetWidth;
          card.classList.add('is-repainting');
          paintTimer = setTimeout(() => { screen.style.setProperty('--app', target); card.classList.remove('is-repainting'); painting = false; }, 680);
        }
      } else screen.querySelectorAll('[data-app-name]').forEach(element => swapText(element, name));
      if (stage && !still) {
        clearTimeout(toastTimer);
        stage.classList.add('is-toasting');
        toastTimer = setTimeout(() => stage.classList.remove('is-toasting'), 2800);
      }
      status.textContent = `The phone now shows ${name} in ${swatch.nextElementSibling.textContent}.`;
    });
  }

  /* Hero headline: each word rises in turn */
  if (!still && matchMedia('(min-width: 961px)').matches) document.querySelectorAll('.hero-copy > h1').forEach(heading => {
    const words = heading.textContent.trim().split(/\s+/);
    heading.setAttribute('aria-label', heading.textContent.trim());
    heading.textContent = '';
    words.forEach((word, index) => {
      const outer = document.createElement('span');
      outer.className = 'split-word';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.setProperty('--w', index);
      outer.append(inner);
      heading.append(outer, index < words.length - 1 ? ' ' : '');
    });
  });

  /* Platform: membership rules sort the applications */
  const rules = document.querySelector('[data-rules]');
  if (rules) {
    const lists = { meet: rules.querySelector('[data-rules-list="meet"]'), refer: rules.querySelector('[data-rules-list="refer"]') };
    const counts = { meet: rules.querySelector('[data-rules-count="meet"]'), refer: rules.querySelector('[data-rules-count="refer"]') };
    const people = [...rules.querySelectorAll('.rules-person')];
    const switches = [...rules.querySelectorAll('[data-rule]')];
    const status = rules.querySelector('[data-rules-status]');
    const sort = animate => {
      const on = new Set(switches.filter(button => button.getAttribute('aria-checked') === 'true').map(button => button.dataset.rule));
      const before = new Map(people.map(person => [person, person.getBoundingClientRect()]));
      const moved = [];
      people.forEach(person => {
        const needs = person.dataset.needs;
        const home = needs === '' || on.has(needs) ? 'meet' : 'refer';
        if (person.parentElement !== lists[home]) { moved.push(person); }
        lists[home].append(person);
      });
      counts.meet.textContent = lists.meet.children.length;
      counts.refer.textContent = lists.refer.children.length;
      if (!animate) return;
      status.textContent = `${lists.meet.children.length} applications meet your rules and ${lists.refer.children.length} go to your team.`;
      if (still) return;
      people.forEach(person => {
        const first = before.get(person), last = person.getBoundingClientRect();
        const dx = first.left - last.left, dy = first.top - last.top;
        if (!dx && !dy) return;
        person.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
          { duration: moved.includes(person) ? 700 : 450, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      });
      moved.forEach(person => {
        person.classList.remove('is-moved');
        void person.offsetWidth;
        person.classList.add('is-moved');
      });
    };
    switches.forEach(button => button.addEventListener('click', () => {
      button.setAttribute('aria-checked', button.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      sort(true);
    }));
    sort(false);
  }

  /* For members: a loan planner with real repayment sums */
  const planner = document.querySelector('[data-planner]');
  if (planner) {
    const result = document.querySelector('.planner-result');
    const get = name => Number(planner.elements[name].value);
    const pounds = (value, pence = true) => '£' + value.toLocaleString('en-GB', { minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: pence ? 2 : 0 });
    const out = name => planner.querySelector(`[data-out="${name}"]`);
    const field = name => result.querySelector(`[data-result="${name}"]`);
    const status = result.querySelector('[data-planner-status]');
    const bars = { capital: result.querySelector('[data-bar="capital"]'), interest: result.querySelector('[data-bar="interest"]') };
    const area = result.querySelector('[data-curve="area"]'), line = result.querySelector('[data-curve="line"]');
    let shown = null, countFrame = 0, statusTimer = 0;
    /* All three figures move together, from where they were to where they land, and finish at the exact sums */
    const count = (to) => {
      const from = shown || to, begin = performance.now();
      cancelAnimationFrame(countFrame);
      const paint = values => ['monthly', 'total', 'interest'].forEach((name, i) => { field(name).textContent = pounds(values[i]); });
      const tick = now => {
        const t = still ? 1 : Math.min(1, (now - begin) / 380), eased = 1 - Math.pow(1 - t, 3);
        shown = t < 1 ? from.map((value, i) => value + (to[i] - value) * eased) : to;
        paint(shown);
        if (t < 1) countFrame = requestAnimationFrame(tick);
      };
      paint(from);
      countFrame = requestAnimationFrame(tick);
    };
    const update = () => {
      const amount = get('amount'), months = get('months'), apr = get('apr');
      const rate = Math.pow(1 + apr / 100, 1 / 12) - 1;
      const monthly = rate ? amount * rate / (1 - Math.pow(1 + rate, -months)) : amount / months;
      const total = monthly * months, interest = total - amount;
      [...planner.querySelectorAll('input[type="range"]')].forEach(input => {
        input.style.setProperty('--fill', ((input.value - input.min) / (input.max - input.min) * 100) + '%');
      });
      out('amount').textContent = pounds(amount, false);
      out('months').textContent = `${months} months`;
      out('apr').textContent = `${apr.toFixed(1)}% APR`;
      planner.elements.amount.setAttribute('aria-valuetext', pounds(amount, false));
      planner.elements.months.setAttribute('aria-valuetext', `${months} months`);
      planner.elements.apr.setAttribute('aria-valuetext', `${apr.toFixed(1)} percent APR`);
      count([monthly, total, interest]);
      field('end').textContent = `Paid off in ${months} months`;
      bars.capital.style.flexGrow = amount;
      bars.interest.style.flexGrow = Math.max(interest, total * .004);
      let balance = amount, points = [[0, 0]];
      for (let month = 1; month <= months; month++) {
        balance = balance * (1 + rate) - monthly;
        points.push([month / months * 300, (1 - Math.max(0, balance) / amount) * 86]);
      }
      const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + 2).toFixed(1)}`).join(' ');
      line.setAttribute('d', path);
      area.setAttribute('d', `${path} L300 90 L0 90 Z`);
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { status.textContent = `${pounds(monthly)} a month, ${pounds(total)} in total.`; }, 700);
    };
    planner.addEventListener('input', update);
    planner.addEventListener('submit', event => event.preventDefault());
    update();
    clearTimeout(statusTimer);
  }

  /* Command menu: Ctrl K or Cmd K jumps anywhere on the site */
  const command = document.querySelector('#command-dialog');
  if (command) {
    if (still) command.querySelectorAll('[data-act="motion"]').forEach(option => option.remove());
    const input = command.querySelector('.command-input');
    const options = [...command.querySelectorAll('.command-option')];
    const groups = [...command.querySelectorAll('.command-group')];
    const empty = command.querySelector('.command-empty');
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll('[data-kbd]').forEach(kbd => { kbd.textContent = mac ? '⌘K' : 'Ctrl K'; });
    document.querySelectorAll('.search-button[data-tip]').forEach(button => { button.dataset.tip = 'Search  ' + (mac ? '⌘K' : 'Ctrl K'); });
    let visible = options, active = 0, opener = null;
    const select = index => {
      if (!visible.length) { input.removeAttribute('aria-activedescendant'); return; }
      active = (index + visible.length) % visible.length;
      options.forEach(option => option.setAttribute('aria-selected', 'false'));
      const chosen = visible[active];
      chosen.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', chosen.id);
      chosen.scrollIntoView({ block: 'nearest' });
    };
    const filter = () => {
      const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      visible = options.filter(option => {
        const match = terms.every(term => option.dataset.words.includes(term));
        option.hidden = !match;
        return match;
      });
      groups.forEach(group => { group.hidden = !group.querySelector('.command-option:not([hidden])'); });
      empty.hidden = visible.length > 0;
      select(0);
    };
    const themeLabel = () => {
      const option = command.querySelector('[data-act="theme"] .command-label');
      if (option) option.textContent = theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    };
    const otherOpen = () => [...document.querySelectorAll('dialog[open]')].some(other => other !== command);
    const open = () => {
      if (command.open || otherOpen()) return;
      opener = document.activeElement;
      themeLabel();
      input.value = '';
      filter();
      command.showModal();
      input.focus();
    };
    const close = () => { if (command.open) command.close(); };
    command.addEventListener('close', () => { if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true }); opener = null; });
    const run = option => {
      const go = option.dataset.go, act = option.dataset.act;
      opener = null;
      close();
      if (go) {
        const [page, hash] = go.split('#');
        const current = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
        const here = current === page.replace(/\.html$/, '');
        if (here && !hash) { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); return; }
        if (here && hash) {
          const target = document.getElementById(hash);
          if (target) {
            target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
            target.focus({ preventScroll: true });
            try { history.replaceState(history.state, '', '#' + hash); } catch (error) { /* some views refuse address changes */ }
          }
          return;
        }
        location.href = page + '?theme=' + theme() + '&v=1' + carry() + (hash ? '#' + hash : '');
        return;
      }
      const click = selector => { const element = document.querySelector(selector); if (element) element.click(); };
      if (act === 'book') click('.bar-cta[data-book-introduction]');
      else if (act === 'find') click('[data-find-credit-union]');
      else if (act === 'theme') click('[data-theme-toggle]');
      else if (act === 'cookies') click('[data-cookie-settings]');
      else if (act === 'about') click('[data-about]');
      else if (act === 'share') click('[data-share]');
      else if (act === 'motion') click('[data-motion-toggle]');
      else if (act === 'top') { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); const brand = document.querySelector('.site-header .brand'); if (brand) brand.focus({ preventScroll: true }); }
    };
    document.querySelectorAll('[data-command-open]').forEach(button => button.addEventListener('click', open));
    addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.isComposing && event.key.toLowerCase() === 'k') {
        if (!command.open && otherOpen()) return;
        event.preventDefault();
        if (command.open) close(); else open();
      }
    });
    input.addEventListener('input', filter);
    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); select(active + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); select(active - 1); }
      else if (event.key === 'Home') { event.preventDefault(); select(0); }
      else if (event.key === 'End') { event.preventDefault(); select(visible.length - 1); }
      else if (event.key === 'Enter' && !event.isComposing && visible[active]) { event.preventDefault(); run(visible[active]); }
    });
    options.forEach(option => {
      option.addEventListener('click', () => run(option));
      option.addEventListener('pointermove', event => { if (!event.movementX && !event.movementY) return; const index = visible.indexOf(option); if (index !== active && index > -1) select(index); });
    });
    command.addEventListener('click', event => { if (event.target === command) close(); });
  }

  /* A small glass message at the bottom of the screen */
  const shelf = document.querySelector('[data-toast-shelf]');
  const notify = (text, duration = 2600) => {
    const live = document.querySelector('dialog[open] [data-live]') || document.querySelector('body > [data-live]');
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 60); }
    if (!shelf) return;
    shelf.querySelectorAll('.sonner').forEach(old => old.remove());
    if (shelf.showPopover) { try { if (shelf.matches(':popover-open')) shelf.hidePopover(); shelf.showPopover(); } catch (error) { /* shown in place */ } }
    const note = document.createElement('div');
    note.className = 'sonner lg';
    note.innerHTML = '<span class="sonner-tick" aria-hidden="true"></span>';
    note.append(document.createTextNode(text));
    shelf.append(note);
    setTimeout(() => {
      note.classList.add('is-leaving');
      setTimeout(() => {
        note.remove();
        if (!shelf.children.length && shelf.hidePopover) { try { shelf.hidePopover(); } catch (error) { /* already hidden */ } }
      }, still ? 0 : 240);
    }, duration);
  };

  /* Copy link: the share sheet on phones, the clipboard elsewhere */
  const siteAddress = (() => {
    const meta = document.querySelector('meta[property="og:url"]');
    return meta ? meta.content.replace(/[^/]*$/, '') : location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
  })();
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (error) { /* fall back below */ }
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    (document.querySelector('dialog[open]') || document.body).append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    field.remove();
    if (previous && previous.focus) previous.focus({ preventScroll: true });
    return copied;
  };
  document.querySelectorAll('[data-share]').forEach(button => button.addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'Murmuration Solutions, redesigned by Daniel Christopher', url: siteAddress }); return; }
      catch (error) { if (error && error.name === 'AbortError') return; }
    }
    if (await copyText(siteAddress)) notify('Link copied');
    else notify('Copy this link: ' + siteAddress, 9000);
  }));

  /* About this redesign */
  const about = document.querySelector('#about-dialog');
  if (about) {
    const aboutTitle = about.querySelector('#about-title');
    let aboutOpener = null;
    document.querySelectorAll('[data-about]').forEach(button => button.addEventListener('click', () => {
      aboutOpener = button;
      if (typeof presentDialog === 'function') presentDialog(about, aboutTitle);
      else { about.showModal(); aboutTitle.focus(); }
    }));
    about.addEventListener('cancel', event => {
      if (typeof dismissDialog !== 'function') return;
      event.preventDefault();
      dismissDialog(about);
    });
    about.addEventListener('close', () => {
      if (aboutOpener && document.contains(aboutOpener) && aboutOpener.getClientRects().length) aboutOpener.focus({ preventScroll: true });
      aboutOpener = null;
    });
  }

  /* The hero eases away as reading begins */
  const hero = document.querySelector('.hero');
  if (hero && !still) {
    let exitFrame = 0;
    const exit = () => {
      exitFrame = 0;
      const progress = Math.max(0, Math.min(1, scrollY / Math.max(1, hero.offsetHeight)));
      hero.style.setProperty('--exit', progress.toFixed(3));
    };
    addEventListener('scroll', () => { if (!exitFrame) exitFrame = requestAnimationFrame(exit); }, { passive: true });
    exit();
  }

  /* Drifting colour only moves while it can be seen */
  if (!still && 'IntersectionObserver' in window) {
    const drift = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-live', entry.isIntersecting)));
    document.querySelectorAll('.aurora').forEach(field => drift.observe(field));
  }

  /* Light: a soft glow follows the pointer across cards, rows and tabs */
  if (!still && finePointer) {
    const CARDS = '.app-window, .rules-column, .compare, .planner-figures > div, .route-card, .stat, .nation-chart, .paper, .growth-chart, .price-card';
    const SOFT = '.process li, .columns article, .columns > li, .plan-timeline li, .story-step, .faq summary, .rules-person, .app-list li, .capability-control, .phone-list li, .person, .channel a, .journey li';
    let lit = [], pending = null, frame = 0;
    const prepare = (host, rim) => {
      if (host.dataset.glow) return;
      host.dataset.glow = 'on';
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.classList.add('glow-host');
      const light = document.createElement('span');
      light.className = rim ? 'glow' : 'glow glow-soft';
      light.setAttribute('aria-hidden', 'true');
      host.append(light);
      if (rim) {
        const ring = document.createElement('span');
        ring.className = 'glow-rim';
        ring.setAttribute('aria-hidden', 'true');
        host.append(ring);
      }
    };
    const dim = keep => { lit.forEach(host => { if (!keep.includes(host)) host.classList.remove('glow-on'); }); lit = keep; };
    const shine = () => {
      frame = 0;
      const event = pending;
      if (!event) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const hosts = [];
      const card = target.closest(CARDS);
      const soft = target.closest(SOFT);
      if (card) { prepare(card, true); hosts.push(card); }
      if (soft && soft !== card) { prepare(soft, false); hosts.push(soft); }
      hosts.forEach(host => {
        const box = host.getBoundingClientRect();
        host.style.setProperty('--mx', Math.round(event.clientX - box.left) + 'px');
        host.style.setProperty('--my', Math.round(event.clientY - box.top) + 'px');
        host.classList.add('glow-on');
      });
      dim(hosts);
    };
    document.addEventListener('pointermove', event => {
      pending = event;
      if (!frame) frame = requestAnimationFrame(shine);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => dim([]));
    addEventListener('blur', () => dim([]));
  }

  /* Credit union figures count up, and the bars grow, once they are seen */
  const statRow = document.querySelector('[data-stats]');
  const nationChart = document.querySelector('.nation-chart');
  if (nationChart) nationChart.querySelectorAll('.bars li').forEach((row, i) => row.querySelector('.bar-track i').style.setProperty('--n', i));
  if (!still && 'IntersectionObserver' in window) {
    const countUp = element => {
      const target = parseFloat(element.dataset.countTo), decimals = Number(element.dataset.decimals || 0);
      const prefix = element.dataset.prefix || '', suffix = element.dataset.suffix || '';
      const show = value => { element.textContent = prefix + value.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix; };
      const begin = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - begin) / 1300);
        show(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(tick);
      };
      show(0);
      requestAnimationFrame(tick);
    };
    const seenNumbers = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      seenNumbers.unobserve(entry.target);
      if (entry.target === statRow) entry.target.querySelectorAll('[data-count-to]').forEach(countUp);
      else entry.target.classList.add('is-in');
    }), { threshold: .35 });
    if (statRow) seenNumbers.observe(statRow);
    if (nationChart) seenNumbers.observe(nationChart);
  } else if (nationChart) nationChart.classList.add('is-in');

  /* Pause motion: everything that moves on its own stops, and the choice travels in the address */
  const motionToggles = [...document.querySelectorAll('[data-motion-toggle]')];
  const syncMotion = () => {
    const on = paused();
    motionToggles.forEach(button => {
      const label = button.querySelector('[data-motion-label]');
      if (label) label.textContent = button.hasAttribute('data-motion-short') ? (on ? 'Play' : 'Pause') : (on ? 'Play motion' : 'Pause motion');
    });
    const option = document.querySelector('.command-option[data-act="motion"] .command-label');
    if (option) option.textContent = on ? 'Play motion' : 'Pause motion';
  };
  const setMotion = (on, quiet) => {
    root.classList.toggle('motion-paused', on);
    try {
      const url = new URL(location.href);
      if (on) url.searchParams.set('motion', 'paused'); else url.searchParams.delete('motion');
      history.replaceState(history.state, '', url);
    } catch (error) { /* some views refuse address changes */ }
    syncTheme();
    syncMotion();
    document.dispatchEvent(new CustomEvent('motionchange'));
    if (!quiet) notify(on ? 'Motion paused' : 'Motion playing');
  };
  motionToggles.forEach(button => button.addEventListener('click', () => setMotion(!paused())));
  syncMotion();

  /* The hero photo: a double click or double tap stills the flock or sets it flying, with a quiet hint instead of a button */
  const flockPhoto = document.querySelector('.hero [data-flock]');
  const flockHint = flockPhoto && flockPhoto.querySelector('[data-flock-hint]');
  if (flockPhoto && flockHint && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const touchy = matchMedia('(hover: none)').matches;
    const verb = () => touchy ? 'Double tap' : 'Double click';
    let hintTimer = 0, hoverTimer = 0, at = null;
    flockPhoto.addEventListener('pointermove', event => { at = { x: event.clientX, y: event.clientY }; });
    flockPhoto.addEventListener('pointerdown', event => { at = { x: event.clientX, y: event.clientY }; });
    const hint = (text, ms = 2600) => {
      flockHint.textContent = text;
      const box = flockPhoto.getBoundingClientRect();
      const half = Math.min(flockHint.offsetWidth / 2 + 8, box.width / 2);
      const x = at ? at.x - box.left : box.width / 2, y = at ? at.y - box.top : box.height / 2;
      flockHint.style.left = `${Math.max(half, Math.min(box.width - half, x))}px`;
      flockHint.style.top = `${Math.max(12, Math.min(box.height - 34, y + (touchy ? -52 : 22)))}px`;
      flockHint.classList.add('is-on');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => flockHint.classList.remove('is-on'), ms);
    };
    const invite = () => hint(paused() ? `${verb()} to set them flying again` : `${verb()} to still the flock`);
    let lastFlip = 0;
    const flip = () => {
      clearTimeout(hoverTimer);
      if (performance.now() - lastFlip < 450) return;
      lastFlip = performance.now();
      setMotion(!paused(), true);
      hint(paused() ? 'The flock rests' : 'And off they go', 1800);
      const live = document.querySelector('body > [data-live]');
      if (live) { live.textContent = ''; setTimeout(() => { live.textContent = paused() ? 'Motion paused' : 'Motion playing'; }, 60); }
    };
    flockPhoto.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(invite, 900);
    });
    flockPhoto.addEventListener('pointerleave', event => { if (event.pointerType !== 'mouse') return; clearTimeout(hoverTimer); clearTimeout(hintTimer); hintTimer = setTimeout(() => flockHint.classList.remove('is-on'), 400); });
    flockPhoto.addEventListener('dblclick', event => { event.preventDefault(); flip(); });
    let lastTap = { t: 0, x: 0, y: 0 }, taps = 0;
    flockPhoto.addEventListener('pointerup', event => {
      if (event.pointerType === 'mouse') return;
      const now = performance.now();
      if (now - lastTap.t < 320 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 36) { lastTap.t = 0; flip(); return; }
      lastTap = { t: now, x: event.clientX, y: event.clientY };
      if (taps++ < 2) setTimeout(() => { if (lastTap.t === now) invite(); }, 340);
    });
  }

  /* Phones and tablets: every page and setting in one sheet */
  const menu = document.querySelector('#menu-dialog');
  if (menu) {
    const menuTitle = menu.querySelector('#menu-title');
    const menuOpeners = [...document.querySelectorAll('[data-menu-open]')];
    let menuOpener = null;
    menuOpeners.forEach(button => button.addEventListener('click', () => {
      if (menu.open) return;
      menuOpener = button;
      menuOpeners.forEach(other => other.setAttribute('aria-expanded', 'true'));
      if (typeof presentDialog === 'function') presentDialog(menu, menuTitle);
      else { menu.showModal(); menuTitle.focus(); }
    }));
    menu.addEventListener('cancel', event => {
      if (typeof dismissDialog !== 'function') return;
      event.preventDefault();
      dismissDialog(menu);
    });
    menu.addEventListener('close', () => {
      menuOpeners.forEach(other => other.setAttribute('aria-expanded', 'false'));
      if (menuOpener && document.contains(menuOpener) && menuOpener.getClientRects().length) menuOpener.focus({ preventScroll: true });
      menuOpener = null;
    });
    /* A tap outside closes it, and a control that opens another panel closes it first */
    menu.addEventListener('click', event => {
      if (event.target === menu) { if (typeof dismissDialog === 'function') dismissDialog(menu); else menu.close(); return; }
      if (!event.target.closest('[data-book-introduction], [data-command-open], [data-find-credit-union]')) return;
      /* Safari does not focus buttons on click, so return focus to the menu button once the next panel closes */
      const back = menuOpener;
      menu.close();
      const settleFocus = closed => {
        if (closed.target === menu) return;
        document.removeEventListener('close', settleFocus, true);
        setTimeout(() => { if (back && document.contains(back) && (!document.activeElement || document.activeElement === document.body)) back.focus({ preventScroll: true }); }, 0);
      };
      document.addEventListener('close', settleFocus, true);
    }, true);
    matchMedia('(min-width: 1101px)').addEventListener('change', event => { if (event.matches && menu.open) menu.close(); });
  }

  /* Plan links mark their row */
  document.querySelectorAll('.plan-card a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    const row = document.querySelector(link.getAttribute('href'));
    if (!row) return;
    row.classList.add('flash');
    setTimeout(() => row.classList.remove('flash'), 1800);
  }));
})();
