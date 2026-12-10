/* Liquid glass: per element lens maps for Chromium's SVG backdrop filters. */
(() => {
  const root = document.documentElement;
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  const chromium = Boolean(brands && brands.some(brand => /Chromium|Google Chrome|Microsoft Edge/.test(brand.brand)));
  document.querySelectorAll('.site-header .bar').forEach(element => element.classList.add('lg'));

  /* Specular light follows the pointer across glass */
  addEventListener('pointermove', event => {
    const glass = event.target.closest && event.target.closest('.lg');
    if (!glass) return;
    const box = glass.getBoundingClientRect();
    glass.style.setProperty('--gx', ((event.clientX - box.left) / box.width * 100).toFixed(1) + '%');
    glass.style.setProperty('--gy', ((event.clientY - box.top) / box.height * 100).toFixed(1) + '%');
  }, { passive: true });

  const transparencyOff = matchMedia('(prefers-reduced-transparency: reduce)');
  if (transparencyOff.matches || !chromium || !window.CSS || !CSS.supports('backdrop-filter', 'blur(1px)')) return;

  const svgNS = 'http://www.w3.org/2000/svg';
  const holder = document.createElementNS(svgNS, 'svg');
  holder.setAttribute('aria-hidden', 'true');
  holder.setAttribute('width', '0');
  holder.setAttribute('height', '0');
  holder.style.position = 'absolute';
  document.body.append(holder);

  function lensMap(width, height, radius, bezel) {
    const scale = Math.min(1, 640 / Math.max(width, height));
    const w = Math.max(2, Math.round(width * scale));
    const h = Math.max(2, Math.round(height * scale));
    const r = Math.min(radius * scale, w / 2, h / 2);
    const b = Math.max(2, bezel * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
    const image = context.createImageData(w, h);
    const data = image.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + .5 - w / 2;
        const py = y + .5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - r);
        const qy = Math.abs(py) - (h / 2 - r);
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const outside = Math.hypot(ox, oy);
        const distance = outside + Math.min(Math.max(qx, qy), 0) - r;
        let nx = 0;
        let ny = 0;
        if (outside > 0) { nx = ox / outside; ny = oy / outside; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= Math.sign(px) || 1;
        ny *= Math.sign(py) || 1;
        const depth = Math.min(1, Math.max(0, -distance / b));
        const strength = Math.pow(1 - depth, 2.2);
        const i = (y * w + x) * 4;
        data[i] = 128 - nx * strength * 127;
        data[i + 1] = 128 - ny * strength * 127;
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  }

  let counter = 0;
  function glaze(element) {
    const id = 'liquid-' + (++counter);
    const filter = document.createElementNS(svgNS, 'filter');
    filter.setAttribute('id', id);
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    filter.setAttribute('filterUnits', 'userSpaceOnUse');
    filter.setAttribute('primitiveUnits', 'userSpaceOnUse');
    const map = document.createElementNS(svgNS, 'feImage');
    map.setAttribute('result', 'map');
    map.setAttribute('preserveAspectRatio', 'none');
    const smooth = document.createElementNS(svgNS, 'feGaussianBlur');
    smooth.setAttribute('in', 'map');
    smooth.setAttribute('stdDeviation', '1');
    smooth.setAttribute('result', 'smooth');
    const channels = ['R', 'G', 'B'].map((channel, index) => {
      const displace = document.createElementNS(svgNS, 'feDisplacementMap');
      displace.setAttribute('in', 'SourceGraphic');
      displace.setAttribute('in2', 'smooth');
      displace.setAttribute('xChannelSelector', 'R');
      displace.setAttribute('yChannelSelector', 'G');
      displace.setAttribute('result', 'd' + channel);
      const isolate = document.createElementNS(svgNS, 'feColorMatrix');
      isolate.setAttribute('in', 'd' + channel);
      isolate.setAttribute('type', 'matrix');
      const rows = ['0 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0'];
      rows[index] = ['1 0 0 0 0', '0 1 0 0 0', '0 0 1 0 0'][index];
      isolate.setAttribute('values', rows.join(' ') + ' 0 0 0 1 0');
      isolate.setAttribute('result', 'c' + channel);
      return { displace, isolate, channel };
    });
    filter.append(map, smooth);
    channels.forEach(({ displace, isolate }) => filter.append(displace, isolate));
    const mixRG = document.createElementNS(svgNS, 'feBlend');
    mixRG.setAttribute('in', 'cR'); mixRG.setAttribute('in2', 'cG'); mixRG.setAttribute('mode', 'screen'); mixRG.setAttribute('result', 'rg');
    const mixRGB = document.createElementNS(svgNS, 'feBlend');
    mixRGB.setAttribute('in', 'rg'); mixRGB.setAttribute('in2', 'cB'); mixRGB.setAttribute('mode', 'screen');
    filter.append(mixRG, mixRGB);
    holder.append(filter);

    let lastKey = '';
    function update() {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!width || !height) return;
      const style = getComputedStyle(element);
      const radius = parseFloat(style.borderTopLeftRadius) || 0;
      const bezel = Math.min(parseFloat(style.getPropertyValue('--glass-bezel')) || 18, width / 2, height / 2);
      const strength = parseFloat(style.getPropertyValue('--glass-refraction')) || 28;
      const key = [width, height, radius, bezel, strength].join();
      if (key === lastKey) return;
      lastKey = key;
      map.setAttribute('href', lensMap(width, height, radius, bezel));
      [map].forEach(node => { node.setAttribute('x', 0); node.setAttribute('y', 0); node.setAttribute('width', width); node.setAttribute('height', height); });
      filter.setAttribute('x', 0); filter.setAttribute('y', 0); filter.setAttribute('width', width); filter.setAttribute('height', height);
      channels.forEach(({ displace }, index) => displace.setAttribute('scale', (strength * (1 + index * .06)).toFixed(1)));
      element.style.setProperty('--liquid', `url(#${id})`);
    }
    update();
    let settleTimer = 0;
    new ResizeObserver(() => { clearTimeout(settleTimer); settleTimer = setTimeout(update, 140); }).observe(element);
  }

  root.classList.add('refract');
  document.querySelectorAll('.lg').forEach(glaze);
  window.liquidGlass = glaze;
})();
