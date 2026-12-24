import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { D, H, W, blocks, bright, factOn, feel, gold } from "@/lib/tower";
import { facts } from "@/lib/tower-facts";
import { add, type Build } from "./object-kit";

// Wood worked out from the inside: rings around the middle of a log, cut wherever a face falls.
// The ends show arcs, the sides show long lines, and no two blocks match.
const grain = `
varying vec3 vAt;
varying vec4 vCut;
float speck(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
float cloud(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f *= f * (3. - 2. * f);
  vec2 o = vec2(0., 1.);
  return mix(
    mix(mix(speck(i), speck(i + o.yxx), f.x), mix(speck(i + o.xyx), speck(i + o.yyx), f.x), f.y),
    mix(mix(speck(i + o.xxy), speck(i + o.yxy), f.x), mix(speck(i + o.xyy), speck(i + o.yyy), f.x), f.y), f.z);
}
vec3 wood(vec3 at, vec4 cut) {
  vec3 p = at + vec3(0., 0., cut.z * 17.);
  vec2 warp = vec2(cloud(p * vec3(3., 3., .8)), cloud(p.yxz * vec3(3., 3., .8) + 9.)) - .5;
  float ring = length(at.xy - cut.xy + .11 * warp) * 15. + cut.z * 7.;
  float part = fract(ring);
  float late = smoothstep(.2, .9, part) * (1. - smoothstep(.93, 1., part));
  float fibre = cloud(vec3(at.xy * 70., p.z * 3.5));
  float pore = smoothstep(.66, .92, cloud(vec3(at.xy * 120., p.z * 8.)));
  vec3 pale = mix(vec3(.62, .37, .17), vec3(.74, .5, .27), cut.w);
  vec3 deep = mix(vec3(.33, .15, .055), vec3(.45, .24, .1), cut.w);
  vec3 colour = mix(pale, deep, .5 * late + .22 * fibre + .2 * pore);
  // End grain drinks more of the light, and handled edges go darker.
  float end = smoothstep(${(D / 2 - 0.02).toFixed(3)}, ${(D / 2 - 0.004).toFixed(3)}, abs(at.z));
  return colour * (1. - .2 * end);
}`;

// One line of the picture for every word, white on black. The wood goes dark where it is white.
const words = facts.slice(1).map(([word]) => word);
function letters() {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = words.length * 64;
  const pen = sheet.getContext("2d")!;
  pen.fillRect(0, 0, sheet.width, sheet.height);
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `700 40px ${getComputedStyle(document.documentElement).getPropertyValue("--font-brand") || "system-ui"}, sans-serif`;
  words.forEach((word, i) => pen.fillText(word.split("").join("\u200a"), 256, i * 64 + 34, 440));
  const picture = new T.CanvasTexture(sheet);
  picture.anisotropy = 8;
  return picture;
}

function timber() {
  const sheet = { value: letters() };
  const paint = new T.MeshPhysicalMaterial({ roughness: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.42 });
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.sheet = sheet;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 cut;\nattribute float word;\nvarying vec3 vAt;\nvarying vec4 vCut;\nvarying float vWord;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;\nvCut = cut;\nvWord = word;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D sheet;\nvarying float vWord;\n" + grain)
      .replace("#include <map_fragment>", `bool gilt = vCut.w > 1.5;
diffuseColor.rgb = gilt ? vec3(.76, .45, .11) : wood(vAt, vCut);
// The word is burnt into both long sides, the right way round on each.
vec2 spell = vec2(.5 - sign(vAt.x) * vAt.z / ${D.toFixed(3)}, 1. - (vWord + .5 - vAt.y / ${H.toFixed(3)}) / ${words.length.toFixed(1)});
float burnt = texture2D(sheet, spell).r * step(-.5, vWord) * step(${(W / 2 - 0.012).toFixed(3)}, abs(vAt.x));
diffuseColor.rgb *= mix(vec3(1.), vec3(.16, .1, .07), burnt);`)
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nif (gilt) { metalnessFactor = 1.; roughnessFactor = .24; }");
  };
  return paint;
}

// A loose block lights up warm, a snug one amber and a tight one red.
const glow: Record<string, [number, number, number]> = { loose: [1.5, 1.44, 1.24], snug: [1.55, 1.2, 0.66], tight: [1.5, 0.66, 0.46] };
export const tower: Build = ({ root }) => {
  const block = new RoundedBoxGeometry(W - 0.007, H - 0.004, D, 3, 0.02);
  const cut = new Float32Array(blocks.length * 4);
  const chance = (n: number) => T.MathUtils.euclideanModulo(Math.sin(n * 91.7) * 4321.3, 1);
  // Each block comes from its own place in the log: where the middle was, how far along, and how pale.
  blocks.forEach((b, i) => {
    const around = chance(i + 1) * 2 * Math.PI,
      away = 0.12 + 0.6 * chance(i + 50);
    cut.set([away * Math.cos(around), away * Math.sin(around), chance(i + 100), i === gold ? 2 : chance(i + 150)], i * 4);
  });
  block.setAttribute("cut", new T.InstancedBufferAttribute(cut, 4));
  block.setAttribute("word", new T.InstancedBufferAttribute(new Float32Array(blocks.map((b, i) => factOn(i) - 1)), 1));
  const mesh = add(root, new T.InstancedMesh(block, timber(), blocks.length));
  mesh.frustumCulled = false;
  const place = new T.Matrix4(),
    at = new T.Vector3(),
    way = new T.Quaternion(),
    size = new T.Vector3(1, 1, 1),
    tint = new T.Color();
  return () => {
    blocks.forEach(({ p, q }, i) => {
      mesh.setMatrixAt(i, place.compose(at.fromArray(p), way.fromArray(q), size));
      mesh.setColorAt(i, i === bright() ? tint.setRGB(...glow[feel(i)]) : tint.setScalar(1));
    });
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = true;
    // Pointing at a block needs to know where they all are now.
    mesh.boundingSphere = mesh.boundingBox = null;
  };
};
