import * as T from "three";
import { add, gold, ink, pearl, type Build } from "./object-kit";

const { PI, cos, sin } = Math;

// The night shift: a torch with its switch, and light that comes up with act.
const torch: Build = ({ root, solid, disc, hoop, box }) => {
  const body = add(root, new T.Group());
  const barrel = (from: number, to: number, long: number, z: number, c: number, shine: number) => {
    const part = solid(body, new T.CylinderGeometry(to, from, long, 72, 1, true), c, 0, 0, z, shine);
    part.rotation.x = PI / 2;
    return part;
  };
  disc(body, 0.27, 1.9, ink, 0, 0, -0.5, 0.35);
  for (let i = 0; i < 11; i++) hoop(body, 0.272, 0.02, ink, 0, 0, -1.2 + i * 0.105);
  for (const z of [-1.44, -1.36, 0.36]) hoop(body, 0.275, 0.028, gold, 0, 0, z);
  disc(body, 0.23, 0.08, gold, 0, 0, -1.48);
  // The loop for a wrist strap.
  hoop(body, 0.11, 0.025, gold, 0, 0, -1.6).rotation.y = PI / 2;
  box(body, 0.13, 0.06, 0.3, 0.03, gold, 0, 0.28, 0.12);
  barrel(0.27, 0.54, 0.42, 0.62, ink, 0.6);
  barrel(0.54, 0.54, 0.34, 1, ink, 0.6);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI;
    box(body, 0.035, 0.035, 0.26, 0.012, ink, 0.55 * cos(a), 0.55 * sin(a), 0.98);
  }
  hoop(body, 0.52, 0.045, gold, 0, 0, 1.18);
  barrel(0.1, 0.49, 0.3, 1.01, 0xffffff, 0.98);
  const glass = add(body, new T.Mesh(new T.CircleGeometry(0.48, 64), new T.MeshBasicMaterial({ transparent: true })), 0, 0, 1.15);
  const bulb = add(body, new T.Mesh(new T.SphereGeometry(0.12, 32, 24), new T.MeshBasicMaterial()), 0, 0, 0.98);
  // The beam fades along its length, and does not count towards the size of the torch.
  const cone = new T.CylinderGeometry(0.66, 0.46, 1, 64, 10, true);
  const fade = new Float32Array(cone.attributes.position.count * 4).fill(1);
  for (let i = 0; i < cone.attributes.position.count; i++) fade[i * 4 + 3] = 0.42 * (0.5 - cone.attributes.position.getY(i)) ** 2;
  cone.setAttribute("color", new T.BufferAttribute(fade, 4));
  cone.boundingBox = new T.Box3().setFromCenterAndSize(new T.Vector3(0, -0.4, 0), new T.Vector3(0.9, 0.3, 0.9));
  const beam = add(body, new T.Mesh(cone, new T.MeshBasicMaterial({ color: 0xffe3a6, transparent: true, vertexColors: true, depthWrite: false, side: T.DoubleSide })), 0, 0, 1.67);
  beam.rotation.x = PI / 2;
  const cold = new T.Color(0x8d8064),
    hot = new T.Color(0xfff6dd);
  return (p, x, y, act) => {
    root.rotation.set(0.2 - 0.18 * y, 0.62 + 0.4 * x + 0.4 * p, 0.12);
    bulb.material.color.lerpColors(cold, hot, act);
    glass.material.color.copy(bulb.material.color);
    glass.material.opacity = 0.16 + 0.62 * act;
    beam.visible = act > 0.02;
    // Light has no shadow.
    beam.castShadow = beam.receiveShadow = false;
    beam.material.opacity = act;
  };
};

// On camera: a clapperboard whose stick comes down with act.
const clapper: Build = ({ root, solid, disc, box }) => {
  const wide = 2.3,
    stick = 0.27;
  box(root, wide, 1.5, 0.12, 0.05, ink, 0, -0.42, 0, 0.3);
  // Chalk on the slate.
  const slate = document.createElement("canvas");
  slate.width = 1024;
  slate.height = 640;
  const pen = slate.getContext("2d")!;
  pen.strokeStyle = pen.fillStyle = "#f3eee2";
  pen.lineWidth = 7;
  for (const [x1, y1, x2, y2] of [[40, 225, 984, 225], [40, 420, 984, 420], [520, 420, 520, 610]]) {
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.stroke();
  }
  const font = getComputedStyle(document.body).getPropertyValue("--font-brand") || "sans-serif";
  const write = (text: string, x: number, y: number, size: number, weight = 700) => {
    pen.font = `${weight} ${size}px ${font}, sans-serif`;
    pen.fillText(text, x, y);
  };
  write("Who", 44, 84, 40, 500);
  write("Daniel", 44, 192, 118);
  write("Where", 44, 280, 40, 500);
  write("The gym", 44, 386, 104);
  write("What", 44, 478, 40, 500);
  write("Skit", 44, 588, 100);
  write("Take", 556, 478, 40, 500);
  write("One more", 556, 584, 88);
  const chalk = new T.CanvasTexture(slate);
  chalk.colorSpace = T.SRGBColorSpace;
  chalk.anisotropy = 8;
  add(root, new T.Mesh(new T.PlaneGeometry(2.14, 1.34), new T.MeshBasicMaterial({ map: chalk, transparent: true })), 0, -0.42, 0.063);
  const striped = (parent: T.Object3D, x: number, y: number, flip: number) => {
    box(parent, wide, stick, 0.13, 0.03, pearl, x, y, 0);
    for (let i = 0; i < 5; i++) {
      const s = new T.Shape();
      const lean = flip * 0.13;
      s.moveTo(-0.1 - lean, -stick / 2);
      s.lineTo(0.12 - lean, -stick / 2);
      s.lineTo(0.12 + lean, stick / 2);
      s.lineTo(-0.1 + lean, stick / 2);
      solid(parent, new T.ExtrudeGeometry(s, { depth: 0.144, bevelEnabled: false }), ink, x - 0.92 + i * 0.46, y, -0.072);
    }
  };
  striped(root, 0, 0.47, 1);
  const arm = add(root, new T.Group(), -wide / 2 + 0.1, 0.62, 0);
  striped(arm, wide / 2 - 0.1, 0.15, -1);
  for (const y of [0.47, 0.62]) disc(root, 0.07, 0.19, gold, -wide / 2 + 0.1, y, 0);
  for (const x of [-1, 1]) box(root, 0.16, 0.16, 0.14, 0.02, gold, x * (wide / 2 - 0.07), -1.1, 0);
  return (p, x, y, act) => {
    root.rotation.set(0.06 - 0.14 * y, 0.42 + 0.35 * x + 0.4 * p, 0.05);
    arm.rotation.z = 0.46 * (1 - act) + 0.05 * y;
  };
};

export const life: Record<string, Build> = { torch, clapper };
