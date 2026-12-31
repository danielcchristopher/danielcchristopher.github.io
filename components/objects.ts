import * as T from "three";
import { deliveryRates } from "@/lib/olist-delivery-comparison";
import { add, batch, gold, ink, kit, mint, pearl, tau } from "./object-kit";
import type { Part, Pose } from "./object-kit";
import { campaigns } from "./objects-campaigns";
import { data } from "./objects-data";
import { keys } from "./objects-keys";
import { life } from "./objects-life";
import { research } from "./objects-research";

const { sin, cos, PI } = Math;
export function model(id: string) {
  const root = new T.Group();
  const tools = kit(root);
  const { solid, box, disc, hoop } = tools;
  const build = data[id] ?? campaigns[id] ?? research[id] ?? life[id] ?? keys[id];
  let pose: Pose;
  if (build) pose = build(tools);
  else if (id === "murmuration") {
    // A single folded sheet per bird. The two wing roots remain attached as they bank.
    const birds = [
      [0, 0, 0.2, 1],
      [-1.54, 0.89, -1, 0.44],
      [1.64, -0.69, -0.9, 0.39],
      [-1.88, -0.49, 0.12, 0.23],
      [1.55, 1.04, -1.5, 0.24],
    ].map(([x, y, z, s], i) => {
      const bird = add(root, new T.Group(), x, y, z);
      bird.scale.setScalar(s);
      const wings = [-1, 1].map((side) => {
        const wing = add(bird, new T.Group());
        wing.scale.y = side;
        const nose = [1.48, 0, 0],
          tail = [-1.36, 0, -0.05],
          fold = [-0.56, 0.21, 0.03],
          tip = [-1.44, 1.04, 0.42],
          back = [-0.82, 0.39, 0.13];
        function facet(a: number[], b: number[], c: number[], col: number) {
          const geo = new T.BufferGeometry();
          geo.setAttribute(
            "position",
            new T.Float32BufferAttribute([...a, ...b, ...c], 3),
          );
          geo.computeVertexNormals();
          solid(wing, geo, col, 0, 0, 0, 0.48);
        }
        facet(nose, fold, tail, 0x344892);
        facet(nose, back, fold, i === 0 ? 0x5880ff : 0x9fbbff);
        facet(nose, tip, back, i === 0 ? 0xbad5ff : pearl);
        facet(fold, back, tail, 0x173bce);
        facet(nose, [-1.19, 0.015, -0.38], tail, 0x2857fc);
        return wing;
      });
      return (p: number, act: number) => {
        bird.rotation.set(
          -0.64 + 0.31 * sin(p * PI + i),
          0.45 * sin(p * 2 + i),
          0.31 + 0.12 * i + 0.22 * p,
        );
        bird.position.x = x + p * (i % 2 ? -0.34 : 0.38);
        bird.position.y = y + 0.12 * sin(i + p * PI);
        wings.forEach(
          (wing) =>
            (wing.rotation.x =
              wing.scale.y *
              (0.22 + 0.51 * sin(p * 3.7 + i * 0.67 + act * tau * 2))),
        );
      };
    });
    pose = (p, x, y, act) => {
      birds.forEach((f) => f(p, act));
      root.rotation.set(
        0.22 * y,
        -0.27 + 0.38 * x - 0.48 * p,
        -0.12 + 0.18 * p,
      );
    };
  } else if (id === "route") {
    // Axles, hubs, mirrors and fluted aluminium cargo body.
    box(root, 3.58, 0.28, 1.25, 0.085, ink, 0, -0.47);
    const load = add(root, new T.Group(), -0.57, 0.32);
    box(load, 2.36, 1.52, 1.38, 0.085, mint);
    for (let i = 0; i < 23; i++)
      box(load, 0.035, 1.31, 1.4, 0.016, 0x4ed5b7, (i - 11) * 0.095);
    box(load, 2.35, 0.12, 1.41, 0.03, pearl, 0, -0.65);
    box(root, 1.18, 0.71, 1.36, 0.14, pearl, 1.23, -0.16);
    box(root, 0.95, 0.6, 1.28, 0.12, 0x122731, 1.18, 0.37, 0, 0.21);
    box(root, 0.07, 0.62, 1.29, 0.03, pearl, 1.54, 0.38);
    box(root, 0.99, 0.135, 1.32, 0.064, pearl, 1.16, 0.7);
    box(root, 0.12, 0.38, 1.38, 0.045, mint, 0.8, 0.36);
    box(root, 0.08, 0.17, 0.77, 0.03, ink, 1.815, -0.15);
    box(root, 0.14, 0.17, 1.35, 0.035, 0x32414c, 1.8, -0.43);
    const wheels: Part[] = [];
    for (const side of [-1, 1]) {
      box(root, 0.16, 0.17, 0.21, 0.045, gold, 1.78, -0.12, 0.52 * side);
      box(root, 0.16, 0.24, 0.1, 0.04, ink, 1.49, 0.37, 0.74 * side);
      box(root, 0.22, 0.048, 0.04, 0.012, ink, 0.93, 0.04, 0.68 * side);
      for (const x of [-1.22, -0.39, 1.23]) {
        const wheel = add(root, new T.Group(), x, -0.59, side * 0.61);
        wheels.push(wheel);
        disc(wheel, 0.36, 0.24, ink, 0, 0, 0, 0.1);
        hoop(wheel, 0.288, 0.075, 0x111112, 0, 0, side * 0.08);
        disc(wheel, 0.216, 0.06, pearl, 0, 0, 0.13 * side);
        disc(wheel, 0.084, 0.06, ink, 0, 0, 0.16 * side);
        for (let k = 0; k < 6; k++)
          disc(
            wheel,
            0.022,
            0.03,
            ink,
            0.146 * cos((k * tau) / 6),
            0.146 * sin((k * tau) / 6),
            0.155 * side,
          );
      }
    }
    batch(root);
    batch(load);
    wheels.forEach(batch);
    pose = (p, x, y, act) => {
      root.rotation.set(
        0.27 + y * 0.19 + 0.1 * p,
        -0.62 + 0.75 * p + 0.28 * x,
        -0.09 + 0.16 * p,
      );
      load.position.y = 0.32 + 0.3 * Math.min(1, Math.max(0, -p)) ** 2 + 0.28 * act;
      wheels.forEach((w) => (w.rotation.z = -p * 5 - act * tau * 2));
    };
  } else if (id === "spiegelruh") {
    const pink = 0xc88374,
      edge = 0xffc7ad;
    // The glass keeps a sky of its own, so it never turns black, and the ring of light around it follows the level.
    const sky = document.createElement("canvas");
    sky.width = sky.height = 256;
    const pen = sky.getContext("2d")!;
    const fade = pen.createLinearGradient(30, 0, 226, 256);
    fade.addColorStop(0, "#fffdfb");
    fade.addColorStop(0.42, "#cfc2cc");
    fade.addColorStop(0.5, "#f3ebef");
    fade.addColorStop(1, "#7d6c82");
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 256, 256);
    const reflection = new T.CanvasTexture(sky);
    reflection.colorSpace = T.SRGBColorSpace;
    const glass = new T.MeshPhysicalMaterial({ color: 0x5c5862, metalness: 1, roughness: 0.04, emissive: 0xffffff, emissiveMap: reflection });
    const ring = new T.MeshBasicMaterial({ toneMapped: false });
    const off = new T.Color(0x847a80),
      soft = new T.Color(0xffd49a),
      bright = new T.Color(0xfffaee);
    const hinge = add(root, new T.Group(), 0, -0.76, -0.76);
    for (const top of [0, 1]) {
      const half = add(hinge, new T.Group());
      half.name = top ? "lid" : "base";
      const body = add(half, new T.Group(), 0, 1.14, 0);
      disc(body, 1.16, 0.14, pink);
      hoop(body, 1.104, 0.07, edge);
      disc(body, 1.065, 0.035, 0x412326, 0, 0, 0.08);
      if (top) {
        add(body, new T.Mesh(new T.CircleGeometry(1.004, 96), glass), 0, 0, 0.126);
        add(body, new T.Mesh(new T.RingGeometry(0.88, 0.985, 96), ring), 0, 0, 0.132);
      } else disc(body, 1.004, 0.04, 0xaa7376, 0, 0, 0.106, 0.62);
      hoop(body, 1.018, 0.023, 0xffedd7, 0, 0, 0.125);
      if (!top) {
        half.rotation.x = PI / 2;
        body.rotation.y = PI;
      }
    }
    box(hinge, 0.62, 0.17, 0.22, 0.08, edge);
    pose = (p, x, y, act, _, light) => {
      glass.emissiveIntensity = 0.2 + 0.6 * light;
      ring.color.lerpColors(off, soft, Math.min(light * 5, 1)).lerp(bright, Math.min(Math.max(light - 0.2, 0) / 0.8, 1));
      root.rotation.set(0.34 + 0.16 * y, -0.46 + 0.35 * x + 0.48 * p, 0.13);
      hinge.children[0].rotation.x = PI / 2;
      const open = -0.27 + 0.99 * Math.max(-p, 0) ** 2 + 0.17 * y;
      hinge.children[1].rotation.x = open + (1.4 - open) * act;
    };
  } else if (id === "olist") {
    const peak = deliveryRates.indexOf(Math.max(...deliveryRates));
    const bars = deliveryRates.map((rate, i) => {
      const color =
        i === peak
          ? 0xe7ff86
          : 0x67bd8e;
      const h = rate * 10.8;
      const bar = box(
        root,
        0.154,
        h,
        0.9,
        0.045,
        color,
        (i - (deliveryRates.length - 1) / 2) * 0.192,
        0,
        0,
        0.64,
      );
      return (p: number, act: number) => {
        // The tallest month steps forward. Bar heights never change with it.
        bar.position.z = i === peak ? 0.85 * act : 0;
        const f = Math.min(
          1,
          Math.max(0, 1.85 + 1.65 * p - (i / deliveryRates.length) * 0.84),
        );
        bar.scale.y = 0.08 + 0.92 * f * f * (3 - 2 * f);
        bar.position.y = -0.85 + (h * bar.scale.y) / 2;
      };
    });
    pose = (p, x, y, act) => {
      bars.forEach((fn) => fn(p, act));
      root.rotation.set(
        0.41 + 0.18 * y + 0.13 * p,
        -0.44 + 0.69 * p + 0.27 * x,
        0.15,
      );
    };
  } else {
    // A contoured relief map with a hollow, bevelled location marker.
    const levels = Array.from({ length: 7 }, (_, i) => {
      const shape = new T.Shape();
      for (let k = 0; k <= 96; k++) {
        const a = (k * tau) / 96,
          r =
            (1.98 - i * 0.185) *
            (1 + 0.085 * sin(3 * a + i * 0.2) + 0.06 * sin(5 * a));
        const x = r * cos(a),
          y = r * sin(a) * 0.72;
        if (k === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      const layer = solid(
        root,
        new T.ExtrudeGeometry(shape, {
          depth: 0.081,
          bevelThickness: 0.022,
          bevelSize: 0.022,
          bevelSegments: 2,
        }),
        i === 5 ? gold : 0x343644,
        0,
        0,
        0,
        0.49,
      );
      layer.rotation.x = -PI / 2;
      return layer;
    });
    const pin = new T.Shape();
    pin.moveTo(0, -0.95);
    pin.bezierCurveTo(-0.15, -0.62, -0.64, -0.14, -0.64, 0.28);
    pin.absarc(0, 0.28, 0.64, PI, 0, true);
    pin.bezierCurveTo(0.64, -0.14, 0.15, -0.62, 0, -0.95);
    const hole = new T.Path();
    hole.absarc(0, 0.28, 0.27, 0, tau, false);
    pin.holes.push(hole);
    const marker = solid(
      root,
      new T.ExtrudeGeometry(pin, {
        depth: 0.24,
        bevelSize: 0.056,
        bevelThickness: 0.056,
        bevelSegments: 5,
        curveSegments: 32,
      }),
      0xffb543,
      0,
      0.53,
      -0.12,
      0.77,
    );
    pose = (p, x, y, act) => {
      root.rotation.set(
        0.38 + 0.19 * y - 0.13 * p,
        0.38 + 0.85 * p + 0.3 * x,
        -0.12,
      );
      marker.position.set(
        -0.62 * act,
        0.55 + 0.33 * p * p + 0.6 * sin(act * PI),
        -0.12 + 0.3 * act,
      );
      levels.forEach(
        (l, i) => (l.position.y = -1.04 + i * 0.124 - (6 - i) * 0.066 * p * p),
      );
    };
  }
  // The visitor turns this outer group, so a drag never fights the scroll pose.
  const turn = new T.Group();
  turn.add(root);
  return { turn, pose };
}
