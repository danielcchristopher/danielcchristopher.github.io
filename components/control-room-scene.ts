import * as T from "three";
import { corners, fit, hang, height, radius, screen, type Place } from "@/lib/control-room";
import { deliveryMonths } from "@/lib/olist-delivery-comparison";
import { cast, round } from "./hall-films";
import { finish, gold } from "./object-kit";

const { cos, exp, floor, max, min, PI, sin, tan } = Math;
const clamp = (n: number) => min(1, max(0, n));
const soft = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const mix = (a: number, b: number, by: number) => a + (b - a) * by;
const { w, h, chin, gap } = screen,
  fov = 36,
  // The top of the desk, just under the lowest screens, and how long the flight into a screen takes.
  under = 0.16,
  flight = 0.85;

/** What each screen shows by itself, after so many seconds. */
const programme = [
  (s: number) => floor(s / 7) % 2,
  () => 0,
  () => 0,
  (s: number) => (s % 15 < 5 ? 1 : 0),
  (s: number) => floor(s / 1.4) % deliveryMonths.length,
  (s: number) => (s % 12 < 4 ? 0 : 2),
  () => 0,
  () => 0,
];
const march = deliveryMonths.findIndex(([key]) => key === "2018-03");
/** What it shows while nothing moves. */
const pinned = [0, 0, 0, 0, march, 2, 0, 0];

const world = /* glsl */ `
varying vec3 vW;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 at = modelMatrix * vec4(position, 1.);
  vW = at.xyz;
  gl_Position = projectionMatrix * viewMatrix * at;
}`;
// The ribbed gold wall of the opening photograph, bent round the chair. x is how far along it a point lies.
const rib = /* glsl */ `
varying vec3 vW;
varying vec2 vUv;
float ribs() {
  float u = atan(vW.x, ${radius.toFixed(4)} - vW.z) * ${radius.toFixed(4)} / .15, n = (fract(u) - .5) * 2., wide = fwidth(u);
  return mix(pow(max(sqrt(1. - n * n * .96) * .8 + n * .5, 0.), 3.), .34, smoothstep(.25, .8, wide));
}`;
const backdrop = /* glsl */ `${rib}
uniform float uOn;
uniform vec3 uNight;
void main() {
  vec2 far = vec2(vW.x / 4.4, max(abs(vW.y) - .7, 0.) / 1.15);
  float a = exp(-dot(far, far) * 1.6) * uOn;
  gl_FragColor = vec4(vec3(.62, .4, .17) * ribs() * 1.05 * a + uNight, 1.);
}`;
/** The light of a film on the ribs behind it. */
const glow = /* glsl */ `${rib}
uniform sampler2D uMap;
uniform float uOn;
uniform vec2 uHalf;
void main() {
  vec2 q = (vUv - .5) * 2. * (uHalf + .8), o = max(abs(q) - uHalf, 0.);
  vec3 c = textureLod(uMap, clamp(q / uHalf * .5 + .5, .12, .88), 5.5).rgb;
  gl_FragColor = vec4(c * exp(-dot(o, o) * 11.) * smoothstep(.8, .3, length(o)) * (.12 + .75 * ribs()) * uOn, 1.);
}`;
/** A film opens from a line when its screen switches on. In the lacquer of the desk it is blurred, more so the deeper it lies. */
const picture = /* glsl */ `
uniform sampler2D uMap;
uniform float uSwitch, uOn, uDeep;
uniform vec2 uCrop;
varying vec3 vW;
varying vec2 vUv;
void main() {
  // A film fills its screen, and what is too much is cut.
  vec2 at = (vUv - .5) * uCrop + .5;
  vec3 c;
  if (uDeep > 0.) {
    float deep = clamp((uDeep - vW.y) / 2., 0., 1.);
    c = vec3(0);
    for (int k = 0; k < 5; k++) c += textureLod(uMap, clamp(at + vec2(0, (float(k) - 2.) * (.02 + .07 * deep)), .02, .98), 2.6 + 2.4 * deep).rgb / 5.;
  } else c = texture(uMap, at).rgb;
  float y = abs(vUv.y - .5) * 2.;
  c = mix(vec3(0), c + (1. - smoothstep(0., .9, uSwitch)) * .7, smoothstep(uSwitch, uSwitch - .03, y)) * smoothstep(0., .12, uSwitch);
  gl_FragColor = vec4(c * uOn, 1.);
}`;
/** Black lacquer: what hangs over it shows in it, and is gone before it reaches the visitor. */
const lacquer = /* glsl */ `
uniform vec3 uNight;
uniform vec2 uFade;
varying vec3 vW;
varying vec2 vUv;
void main() {
  float down = clamp((uFade.x - gl_FragCoord.y) / uFade.y, 0., 1.);
  gl_FragColor = vec4(uNight, mix(.12, 1., smoothstep(0., 1., down)));
}`;
const lights = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false } as const;

/** The wall of eight screens. Every link of the list lies on its own screen, and whoever presses one flies into it. */
export function openControlRoom(renderer: T.WebGLRenderer, reflections: T.Texture | null, section: HTMLElement, wake: () => void) {
  const list = section.querySelector("ul")!,
    links = [...list.querySelectorAll("a")];
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(fov, 1, 0.05, 80);
  scene.environment = reflections;
  scene.environmentIntensity = 0.55;
  const scale = innerWidth < 760 ? 0.375 : 0.5,
    films = cast(scale).map((film) => film ?? round(scale));
  const paint = (fragmentShader: string, uniforms: Record<string, T.IUniform>, more: T.ShaderMaterialParameters = {}) =>
    new T.ShaderMaterial({ vertexShader: world, fragmentShader, uniforms, toneMapped: false, side: T.DoubleSide, ...more });

  const lamp = { value: 0 },
    deep = { value: 0 },
    night = { value: new T.Color() },
    fade = { value: new T.Vector2(0, 1) };
  const wall = new T.Mesh(new T.CylinderGeometry(radius + 0.42, radius + 0.42, 9, 96, 1, true, PI - 1.2, 2.4), paint(backdrop, { uOn: lamp, uNight: night }));
  wall.position.z = radius;
  scene.add(wall);
  const black = new T.MeshStandardMaterial({ color: 0x080706, roughness: 0.35 }),
    trim = finish(gold, 0.75),
    panel = new T.PlaneGeometry(w, h),
    halo = new T.PlaneGeometry(w + 1.6, h + 1.6),
    body = new T.BoxGeometry(w + 0.03, height + 0.03, 0.05),
    edge = new T.BoxGeometry(w + 0.052, height + 0.052, 0.03);
  const sets = films.map((film) => {
    const show = { uMap: { value: film.map }, uSwitch: { value: 0 }, uCrop: { value: new T.Vector2(1, 1) }, uOn: { value: 1 } },
      shine = { uMap: show.uMap, uOn: { value: 0 }, uHalf: { value: new T.Vector2(w / 2, h / 2) } };
    // The set itself, and the one upside down in the desk.
    const [set, twin] = [{ value: 0 }, deep].map((uDeep, k) => {
      const group = new T.Group(),
        lay = (shape: T.BufferGeometry, look: T.Material, z: number, y = 0) => {
          const part = new T.Mesh(shape, look);
          part.position.set(0, y, z);
          group.add(part);
        };
      lay(panel, paint(picture, { ...show, uDeep }), 0, chin / 2);
      lay(body, black, -0.03);
      lay(edge, trim, -0.045);
      if (!k) lay(halo, paint(glow, shine, lights), -0.3, chin / 2);
      scene.add(group);
      return group;
    });
    return { show, shine, set, twin, near: 0, light: 1 };
  });
  const desk = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-PI / 2), paint(lacquer, { uNight: night, uFade: fade }, { transparent: true, depthWrite: false }));
  desk.renderOrder = 2;
  scene.add(desk);

  let places: Place[] = [],
    far = 8,
    /** How far the middle of the wall lies under the middle of the section, in pixels. */
    low = 0,
    [wide, tall] = [1, 1],
    across = 0,
    [left, top] = [0, 0];
  function measure() {
    // In a flight the screens keep their places.
    if (gone) return;
    [wide, tall] = [section.offsetWidth, section.offsetHeight];
    across = getComputedStyle(list).gridTemplateColumns.split(" ").length === 2 ? 2 : 4;
    [left, top] = [list.offsetLeft, list.offsetTop];
    places = hang(across);
    far = fit(places, { w: list.offsetWidth, h: list.offsetHeight }, tall / 2 / tan((fov * PI) / 360));
    low = top + list.offsetHeight / 2 - tall / 2;
    const table = -(8 / across / 2) * (height + gap) + gap / 2 - under;
    deep.value = table;
    desk.position.set(0, table, 0);
    sets.forEach(({ twin }) => (twin.scale.y = -1));
    night.value.setStyle(getComputedStyle(section).getPropertyValue("--night").trim() || "#0b0a09", T.LinearSRGBColorSpace);
    written.fill("");
  }

  const written = Array<string>(8).fill(""),
    point = new T.Vector3();
  let now = 0,
    odd = 0,
    lit = -1,
    chosen = -1,
    away = true,
    gone: { to: number; href: string; by: number; timer: number; left?: boolean } | null = null;

  /** Opens the page, once. */
  const leave = () => {
    if (!gone || gone.left) return;
    gone.left = true;
    location.assign(gone.href);
  };
  const reset = () => {
    if (!gone) return;
    clearTimeout(gone.timer);
    gone = null;
    delete section.dataset.gone;
    measure();
    wake();
  };
  let steady = false;
  const press = (e: MouseEvent) => {
    const to = links.indexOf((e.target as Element).closest("a")!);
    if (to < 0 || gone || steady || !("live" in section.dataset) || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Whatever happens to the picture, the page opens.
    gone = { to, href: links[to].href, by: 0, timer: window.setTimeout(leave, flight * 1000 + 500) };
    section.dataset.gone = "";
    wake();
  };
  const look = (e: Event) => {
    const link = (e.target as Element).closest("a");
    if ((e as PointerEvent).pointerType === "touch") return;
    chosen = link && /over|in$/.test(e.type) ? links.indexOf(link) : -1;
    wake();
  };
  const back = (e: PageTransitionEvent) => e.persisted && reset();
  const events: [EventTarget, string, EventListener][] = [
    [list, "click", press as EventListener],
    [list, "pointerover", look],
    [list, "pointerleave", look],
    [list, "focusin", look],
    [list, "focusout", look],
    [window, "pageshow", back as EventListener],
  ];
  events.forEach(([target, name, act]) => target.addEventListener(name, act));

  /** Nobody is in the control room: no film runs on. */
  function rest() {
    if (away) return;
    away = true;
    films.forEach((film) => film.rest?.());
  }

  /** Draws the room where its section lies on the canvas, and in a flight over the whole window. */
  function draw(box: { top: number; bottom: number }, over: number, step: number, eye: { x: number; y: number }, calm: boolean) {
    away = false;
    steady = calm;
    const { x: broad, y: high } = renderer.getSize(new T.Vector2()),
      paused = calm || section.dataset.films === "off";
    if (!paused) now += step;
    // One after the other the screens switch on, once, when the visitor gets here.
    if (lit < 0 && (calm || box.top - over < high * 0.55)) lit = 0;
    if (lit >= 0) lit = calm ? 9 : lit + step;
    lamp.value = soft(lit / 1.1);
    odd++;

    const rise = gone ? (gone.by = min(1, gone.by + step / flight)) : 0,
      by = rise ? 1 - (1 - soft(rise)) ** 2 : 0;
    sets.forEach((one, i) => {
      const film = films[i];
      // Half of the films at a time, so that no picture has to wait for all of them.
      if (calm || (odd + i) % 2) {
        const pick = calm ? pinned[i] : programme[i](now + i * 1.9);
        if (film.run(now, pick, !paused) && calm) film.run(now + 9, pick, false);
        one.show.uMap.value = film.map;
        const { videoWidth, videoHeight, width = 16, height: tallness = 9 } = (film.map.image ?? {}) as Partial<HTMLVideoElement>,
          shape = (videoWidth || width) / (videoHeight || tallness) / (w / h);
        one.show.uCrop.value.set(min(1, 1 / shape), min(1, shape));
      }
      const near = i === (gone ? gone.to : chosen),
        ease = (from: number, to: number) => (calm ? to : mix(from, to, 1 - exp(-step * 9)));
      one.near = ease(one.near, near ? 1 : 0);
      one.light = ease(one.light, near || (chosen < 0 && !gone) ? 1 : 0.42);
      const open = clamp((lit - 0.12 * i) / 0.4);
      one.show.uSwitch.value = max(0, open);
      one.show.uOn.value = one.light;
      one.shine.uOn.value = soft(open) * one.light;
      const { x, y, z, turn } = places[i],
        out = 0.14 * one.near * (1 - by);
      one.set.position.set(x + sin(turn) * out, y, z + cos(turn) * out);
      one.set.rotation.y = one.twin.rotation.y = turn;
      one.twin.position.set(one.set.position.x, 2 * deep.value - y, one.set.position.z);
    });

    // The camera sees the section, and at the end of a flight nothing but the film.
    const stand = [eye.x * 0.16, eye.y * 0.07, far, 0];
    let frame = [0, box.top - over, wide, tall],
      drop = (2 * low) / tall;
    if (gone) {
      const { x, y, z, turn } = places[gone.to],
        half = tan((fov * PI) / 360),
        close = min(h / 2 / half, w / 2 / half / (broad / high)) * 0.97;
      [x + sin(turn) * close, y + chin / 2, z + cos(turn) * close, turn].forEach((to, k) => (stand[k] = mix(stand[k], to, by)));
      frame = frame.map((n, k) => mix(n, [0, 0, broad, high][k], by));
      drop *= 1 - by;
    }
    camera.aspect = frame[2] / frame[3];
    camera.updateProjectionMatrix();
    // The heading stands over the wall, so the middle of the picture is shifted and the screens stay upright.
    camera.projectionMatrix.elements[9] = drop;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(stand[0], stand[1], stand[2]);
    camera.rotation.y = stand[3];
    camera.updateMatrixWorld();

    const upper = max(0, mix(box.top - over, 0, by)),
      lower = min(high, mix(box.bottom - over, high, by)),
      ratio = renderer.getPixelRatio();
    // The lacquer has run out into the black of the page before the section ends.
    point.set(0, deep.value, 0).project(camera);
    const table = frame[1] + ((1 - point.y) / 2) * frame[3];
    fade.value.set((high - table) * ratio, max(60, (frame[1] + frame[3] - table) * 0.86) * ratio);
    renderer.setRenderTarget(null);
    renderer.setViewport(frame[0], high - frame[1] - frame[3], frame[2], frame[3]);
    renderer.setScissor(0, high - lower, broad, max(0, lower - upper));
    renderer.setScissorTest(true);
    renderer.render(scene, camera);

    if (gone) {
      if (rise === 1) leave();
      return;
    }
    places.forEach((place, i) => {
      const seen = corners({ ...place, x: sets[i].set.position.x, z: sets[i].set.position.z }).map(([x, y, z]) => {
          point.set(x, y, z).project(camera);
          return [((point.x + 1) / 2) * wide - left, ((1 - point.y) / 2) * tall - top];
        }),
        [xs, ys] = [0, 1].map((k) => seen.map((p) => p[k])),
        [l, t] = [min(...xs), min(...ys)],
        // The name stands in the middle of the chin, at the left edge of the set.
        name = seen[3][1] + ((seen[0][1] - seen[3][1]) * chin) / height / 2 - t,
        next = [l, t, max(...xs) - l, max(...ys) - t, name].map((n) => n.toFixed(1) + "px");
      if (next.join() === written[i]) return;
      written[i] = next.join();
      const { style } = links[i];
      [style.left, style.top, style.width, style.height] = next;
      style.setProperty("--name", next[4]);
    });
  }

  measure();
  return {
    draw,
    rest,
    measure,
    /** In a flight nothing may hold up the pictures. */
    flying: () => Boolean(gone),
    ready: renderer.compileAsync(scene, camera),
    close() {
      // Whoever was on their way still gets there.
      if (gone) clearTimeout(gone.timer);
      leave();
      events.forEach(([target, name, act]) => target.removeEventListener(name, act));
      delete section.dataset.live;
      delete section.dataset.gone;
      links.forEach((link) => link.removeAttribute("style"));
      films.forEach((film) => film.close());
      scene.traverse((part) => {
        if (!(part instanceof T.Mesh)) return;
        part.geometry.dispose();
        (part.material as T.Material).dispose();
      });
    },
  };
}
