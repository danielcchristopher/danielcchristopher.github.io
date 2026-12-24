import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const { PI } = Math;
export const tau = 2 * PI,
  pearl = 0xe8e6dc,
  ink = 0x181921,
  gold = 0xe5ab53,
  mint = 0x24bc99;
export type Part = T.Object3D;
// phase runs from -1 to 1 with scroll, x and y follow the pointer,
// act eases between 0 and 1 as a control or the scroll asks, pick names a column of the chart
// and light is the level the room is lit at, 1 as a rule.
export type Pose = (phase: number, x: number, y: number, act: number, pick: number, light: number) => void;
export type Build = (kit: Kit) => Pose;
export type Kit = ReturnType<typeof kit>;

// Every model shares gold, black lacquer, steel and ceramic, so eighteen projects read as one set.
export function finish(color: number, polish = 0.6) {
  const { s, l } = new T.Color(color).getHSL({ h: 0, s: 0, l: 0 }, T.SRGBColorSpace);
  const mirror = polish > 0.97,
    golden = !mirror && s > 0.22 && l > 0.27,
    dark = !mirror && !golden && l <= 0.3,
    steel = mirror || (!golden && !dark && l <= 0.62);
  return new T.MeshPhysicalMaterial({
    color: mirror ? 0xf4f1ec : golden ? (l > 0.66 ? 0xf4dfb4 : 0xe2b25e) : dark ? 0x0d0c0b : steel ? 0x6f6c68 : 0xefe8db,
    metalness: golden || steel ? 1 : 0,
    roughness: mirror ? 0.02 : Math.max(0.12, 0.56 - polish * 0.45),
    clearcoat: dark && polish > 0.2 ? 1 : 0,
    clearcoatRoughness: 0.08,
    side: T.DoubleSide,
  });
}
export function add<A extends Part>(parent: Part, obj: A, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
// Batch static siblings without joining anything across a moving joint.
export function batch(group: Part) {
  const parts = new Map<T.Material, T.Mesh[]>();
  for (const child of group.children) {
    if (!(child instanceof T.Mesh)) continue;
    if (!parts.has(child.material)) parts.set(child.material, []);
    parts.get(child.material)!.push(child);
  }
  for (const [material, meshes] of parts) {
    if (meshes.length < 2) continue;
    const geometry = mergeGeometries(
      meshes.map((mesh) => {
        mesh.updateMatrix();
        return mesh.geometry.applyMatrix4(mesh.matrix);
      }),
    );
    group.remove(...meshes);
    group.add(new T.Mesh(geometry, material));
  }
}
export function kit(root: T.Group) {
  const paints = new Map<string, T.MeshPhysicalMaterial>();
  function solid(
    parent: Part,
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    shine = 0.45,
  ) {
    const key = c + ":" + shine;
    if (!paints.has(key)) paints.set(key, finish(c, shine));
    return add(parent, new T.Mesh(g, paints.get(key)), x, y, z);
  }
  function box(
    parent: Part,
    w: number,
    h: number,
    d: number,
    r: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
    shine = 0.45,
  ) {
    return solid(
      parent,
      new RoundedBoxGeometry(w, h, d, 2, r),
      c,
      x,
      y,
      z,
      shine,
    );
  }
  function disc(
    parent: Part,
    r: number,
    d: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
    shine = 0.7,
  ) {
    const mesh = solid(
      parent,
      new T.CylinderGeometry(r, r, d, r < 0.04 ? 12 : r < 0.3 ? 36 : 80),
      c,
      x,
      y,
      z,
      shine,
    );
    mesh.rotation.x = PI / 2;
    return mesh;
  }
  function hoop(
    parent: Part,
    r: number,
    t: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
  ) {
    return solid(
      parent,
      new T.TorusGeometry(r, t, 12, r < 0.3 ? 46 : 84),
      c,
      x,
      y,
      z,
      0.92,
    );
  }
  return { root, solid, box, disc, hoop };
}
