import * as T from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { range } from "@/lib/portfolio-projects";
import { add, batch, gold, ink, type Build, type Kit, type Part } from "./object-kit";

const { PI, abs, exp, hypot, max, sin } = Math;
const { smoothstep } = T.MathUtils;

// The colour of each kind of work as enamel. It is deeper than on the page, because the studio lights it.
const enamel: Record<string, number> = {
  campaigns: 0x4f7a08,
  websites: 0x1741b8,
  apps: 0x07748c,
  research: 0x4a22c4,
  data: 0x067a4c,
  german: 0xb32659,
  shifts: 0xa86a00,
  camera: 0xc23a0c,
};

// The logo as a bent bar of gold. Where it crosses itself the last stroke lies on top, as in the drawing.
function monogram() {
  const line = new T.Path()
    .moveTo(111, 18)
    .bezierCurveTo(85, 5, 71, 22, 58, 41)
    .bezierCurveTo(49, 54, 41, 64, 25, 64)
    .lineTo(9, 64)
    .lineTo(19, 16)
    .lineTo(32, 16)
    .bezierCurveTo(49, 16, 57, 36, 64, 46)
    .bezierCurveTo(75, 64, 86, 70, 107, 59)
    .getPoints(18);
  // Across the bar and through it, with an edge that catches the light.
  const rim = [[7, -4], [7, 2.4], [3.6, 5.4], [0, 6], [-3.6, 5.4], [-7, 2.4], [-7, -4]];
  const rings = line.map((p, i) => {
    const way = (a: T.Vector2, b: T.Vector2) => b.clone().sub(a).normalize(),
      from = way(line[max(i - 1, 0)], line[max(i, 1)]),
      to = i < line.length - 1 ? way(p, line[i + 1]) : from,
      side = new T.Vector2(-from.y - to.y, from.x + to.x).normalize(),
      mitre = 1 / (from.x * side.y - from.y * side.x),
      over = i > line.length / 2 ? 7 * exp(-((hypot(p.x - 61, p.y - 41) / 15) ** 2)) : 0;
    return rim.map(([u, v]) => [p.x + side.x * u * mitre - 60, 40 - p.y - side.y * u * mitre, v + over]);
  });
  const spots: number[][] = [];
  rings.slice(1).forEach((next, i) =>
    rim.forEach((_, j) => {
      const k = (j + 1) % rim.length,
        ring = rings[i];
      spots.push(ring[j], ring[k], next[k], ring[j], next[k], next[j]);
    }),
  );
  for (const end of [rings[0], rings[rings.length - 1]]) for (let j = 1; j < rim.length - 1; j++) spots.push(end[0], end[j], end[j + 1]);
  const bar = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(spots.flat(), 3));
  return toCreasedNormals(bar, 0.5).scale(0.0125, 0.0125, 0.0125);
}

/** One key. Its blade points up at 1 and hangs down at -1, and the logo stays upright either way. */
function forge({ solid, box, disc, hoop }: Kit, parent: Part, word: string, way: 1 | -1) {
  const key = add(parent, new T.Group()),
    around = (r: number, t: number, y: number) => (hoop(key, r, t, gold, 0, y * way).rotation.x = PI / 2);
  hoop(key, 0.98, 0.095, gold);
  hoop(key, 0.13, 0.04, gold, 0, -1.17 * way).rotation.y = PI / 2;
  for (const side of [1, -1]) {
    hoop(key, 0.85, 0.018, gold, 0, 0, 0.06 * side);
    solid(key, monogram(), 0xffe2a8, 0, 0, 0.1 * side, 0.42).rotation.y = side > 0 ? 0 : PI;
  }
  disc(key, 0.12, 1.62, gold, 0, 1.83 * way, 0, 0.92).rotation.x = 0;
  around(0.17, 0.05, 1.12);
  around(0.15, 0.035, 1.25);
  around(0.15, 0.035, 1.8);
  // The letters of the word cut the teeth, so no two keys are the same.
  [...word.padEnd(5, word)].slice(0, 5).forEach((letter, i) => {
    const long = 0.3 + (letter.charCodeAt(0) % 5) * 0.1;
    box(key, long, 0.127, 0.14, 0.012, gold, long / 2 + 0.06, (1.96 + i * 0.125) * way, 0, 0.92);
  });
  for (const child of key.children as T.Mesh[]) {
    if (child.geometry.index) child.geometry = child.geometry.toNonIndexed();
    child.geometry.deleteAttribute("uv");
  }
  batch(key);
  const face = add(key, new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.12, 72), new T.MeshPhysicalMaterial({ color: enamel[word], roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 })));
  face.rotation.x = PI / 2;
  return key;
}

// Four keys on a rail that runs on past the edge of the picture. pick chooses one, act brings it forward.
// A fifth hangs out of sight on the left, so that the shadows run on from one half into the other.
const rack =
  (first: number): Build =>
  (kit) => {
    kit.disc(kit.root, 0.06, 17, gold, 0, 1.96, 0, 0.8).rotation.set(0, 0, PI / 2);
    const hung = [0, 1, 2, 3, -1].map((i) => {
      const hook = add(kit.root, new T.Group(), (i - 1.5) * 2.6, 1.94, 0);
      kit.hoop(hook, 0.12, 0.03, gold, 0, -0.04).rotation.y = PI / 2;
      forge(kit, hook, range[(first + i + 8) % 8].kind, -1).position.y = -1.4;
      return hook;
    });
    return (phase, x, y, act, pick) =>
      hung.forEach((hook, n) => {
        const i = n < 4 ? n : -1,
          chosen = act * max(0, 1 - abs(pick - i));
        // They swing while the page moves, and hang straight in the middle of the window.
        hook.rotation.set(-0.06 * chosen, 2 * PI * chosen, 0.15 * phase * sin(4 * phase + (first + i) * 0.4) + 0.03 * x);
        hook.position.z = 0.35 * chosen;
      });
  };

// A padlock over its key, with the name of the work on it. With act the key goes in, turns, and the shackle springs open.
const lock =
  (word: string, name: string): Build =>
  (kit) => {
    const { root, box, solid } = kit,
      all = add(root, new T.Group()),
      key = forge(kit, all, word, 1),
      body = add(all, new T.Group(), 0, 3.76, 0),
      shackle = add(body, new T.Group(), -0.74, 0.86, 0),
      // It never mirrors the lamps, so the name is easy to read from every side.
      matt = new T.MeshLambertMaterial({ color: 0x0b0a09 });
    box(body, 2.6, 1.76, 0.86, 0.15, ink, 0, 0, 0, 0.85);
    for (const side of [1, -1]) {
      box(body, 2.26, 1.42, 0.02, 0.01, gold, 0, 0, 0.43 * side, 0.92);
      (box(body, 2.18, 1.34, 0.03, 0.01, ink, 0, 0, 0.432 * side) as T.Mesh).material = matt;
    }
    box(body, 1.62, 0.1, 0.6, 0.03, gold, 0.2, -0.9, 0, 0.92);
    box(body, 1, 0.02, 0.2, 0.005, 0x000000, 0.2, -0.95, 0, 0);
    solid(shackle, new T.TorusGeometry(0.74, 0.15, 24, 64, PI), gold, 0.74, 0.3, 0, 0.92);
    // One leg is shorter, so that it comes free when the lock springs open.
    solid(shackle, new T.CylinderGeometry(0.15, 0.15, 0.75, 36), gold, 0, -0.075, 0, 0.92);
    solid(shackle, new T.CylinderGeometry(0.15, 0.15, 0.42, 36), gold, 1.48, 0.09, 0, 0.92);
    const print = document.createElement("canvas");
    print.width = 1024;
    print.height = 512;
    const pen = print.getContext("2d")!;
    pen.font = `600 ${name.length > 7 ? 190 : 250}px ${getComputedStyle(document.body).getPropertyValue("--font-brand") || "sans-serif"}, sans-serif`;
    pen.letterSpacing = "-8px";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#fff";
    pen.fillText(name, 508, 262);
    add(
      body,
      new T.Mesh(new T.PlaneGeometry(2.1, 1.05), new T.MeshPhysicalMaterial({ color: 0xf4d08a, metalness: 0.55, roughness: 0.42, alphaMap: new T.CanvasTexture(print), transparent: true })),
      0,
      0,
      0.452,
    );
    return (phase, x, y, act) => {
      const inside = smoothstep(act, 0, 0.55),
        open = smoothstep(act, 0.8, 1),
        near = 1 + 0.14 * inside;
      key.position.y = 1.46 * inside;
      key.rotation.y = PI * smoothstep(act, 0.55, 0.82);
      shackle.position.y = 0.86 + 0.4 * open;
      shackle.rotation.y = -0.62 * open;
      // The whole comes closer as it gets shorter.
      all.scale.setScalar(near);
      all.position.y = -2.25 - 0.95 * inside * near - 0.36 * open;
    };
  };

export const keys: Record<string, Build> = {
  "keys-a": rack(0),
  "keys-b": rack(4),
  ...Object.fromEntries(range.map(({ kind, name }) => ["lock-" + kind, lock(kind, name)])),
};
