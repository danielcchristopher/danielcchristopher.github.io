import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { add, batch, gold, ink, mint, pearl, tau } from "./object-kit";
import type { Build, Kit, Part } from "./object-kit";

const { sin, cos, PI, min, max, hypot } = Math;
type Triple = [number, number, number];

// Figures from lib/cases.ts, app/dissertation and app/service-mix.
const responses = 139;
const validationError = [4.42, 6.18, 10.52];
const meanBill = [17.17, 20.8];
const meanPerDiner = [7.32, 8.11];
const dependants = 5; // Delivery, Status, Reviews, Promotion, Scan, joined to Location.

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const f = min(1, max(0, t));
  return f * f * (3 - 2 * f);
};
const hash = (i: number) => (sin(i * 127.1 + 3.7) * 43758.5453) % 1;

// Sized so that no corner leaves the frame at any turn.
function frame(root: Part, scale: number, y: number) {
  root.scale.setScalar(scale);
  root.position.y = y;
}
// A turned part. Points are radius and height, from the bottom upwards.
const turned = (points: number[][], segments = 56) =>
  new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    segments,
  );
const puck = (r: number, h: number, b: number, segments = 40) =>
  turned(
    [
      [0, 0],
      [r - b, 0],
      [r, b],
      [r, h - b],
      [r - b, h],
      [0, h],
    ],
    segments,
  );
function rod(
  kit: Kit,
  parent: Part,
  a: Triple,
  b: Triple,
  r: number,
  c: number,
  shine = 0.8,
) {
  const from = new T.Vector3(...a),
    to = new T.Vector3(...b);
  const mesh = kit.solid(
    parent,
    new T.CylinderGeometry(r, r, from.distanceTo(to), 14),
    c,
    ...from.clone().add(to).multiplyScalar(0.5).toArray(),
    shine,
  );
  mesh.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    to.sub(from).normalize(),
  );
  return mesh;
}
// Boxes are not indexed and turned parts are, so level them before batching.
function fuse(...groups: Part[]) {
  for (const group of groups) {
    for (const m of group.children) {
      if (!(m instanceof T.Mesh)) continue;
      m.updateMatrix();
      if (m.geometry.index) m.geometry = m.geometry.toNonIndexed();
      m.geometry.applyMatrix4(m.matrix);
      m.position.set(0, 0, 0);
      m.quaternion.identity();
      m.scale.setScalar(1);
    }
    batch(group);
  }
}
// Draws a whole part n times and returns the setter for one copy.
const seat = new T.Object3D();
function repeat(parent: Part, n: number, part: Part) {
  fuse(part);
  const copies = part.children.map((m) => {
    const { geometry, material } = m as T.Mesh<T.BufferGeometry, T.Material>;
    const copy = add(parent, new T.InstancedMesh(geometry, material, n));
    // Copies move, so a cached bounding sphere would cull them wrongly.
    copy.frustumCulled = false;
    return copy;
  });
  return (i: number, at: Triple, turn: Triple = [0, 0, 0], s = 1, sy = s) => {
    seat.position.set(...at);
    seat.rotation.set(...turn);
    seat.scale.set(s, sy, s);
    seat.updateMatrix();
    for (const copy of copies) {
      copy.setMatrixAt(i, seat.matrix);
      copy.instanceMatrix.needsUpdate = true;
    }
  };
}

const trust: Build = (kit) => {
  const { root, solid, box } = kit;
  frame(root, 0.94, 0.3);
  const spheres = [0x8f7bf2, gold, mint];
  const gap = 1.24,
    r = 0.7,
    y0 = 0.34;
  spheres.forEach((c, i) =>
    solid(root, new T.SphereGeometry(0.4, 48, 28), c, (i - 1) * gap, y0, 0, 0.72),
  );
  // One strand passes over, under and over the spheres, then returns the other way.
  const half = [
    [gap + r, 0, 0],
    [gap, r, 0.42],
    [gap / 2, 0, 0.3],
    [0, -r, 0.42],
    [-gap / 2, 0, 0.3],
    [-gap, r, 0.42],
  ];
  const path = new T.CatmullRomCurve3(
    [1, -1].flatMap((s) =>
      half.map(([x, y, z]) => new T.Vector3(s * x, s * y, s * z)),
    ),
    true,
  );
  // Two laps with a single half twist per lap close into one continuous strand.
  const forward = new T.Vector3(0, 0, 1);
  const laid = new T.CatmullRomCurve3(
    Array.from({ length: 240 }, (_, i) => {
      const u = (i / 120) % 1,
        a = (i / 120) * PI;
      const side = path.getTangentAt(u).cross(forward).normalize();
      return path
        .getPointAt(u)
        .addScaledVector(side, 0.092 * cos(a))
        .addScaledVector(forward, 0.092 * sin(a));
    }),
    true,
  );
  laid.arcLengthDivisions = 1200;
  const strand = laid.getSpacedPoints(responses);

  // Columns of ten make the beads easy to count. The last column holds nine.
  const pitch = 0.196,
    floor = -1.12;
  const well = (i: number): Triple => [
    (Math.floor(i / 10) - 6.5) * pitch,
    floor,
    ((i % 10) - 4.5) * pitch,
  ];
  const tray = add(root, new T.Group());
  box(tray, 3.02, 0.12, 2.24, 0.055, ink, 0, floor - 0.1);
  for (const s of [-1, 1]) {
    box(tray, 3.1, 0.17, 0.07, 0.03, pearl, 0, floor - 0.05, 1.12 * s);
    box(tray, 0.07, 0.17, 2.31, 0.03, pearl, 1.515 * s, floor - 0.05);
    for (const z of [-0.85, 0.85])
      solid(tray, puck(0.1, 0.07, 0.015, 24), pearl, 1.2 * s, floor - 0.22, z);
  }
  fuse(tray);
  const dish = new T.Group();
  solid(dish, new T.RingGeometry(0.052, 0.074, 16), 0x6d7086, 0, 0, 0).rotation.x =
    -PI / 2;
  const dishes = repeat(root, responses, dish);
  const bead = new T.Group();
  solid(bead, new T.SphereGeometry(0.071, 12, 8), pearl, 0, 0, 0, 0.62);
  const beads = repeat(root, responses, bead);
  for (let i = 0; i < responses; i++) {
    const [x, y, z] = well(i);
    dishes(i, [x, y - 0.036, z]);
  }
  return (p, x, y, act) => {
    for (let i = 0; i < responses; i++) {
      const f = smooth(act * 1.7 - 0.7 * (i / responses));
      const [a, b, c] = well(i),
        q = strand[i];
      beads(i, [
        mix(q.x, a, f),
        mix(q.y + y0, b + 0.03, f),
        mix(q.z, c, f) + 0.35 * sin(f * PI) * (q.z < 0 ? -1 : 1),
      ]);
    }
    root.rotation.set(0.33 + 0.16 * y, -0.42 + 0.35 * x + 0.55 * p, 0.04 * p);
  };
};

const loan: Build = (kit) => {
  const { root, solid, box, disc, hoop } = kit;
  frame(root, 1.06, 0.09);
  const brass = 0xdfa347,
    arm = 1.27,
    pivot = 0.93,
    drop = 1.2;
  const stand = add(root, new T.Group());
  solid(
    stand,
    turned([
      [0, -1.4],
      [0.8, -1.4],
      [0.84, -1.36],
      [0.84, -1.27],
      [0.8, -1.23],
      [0.3, -1.19],
      [0, -1.19],
    ]),
    ink,
    0,
    0,
    0,
    0.5,
  );
  hoop(stand, 0.835, 0.026, brass, 0, -1.315).rotation.x = PI / 2;
  solid(
    stand,
    turned([
      [0.25, -1.21],
      [0.25, -1.15],
      [0.17, -1.09],
      [0.1, -0.98],
      [0.075, -0.82],
      [0.13, -0.76],
      [0.13, -0.71],
      [0.07, -0.64],
      [0.06, 0.35],
      [0.1, 0.42],
      [0.1, 0.47],
      [0.06, 0.53],
      [0.07, 0.66],
      [0.12, 0.7],
      [0.12, 0.74],
      [0, 0.74],
    ]),
    brass,
    0,
    0,
    0,
    0.92,
  );
  // A fork carries the beam, with a ticked arc behind the pointer on each face.
  for (const s of [-1, 1]) {
    box(stand, 0.11, 0.3, 0.035, 0.016, brass, 0, 0.8, 0.105 * s, 0.92);
    const boss = solid(stand, puck(0.115, 0.045, 0.014, 36), brass, 0, pivot, 0.09 * s, 0.92);
    boss.rotation.x = (s * PI) / 2;
    const dial = new T.Shape();
    dial.absarc(0, 0, 0.56, -PI / 2 - 0.44, -PI / 2 + 0.44, false);
    dial.absarc(0, 0, 0.45, -PI / 2 + 0.44, -PI / 2 - 0.44, true);
    solid(
      stand,
      new T.ExtrudeGeometry(dial, {
        depth: 0.012,
        bevelSize: 0.008,
        bevelThickness: 0.006,
        bevelSegments: 2,
        curveSegments: 28,
      }),
      pearl,
      0,
      pivot,
      0.125 * s - 0.006,
    );
    for (let k = -4; k <= 4; k++) {
      const a = k * 0.095;
      box(
        stand,
        0.011,
        k % 4 ? 0.035 : 0.065,
        0.012,
        0.004,
        ink,
        0.505 * sin(a),
        pivot - 0.505 * cos(a),
        0.137 * s,
      ).rotation.z = a;
    }
  }
  const beam = add(root, new T.Group(), 0, pivot);
  const outline = new T.Shape();
  outline.moveTo(-arm - 0.07, -0.02);
  outline.bezierCurveTo(-0.8, -0.03, -0.45, -0.06, 0, -0.1);
  outline.bezierCurveTo(0.45, -0.06, 0.8, -0.03, arm + 0.07, -0.02);
  outline.lineTo(arm + 0.07, 0.035);
  outline.bezierCurveTo(0.8, 0.05, 0.4, 0.09, 0, 0.15);
  outline.bezierCurveTo(-0.4, 0.09, -0.8, 0.05, -arm - 0.07, 0.035);
  solid(
    beam,
    new T.ExtrudeGeometry(outline, {
      depth: 0.05,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 3,
      curveSegments: 18,
    }),
    brass,
    0,
    0,
    -0.025,
    0.92,
  );
  disc(beam, 0.05, 0.34, pearl);
  solid(beam, new T.SphereGeometry(0.075, 28, 18), brass, 0, 0.22, 0, 0.92);
  rod(kit, beam, [0, 0.1, 0], [0, 0.2, 0], 0.03, brass, 0.92);
  for (const s of [-1, 1])
    rod(kit, beam, [0, 0, 0.155 * s], [0, -0.54, 0.155 * s], 0.011, 0xe0553d, 0.5);
  for (const s of [-1, 1]) {
    hoop(beam, 0.05, 0.014, brass, arm * s, -0.03);
    solid(beam, new T.SphereGeometry(0.052, 24, 16), brass, (arm + 0.09) * s, 0.008, 0, 0.92);
  }

  // The open side of the three stays faces forward so money can be added.
  const pans = [-1, 1].map(() => {
    const pan = add(root, new T.Group());
    solid(
      pan,
      turned([
        [0, -0.13],
        [0.26, -0.12],
        [0.46, -0.075],
        [0.57, 0.005],
        [0.59, 0.03],
        [0.56, 0.03],
        [0.45, -0.045],
        [0.26, -0.085],
        [0, -0.092],
      ]),
      brass,
      0,
      -drop,
      0,
      0.92,
    );
    for (let k = 0; k < 3; k++) {
      const a = PI * 1.5 + (k * tau) / 3;
      const rim: Triple = [0.565 * cos(a), -drop + 0.02, 0.565 * sin(a)];
      rod(kit, pan, [0, -0.13, 0], rim, 0.011, brass, 0.92);
      solid(pan, new T.SphereGeometry(0.03, 12, 10), brass, ...rim, 0.92);
    }
    hoop(pan, 0.035, 0.012, brass, 0, -0.1).rotation.y = PI / 2;
    return pan;
  });
  const [owed, earned] = pans;
  const rest = -drop - 0.085,
    thick = 0.105;
  const note = (parent: Part, y: number, turn: number) => {
    const bundle = add(parent, new T.Group(), 0, y);
    box(bundle, 0.56, thick - 0.012, 0.29, 0.018, mint);
    box(bundle, 0.12, thick - 0.004, 0.298, 0.012, pearl);
    bundle.rotation.y = turn;
    fuse(bundle);
    return bundle;
  };
  // Two bundles and the coins ride in their pans, so they join the pan geometry.
  for (const [i, turn] of [0.1, -0.13].entries()) {
    const bundle = note(owed, 0, 0);
    owed.remove(bundle);
    for (const m of [...bundle.children]) {
      owed.add(m);
      m.position.set(0, rest + thick * (i + 0.5), 0);
      m.rotation.y = turn;
    }
  }
  [
    [-0.17, -0.1, 5],
    [0.17, -0.12, 4],
    [0.01, 0.18, 3],
  ].forEach(([cx, cz, n], k) => {
    for (let i = 0; i < n; i++)
      solid(
        earned,
        puck(0.158, 0.047, 0.01, 32),
        0xd9dce6,
        cx + 0.008 * hash(i + k * 9),
        rest + 0.004 + i * 0.049,
        cz + 0.008 * hash(i + k * 5 + 40),
        0.8,
      );
  });
  fuse(stand, beam, ...pans);
  const extra = [0.06, -0.1, 0.12].map((turn, i) =>
    note(root, -1.2 + thick * (i + 0.5), turn),
  );
  return (p, x, y, act) => {
    const tip = 0.2 * smooth(act * 1.25 - 0.25) + 0.05 * p;
    beam.rotation.z = tip;
    pans.forEach((pan, i) => {
      const s = i ? 1 : -1;
      pan.position.set(s * arm * cos(tip), pivot - 0.02 + s * arm * sin(tip), 0);
    });
    extra.forEach((bundle, i) => {
      // The top bundle leaves the plinth first and lands first.
      const f = smooth(act * 1.9 - 0.45 * (2 - i));
      bundle.position.set(
        mix(0, owed.position.x, f),
        mix(
          -1.2 + thick * (i + 0.5),
          owed.position.y + rest + thick * (4.5 - i),
          f,
        ) +
          0.3 * sin(f * PI),
        mix(0.52, 0, f) + 0.25 * sin(f * PI),
      );
    });
    root.rotation.set(0.2 + 0.16 * y, -0.46 + 0.35 * x + 0.5 * p, 0);
  };
};

const sql: Build = (kit) => {
  const { root, solid, box } = kit;
    const blue = 0x3a62f0,
    w = 1.05,
    h = 0.8;
  const table = (plate: number, head: number, cell: number) => {
    const part = new T.Group();
    box(part, w - 0.01, h - 0.01, 0.2, 0.028, plate);
    const key = (
      c: number,
      kw: number,
      kh: number,
      kx: number,
      ky: number,
      z = 0.11,
      shine = 0.45,
    ) =>
      solid(part, new RoundedBoxGeometry(kw, kh, 0.05, 1, 0.014), c, kx, ky, z, shine);
    key(head, w - 0.1, 0.13, 0, 0.27);
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++)
        key(
          col ? cell : gold,
          col ? 0.33 : 0.21,
          0.125,
          [-0.37, -0.075, 0.31][col],
          0.095 - row * 0.165,
        );
    // The back has a plain panel, two rails and the socket where the joins meet.
    key(head, w - 0.16, 0.06, 0, 0.26, -0.105);
    key(head, w - 0.16, 0.06, 0, -0.26, -0.105);
    solid(part, puck(0.1, 0.05, 0.012, 28), gold, 0, 0, -0.085).rotation.x = -PI / 2;
    return part;
  };
  const location = add(root, table(blue, pearl, 0xb7c6ff));
  fuse(location);
  const others = repeat(root, dependants, table(pearl, blue, 0xb7c6ff));
  const link = new T.Group();
  solid(link, new T.CylinderGeometry(0.026, 0.026, 1, 14), gold, 0, 0, 0, 0.8);
  const links = repeat(root, dependants, link);
  const ball = new T.Group();
  solid(ball, new T.SphereGeometry(0.058, 20, 14), gold, 0, 0, 0, 0.8);
  const balls = repeat(root, dependants * 2, ball);
  // At rest the six tables sit three by two as one sheet, Location top centre.
  const sheet = [
    [-1, 0.5],
    [1, 0.5],
    [-1, -0.5],
    [0, -0.5],
    [1, -0.5],
  ].map(([x, y]) => [x * w, y * h]);
  const star = [
    [-0.95, 1.0],
    [0.95, 1.0],
    [-1.52, -0.18],
    [0, -1.06],
    [1.52, -0.18],
  ];
  return (p, x, y, act) => {
    // The closed sheet is smaller than the open layout, so it can sit nearer.
    frame(root, mix(1.22, 1, act), -0.1 * act);
    const s = 1 - 0.12 * act;
    const cy = mix(h / 2, 0.02, act);
    location.position.set(0, cy, 0.2 * act);
    location.scale.setScalar(s);
    for (let i = 0; i < dependants; i++) {
      const tx = mix(sheet[i][0], star[i][0], act),
        ty = mix(sheet[i][1], star[i][1], act),
        tz = -0.12 * act;
      others(i, [tx, ty, tz], [-0.1 * ty * act, 0.12 * tx * act, 0], s);
      // Run each join between the facing edges of the two tables.
      const dx = tx,
        dy = ty - cy,
        edge = s * min(w / 2 / max(0.001, Math.abs(dx)), h / 2 / max(0.001, Math.abs(dy)));
      const near = min(0.5, edge),
        far = 1 - near,
        show = act > 0.02 ? 1 : 0;
      links(
        i,
        [dx / 2, cy + dy / 2, 0.02 * act],
        [0, 0, Math.atan2(dy, dx) - PI / 2],
        show,
        show * (far - near) * hypot(dx, dy),
      );
      balls(i * 2, [dx * near, cy + dy * near, 0.02 * act], [0, 0, 0], show);
      balls(i * 2 + 1, [dx * far, cy + dy * far, 0.02 * act], [0, 0, 0], show);
    }
    root.rotation.set(
      0.24 + 0.17 * y,
      -0.5 + 0.18 * act + 0.35 * x + 0.5 * p,
      0.05 - 0.05 * act,
    );
  };
};

const churn: Build = (kit) => {
  const { root, solid, box, hoop } = kit;
  frame(root, 0.85, 0.24);
  const point = 0.2, // height of one percentage point, and of one full plate
    foot = -1.16,
    steel = 0xc9ccd8;
  const deck = add(root, new T.Group());
  box(deck, 3.86, 0.16, 1.96, 0.06, 0x5b45c9, 0, foot - 0.18);
  box(deck, 3.7, 0.06, 1.8, 0.02, ink, 0, foot - 0.1, 0, 0.2);
  for (const s of [-1, 1]) {
    // Guide rails for the stack that steps forward.
    box(deck, 0.045, 0.03, 1.36, 0.012, steel, -1.24 + 0.2 * s, foot - 0.062, 0.02, 0.8);
    for (const z of [-0.72, 0.72])
      solid(deck, puck(0.13, 0.06, 0.015, 28), ink, 1.62 * s, foot - 0.31, z);
  }
  const stacks = validationError.map((value, i) => {
    const stack = add(root, new T.Group(), (i - 1) * 1.24, foot, -0.28);
    const best = value === min(...validationError);
    solid(stack, puck(0.44, 0.07, 0.015, 56), steel, 0, -0.07, 0, 0.8);
    // Every post is the same length, so only the plates carry the figure.
    solid(
      stack,
      turned(
        [
          [0.062, 0],
          [0.062, 2.3],
          [0.045, 2.34],
          [0, 2.35],
        ],
        28,
      ),
      steel,
      0,
      0,
      0,
      0.8,
    );
    for (let k = 0; k < value; k++) {
      const t = min(1, value - k) * point,
        b = min(0.032, t * 0.32),
        dip = min(0.045, t * 0.4);
      const plate = best ? 0xeefc8f : k % 2 ? 0x7461e0 : 0x8f7ff0;
      solid(
        stack,
        turned(
          [
            [0.15, 0],
            [0.54 - b, 0],
            [0.54, b],
            [0.54, t - b],
            [0.54 - b, t],
            [0.44, t],
            [0.415, t - dip],
            [0.21, t - dip],
            [0.195, t],
            [0.15, t],
          ],
          64,
        ),
        plate,
        0,
        k * point,
        0,
        0.5,
      );
      if (k + 1 >= value) hoop(stack, 0.13, 0.03, steel, 0, k * point + t - 0.03).rotation.x = PI / 2;
    }
    return stack;
  });
  fuse(deck, ...stacks);
  const winner = validationError.indexOf(min(...validationError));
  return (p, x, y, act) => {
    stacks[winner].position.z = -0.28 + 0.62 * act;
    root.rotation.set(0.27 + 0.17 * y, 0.42 + 0.3 * x + 0.5 * p, 0);
  };
};

const decisions: Build = (kit) => {
  const { root, solid, box, disc } = kit;
  frame(root, 0.88, 0.14);
  const red = 0xf0452c,
    wood = 0xd9a05c,
    glass = 0x1d3a44,
    w = 2.4,
    d = 1.5,
    h = 1.36,
    base = -1.14,
    mid = base + h / 2;
  const site = add(root, new T.Group());
  const shell = add(site, new T.Group());
  box(shell, 3.1, 0.14, 2.24, 0.06, 0x4b4e60, 0, base - 0.13);
  box(shell, w + 0.1, 0.08, d + 0.1, 0.03, pearl, 0, base - 0.04);
  for (const s of [-1, 1]) {
    const wx = (s * (w - 0.08)) / 2;
    box(shell, 0.08, h, d - 0.02, 0.025, pearl, wx, mid);
    for (const z of [-0.33, 0.33]) {
      box(shell, 0.11, 0.5, 0.42, 0.02, 0x4b4e60, wx, mid + 0.16, z);
      box(shell, 0.125, 0.4, 0.32, 0.012, glass, wx, mid + 0.16, z, 0.3);
      box(shell, 0.135, 0.4, 0.025, 0.008, 0x4b4e60, wx, mid + 0.16, z);
    }
    box(shell, 0.1, 0.1, d - 0.02, 0.02, red, wx, base + 0.07);
  }
  box(shell, w, h, 0.08, 0.025, pearl, 0, mid, -d / 2 + 0.04);
  // Rear service door, vent and downpipe.
  box(shell, 0.56, 0.98, 0.06, 0.02, 0x4b4e60, 0.55, base + 0.5, -d / 2 - 0.01);
  box(shell, 0.46, 0.88, 0.07, 0.02, red, 0.55, base + 0.46, -d / 2 - 0.02);
  disc(shell, 0.03, 0.06, wood, 0.39, base + 0.45, -d / 2 - 0.07);
  box(shell, 0.52, 0.34, 0.05, 0.02, 0x4b4e60, -0.5, mid + 0.22, -d / 2 - 0.01);
  for (let k = 0; k < 4; k++)
    box(shell, 0.44, 0.035, 0.05, 0.012, pearl, -0.5, mid + 0.11 + k * 0.075, -d / 2 - 0.03).rotation.x = 0.5;
  rod(kit, shell, [-1.08, base, -d / 2 - 0.05], [-1.08, base + h, -d / 2 - 0.05], 0.035, 0x4b4e60, 0.45);
  // Inside: counter, till, shelves and stock.
  box(shell, w - 0.18, 0.02, d - 0.18, 0.008, wood, 0, base + 0.012);
  box(shell, 1.15, 0.42, 0.3, 0.03, red, 0.35, base + 0.22, 0.12);
  box(shell, 1.25, 0.055, 0.38, 0.02, wood, 0.35, base + 0.455, 0.12);
  box(shell, 0.24, 0.13, 0.2, 0.025, 0x4b4e60, 0.62, base + 0.54, 0.1);
  box(shell, 0.2, 0.15, 0.025, 0.01, glass, 0.62, base + 0.67, 0.05).rotation.x = -0.25;
  for (let k = 0; k < 3; k++) {
    const y = base + 0.32 + k * 0.32;
    box(shell, 1.9, 0.04, 0.26, 0.012, wood, 0, y, -d / 2 + 0.21);
    for (let j = 0; j < 9; j++) {
      const tall = 0.12 + 0.07 * Math.abs(hash(j + k * 11));
      solid(
        shell,
        new RoundedBoxGeometry(0.13, tall, 0.14, 1, 0.02),
        [red, pearl, wood, mint][(j + k * 2) % 4],
        (j - 4) * 0.2,
        y + 0.02 + tall / 2,
        -d / 2 + 0.22,
      );
    }
  }
  // The roof, sign and awning lift away together.
  const roof = add(site, new T.Group());
  const top = base + h;
  box(roof, w + 0.08, 0.1, d + 0.08, 0.03, pearl, 0, top + 0.05);
  for (const s of [-1, 1]) {
    box(roof, w + 0.12, 0.17, 0.08, 0.025, 0x4b4e60, 0, top + 0.12, (s * (d + 0.04)) / 2);
    box(roof, 0.08, 0.17, d + 0.12, 0.025, 0x4b4e60, (s * (w + 0.04)) / 2, top + 0.12);
  }
  box(roof, 1.5, 0.3, 0.09, 0.03, red, 0, top + 0.24, d / 2 + 0.08);
  box(roof, 1.36, 0.18, 0.1, 0.02, pearl, 0, top + 0.24, d / 2 + 0.09);
  box(roof, 0.46, 0.2, 0.4, 0.03, pearl, -0.6, top + 0.2, -0.25);
  const fan = disc(roof, 0.14, 0.03, 0x4b4e60, -0.6, top + 0.31, -0.25, 0.45);
  fan.rotation.x = 0;
  solid(roof, puck(0.09, 0.16, 0.02, 28), 0x4b4e60, 0.55, top + 0.1, -0.35);
  const stripes = 10,
    sw = w / stripes;
  for (let k = 0; k < stripes; k++) {
    const c = k % 2 ? pearl : red,
      sx = (k - (stripes - 1) / 2) * sw;
    const cloth = box(roof, sw, 0.035, 0.52, 0.012, c, sx, top - 0.13, d / 2 + 0.26);
    cloth.rotation.x = 0.46;
    disc(roof, sw / 2, 0.035, c, sx, top - 0.25, d / 2 + 0.495, 0.45);
  }
  // Two hinged front modules: door on the left, window on the right.
  const fronts = [-1, 1].map((s) => {
    const front = add(site, new T.Group(), (s * w) / 2, 0, d / 2 - 0.04);
    const c = (-s * w) / 4,
      fw = w / 2;
    box(front, fw - 0.012, h - 0.01, 0.08, 0.025, pearl, c, mid);
    if (s < 0) {
      box(front, 0.68, 1.12, 0.1, 0.02, 0x4b4e60, c, base + 0.57);
      box(front, 0.58, 1.04, 0.115, 0.02, red, c, base + 0.54);
      box(front, 0.42, 0.62, 0.13, 0.015, glass, c, base + 0.68, 0, 0.3);
      for (const z of [-0.08, 0.08])
        rod(kit, front, [c + 0.24, base + 0.4, z], [c + 0.24, base + 0.62, z], 0.017, wood, 0.8);
      box(front, 0.78, 0.05, 0.24, 0.02, 0x4b4e60, c, base - 0.02, 0.14);
    } else {
      box(front, 0.98, 0.76, 0.1, 0.02, 0x4b4e60, c, base + 0.72);
      box(front, 0.88, 0.66, 0.12, 0.012, glass, c, base + 0.72, 0, 0.3);
      box(front, 0.03, 0.66, 0.135, 0.01, 0x4b4e60, c, base + 0.72);
      box(front, 0.88, 0.03, 0.135, 0.01, 0x4b4e60, c, base + 0.86);
      box(front, 0.94, 0.15, 0.16, 0.025, wood, c, base + 0.25, 0.1);
      for (let k = 0; k < 7; k++)
        solid(
          front,
          new T.SphereGeometry(0.075 + 0.015 * hash(k + 3), 14, 10),
          mint,
          c + (k - 3) * 0.125,
          base + 0.35 + 0.015 * hash(k),
          0.1,
        );
    }
    return front;
  });
  fuse(shell, roof, ...fronts);
  return (p, x, y, act) => {
    // Sliding back as the fronts swing out keeps the open shop centred.
    site.position.set(0, 0.1 - 0.12 * act, -0.38 * act);
    roof.position.y = 0.56 * smooth(act * 1.5);
    fronts.forEach(
      (front, i) => (front.rotation.y = (i ? 1 : -1) * 1.72 * smooth(act * 1.4 - 0.4)),
    );
    root.rotation.set(0.3 + 0.16 * y, -0.5 + 0.12 * act + 0.35 * x + 0.5 * p, 0);
  };
};

const powerbi: Build = (kit) => {
  const { root, solid, box, disc } = kit;
  frame(root, 0.94, 0.26);
  const yellow = 0xf0c02e,
    steel = 0xc9ccd8,
    kraft = 0xc4935c,
    rr = 0.082,
    axle = -0.36,
    bed = axle + rr;
  const body = add(root, new T.Group());
  for (const s of [-1, 1]) {
    box(body, 3.76, 0.24, 0.09, 0.03, yellow, 0, axle - 0.02, 0.6 * s);
    box(body, 3.6, 0.05, 0.05, 0.015, steel, 0, bed + 0.12, 0.62 * s, 0.8);
    for (const x of [-1.5, 0, 1.5]) box(body, 0.05, 0.16, 0.05, 0.012, ink, x, bed + 0.05, 0.62 * s);
    for (const x of [-1.42, 1.42]) {
      box(body, 0.12, 0.88, 0.1, 0.025, ink, x, -0.88, 0.56 * s);
      solid(body, puck(0.12, 0.05, 0.015, 24), steel, x, -1.37, 0.56 * s);
    }
    box(body, 2.84, 0.07, 0.06, 0.02, ink, 0, -1.08, 0.56 * s);
  }
  for (const x of [-1.42, 1.42]) box(body, 0.08, 0.08, 1.1, 0.02, ink, x, -1.08);
  // Drive unit slung underneath.
  box(body, 0.72, 0.32, 0.5, 0.05, ink, -0.35, -0.74);
  const motor = disc(body, 0.16, 0.36, yellow, 0.2, -0.74, 0, 0.5);
  motor.rotation.set(0, 0, PI / 2);
  for (let k = 0; k < 5; k++) box(body, 0.03, 0.26, 0.54, 0.01, steel, -0.6 + k * 0.125, -0.74);
  // A scanning arch that every parcel passes through.
  for (const s of [-1, 1]) {
    box(body, 0.2, 1.42, 0.1, 0.035, ink, -0.57, 0.26, 0.74 * s);
    box(body, 0.05, 0.9, 0.03, 0.012, mint, -0.57, 0.36, 0.685 * s);
    box(body, 0.12, 0.16, 0.2, 0.03, ink, -0.57, axle, 0.68 * s);
  }
  box(body, 0.24, 0.16, 1.58, 0.045, ink, -0.57, 1.0);
  box(body, 0.05, 0.03, 1.2, 0.012, mint, -0.57, 0.91);
  fuse(body);

  // Facets on the rollers catch the light as they turn.
  const count = 18,
    roller = new T.Group();
  const barrel = new T.CylinderGeometry(rr, rr, 1.1, 10).toNonIndexed();
  barrel.computeVertexNormals();
  solid(roller, barrel, steel, 0, 0, 0, 0.8).rotation.x = PI / 2;
  for (const s of [-1, 1]) {
    const cap = solid(roller, new T.CylinderGeometry(0.045, 0.045, 0.03, 6), ink, 0, 0, 0.655 * s);
    cap.rotation.x = PI / 2;
  }
  const rollers = repeat(root, count, roller);

  const parcels = [
    [-1.2, 0.96, 0.7, 0.78, 0.04],
    [-0.02, 0.7, 0.48, 0.66, -0.07],
    [0.85, 0.6, 0.8, 0.6, 0.05],
  ].map(([x, w, h, d, turn]) => {
    const parcel = add(root, new T.Group(), x, bed + h / 2);
    parcel.rotation.y = turn;
    box(parcel, w, h, d, 0.03, kraft, 0, 0, 0, 0.2);
    // Tape runs along the seam and folds down both ends.
    box(parcel, w + 0.012, 0.3 * h, 0.13, 0.008, 0xf0dfbd, 0, 0.36 * h, 0, 0.6);
    box(parcel, w * 0.99, 0.012, 0.13, 0.005, 0xf0dfbd, 0, h / 2 + 0.001, 0, 0.6);
    box(parcel, w - 0.06, 0.012, 0.012, 0.004, 0x8b6238, 0, h / 2, 0.075, 0.2);
    const lx = -w / 2 + 0.2,
      ly = -h / 2 + 0.17;
    box(parcel, 0.28, 0.2, 0.012, 0.005, pearl, lx, ly, d / 2 + 0.002);
    for (let k = 0; k < 6; k++)
      box(parcel, k % 2 ? 0.012 : 0.022, 0.1, 0.006, 0.002, ink, lx - 0.09 + k * 0.036, ly - 0.02, d / 2 + 0.009);
    fuse(parcel);
    return { parcel, x };
  });
  return (p, x, y, act) => {
    const travel = 0.72 * act + 0.1 * p;
    parcels.forEach(({ parcel, x }) => (parcel.position.x = x + travel));
    for (let i = 0; i < count; i++)
      rollers(i, [(i - (count - 1) / 2) * 0.206, axle, 0], [0, 0, -travel / rr]);
    root.rotation.set(0.34 + 0.16 * y, -0.52 + 0.35 * x + 0.5 * p, 0);
  };
};

const service: Build = (kit) => {
  const { root, solid, box, hoop } = kit;
  frame(root, 1.14, 0.18);
  const unit = 0.086, // height of 1.00 on the bill, and of one full coin
    top = -0.72,
    tray = top + 0.05;
  const table = add(root, new T.Group());
  solid(
    table,
    turned(
      [
        [0, top - 0.09],
        [1.5, top - 0.09],
        [1.56, top - 0.06],
        [1.56, top - 0.02],
        [1.53, top],
        [0, top],
      ],
      96,
    ),
    pearl,
    0,
    0,
    0,
    0.5,
  );
  hoop(table, 1.555, 0.022, gold, 0, top - 0.045).rotation.x = PI / 2;
  solid(
    table,
    turned([
      [0, -1.4],
      [0.7, -1.4],
      [0.72, -1.37],
      [0.68, -1.33],
      [0.2, -1.27],
      [0.1, -1.18],
      [0.09, -0.98],
      [0.3, -0.83],
      [0.3, -0.81],
      [0, -0.81],
    ]),
    ink,
    0,
    0,
    0,
    0.5,
  );
  box(table, 1.86, 0.05, 1.0, 0.024, ink, 0, top + 0.025);
  for (const s of [-1, 1]) {
    box(table, 1.92, 0.09, 0.05, 0.022, gold, 0, top + 0.045, 0.5 * s, 0.8);
    box(table, 0.05, 0.09, 1.04, 0.022, gold, 0.94 * s, top + 0.045, 0, 0.8);
  }
  // A coffee cup stands beside lunch and a glass of wine beside dinner.
  const cup = add(root, new T.Group(), -1.24, top, 0.12);
  solid(
    cup,
    turned([
      [0, 0],
      [0.13, 0],
      [0.24, 0.035],
      [0.235, 0.045],
      [0.13, 0.02],
      [0, 0.02],
    ]),
    mint,
    0,
    0,
    0,
  );
  solid(
    cup,
    turned([
      [0, 0.02],
      [0.075, 0.02],
      [0.085, 0.05],
      [0.13, 0.12],
      [0.14, 0.22],
      [0.125, 0.22],
      [0.12, 0.19],
      [0, 0.19],
    ]),
    mint,
    0,
    0,
    0,
  );
  solid(cup, new T.CircleGeometry(0.121, 32), 0x4a2a1c, 0, 0.193, 0)
    .rotation.x = -PI / 2;
  hoop(cup, 0.05, 0.014, mint, -0.165, 0.13);
  const glass = add(root, new T.Group(), 1.24, top, 0.12);
  solid(
    glass,
    turned([
      [0, 0],
      [0.15, 0],
      [0.15, 0.012],
      [0.03, 0.03],
      [0.014, 0.07],
      [0.014, 0.26],
      [0.05, 0.3],
    ]),
    0xdfe6f2,
    0,
    0,
    0,
    0.85,
  );
  solid(
    glass,
    turned([
      [0.05, 0.3],
      [0.12, 0.35],
      [0.155, 0.43],
      [0.155, 0.48],
      [0, 0.48],
    ]),
    0x8c1f38,
    0,
    0,
    0,
    0.7,
  );
  solid(
    glass,
    turned([
      [0.156, 0.48],
      [0.15, 0.56],
      [0.125, 0.65],
      [0.118, 0.65],
      [0.143, 0.56],
      [0.149, 0.48],
    ]),
    0xdfe6f2,
    0,
    0,
    0,
    0.85,
  );
  fuse(table, cup, glass);
  const stacks = [gold, 0xc8622c].map((c, k) => {
    const coin = new T.Group();
    solid(coin, puck(0.4, unit, 0.014, 40), c, 0, 0, 0, 0.7);
    const set = repeat(root, Math.ceil(max(meanBill[k], meanPerDiner[k])), coin);
    return (act: number) => {
      const height = mix(meanBill[k], meanPerDiner[k], act);
      for (let i = 0; i < Math.ceil(meanBill[k]); i++) {
        const t = min(1, max(0, height - i));
        set(
          i,
          [
            (k ? 0.46 : -0.46) + 0.012 * hash(i + k * 31),
            tray + i * unit,
            0.012 * hash(i + k * 17 + 60),
          ],
          [0, 0, 0],
          t > 0 ? 1 : 0,
          t,
        );
      }
    };
  });
  return (p, x, y, act) => {
    stacks.forEach((set) => set(act));
    root.rotation.set(0.3 + 0.16 * y, -0.4 + 0.35 * x + 0.5 * p, 0);
  };
};

export const research: Record<string, Build> = {
  trust,
  loan,
  sql,
  churn,
  decisions,
  powerbi,
  service,
};
