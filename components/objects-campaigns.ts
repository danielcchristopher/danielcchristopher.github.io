import * as T from "three";
import { add, batch, gold, ink, pearl, tau } from "./object-kit";
import type { Build, Kit, Part } from "./object-kit";

const lime = 0xdff77a;
const { sin, cos, abs, min, max, sqrt, PI } = Math;
type V = [number, number, number];
const up = new T.Vector3(0, 1, 0);
const hash = (n: number) => {
  const s = sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const ramp = (a: number, b: number, t: number) => {
  const f = min(1, max(0, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
};
const vec = (p: V) => new T.Vector3(...p);

// A parametric sheet. Normals come from the function itself, so closed
// seams and neighbouring patches of one surface shade as a single skin.
function skin(
  f: (u: number, v: number) => V,
  nu: number,
  nv: number,
  [u0, u1, v0, v1]: number[] = [0, 1, 0, 1],
) {
  const at: number[] = [],
    normal: number[] = [],
    index: number[] = [];
  const e = (u1 - u0) * 1e-3,
    k = (v1 - v0) * 1e-3;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu,
        v = v0 + ((v1 - v0) * j) / nv;
      const a = min(u1 - e, max(u0 + e, u)),
        b = min(v1 - k, max(v0 + k, v));
      at.push(...f(u, v));
      const du = vec(f(a + e, b)).sub(vec(f(a - e, b)));
      const dv = vec(f(a, b + k)).sub(vec(f(a, b - k)));
      normal.push(...du.cross(dv).normalize().toArray());
      if (i < nu && j < nv) {
        const n = j * (nu + 1) + i,
          m = n + nu + 1;
        index.push(n, n + 1, m, n + 1, m + 1, m);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(at, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
// Merging needs like for like, so drop indices and texture coordinates first.
function pack(...groups: Part[]) {
  for (const group of groups) {
    for (const m of group.children)
      if (m instanceof T.Mesh) {
        if (m.geometry.index) m.geometry = m.geometry.toNonIndexed();
        m.geometry.deleteAttribute("uv");
      }
    batch(group);
  }
}
function shapes({ solid }: Kit) {
  return {
    rod(p: Part, a: V, b: V, r: number, c: number, shine = c === lime ? 0.45 : 0.7, end = r) {
      const from = vec(a),
        way = vec(b).sub(from);
      const mesh = solid(
        p,
        new T.CylinderGeometry(end, r, way.length(), r < 0.01 ? 5 : 14),
        c,
        0,
        0,
        0,
        shine,
      );
      mesh.position.copy(from).addScaledVector(way, 0.5);
      mesh.quaternion.setFromUnitVectors(up, way.normalize());
      return mesh;
    },
    tube(p: Part, line: V[], r: number, c: number, shine = c === lime ? 0.45 : 0.7, n = 28) {
      const curve = new T.CatmullRomCurve3(line.map(vec));
      return solid(p, new T.TubeGeometry(curve, n, r, 10), c, 0, 0, 0, shine);
    },
    ball(p: Part, r: number, c: number, [x, y, z]: V, shine = 0.6) {
      return solid(p, new T.SphereGeometry(r, 18, 12), c, x, y, z, shine);
    },
  };
}

// A serving board with soft corners, lying flat with its top at y.
function slab({ solid }: Kit, parent: Part, w: number, h: number, c: number, y: number, hole?: V) {
  const r = 0.26,
    plank = new T.Shape();
  for (const [x, z, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]])
    plank.absarc(x * (w - r), z * (h - r), r, (a * PI) / 2, ((a + 1) * PI) / 2, false);
  if (hole) {
    const hang = new T.Path();
    hang.absarc(...(hole as [number, number, number]), 0, tau, true);
    plank.holes.push(hang);
  }
  const board = solid(
    parent,
    new T.ExtrudeGeometry(plank, { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 14 }),
    c,
    0,
    y - 0.08,
    0,
    0.3,
  );
  board.rotation.x = -PI / 2;
  return board;
}

const commute: Build = (kit) => {
  const { solid, box, disc } = kit;
  const { rod, tube, ball } = shapes(kit);
  // An inner group, so the bicycle can lean along its own length.
  const root = add(kit.root, new T.Group());
  const green = 0x1c6249,
    steel = 0xcfd6d2,
    rubber = 0x2b332f;
  const R = 0.73,
    rear: V = [-1.13, -0.37, 0],
    front: V = [1.13, -0.37, 0],
    crank: V = [-0.21, -0.5, 0],
    crown: V = [0.763, 0.45, 0];
  const lean = 0.314;

  // Everything that steers hangs from the head tube axis, but is drawn in
  // the same coordinates as the frame.
  const head = add(root, new T.Group(), ...crown);
  head.rotation.z = lean;
  const steer = add(add(head, new T.Group()), new T.Group());
  steer.rotation.z = -lean;
  steer.position
    .set(-crown[0], -crown[1], 0)
    .applyAxisAngle(new T.Vector3(0, 0, 1), -lean);

  rod(root, [-0.53, 0.55, 0], crank, 0.042, lime);
  rod(root, [-0.5, 0.45, 0], [0.7, 0.66, 0], 0.04, lime);
  rod(root, crank, [0.75, 0.5, 0], 0.048, lime);
  rod(root, [0.768, 0.44, 0], [0.676, 0.735, 0], 0.056, lime);
  disc(root, 0.068, 0.17, lime, ...crank, 0.45);
  for (const s of [-1, 1]) {
    const drop: V = [rear[0], rear[1], 0.1 * s];
    tube(root, [[-0.26, -0.5, 0.045 * s], [-0.6, -0.46, 0.09 * s], drop], 0.022, lime);
    tube(root, [[-0.49, 0.44, 0.035 * s], [-0.72, 0.15, 0.085 * s], drop], 0.019, lime);
    disc(root, 0.045, 0.03, steel, ...drop);
    // Fork blades keep the small forward rake of a town bicycle.
    tube(
      steer,
      [[0.763, 0.44, 0.03 * s], [0.79, 0.37, 0.085 * s], [0.96, -0.12, 0.09 * s], [1.13, -0.37, 0.085 * s]],
      0.024,
      lime,
    );
    disc(steer, 0.036, 0.03, steel, 1.13, -0.37, 0.1 * s);
    rod(root, [-1.13, -0.34, 0.12 * s], [-1.5, 0.5, 0.12 * s], 0.011, steel);
    rod(root, [-1.13, -0.34, 0.12 * s], [-1.05, 0.5, 0.12 * s], 0.011, steel);
    tube(root, [[-0.55, 0.42, 0.03 * s], [-0.7, 0.5, 0.12 * s], [-1.2, 0.5, 0.12 * s], [-1.72, 0.5, 0.12 * s]], 0.014, steel);
  }
  for (let i = 0; i < 5; i++)
    rod(root, [-1.72 + i * 0.23, 0.5, -0.12], [-1.72 + i * 0.23, 0.5, 0.12], 0.011, steel);

  const guard = (a0: number, a1: number) =>
    skin(
      (a, v) => {
        const r = 0.8 - 0.035 * v * v;
        return [r * cos(a), r * sin(a), 0.075 * v];
      },
      40,
      6,
      [a0, a1, -1, 1],
    );
  solid(root, guard(0.8, 3.65), lime, ...rear);
  solid(steer, guard(0.45, 3.75), lime, ...front);

  // Saddle, post and rails.
  rod(root, [-0.52, 0.52, 0], [-0.615, 0.83, 0], 0.028, steel);
  disc(root, 0.05, 0.12, steel, -0.522, 0.53, 0);
  solid(
    root,
    skin(
      (u, a) => {
        const t = (1 - cos(u * PI)) / 2;
        const w = (0.045 + 0.13 * ramp(0.35, 0.9, t)) * sqrt(max(0, sin(u * PI))) ** 0.7;
        const y = sin(a);
        return [
          -0.33 - 0.58 * t,
          0.895 + 0.035 * t * t + (y > 0 ? 0.045 : 0.06) * y * sin(u * PI) ** 0.4,
          w * cos(a),
        ];
      },
      26,
      20,
      [0, 1, 0, tau],
    ),
    green,
    0,
    0,
    0,
    0.45,
  );
  for (const s of [-1, 1])
    tube(root, [[-0.42, 0.86, 0], [-0.55, 0.825, 0.05 * s], [-0.7, 0.825, 0.05 * s], [-0.8, 0.87, 0.07 * s]], 0.01, steel);

  // Quill stem, swept bars, grips, levers, bell and lamp.
  rod(steer, [0.68, 0.72, 0], [0.625, 0.9, 0], 0.026, steel);
  tube(steer, [[0.63, 0.88, 0], [0.63, 0.93, 0], [0.74, 0.96, 0]], 0.026, steel);
  tube(
    steer,
    [[0.28, 0.95, -0.6], [0.5, 0.98, -0.57], [0.7, 0.98, -0.34], [0.745, 0.96, 0], [0.7, 0.98, 0.34], [0.5, 0.98, 0.57], [0.28, 0.95, 0.6]],
    0.022,
    steel,
    0.7,
    60,
  );
  for (const s of [-1, 1]) {
    rod(steer, [0.24, 0.945, 0.605 * s], [0.46, 0.976, 0.582 * s], 0.036, green, 0.45);
    ball(steer, 0.037, green, [0.24, 0.945, 0.605 * s], 0.45);
    tube(steer, [[0.6, 0.97, 0.5 * s], [0.62, 0.92, 0.55 * s], [0.44, 0.9, 0.6 * s], [0.32, 0.88, 0.61 * s]], 0.011, steel);
  }
  ball(steer, 0.052, steel, [0.72, 1.01, 0.24], 0.7);
  const lamp = disc(steer, 0.085, 0.13, green, 0.93, 0.62, 0, 0.45);
  lamp.rotation.set(0, 0, PI / 2);
  rod(steer, [0.76, 0.5, 0], [0.9, 0.58, 0], 0.014, steel);
  disc(steer, 0.07, 0.02, pearl, 1.0, 0.62, 0, 0.8).rotation.set(0, 0, PI / 2);

  // One pannier, on the kerb side, with a lime strap.
  box(root, 0.6, 0.62, 0.2, 0.06, green, -1.24, 0.14, -0.245);
  box(root, 0.63, 0.16, 0.24, 0.05, green, -1.24, 0.42, -0.245);
  for (const x of [-1.4, -1.08]) box(root, 0.05, 0.5, 0.02, 0.008, lime, x, 0.24, -0.366);
  box(root, 0.045, 0.09, 0.13, 0.02, 0xe2503c, -1.75, 0.42, 0, 0.7);

  const wheels = [rear, front].map((at, i) => {
    const wheel = add(i ? steer : root, new T.Group(), ...at);
    solid(wheel, new T.TorusGeometry(R - 0.045, 0.045, 14, 84), rubber, 0, 0, 0, 0.35);
    solid(wheel, new T.TorusGeometry(R - 0.1, 0.024, 8, 84), steel, 0, 0, 0, 0.7);
    disc(wheel, 0.04, 0.17, steel);
    for (let k = 0; k < 28; k++) {
      const a = (k * tau) / 28,
        b = a + (k % 4 < 2 ? 0.75 : -0.75),
        s = k % 2 ? 0.06 : -0.06;
      if (k < 2) disc(wheel, 0.062, 0.012, steel, 0, 0, s);
      rod(wheel, [0.055 * cos(b), 0.055 * sin(b), s], [0.62 * cos(a), 0.62 * sin(a), 0], 0.0055, steel);
    }
    box(wheel, 0.05, 0.15, 0.025, 0.01, lime, 0.44, 0.02);
    if (!i)
      for (let k = 0; k < 4; k++) disc(wheel, 0.1 - k * 0.013, 0.01, steel, 0, 0, 0.064 + k * 0.012);
    return wheel;
  });

  const gear = add(root, new T.Group(), ...crank);
  solid(gear, new T.TorusGeometry(0.19, 0.014, 8, 60), steel, 0, 0, 0.1, 0.7);
  for (let k = 0; k < 5; k++) {
    const a = (k * tau) / 5 + 0.3;
    rod(gear, [0, 0, 0.1], [0.185 * cos(a), 0.185 * sin(a), 0.1], 0.016, steel);
  }
  for (let k = 0; k < 36; k++) {
    const a = (k * tau) / 36;
    disc(gear, 0.011, 0.014, steel, 0.207 * cos(a), 0.207 * sin(a), 0.1);
  }
  const pedals = [-1, 1].map((s) => {
    rod(gear, [0, 0, 0.13 * s], [0.355 * s, 0, 0.145 * s], 0.026, steel, 0.7, 0.02);
    disc(gear, 0.036, 0.05, steel, 0, 0, 0.13 * s);
    const pedal = add(gear, new T.Group(), 0.355 * s, 0, 0.235 * s);
    box(pedal, 0.19, 0.05, 0.14, 0.016, green);
    return pedal;
  });
  for (const [y0, y1] of [[-0.27, -0.295], [-0.47, -0.705]])
    rod(root, [-1.13, y0, 0.1], [-0.21, y1, 0.1], 0.011, steel);
  pack(root, steer, gear, ...wheels, ...pedals);
  root.scale.setScalar(1.08);

  return (p, x, y, act) => {
    const roll = -p * 3 - act * tau * 2;
    root.rotation.x = -0.17 * act;
    kit.root.rotation.set(0.12 + 0.16 * y, -0.5 + 0.35 * x + 0.5 * p, 0.03 + 0.05 * p);
    root.position.y = 0.04;
    wheels.forEach((w) => (w.rotation.z = roll));
    gear.rotation.z = roll / 2 - 0.45;
    pedals.forEach((f) => (f.rotation.z = -gear.rotation.z));
    head.children[0].rotation.y = 0.24 - 0.34 * act + 0.1 * p;
  };
};

const bakery: Build = (kit) => {
  const { root, solid } = kit;
  const crust = 0xa9571f,
    golden = 0xe9ad5c,
    honey = 0xc48a48,
    flour = 0xeedcba,
    crumb = 0xfce6c6;
  const L = 1.42;
  // One surface in length and angle. The long score opens as a band of it.
  const mid = (x: number) => PI / 2 - 0.27 + 0.1 * sin(1.7 * x);
  const gape = (x: number) => 0.27 * sqrt(max(0, 1 - (x / 1.16) ** 2));
  const loaf = (x: number, a: number, lift = 1): V => {
    const r = max(0, 1 - abs(x / L) ** 2.5) ** 0.47;
    const w = gape(x),
      d = w ? (a - mid(x)) / w : 9;
    const rough =
      1 +
      0.016 * sin(4.3 * x + 2 * a) +
      0.011 * sin(9.1 * x - 3 * a + 1) +
      0.005 * sin(23 * x + 11 * a) * sin(17 * a - 13 * x);
    const inside = abs(d) < 1 ? 1 - d * d : 0;
    const k = r * lift * (rough - 0.075 * inside + 0.012 * inside * sin(31 * x + 4 * d));
    const s = sin(a);
    return [x, k * (s > 0 ? 0.86 * s : -0.36 * abs(s) ** 0.75), k * 0.87 * cos(a)];
  };
  const stretch = (f: (x: number, v: number) => V) => (t: number, v: number) =>
    f(L * sin(t), v);
  // The baked lip along the back of the score.
  const ear = (x: number, v: number): V => {
    const a = mid(x) + gape(x),
      [, y, z] = loaf(x, a);
    const reach = 0.13 * sqrt(max(0, 1 - (x / 1.1) ** 2)) * (1 + 0.12 * sin(7 * x + 1));
    const along = (reach * (1 - cos(v * tau))) / 2,
      thick = 0.045 * sin(v * tau) * (1 - 0.75 * (along / max(reach, 1e-4)));
    const [dy, dz] = [sin(a + 0.3), cos(a + 0.3)];
    return [x, y - 0.03 + dy * along + dz * thick, z + dz * along - dy * thick];
  };
  // An open crumb: each cut has its own uneven holes, none touching.
  function pores(cut: number) {
    const made: { ring: T.Vector2[]; x: number; y: number; s: number }[] = [];
    for (let i = cut * 1000; i < cut * 1000 + 420 && made.length < 64; i++) {
      const a = hash(i) * tau,
        far = 0.92 * sqrt(hash(i + 0.3)),
        s = 0.016 + 0.078 * hash(i + 0.6) ** 3.2;
      const [, y, z] = loaf(L * sin(cuts[cut]), a);
      const [px, py] = [-z * far, y * far];
      if (s * 1.4 > (1 - far) * 0.4) continue;
      if (made.some((q) => Math.hypot(q.x - px, q.y - py) < (q.s + s) * 1.36)) continue;
      const turn = hash(i + 0.9) * PI;
      const ring = Array.from({ length: 10 }, (_, k) => {
        const b = (k * tau) / 10,
          [e, f] = [s * 1.3 * cos(b), s * (0.75 + 0.2 * sin(b * 2 + i)) * sin(b)];
        return new T.Vector2(px + e * cos(turn) - f * sin(turn), py + e * sin(turn) + f * cos(turn));
      });
      made.push({ ring, x: px, y: py, s });
    }
    return made.map((q) => new T.Path(q.ring));
  }
  const cuts = [-PI / 2, -0.77, -0.47, -0.2, PI / 2];
  const pieces = cuts.slice(1).map((t1, i) => {
    const t0 = cuts[i];
    // Slices tip about the foot of their left face.
    const foot = i ? L * sin(t0) : 0;
    const piece = add(root, new T.Group(), foot, -0.36);
    const place = (g: T.BufferGeometry, c: number, x = 0, shine = 0.22) =>
      solid(piece, g, c, x - foot, 0.36, 0, shine);
    const n = i % 3 ? 10 : i ? 48 : 18;
    place(
      skin(
        stretch((x, v) => {
          const w = gape(x);
          return loaf(x, mid(x) + w + v * (tau - 2 * w));
        }),
        n,
        48,
        // A sliver of overlap, so no crumb shows through a closed cut.
        [t0, i < 3 ? t1 + 0.006 : t1, 0, 1],
      ),
      crust,
    );
    const reach = (edge: number) => Math.asin(edge / L);
    const clip = (edge: number): [number, number] => [max(t0, -reach(edge)), min(t1, reach(edge))];
    const [a, b] = clip(1.159);
    place(skin(stretch((x, v) => loaf(x, mid(x) + v * gape(x))), n, 12, [a, b, -1, 1]), golden);
    const [c, d] = clip(1.099);
    // Golden where it tore, dark where the oven caught it.
    place(skin(stretch(ear), n, 7, [c, d, 0, 0.5]), crust);
    place(skin(stretch(ear), n, 7, [c, d, 0.5, 1]), golden);
    [0.9, 0.72, 0.54, 0.36, 0.18, 0.02, 1.9, 2.08, 2.26, 2.44, 2.62, 2.8, 2.98, 3.14].forEach((line, k) => {
      const long = 1.16 - 0.16 * hash(k);
      const [e, f] = clip(long);
      place(
        skin(
          stretch((x, v) => {
            const w = 0.034 * sqrt(max(0, 1 - (x / long) ** 2)) * (1 + 0.4 * sin(5 * x + k * 2) + 0.25 * sin(17 * x + k * 5));
            return loaf(x, line + 0.13 * sin(1.7 * x) * (k < 6 ? 0.5 : -0.3) + v * w, 1.006);
          }),
          n,
          2,
          [e, f, -1, 1],
        ),
        flour,
        0,
        0.05,
      );
    });
    for (const [x, side] of [[L * sin(t0), -1], [L * sin(t1), 1]]) {
      if (abs(x) > 1.41) continue;
      const rim = Array.from({ length: 48 }, (_, k) => {
        const [, y, z] = loaf(x, (k * tau) / 48);
        return new T.Vector2(-z, y);
      });
      const shape = new T.Shape(rim.map((q) => q.clone().multiplyScalar(0.965)));
      const base = shape.clone();
      shape.holes = pores(side > 0 ? i + 1 : i);
      const depth = 0.045;
      const face = place(
        new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }),
        crumb,
        side > 0 ? x - depth : x,
        0.06,
      );
      face.rotation.y = PI / 2;
      place(new T.ShapeGeometry(base), honey, x - side * (depth - 0.004)).rotation.y = PI / 2;
      place(
        skin(
          (v, k) => {
            const [, y, z] = loaf(x, v);
            return [x, y * k, z * k];
          },
          48,
          1,
          [0, tau, 0.955, 0.986],
        ),
        crust,
      );
    }
    return piece;
  });

  slab(kit, root, 1.78, 0.98, 0x8a5a38, -0.36, [1.5, 0.7, 0.085]);
  pack(root, ...pieces);

  return (p, x, y, act) => {
    root.position.y = -0.16;
    root.rotation.set(0.36 + 0.17 * y + 0.06 * p, 0.56 + 0.3 * x + 0.5 * p, -0.03);
    const part = max(act, 0.35 * p * p);
    [-0.34, -0.26, -0.03, 0.22].forEach((to, i) => {
      pieces[i].position.x = (i ? L * sin(cuts[i]) : 0) + to * part;
      pieces[i].rotation.z = [0, 0.3, 0.17, 0][i] * part;
    });
  };
};

const mailchimp: Build = (kit) => {
  const { root, solid } = kit;
  const wood = [0xd9a566, 0xc58a4c, 0xe6bd85];
  const W = 0.45,
    H = 0.268,
    D = 1.36,
    layers = 9;
  const block = () => {
    const g = new T.Group();
    kit.box(g, W - 0.012, H - 0.008, D, 0.028, pearl);
    return (g.children[0] as T.Mesh).geometry;
  };
  // Growth rings on both ends and a little figure along the sides.
  const figure = add(new T.Group(), new T.Group());
  for (const end of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const ring = solid(
        figure,
        new T.RingGeometry(0.075 + k * 0.05, 0.082 + k * 0.05, 14, 1, PI * 0.2, PI * 0.6),
        0x8f5a2c,
        0.03,
        -0.13,
        end * (D / 2 + 0.002),
        0.2,
      );
      if (end < 0) ring.rotation.y = PI;
    }
  for (const side of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const line = solid(
        figure,
        skin(
          (t, v) => [
            side * (W / 2 - 0.0035),
            -0.06 + k * 0.055 + 0.012 * sin(3 * t + k * 2 + side) + 0.003 * v,
            t * D * 0.42,
          ],
          14,
          1,
          [-1 + 0.3 * hash(k), 1 - 0.4 * hash(k + 5), -1, 1],
        ),
        0x8f5a2c,
        0,
        0,
        0,
        0.2,
      );
      line.name = "grain";
    }
  pack(figure);
  const grain = figure.children[0] as T.Mesh<T.BufferGeometry, T.Material>;

  // Two gaps lower down paid for the two blocks on top.
  const gone = new Set(["2:2", "6:0", "7:1"]);
  const blocks: { layer: number; slot: number; tone: number }[] = [];
  let pick = { layer: 4, slot: 1, tone: 3 };
  for (let layer = 0; layer <= layers; layer++)
    for (let slot = 0; slot < 3; slot++) {
      if (gone.has(layer + ":" + slot) || (layer === layers && slot === 1)) continue;
      const one = { layer, slot, tone: Math.floor(hash(layer * 3 + slot) * 3) };
      if (layer === 4 && slot === 2) pick = { ...one, tone: 3 };
      else blocks.push(one);
    }
  const sets = wood.map((c, tone) => {
    const mine = blocks.filter((b) => b.tone === tone);
    const paint = solid(new T.Group(), new T.BufferGeometry(), c, 0, 0, 0, 0.3).material;
    return { mine, mesh: add(root, new T.InstancedMesh(block(), paint, mine.length)) };
  });
  const lines = add(root, new T.InstancedMesh(grain.geometry, grain.material, blocks.length));
  const bright = solid(root, block(), 0xffc61a, 0, 0, 0, 0.5);
  for (const m of root.children) m.frustumCulled = false;

  const tilt = new T.Matrix4(),
    spot = new T.Matrix4(),
    turn = new T.Matrix4();
  // Each layer leans a touch more than the one below it, about its own seat.
  function seat({ layer, slot }: { layer: number; slot: number }, act: number, out = 0) {
    const n = layer * 3 + slot,
      high = max(0, layer - 4);
    const sway = 0.03 * act * high;
    tilt.makeRotationZ(sway);
    tilt.setPosition(-0.5 * sway * high * H, (layer - layers / 2) * H, 0);
    turn.makeRotationY((layer % 2 ? PI / 2 : 0) + 0.05 * (hash(n + 40) - 0.5) + 0.016 * act * high);
    spot.makeTranslation((slot - 1) * W, 0, 0.07 * (hash(n + 80) - 0.5) + out);
    return tilt.multiply(turn).multiply(spot);
  }
  return (p, x, y, act) => {
    root.rotation.set(0.2 + 0.18 * y, -0.62 + 0.4 * x + 0.6 * p, 0.02);
    let n = 0;
    sets.forEach(({ mine, mesh }) => {
      mine.forEach((b, i) => {
        const m = seat(b, act);
        mesh.setMatrixAt(i, m);
        lines.setMatrixAt(n++, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    lines.instanceMatrix.needsUpdate = true;
    seat(pick, 0, 0.16 + 0.95 * act + 0.1 * p * p).decompose(bright.position, bright.quaternion, bright.scale);
  };
};

const flock: Build = (kit) => {
  const { root, solid, box, disc } = kit;
  const { rod, tube, ball } = shapes(kit);
  const blue = 0x3f7fe0,
    yellow = 0xf6cf4b,
    cream = 0xe9dcc0,
    moss = 0x2f7355,
    bark = 0x7a5238;

  // A small garden bird: spine points hold x, y and the radius there.
  const spine = new T.CatmullRomCurve3(
    (
      [
        [-0.47, 0.03, 0],
        [-0.38, 0.01, 0.1],
        [-0.17, -0.03, 0.225],
        [0.06, 0.01, 0.262],
        [0.2, 0.14, 0.212],
        [0.31, 0.25, 0.2],
        [0.43, 0.28, 0.13],
        [0.49, 0.275, 0],
      ] as V[]
    ).map(vec),
  );
  const feather = (t: number, a: number): V => {
    const c = spine.getPoint(min(1, max(0, t)));
    const lean = 0.75 * ramp(0.25, 0.6, t);
    const r = max(0, c.z);
    return [c.x - r * cos(a) * sin(lean), c.y + r * cos(a) * cos(lean), r * sin(a)];
  };
  function bird(x: number, y: number, z: number, scale: number, legs: boolean) {
    const body = add(root, new T.Group(), x, y, z);
    body.scale.setScalar(scale);
    const patch = (c: number, t0: number, t1: number, a0: number, a1: number, shine = 0.3) =>
      solid(body, skin(feather, 18, 14, [t0, t1, a0, a1]), c, 0, 0, 0, shine);
    patch(blue, 0, 0.6, -1.75, 1.75);
    patch(yellow, 0, 0.6, 1.75, tau - 1.75);
    patch(blue, 0.6, 1, -0.92, 0.92);
    patch(yellow, 0.6, 1, 2.35, tau - 2.35);
    for (const s of [-1, 1]) {
      patch(ink, 0.6, 1, s * 0.92, s * 1.1);
      patch(cream, 0.6, 1, s * 1.1, s * 2.35);
      const eye = feather(0.8, s * 1.12);
      ball(body, 0.03, ink, [eye[0], eye[1], eye[2] * 0.98], 0.3);
      if (legs) {
        rod(body, [0, -0.22, 0.08 * s], [0.03, -0.42, 0.08 * s], 0.012, ink, 0.3);
        for (const k of [-1, 0, 1]) rod(body, [0.03, -0.42, 0.08 * s], [0.12, -0.43, (0.08 + 0.04 * k) * s], 0.009, ink, 0.3);
      }
    }
    rod(body, [0.46, 0.275, 0], [0.61, 0.255, 0], 0.042, ink, 0.3, 0.003);
    const tail = box(body, 0.44, 0.03, 0.15, 0.012, blue, -0.6, 0.1, 0, 0.3);
    tail.rotation.z = -0.3;
    const wings = [-1, 1].map((s) => {
      const wing = add(body, new T.Group(), 0.12, 0.12, 0.19 * s);
      for (let k = 0; k < 3; k++)
        solid(
          wing,
          skin(
            (t, a) => {
              const w = sin(t * PI) ** 0.62 * (0.135 - 0.028 * k);
              return [
                0.05 - (0.62 - 0.13 * k) * t,
                -0.05 - 0.05 * t - 0.015 * k + w * cos(a),
                s * (0.055 + 0.016 * k + 0.02 * sin(a) - 0.17 * t * t - 0.5 * (w * cos(a)) ** 2),
              ];
            },
            16,
            10,
            [0, 1, 0, tau],
          ),
          k === 1 ? cream : blue,
          0,
          0,
          0,
          0.3,
        );
      return wing;
    });
    pack(body, ...wings);
    return { body, wings };
  }

  // The box: a pentagon front with a real hole, plated the way a tit box is.
  const W = 0.66,
    low = -1.12,
    eave = 0.28,
    peak = 0.76,
    depth = 0.56;
  const gable = (hole: boolean) => {
    const s = new T.Shape();
    s.moveTo(-W, low);
    s.lineTo(W, low);
    s.lineTo(W, eave);
    s.lineTo(0, peak);
    s.lineTo(-W, eave);
    s.lineTo(-W, low);
    if (hole) {
      const h = new T.Path();
      h.absarc(0, 0.02, 0.27, 0, tau, true);
      s.holes.push(h);
    }
    return new T.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40 });
  };
  solid(root, gable(true), cream, 0, 0, depth - 0.08, 0.3);
  solid(root, gable(false), cream, 0, 0, -depth, 0.3);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const slat = box(root, 0.06, 0.38, depth * 2 - 0.1, 0.02, cream, s * (W - 0.012), low + 0.18 + k * 0.345, 0, 0.3);
      slat.rotation.z = s * 0.07;
    }
    const roof = box(root, 1.04, 0.075, depth * 2 + 0.36, 0.03, moss, s * 0.415, 0.545, 0.03, 0.4);
    roof.rotation.z = -s * Math.atan2(peak - eave, W);
    for (const y of [low + 0.12, low + 0.62]) disc(root, 0.025, 0.02, moss, s * 0.54, y, depth + 0.012, 0.4);
  }
  rod(root, [0, 0.835, -depth - 0.15], [0, 0.835, depth + 0.21], 0.05, moss, 0.4);
  box(root, W * 2 + 0.06, 0.08, depth * 2 + 0.06, 0.02, cream, 0, low - 0.02, 0, 0.3);
  solid(root, new T.TorusGeometry(0.29, 0.028, 12, 60), gold, 0, 0.02, depth + 0.018, 0.7);
  for (let k = 0; k < 4; k++) disc(root, 0.018, 0.02, gold, 0.36 * cos(k * PI / 2 + PI / 4), 0.02 + 0.36 * sin(k * PI / 2 + PI / 4), depth + 0.012);
  box(root, 1.24, 0.02, 1.0, 0.008, ink, 0, low + 0.06, 0, 0.1);
  box(root, 1.2, 1.35, 0.02, 0.008, ink, 0, low + 0.7, -depth + 0.12, 0.1);
  for (const s of [-1, 1]) box(root, 0.02, 1.35, 0.98, 0.008, ink, s * 0.595, low + 0.7, 0, 0.1);
  // Hanging batten and the living branch it is fixed to.
  box(root, 0.24, 2.15, 0.07, 0.025, bark, 0, -0.2, -depth - 0.05, 0.25);
  const limb: V[] = [
    [-1.62, -0.98, -0.72],
    [-0.8, -0.72, -0.76],
    [0, -0.55, -0.72],
    [0.85, -0.28, -0.7],
    [1.7, 0.2, -0.55],
  ];
  tube(root, limb, 0.075, bark, 0.25, 40);
  ball(root, 0.075, bark, limb[0], 0.25);
  const sprigs: [V, V, V][] = [
    [[0.9, -0.26, -0.7], [1.15, 0.12, -0.55], [1.2, 0.52, -0.45]],
    [[1.2, -0.12, -0.65], [1.55, -0.3, -0.45], [1.8, -0.36, -0.25]],
    [[1.6, 0.13, -0.58], [1.78, 0.35, -0.5], [1.86, 0.62, -0.45]],
    [[-1.0, -0.78, -0.75], [-1.25, -0.5, -0.6], [-1.42, -0.18, -0.55]],
    [[-1.4, -0.92, -0.73], [-1.65, -0.72, -0.6], [-1.86, -0.62, -0.5]],
  ];
  sprigs.forEach((s) => tube(root, s, 0.026, bark, 0.25, 10));
  pack(root);
  const leaf = solid(
    root,
    skin(
      (t, v) => {
        const w = 0.13 * sin(t * PI) ** 0.75 * (1 - 0.3 * t);
        return [t * 0.42, 0.07 * sin(t * PI) + 0.35 * abs(v) * w, v * w];
      },
      10,
      6,
      [0, 1, -1, 1],
    ),
    0x63a867,
    0,
    0,
    0,
    0.35,
  );
  root.remove(leaf);
  const leaves = add(root, new T.InstancedMesh(leaf.geometry, leaf.material, sprigs.length * 5));
  const dummy = new T.Object3D();
  sprigs.forEach((s, i) => {
    const curve = new T.CatmullRomCurve3(s.map(vec));
    for (let k = 0; k < 5; k++) {
      const n = i * 5 + k,
        t = min(1, 0.34 + k * 0.165);
      dummy.position.copy(curve.getPoint(t));
      const way = curve.getTangent(t);
      const turn = k === 4 ? 0 : (k % 2 ? 1 : -1) * (0.8 + 0.3 * hash(n));
      dummy.rotation.set(1.15 + 0.8 * (hash(n + 9) - 0.5), 0, Math.atan2(way.y, way.x) + turn, "ZYX");
      dummy.scale.setScalar(0.8 + 0.45 * hash(n + 20));
      dummy.updateMatrix();
      leaves.setMatrixAt(n, dummy.matrix);
    }
  });

  const along = new T.Vector3(1, 0, 0),
    swing = new T.Quaternion();
  const watch = bird(0, 1.24, 0.12, 0.86, true),
    shy = bird(0, -0.09, 0.2, 0.72, false);
  return (p, x, y, act) => {
    root.rotation.set(0.13 + 0.16 * y, -0.42 + 0.4 * x + 0.5 * p, 0);
    root.position.y = -0.18;
    // The one indoors leans out; the one on the ridge turns and opens its wings.
    shy.body.position.z = 0.27 + 0.46 * act;
    shy.body.rotation.set(0, -PI / 2 + 0.25 * sin(act * PI), 0.1 * act);
    watch.body.rotation.set(0, -0.35 - 0.75 * act + 0.2 * p, -0.16 * act);
    watch.body.position.y = 1.24 + 0.1 * sin(act * PI);
    // Folded wings lie along the flank. Opening swings the tip out, lays
    // the blade flat, then lifts it.
    watch.wings.forEach((w, k) => {
      const s = k ? 1 : -1,
        lift = act * (0.55 + 0.6 * sin(act * tau * 3));
      w.quaternion
        .setFromAxisAngle(along, -s * lift)
        .multiply(swing.setFromAxisAngle(up, s * 1.35 * act))
        .multiply(swing.setFromAxisAngle(along, -s * 1.25 * act));
      w.scale.setScalar(1 + 0.35 * act);
    });
  };
};

const nandos: Build = (kit) => {
  const { root, solid } = kit;
  const { rod, tube, ball } = shapes(kit);
  const red = 0xcf2412,
    leafy = 0x2f8a52,
    paper = 0xf0e4ca,
    floor = -1.02;
  const lathe = (p: Part, line: number[][], c: number, y = 0, shine = 0.6, n = 64) =>
    solid(
      p,
      new T.LatheGeometry(
        line.map(([r, h]) => new T.Vector2(r, h)),
        n,
      ),
      c,
      0,
      y,
      0,
      shine,
    );
  const round = (line: number[][], n = 70) =>
    new T.CatmullRomCurve3(line.map(([r, h]) => new T.Vector3(r, h, 0)), false, "centripetal")
      .getPoints(n)
      .map((v) => [max(0, v.x), v.y]);

  slab(kit, root, 1.62, 0.84, 0x7d4a2c, floor);

  const bottle = add(root, new T.Group());
  lathe(
    bottle,
    round([
      [0, 0.04],
      [0.27, 0.02],
      [0.36, 0.035],
      [0.4, 0.09],
      [0.4, 0.3],
      [0.4, 0.8],
      [0.4, 1.12],
      [0.375, 1.25],
      [0.27, 1.4],
      [0.165, 1.53],
      [0.135, 1.66],
      [0.13, 1.8],
      [0.13, 1.9],
    ]),
    red,
    0,
    0.6,
  );
  lathe(bottle, round([[0.13, 1.72], [0.17, 1.73], [0.17, 1.78], [0.13, 1.79]], 14), pearl, 0, 0.8);
  lathe(bottle, [[0.135, 1.9], [0.135, 1.935], [0.09, 1.935], [0.09, 1.8]], pearl, 0, 0.8);

  // Paper and print are strips of the bottle wall, a hair apart.
  const wrap = (f: (u: number, v: number) => [number, number], r: number, c: number, nu = 12, nv = 2, area = [0, 1, 0, 1]) =>
    solid(
      bottle,
      skin(
        (u, v) => {
          const [a, h] = f(u, v);
          return [r * sin(a + 0.3), h, r * cos(a + 0.3)];
        },
        nu,
        nv,
        area,
      ),
      c,
      0,
      0,
      0,
      0.12,
    );
  const strip = (a: number, h: number, w: number, t: number, c: number, r = 0.411) =>
    wrap((u, v) => [a + u * w, h + v * t], r, c, 10, 1, [-0.5, 0.5, -0.5, 0.5]);
  wrap((u, v) => [u, v], 0.406, paper, 72, 1, [0, tau, 0.24, 1.06]);
  for (const h of [0.29, 1.01]) wrap((u, v) => [u, h + v], 0.411, leafy, 72, 1, [0, tau, -0.017, 0.017]);
  // Front: a chilli and a heat scale. Back: three ticked survey rows.
  wrap(
    (t, v) => {
      const w = 0.092 * (1 - t) ** 0.6 * min(1, 0.45 + 5 * t);
      return [-0.42 + 0.98 * t + 0.1 * v * w, 0.8 - 0.25 * t * t * 1.1 + 0.1 * t + v * w];
    },
    0.412,
    red,
    32,
    4,
    [0, 1, -1, 1],
  );
  wrap((t, v) => [-0.43 - 0.2 * t, 0.8 + 0.09 * t * t + v * (0.05 - 0.03 * t)], 0.413, leafy, 8, 2, [0, 1, -1, 1]);
  for (let k = 0; k < 5; k++)
    wrap(
      (a, q) => [(k - 2) * 0.24 + q * 0.085 * cos(a), 0.44 + q * 0.034 * sin(a)],
      0.412,
      k < 3 ? red : 0xcdbd9b,
      20,
      1,
      [0, tau, 0.001, 1],
    );
  for (let k = 0; k < 3; k++) {
    const h = 0.84 - k * 0.19;
    strip(PI - 0.5, h, 0.25, 0.1, leafy);
    strip(PI - 0.5, h, 0.19, 0.076, paper, 0.4125);
    if (k !== 1) strip(PI - 0.5, h, 0.12, 0.048, red, 0.414);
    strip(PI + 0.22, h + 0.022, 0.86 - 0.18 * k, 0.026, 0x8d7a5c);
    strip(PI + 0.1, h - 0.026, 0.62 + 0.1 * k, 0.018, 0xcdbd9b);
  }

  const cap = add(root, new T.Group());
  lathe(
    cap,
    [[0, 0.3], [0.13, 0.3], [0.152, 0.292], [0.16, 0.27], [0.17, 0.02], [0.17, 0], [0.145, 0], [0.145, 0.2], [0, 0.2]],
    leafy,
    0,
    0.55,
    48,
  );
  for (let k = 0; k < 20; k++) {
    const a = (k * tau) / 20;
    rod(cap, [0.17 * cos(a), 0.025, 0.17 * sin(a)], [0.162 * cos(a), 0.255, 0.162 * sin(a)], 0.014, leafy, 0.55);
  }

  // The dish, and two whole chillies.
  const dish = add(root, new T.Group(), 1.0, floor);
  lathe(
    dish,
    round([[0, 0.02], [0.24, 0.02], [0.27, 0], [0.3, 0.03], [0.44, 0.14], [0.53, 0.27], [0.515, 0.3], [0.48, 0.27], [0.4, 0.16], [0.24, 0.075], [0, 0.065]]),
    paper,
    0,
    0.6,
  );
  const pool = lathe(dish, [[0, 0.018], [0.34, 0.016], [0.4, 0.006], [0.41, -0.01]], red, 0.15, 0.6, 48);
  function chilli(x: number, z: number, turn: number, size: number) {
    const pod = add(root, new T.Group(), x, floor + 0.115 * size, z);
    pod.scale.setScalar(size);
    pod.rotation.y = turn;
    const line = new T.CatmullRomCurve3([vec([-0.5, 0.02, 0]), vec([-0.2, 0.02, 0.06]), vec([0.2, 0, 0.02]), vec([0.55, -0.03, -0.13]), vec([0.78, 0.03, -0.32])]);
    solid(
      pod,
      skin(
        (t, a) => {
          const c = line.getPoint(t),
            way = line.getTangent(t);
          const r = 0.125 * min(1, sqrt(t * 9)) * (1 - t ** 1.9) ** 0.8 * (1 + 0.05 * sin(3 * a + 5 * t) * (1 - t));
          return [c.x - way.z * r * cos(a), c.y + r * sin(a), c.z + way.x * r * cos(a)];
        },
        40,
        20,
        [0, 1, 0, tau],
      ),
      red,
      0,
      0,
      0,
      0.6,
    );
    const calyx = ball(pod, 0.1, leafy, [-0.49, 0.02, 0], 0.4);
    calyx.scale.x = 0.55;
    tube(pod, [[-0.5, 0.02, 0], [-0.62, 0.04, -0.01], [-0.74, 0.12, -0.05]], 0.028, leafy, 0.4, 12);
    pack(pod);
  }
  chilli(0.12, 0.55, 0.16, 0.85);
  chilli(-0.2, -0.56, 3.0, 0.72);

  const pour = add(root, new T.Group());
  solid(
    pour,
    skin(
      (t, a) => {
        const r = 0.035 + 0.05 * (1 - t) ** 3 + 0.02 * t ** 8;
        return [r * cos(a), -t, r * sin(a)];
      },
      24,
      14,
      [0, 1, 0, tau],
    ),
    red,
    0,
    0,
    0,
    0.75,
  );
  pack(root, bottle, cap, dish);
  const pond = dish.children.find((m) => m instanceof T.Mesh && m.material === pool.material)!;

  return (p, x, y, act) => {
    root.rotation.set(0.24 + 0.16 * y, -0.34 + 0.4 * x + 0.5 * p, 0.02);
    const off = ramp(0, 0.4, act),
      tip = ramp(0.25, 0.92, act),
      flow = ramp(0.8, 1, act);
    bottle.rotation.z = -1.86 * tip - 0.05 * sin(p * PI);
    bottle.position.set(-0.62 - 0.26 * tip, floor + 1.93 * tip + 0.25 * sin(tip * PI), 0);
    cap.position.set(-0.62 - 0.72 * off, floor + 1.8 * (1 - off) + 0.3 * sin(off * PI), 0.42 * off);
    // The mouth of the tipped bottle, where the ribbon starts.
    pour.position.set(bottle.position.x + 1.88 * sin(1.86 * tip), bottle.position.y + 1.88 * cos(1.86 * tip), 0);
    pour.visible = flow > 0.01;
    pour.scale.y = max(0.01, flow * (pour.position.y - floor - 0.15));
    pond.scale.set(0.75 + 0.25 * flow, 1, 0.75 + 0.25 * flow);
  };
};

const peaky: Build = (kit) => {
  const { root, solid } = kit;
  const { ball } = shapes(kit);
  const slate = 0x565a61,
    smoke = 0x72757a,
    thread = 0xc4c1b6,
    lining = 0x7c2f38,
    leather = 0x8a5a36;
  const cap = add(root, new T.Group());
  // Eight panels swell from the button, roll over the edge and tuck into
  // the band. x points to the front, which carries the slouch.
  const line = new T.CatmullRomCurve3([
    vec([0, 0.62, 0]),
    vec([0.45, 0.605, 0]),
    vec([0.9, 0.5, 0]),
    vec([1.2, 0.26, 0]),
    vec([1.19, 0.02, 0]),
    vec([1.0, -0.13, 0]),
  ]);
  const crown = (a: number, v: number, inset = 0): V => {
    const q = line.getPoint(min(1, max(0, v)));
    const panel = (((a * 8) / tau) % 1 + 1) % 1;
    const swell = 0.045 * (1 - abs(2 * panel - 1) ** 5) * sin(PI * min(1, max(0, v))) ** 0.7;
    const fold = 0.014 * sin(5 * a + 9 * v) * sin(PI * v) + 0.01 * sin(11 * a - 6 * v) * v;
    const r = q.x * (1 + 0.6 * (swell - 0.03) + fold) - inset;
    const slouch = 1 - v ** 4;
    const x = r * cos(a);
    return [
      x * 1.04 + 0.16 * slouch * q.x,
      q.y + 0.6 * swell - inset + slouch * (-0.17 * x - 0.05 * x * x + 0.05),
      r * 0.9 * sin(a),
    ];
  };
  for (let k = 0; k < 8; k++)
    solid(
      cap,
      skin(crown, 14, 34, [(k * tau) / 8, ((k + 1) * tau) / 8, 0, 1]),
      k % 2 ? slate : smoke,
      0,
      0,
      0,
      0.12,
    );
  solid(
    cap,
    skin(
      (a, v) => {
        const q = line.getPoint(v);
        const x = q.x * 0.9 * cos(a),
          slouch = 1 - v ** 4;
        return [x + 0.14 * slouch * q.x, q.y - 0.07 * (1 - v) - 0.17 * x * slouch, q.x * 0.8 * sin(a)];
      },
      48,
      14,
      [0, tau, 0, 0.78],
    ),
    lining,
    0,
    0,
    0,
    0.5,
  );

  // The stiff peak is one closed crescent, rooted in the band all along.
  const brow = 1.42;
  const reach = (a: number) => 0.86 * max(0, cos((a / brow) * (PI / 2)));
  const peak = (a: number, s: number, lift = 0): V => {
    const far = s * reach(a);
    return [
      1.03 * cos(a) + far * (0.72 + 0.2 * cos(a)),
      -0.19 - 0.3 * far - 0.32 * far * sin(a) ** 2 + 0.1 * far * far + lift,
      (0.89 + 0.36 * far) * sin(a),
    ];
  };
  solid(
    cap,
    skin((a, v) => peak(a, (1 - cos(v)) / 2, 0.034 * sin(v)), 54, 20, [-brow, brow, 0, tau]),
    slate,
    0,
    0,
    0,
    0.12,
  );
  // The band, its leather lining, and the button.
  const ring = (r: number, y0: number, y1: number, c: number, shine: number) =>
    solid(cap, skin((a, v) => [1.04 * r * cos(a), v, 0.9 * r * sin(a)], 72, 2, [0, tau, y0, y1]), c, 0, 0, 0, shine);
  ring(1.0, -0.24, -0.08, smoke, 0.12);
  ring(0.965, -0.24, 0.08, leather, 0.3);
  const [bx, by] = crown(0, 0);
  const button = ball(cap, 0.1, slate, [bx, by + 0.02, 0], 0.12);
  button.scale.y = 0.5;

  // Herringbone: short flecks of pale thread, turning at every column.
  const at: number[] = [],
    normal: number[] = [];
  function weave(f: (a: number, v: number) => V, a: number, v: number, lean: number, size: number) {
    const e = 1e-3,
      p = vec(f(a, v));
    const du = vec(f(a + e, v)).sub(p).normalize(),
      dv = vec(f(a, v + e)).sub(p);
    dv.addScaledVector(du, -dv.dot(du)).normalize();
    const n = du.clone().cross(dv);
    const along = du.clone().multiplyScalar(cos(lean)).addScaledVector(dv, sin(lean));
    const across = n.clone().cross(along);
    p.addScaledVector(n, 0.006);
    const corner = (i: number, j: number) =>
      p.clone().addScaledVector(along, i * size).addScaledVector(across, j * 0.0065).toArray();
    const [c0, c1, c2, c3] = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    at.push(...c0, ...c1, ...c2, ...c0, ...c2, ...c3);
    for (let i = 0; i < 6; i++) normal.push(n.x, n.y, n.z);
  }
  for (let k = 0; k < 8; k++)
    for (let row = 0; row < 32; row++) {
      const v = 0.07 + (row * 0.88) / 32,
        wide = (line.getPoint(v).x * tau) / 8,
        n = max(1, Math.floor((wide - 0.06) / 0.085));
      for (let c = 0; c < n; c++)
        weave(crown, ((k + 0.5) / 8) * tau + ((c - (n - 1) / 2) * 0.085 * tau) / 8 / wide, v, c % 2 ? 0.8 : -0.8, 0.036);
    }
  for (let row = 0; row < 14; row++)
    for (let c = -11; c <= 11; c++) {
      const a = c * 0.092,
        t = (0.05 + row * 0.056) / reach(a);
      if (t < 0.93) weave((q, d) => peak(q, d, 0.068 * sqrt(max(0, d * (1 - d)))), a, t, c % 2 ? 0.8 : -0.8, 0.034);
    }
  const tweed = new T.BufferGeometry();
  tweed.setAttribute("position", new T.Float32BufferAttribute(at, 3));
  tweed.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  solid(cap, tweed, thread, 0, 0, 0, 0.05);
  pack(cap);

  return (p, x, y, act) => {
    root.rotation.set(0.34 + 0.17 * y - 0.06 * act, -0.68 + 0.4 * x + 0.55 * p, 0.02);
    root.scale.setScalar(1.12);
    cap.position.set(-0.22 - 0.1 * act, -0.12 + 0.16 * act, 0);
    cap.rotation.z = 0.04 + 0.62 * act;
    cap.rotation.x = -0.12 * act;
  };
};

export const campaigns: Record<string, Build> = {
  "first-commute": commute,
  bakery,
  mailchimp,
  flock,
  nandos,
  peaky,
};
