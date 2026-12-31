import * as T from "three";
import { cast, lettering, lightLevels, monitor } from "./hall-films";
import { finish, gold } from "./object-kit";
import { model } from "./objects";

const { abs, atan, atan2, cos, hypot, max, min, PI, round, sign, sin, tan } = Math;
const clamp = (n: number, a = 0, b = 1) => min(b, max(a, n));
const soft = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const mix = (a: number, b: number, by: number) => a + (b - a) * by;

// Metres. The hall runs away from the visitor along minus z, with a screen every sixteen of them.
const side = 8.2,
  roof = 8.6,
  first = 18,
  gap = 16,
  total = 8;
const screens = Array.from({ length: total }, (_, i) => {
  // They hang left and right in turn, and the last one closes the hall.
  const end = i === total - 1,
    hand = end ? 0 : i % 2 ? -1 : 1,
    [w, h] = end ? [5.6, 7] : [7.2, 4.05],
    turn = -0.5 * hand;
  return {
    hand,
    w,
    h,
    turn,
    at: new T.Vector3(hand * 4, (end ? 0.6 : 0.95) + h / 2, -first - gap * i - (end ? 3 : 0)),
    along: new T.Vector3(cos(turn), 0, -sin(turn)),
    out: new T.Vector3(sin(turn), 0, cos(turn)),
  };
});
const back = screens[total - 1].at.z - 1.6;
const [morning, watch, stage] = [5, 6, 7];

// What stands in front of each screen: its size in metres, and how far along, out from and above the foot of the screen.
type Exhibit = { id: string; size: number; along: number; out: number; up?: number; turn: number; roll?: number };
const exhibits: Exhibit[] = [
  { id: "first-commute", size: 2.6, along: 2.4, out: 1.3, turn: -0.3, roll: 3 },
  { id: "murmuration", size: 2.7, along: 2.7, out: 2, up: 3.1, turn: 0.2 },
  { id: "route", size: 2.4, along: 2.3, out: 1.45, turn: -0.5, roll: 2.4 },
  { id: "trust", size: 2.3, along: 2.4, out: 1.3, turn: 0.2 },
  { id: "orders", size: 6.7, along: 0, out: 1.1, turn: 0 },
  { id: "spiegelruh", size: 1.9, along: 2.5, out: 1.4, turn: -0.4 },
  { id: "torch", size: 0.9, along: 3, out: 0.75, turn: -1.1 },
  { id: "clapper", size: 1.5, along: 2.8, out: 1.1, turn: -0.35 },
];

const light = /* glsl */ `
uniform vec3 uC[8], uR[8], uU[8], uKey[8];
uniform float uOn[8], uMirrored, uWash, uTime;
uniform sampler2D uCards;
varying vec3 vW, vN;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
int stopAt(float z) { return int(clamp(floor((-z - ${first}.) / ${gap}. + .5), 0., 7.)); }
// The picture on screen i, sharp at 0 and one soft colour at 1.
vec3 card(int i, vec2 q, float blur) {
  vec2 uv = clamp(q * .5 + .5, vec2(.02, .03), vec2(.98, .97)), at = vec2((float(i) + uv.x) / 8., uv.y * .5);
  return mix(texture(uCards, at).rgb, texture(uCards, at + vec2(0, .5)).rgb, blur) * uOn[i];
}
// The light of a screen on something dull.
vec3 spill(int i, vec3 p, vec3 n) {
  vec3 d = p - uC[i], N = normalize(cross(uR[i], uU[i]));
  vec2 q = clamp(vec2(dot(d, uR[i]) / dot(uR[i], uR[i]), dot(d, uU[i]) / dot(uU[i], uU[i])), -.8, .8);
  vec3 l = uC[i] + uR[i] * q.x + uU[i] * q.y - p;
  float far = dot(l, l), area = 4. * length(uR[i]) * length(uU[i]);
  l *= inversesqrt(far);
  return card(i, q, 1.) * max(dot(n, l) * .85 + .15, 0.) * max(-dot(l, N), 0.) * area / (3.14 * far + area * .5);
}
// The screen itself, seen in something polished.
vec3 shine(int i, vec3 p, vec3 r, float rough) {
  vec3 N = normalize(cross(uR[i], uU[i]));
  float k = dot(r, N), t = dot(uC[i] - p, N) / k;
  if (k > -.02 || t < 0.) return vec3(0);
  vec3 h = p + r * t - uC[i];
  vec2 m = vec2(length(uR[i]), length(uU[i])), at = vec2(dot(h, uR[i]) / m.x, dot(h, uU[i]) / m.y), o = max(abs(at) - m, 0.);
  float s = rough * t + .04, area = 4. * m.x * m.y;
  return card(i, at / m, clamp(s * .6, 0., 1.)) * exp(-dot(o, o) / (s * s)) * area / (area + 3.14 * s * s) * smoothstep(.02, .2, -k);
}
`;
const world = /* glsl */ `
varying vec3 vW, vN;
varying vec2 vUv;
void main() {
  vUv = uv;
  mat4 place = modelMatrix;
  #ifdef USE_INSTANCING
    place = place * instanceMatrix;
  #endif
  vec4 w = place * vec4(position, 1.);
  vW = w.xyz;
  vN = mat3(place) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// In the mirror image the see through part of the picture holds the height, so the floor knows how much to blur.
const done = /* glsl */ `
  gl_FragColor = vec4(c, mix(1., vW.y, uMirrored));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // A grain finer than one step of brightness, so that dark gradients show no steps. Only on the page itself.
  gl_FragColor.rgb += (1. - uMirrored) * (hash(gl_FragCoord.xy) - .5) / 255.;
}`;

/** The ribbed gold wall of the opening photograph, worked out rib by rib in the light of the screens. */
const ribs = /* glsl */ `
#define PITCH .3
#define RIB .138
uniform vec3 uA, uOut;
void main() {
  vec3 v = normalize(vW - cameraPosition);
  vec2 d = vec2(dot(v, uA), dot(v, uOut)), sum = vec2(0);
  float level = length(d), u = dot(vW, uA), wide = fwidth(u), hits = 0., tone = 0., t = 0.;
  d /= level;
  // Several looks at every point, because far away many ribs share it.
  float foot = max(wide / float(TAPS) * abs(d.y), .002);
  for (int j = 0; j < TAPS; j++) {
    float at = u + ((float(j) + .5) / float(TAPS) - .5) * wide, cell = floor(at / PITCH), left = 1.;
    for (int k = 0; k < 3; k++) {
      vec2 o = vec2(at - (cell + .5) * PITCH, RIB);
      float b = dot(o, d), miss = abs(o.x * d.y - o.y * d.x), w = left * clamp((RIB - miss) / foot + .5, 0., 1.);
      if (b < 0. && w > 0.) {
        float far = -b - sqrt(max(RIB * RIB - miss * miss, 0.));
        vec2 n = normalize(o + d * far);
        sum += n * w;
        hits += w;
        t += far * w;
        tone += w * (.84 + .3 * hash(vec2(cell, 3.))) * smoothstep(-.05, .8, n.y) * smoothstep(0., .45, -dot(d, n));
        left -= w;
        if (left < .01) break;
      }
      cell += d.x < 0. ? -1. : 1.;
    }
  }
  float some = max(hits, .01);
  sum /= some;
  vec3 p = vW + v * t / some / level, n = normalize(uA * sum.x + uOut * sum.y + uOut * .001), r = reflect(v, n), c = vec3(0), glow = vec3(0);
  float rough = sqrt(.026 + (1. - min(length(sum), 1.)) * .8) + .3 * smoothstep(.06, .4, wide / PITCH);
  int s = stopAt(p.z);
  for (int i = max(s - 1, 0); i <= min(s + 1, 7); i++) {
    c += shine(i, p, r, rough) * 1.25 + spill(i, p, n) * 1.5;
    glow += uKey[i] * uOn[i] * exp(-abs(p.z - uC[i].z) * .24);
  }
  // A lamp under the roof grazes the ribs, as in the photograph, and above it they go up into the dark.
  float lamp = exp((p.y - 6.4) * .3) * smoothstep(${roof}, 5.4, p.y);
  c += uWash * lamp * (.12 + 1.6 * pow(max(dot(n, normalize(uOut * .75 - (v - vec3(0, v.y, 0)) * .2 + uA * .55)), 0.), 7.));
  c *= vec3(1., .64, .28) * tone / some * smoothstep(${roof}, 4.2, p.y);
  // The colour of each stop leaks out between the ribs, and a line of light runs along their foot.
  c = mix(glow * 1.3 * smoothstep(${roof}, 1., p.y), c, hits / float(TAPS)) + vec3(1., .56, .22) * uWash * (exp(-p.y * 22.) * 1.6 + exp(-p.y * 4.) * .12);
  ${done}`;

/** The floor is black lacquer, like the piano. It shows the hall upside down, sharper close to where things stand. */
const lacquer = /* glsl */ `
uniform sampler2D uMirror;
uniform mat4 uMirrorAt;
void main() {
  vec3 v = normalize(vW - cameraPosition), c = vec3(0);
  vec4 m = uMirrorAt * vec4(vW, 1.);
  float worn = cloud(vW.xz * vec2(.5, .32)) * .65 + cloud(vW.xz * 2.1) * .35;
  vec2 uv = m.xy / m.w + (vec2(cloud(vW.xz * 5.), cloud(vW.zx * 5. + 9.)) - .5) * vec2(.0035, .012) * worn;
  float high = textureLod(uMirror, uv, 3.).a, blur = clamp(high * .16 + worn * .18, 0., 1.),
    near = blur * 5.2;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 2.4, far = sqrt((float(k) + .5) / 8.);
    c += textureLod(uMirror, uv + vec2(cos(a) * .011, sin(a) * .036) * far * blur, near).rgb;
  }
  float graze = pow(1. - max(-v.y, 0.), 3.);
  c *= (.2 + .75 * graze) * (1. - .45 * worn) / 8.;
  int s = stopAt(vW.z);
  for (int i = max(s - 1, 0); i <= min(s + 1, 7); i++) c += spill(i, vW, vec3(0, 1, 0)) * (.07 + .08 * worn);
  // Large slabs.
  vec2 slab = abs(fract(vW.xz / 4.1 + .5) - .5) * 4.1, thin = fwidth(vW.xz), seam = smoothstep(thin + .012, thin * .3, slab) * smoothstep(.5, .06, thin);
  c *= 1. - .5 * max(seam.x, seam.y);
  ${done}`;

const plain = /* glsl */ `
uniform vec3 uTint;
uniform float uRough;
void main() {
  vec3 v = normalize(vW - cameraPosition), n = normalize(vN), r = reflect(v, n), c = vec3(0);
  float edge = .06 + .94 * pow(1. - max(-dot(v, n), 0.), 4.);
  int s = stopAt(vW.z);
  for (int i = max(s - 1, 0); i <= min(s + 1, 7); i++) c += shine(i, vW, r, uRough) * mix(uTint, vec3(1), edge * .4) * edge * 2. + spill(i, vW, n) * uTint;
  c += uTint * uWash * exp((vW.y - ${roof}) * .5) * .12;
  ${done}`;

/** The floor for the security cameras is stone under lamps, because what the lacquer mirrors is only right for the visitor. */
const stone = /* glsl */ `
void main() {
  vec2 lamp = vec2(vW.x * .15, (fract(vW.z / 8.) - .5) * 1.2);
  vec3 c = vec3(1., .82, .6) * (.03 + .15 * exp(-dot(lamp, lamp) * 6.));
  int s = stopAt(vW.z);
  for (int i = max(s - 1, 0); i <= min(s + 1, 7); i++) c += spill(i, vW, vec3(0, 1, 0)) * .4;
  vec2 slab = abs(fract(vW.xz / 2.05 + .5) - .5) * 2.05, seam = smoothstep(.034, .01, slab);
  c *= (.78 + .22 * cloud(vW.xz * 1.7)) * (1. - .4 * max(seam.x, seam.y));
  ${done}`;

/** A film. The picture opens from a line when the screen switches on, and a new one melts into the last. The security screen is a window onto a sheet of four pictures. */
const picture = /* glsl */ `
uniform sampler2D uMap, uOver, uBefore;
uniform float uSwitch, uFeed, uDim, uFade;
uniform vec3 uView;
void main() {
  vec3 c;
  if (uFeed > .5) {
    vec2 q = uView.xy + vUv * uView.z, cell = fract(q * uFeed), e = min(cell, 1. - cell) / uFeed / uView.z;
    c = pow(texture(uMap, q).rgb, vec3(2.2));
    // The sweep of the monitor, and a gap between the pictures.
    c *= 1. + .1 * exp(-pow((fract(vUv.y + uTime * .11) - .5) * 14., 2.));
    if (uFeed > 1.5) c *= smoothstep(.0028, .0052, min(e.x * 1.78, e.y));
    vec4 over = texture(uOver, vUv);
    c = mix(c, pow(over.rgb, vec3(2.2)), over.a);
  } else c = pow(mix(texture(uMap, vUv).rgb, texture(uBefore, vUv).rgb, uFade), vec3(2.2));
  float y = abs(vUv.y - .5) * 2., line = smoothstep(uSwitch, uSwitch - .03, y);
  c = mix(vec3(0), c + (1. - smoothstep(0., .9, uSwitch)) * .8, line) * smoothstep(0., .12, uSwitch) * uDim;
  ${done}`;
/** A security camera sees wide, bends what is at the edge, and turns up the light. */
const bend = 0.34;
const lens = /* glsl */ `
uniform sampler2D uMap;
uniform vec2 uPart;
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 d = vUv - .5;
  float r = dot(d, d);
  vec3 c = texture(uMap, (.5 + d * (1. + ${bend} * r) / ${1 + bend / 2}) * uPart).rgb;
  c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .62) * vec3(.97, 1., .99) * (1. - r * .9);
  c = pow(1. - exp(-c * 3.4), vec3(.4545));
  gl_FragColor = vec4(c * .95 + .03 + (hash(floor(vUv * vec2(480, 270)) + fract(uTime * 7.) * 91.) - .5) * .022, 1.);
}`;
/** Darkness behind the words, so that they can be read whatever plays. It is part of the picture: an iPhone paints the strips behind its bars in the colour of any backing that sticks to the window. */
const hush = /* glsl */ `
uniform vec2 uSize;
uniform vec4 uBox;
uniform float uSoft, uDark;
varying vec2 vUv;
void main() {
  vec2 o = max(abs(vUv * uSize - uBox.xy) - uBox.zw, 0.) / uSoft;
  gl_FragColor = vec4(.02, .016, .012, uDark * exp(-3.2 * dot(o, o)));
}`;
/** Haze round a screen. */
const haze = /* glsl */ `
uniform int uI;
uniform vec2 uHalf;
void main() {
  vec2 q = (vUv - .5) * 2. * (uHalf + 5.);
  float d = length(max(abs(q) - uHalf, 0.));
  // It thins out towards the walls and the roof, and with every metre in between.
  vec2 room = vec2(${side} - abs(vW.x), ${roof} - vW.y);
  vec3 c = card(uI, q / uHalf, 1.) * (exp(-d * 1.5) * .4 + exp(-d * .5) * .16) * smoothstep(5., 2.5, d)
    * smoothstep(0., 2.6, room.x) * smoothstep(0., 3., room.y) * smoothstep(0., .5, vW.y) * (.25 + .75 * smoothstep(48., 14., distance(vW, cameraPosition)));
  ${done}`;
const name = /* glsl */ `
uniform sampler2D uMap;
uniform int uI;
uniform float uShow;
void main() {
  float a = texture(uMap, vUv).a * uShow;
  if (a < .01) discard;
  vec3 c = spill(uI, vW, vec3(0, 1, 0)) * 5.5 + uKey[uI] * uOn[uI] * .16;
  gl_FragColor = vec4(c, a * .94);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** What stands on the floor darkens it. */
const shade = /* glsl */ `
void main() {
  float d = length(vUv - .5) * 2.;
  gl_FragColor = vec4(0, 0, 0, .8 * pow(max(1. - d, 0.), 1.3));
}`;
/** The torch lies on the floor and shines across it. */
const beam = /* glsl */ `
void main() {
  float far = 1. - vUv.y, wide = (vUv.x - .5) * 2. / (.09 + .8 * far);
  vec3 c = vec3(1., .84, .58) * uOn[6] * (exp(-wide * wide * 7.) + .3 * exp(-wide * wide * 1.6)) * smoothstep(0., .02, far) * pow(max(1. - far, 0.), 1.5) * .2 / (.22 + far) * smoothstep(1., .8, abs(vUv.x - .5) * 2.);
  ${done}`;
const dust = {
  vertexShader: /* glsl */ `${light}
attribute vec3 aSeed;
uniform vec3 uEye;
uniform float uSize;
varying vec3 vColor;
void main() {
  vec3 room = vec3(16, 8, 26), from = vec3(-8, 0, uEye.z - 25.);
  vec3 p = aSeed * room + vec3(sin(uTime * .11 + aSeed.y * 40.) * .7, uTime * .06 * (.3 + aSeed.x), cos(uTime * .09 + aSeed.x * 50.) * .6);
  p = from + mod(p - from, room);
  vec3 c = vec3(1., .7, .36) * uWash * .05;
  int s = stopAt(p.z);
  for (int i = max(s - 1, 0); i <= min(s + 1, 7); i++) c += spill(i, p, normalize(uC[i] - p)) * 1.6;
  vec4 at = viewMatrix * vec4(p, 1.);
  vColor = c * smoothstep(.6, 2.5, -at.z) * smoothstep(24., 14., -at.z);
  gl_Position = projectionMatrix * at;
  gl_PointSize = uSize * (.35 + aSeed.z * aSeed.z * 1.3) / -at.z;
}`,
  fragmentShader: /* glsl */ `
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  vec3 c = vColor * pow(max(1. - d, 0.), 1.7);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
};
/** Gold dust that gathers into the two letters. */
const gather = /* glsl */ `
attribute vec3 aSeed;
uniform float uGather, uGlow, uSize, uTime;
varying vec3 vColor;
void main() {
  float g = smoothstep(0., 1., clamp(uGather * 1.7 - aSeed.x * .7, 0., 1.)), loose = 1. - g, turn = loose * (1.6 + aSeed.y * 2.4) + uTime * .1 * loose;
  vec3 p = position + (aSeed - .5) * vec3(9., 5., 9.) * loose;
  p.xz *= mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  p.y += sin(uTime * .6 + aSeed.z * 40.) * .16 * loose;
  vec4 at = viewMatrix * modelMatrix * vec4(p, 1.);
  vColor = vec3(1., .62, .26) * (.5 + 1.3 * g * g) * uGlow;
  gl_Position = projectionMatrix * at;
  gl_PointSize = uSize * (.34 + aSeed.y * aSeed.y * .5) / -at.z;
}`;
const add = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false } as const;

// A cut through a letter: flat sides, and two facets that meet in a ridge.
const profile = [[-1, -1], [-1, 0.1], [0, 1], [1, 0.1], [1, -1]],
  corners = profile.length * 2;
/** The two letters of the logo, chiselled out of gold. They meet where the pen crosses itself. */
function letters() {
  const d = new T.Path().moveTo(79.5, 41.5).bezierCurveTo(70, 55.3, 61, 64, 45, 64).lineTo(29, 64).lineTo(39, 16).lineTo(52, 16).bezierCurveTo(69, 16, 76, 36.7, 79.5, 41.5);
  const c = new T.Path().moveTo(131, 18).bezierCurveTo(105, 5, 92, 23.3, 79.5, 41.5).bezierCurveTo(93.7, 61, 106, 70, 127, 59);
  const [half, deep, unit] = [7, 5, 0.056];
  return [d, c].map(({ curves }, open) => {
    const [points, normals, faces]: number[][] = [[], [], []];
    curves.forEach((curve, n) => {
      const steps = Math.ceil(curve.getLength() / 1.4),
        // Where two strokes meet at an angle, both are cut along the middle.
        bisect = (a?: T.Curve<T.Vector2>, b?: T.Curve<T.Vector2>) => a && b && a.getTangentAt(1).add(b.getTangentAt(0)).normalize(),
        // The D is one closed stroke, the C has two ends.
        cuts = [[bisect(open ? curves[n - 1] : curves.at(n - 1), curve), curve.getPointAt(0), -1], [bisect(curve, curves[open ? n + 1 : (n + 1) % curves.length]), curve.getPointAt(1), 1]] as const;
      for (let i = 0; i <= steps; i++) {
        const [p, way] = [curve.getPointAt(i / steps), curve.getTangentAt(i / steps)],
          ring = points.length / 3;
        profile.forEach((from, k) => {
          const to = profile[(k + 1) % profile.length],
            face = new T.Vector2((from[1] - to[1]) * deep, (to[0] - from[0]) * half).normalize();
          for (const [x, y] of [from, to]) {
            const at = new T.Vector2(p.x + way.y * x * half, p.y - way.x * x * half);
            for (const [plane, corner, past] of cuts) {
              if (!plane) continue;
              const over = at.clone().sub(corner).dot(plane);
              if (over * past > 0 || i === (past > 0 ? steps : 0)) at.addScaledVector(way, -over / way.dot(plane));
            }
            points.push((at.x - 80) * unit, (40 - at.y) * unit, y * deep * unit);
            normals.push(way.y * face.x, way.x * face.x, face.y);
          }
          if (i < steps) {
            const a = ring + k * 2;
            faces.push(a, a + corners, a + 1, a + 1, a + corners, a + corners + 1);
          }
        });
      }
    });
    const last = points.length / 3 - corners;
    for (const [ring, way, end] of open ? ([[0, curves[0].getTangentAt(0), -1], [last, curves[curves.length - 1].getTangentAt(1), 1]] as const) : []) {
      const lid = points.length / 3;
      profile.forEach((_, k) => {
        const at = (ring + k * 2) * 3;
        points.push(points[at], points[at + 1], points[at + 2]);
        normals.push(way.x * end, -way.y * end, 0);
        if (k > 1) faces.push(lid, lid + (end > 0 ? k : k - 1), lid + (end > 0 ? k - 1 : k));
      });
    }
    const shape = new T.BufferGeometry();
    shape.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    shape.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    shape.setIndex(faces);
    return shape;
  });
}

/** Somebody in a coat, who stands for the visitor in the pictures of the security cameras. */
function somebody() {
  const [coat, dark, skin] = [0xc29452, 0x2b2622, 0xb98d6d].map((color) => new T.MeshStandardMaterial({ color, roughness: 0.85 })),
    body = new T.Group();
  const add = (shape: T.BufferGeometry, cloth: T.Material, x: number, y: number, z = 0, on: T.Object3D = body) => {
    const part = new T.Mesh(shape, cloth);
    part.position.set(x, y, z);
    on.add(part);
    return part;
  };
  const cut = [[0.25, 0.6], [0.215, 0.9], [0.19, 1.08], [0.215, 1.28], [0.205, 1.4], [0.15, 1.47], [0.07, 1.5], [0.055, 1.56]];
  add(new T.LatheGeometry(new T.SplineCurve(cut.map(([r, y]) => new T.Vector2(r, y))).getPoints(24), 24), coat, 0, 0).scale.z = 0.66;
  add(new T.SphereGeometry(0.105, 20, 16), skin, 0, 1.655).scale.set(0.9, 1.18, 1);
  add(new T.SphereGeometry(0.115, 20, 16), dark, 0, 1.685, 0.022).scale.set(0.92, 1.1, 0.98);
  // Legs and arms hang from joints.
  const limbs = [[0.092, 0.78], [-0.092, 0.78], [0.212, 1.385], [-0.212, 1.385]].map(([x, y], i) => {
    const joint = new T.Group(),
      leg = i < 2;
    joint.position.set(x, y, 0);
    add(new T.CapsuleGeometry(leg ? 0.072 : 0.056, leg ? 0.6 : 0.46, 6, 14), leg ? dark : coat, 0, leg ? -0.36 : -0.25, 0, joint);
    if (leg) add(new T.CapsuleGeometry(0.052, 0.13, 6, 12).rotateX(PI / 2), dark, 0, -0.73, -0.045, joint);
    else add(new T.SphereGeometry(0.05, 12, 10), skin, 0, -0.56, 0, joint);
    joint.rotation.z = leg ? 0 : sign(x) * 0.09;
    body.add(joint);
    return joint;
  });
  let pace = 0,
    swing = 0;
  /** Walks on by so many metres. Nobody runs, however fast the page scrolls. */
  const walk = (metres: number, seconds: number) => {
    pace += min(metres * 4, seconds * 11);
    swing += (min(1, metres / max(seconds, 0.001)) - swing) * (1 - Math.exp(-seconds * 8));
    limbs.forEach((limb, i) => (limb.rotation.x = sin(pace) * swing * (i < 2 ? 0.55 : 0.45) * (i % 3 ? -1 : 1)));
    body.position.y = abs(cos(pace)) * swing * 0.03;
  };
  return { body, walk };
}

export function openHall(renderer: T.WebGLRenderer, reflections: T.Texture | null, section: HTMLElement) {
  const doorway = section.querySelector<HTMLElement>("header")!,
    stops = [...section.querySelectorAll<HTMLElement>("article")],
    looks = stops.map((stop) => stop.querySelector<HTMLElement>(".hall-look"));
  const scene = new T.Scene();
  scene.environment = reflections;
  const phone = innerWidth < 760,
    // There the words scroll with the page, and bring their own shade.
    low = matchMedia("(max-height: 500px)");
  const half = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float") ? T.HalfFloatType : T.UnsignedByteType;
  const cards = new T.WebGLRenderTarget(256, 36, { type: half, depthBuffer: false });
  const mirror = new T.WebGLRenderTarget(8, 8, { type: half, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  // What the security cameras see: one picture at a time, pasted on a sheet of four. And the film that was on before a switch.
  const [sheetWide, sheetHigh] = phone ? [960, 540] : [1280, 720],
    shot = new T.WebGLRenderTarget(sheetWide, sheetHigh, { type: half, samples: phone ? 0 : 4 }),
    [feed, before] = [0, 1].map(() => new T.WebGLRenderTarget(sheetWide, sheetHigh, { depthBuffer: false }));
  const shared = {
    uC: { value: screens.map(({ at }) => at) },
    uR: { value: screens.map(({ along, w }) => along.clone().multiplyScalar(w / 2)) },
    uU: { value: screens.map(({ h }) => new T.Vector3(0, h / 2, 0)) },
    uKey: { value: stops.map((stop) => new T.Color(getComputedStyle(stop).getPropertyValue("--key").trim() || "#fff")) },
    uOn: { value: Array<number>(total).fill(0) },
    uCards: { value: cards.texture },
    uMirrored: { value: 0 },
    uWash: { value: 0 },
    uTime: { value: 0 },
  };
  const on = shared.uOn.value;
  const paint = (fragmentShader: string, uniforms: Record<string, T.IUniform> = {}, more: T.ShaderMaterialParameters = {}) =>
    new T.ShaderMaterial({ vertexShader: world, fragmentShader: light + fragmentShader, uniforms: { ...shared, ...uniforms }, defines: { TAPS: phone ? 3 : 6 }, ...more });
  const put = <M extends T.Object3D>(thing: M, x: number, y: number, z: number, turn = 0) => {
    thing.position.set(x, y, z);
    thing.rotation.y = turn;
    scene.add(thing);
    return thing;
  };

  // The building.
  const start = 16,
    long = start - back,
    middle = (start + back) / 2,
    inside = side - 0.138;
  for (const hand of [-1, 1]) {
    const wall = paint(ribs, { uA: { value: new T.Vector3(0, 0, 1) }, uOut: { value: new T.Vector3(-hand, 0, 0) } });
    put(new T.Mesh(new T.PlaneGeometry(long, roof), wall), hand * inside, roof / 2, middle, (-hand * PI) / 2);
  }
  put(new T.Mesh(new T.PlaneGeometry(side * 2, roof), paint(ribs, { uA: { value: new T.Vector3(1, 0, 0) }, uOut: { value: new T.Vector3(0, 0, 1) } })), 0, roof / 2, back + 0.138);
  const floorAt = { uMirror: { value: mirror.texture }, uMirrorAt: { value: new T.Matrix4() } };
  const lacquered = paint(lacquer, floorAt),
    floor = put(new T.Mesh(new T.PlaneGeometry(side * 2, long).rotateX(-PI / 2), lacquered), 0, 0, middle);
  const black = paint(plain, { uTint: { value: new T.Color(0x14110e) }, uRough: { value: 0.3 } });
  put(new T.Mesh(new T.PlaneGeometry(side * 2, long).rotateX(PI / 2), black), 0, roof, middle);
  const beams = new T.InstancedMesh(new T.BoxGeometry(side * 2, 0.55, 0.34), black, Math.floor(long / 4));
  const seat = new T.Matrix4();
  for (let i = 0; i < beams.count; i++) beams.setMatrixAt(i, seat.makeTranslation(0, roof - 0.27, start - 2 - i * 4));
  beams.frustumCulled = false;
  scene.add(beams);

  // The screens, each with its frame, its foot, its haze and its name on the floor.
  const films = cast(),
    watching = monitor(),
    blank = new T.DataTexture(new Uint8Array([150, 150, 150, 255]), 1, 1);
  blank.needsUpdate = true;
  const trim = finish(gold, 0.8),
    names = stops.map((stop) => lettering(stop.dataset.name!));
  const walls = screens.map(({ at, w, h, turn, out, along }, i) => {
    const film = films[i],
      show = paint(
        picture,
        {
          uMap: { value: film?.map ?? feed.texture },
          uOver: { value: watching.map },
          uBefore: { value: before.texture },
          uSwitch: { value: 0 },
          uDim: { value: 1 },
          uFade: { value: 0 },
          uFeed: { value: film ? 0 : 2 },
          uView: { value: new T.Vector3(0, 0, 1) },
        },
        // Films keep their own colours. Only what they light goes through the lens.
        { toneMapped: false },
      );
    put(new T.Mesh(new T.PlaneGeometry(w, h), show), at.x, at.y, at.z, turn);
    const behind = (far: number) => [at.x - out.x * far, at.z - out.z * far] as const;
    let [x, z] = behind(0.12);
    put(new T.Mesh(new T.BoxGeometry(w + 0.2, h + 0.2, 0.2), black), x, at.y, z, turn);
    [x, z] = behind(0.16);
    put(new T.Mesh(new T.BoxGeometry(w + 0.3, h + 0.3, 0.14), trim), x, at.y, z, turn);
    for (const k of [-0.36, 0.36]) put(new T.Mesh(new T.BoxGeometry(0.05, roof - at.y, 0.05), black), x + along.x * w * k, (roof + at.y) / 2, z + along.z * w * k, turn);
    [x, z] = behind(0.5);
    put(new T.Mesh(new T.PlaneGeometry(w + 10, h + 10), paint(haze, { uI: { value: i }, uHalf: { value: new T.Vector2(w / 2, h / 2) } }, { ...add, depthTest: true })), x, at.y, z, turn);
    // Stretched like the words on a road, because it is read from far away.
    const label = new T.Mesh(new T.PlaneGeometry(5.4, 2.5).rotateX(-PI / 2), paint(name, { uMap: { value: names[i] }, uI: { value: i }, uShow: { value: 1 } }, { transparent: true, depthWrite: false }));
    put(label, 0, 0.012, 0, turn);
    return { show, label };
  });

  const specks = phone ? 380 : 900,
    motes = new T.BufferGeometry(),
    seeds = Float32Array.from({ length: specks * 3 }, () => Math.random());
  motes.setAttribute("position", new T.BufferAttribute(seeds, 3));
  motes.setAttribute("aSeed", new T.BufferAttribute(seeds, 3));
  const eyeAt = { uEye: { value: new T.Vector3() }, uSize: { value: 40 } };
  const air = new T.Points(motes, new T.ShaderMaterial({ ...dust, uniforms: { ...shared, ...eyeAt }, ...add }));
  air.frustumCulled = false;
  scene.add(air);

  // The logo stands across the way in, and is the door. Dust gathers into it first.
  const metal = finish(gold, 0.9);
  metal.emissive.set(0xffa53a);
  metal.transparent = true;
  const shapes = letters();
  const [left, right] = shapes.map((shape, k) => {
    const hinge = new T.Group(),
      edge = k ? 3.4 : -3.4,
      letter = new T.Mesh(shape, metal);
    letter.position.x = -edge;
    hinge.add(letter);
    hinge.position.x = edge;
    return hinge;
  });
  const grain = { uGather: { value: 0 }, uGlow: { value: 1 } },
    grains = new T.BufferGeometry(),
    homes = Array.from({ length: phone ? 1500 : 3600 }, (_, i) => {
      const shape = shapes[i % 2],
        [index, at] = [shape.getIndex()!, shape.getAttribute("position")],
        face = Math.floor((Math.random() * index.count) / 3) * 3,
        [a, b, c] = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(at, index.getX(face + k)));
      return a.lerp(b, Math.random()).lerp(c, Math.random() ** 2).toArray();
    }).flat();
  grains.setAttribute("position", new T.Float32BufferAttribute(homes, 3));
  grains.setAttribute("aSeed", new T.BufferAttribute(Float32Array.from(homes, () => Math.random()), 3));
  const cloud = new T.Points(grains, new T.ShaderMaterial({ vertexShader: gather, fragmentShader: dust.fragmentShader, uniforms: { ...shared, ...eyeAt, ...grain }, ...add }));
  cloud.frustumCulled = false;
  const door = put(new T.Group().add(left, right, cloud), 0, 2.15, -3);
  const lamps = [0, 1].map(() => put(new T.PointLight(0xffffff, 0, 16, 1.6), 0, 3, 0));

  // Whoever is being watched on the seventh screen stands where the visitor does.
  const visitor = somebody();
  visitor.body.visible = false;
  scene.add(visitor.body);
  const guard = new T.PerspectiveCamera(50, 16 / 9, 0.3, 70),
    matt = paint(stone);

  const shadow = paint(shade, {}, { transparent: true, depthWrite: false }),
    ray = paint(beam, {}, { ...add }),
    lay = (on: T.Group, wide: number, long: number, z: number, y: number, look: T.Material) => {
      const sheet = new T.Mesh(new T.PlaneGeometry(wide, long).rotateX(-PI / 2), look);
      sheet.position.set(0, y, z);
      on.add(sheet);
    };
  const objects: ({ group: T.Group; model: ReturnType<typeof model>; act: number; ready: boolean } | undefined)[] = [];
  /** An upright window is narrow, so there the things stand closer to the middle of their screen. */
  const place = (group: T.Group, i: number) => {
    const { along, out, up = 0, turn } = exhibits[i],
      { at, along: way, out: ahead, turn: facing } = screens[i],
      a = along * (camera.aspect < 0.9 ? 0.62 : 1);
    put(group, at.x + way.x * a + ahead.x * out, up, at.z + way.z * a + ahead.z * out, facing + turn);
  };
  function exhibit(i: number) {
    const { id, size, up = 0 } = exhibits[i],
      made = model(id),
      root = made.turn.children[0],
      group = new T.Group();
    made.pose(0, 0, 0, 0, -9, 1);
    if (id !== "murmuration") root.rotation.set(0, 0, 0);
    made.turn.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(made.turn),
      whole = box.getSize(new T.Vector3()),
      centre = box.getCenter(new T.Vector3()),
      scale = size / max(whole.x, whole.y);
    root.position.set(-centre.x, -box.min.y, -centre.z);
    group.scale.setScalar(scale);
    group.add(made.turn);
    if (!up) lay(group, whole.x * 1.35, whole.z * 1.5, 0, 0.006 / scale, shadow);
    if (i === watch) lay(group, 4 / scale, 7 / scale, whole.z / 2 + 3.5 / scale, 0.016 / scale, ray);
    place(group, i);
    const object = { group, model: made, act: 0, ready: false };
    objects[i] = object;
    group.visible = false;
    // Its shapes go to the graphics chip now, in a corner that nobody sees, and not in the moment it comes into view.
    void warm(group).then(() => {
      work.push(() => {
        const parts: T.Object3D[] = [];
        group.traverse((part) => part.frustumCulled && parts.push(part));
        parts.forEach((part) => (part.frustumCulled = false));
        mirror.scissor.set(0, 0, 8, 8);
        group.visible = mirror.scissorTest = true;
        renderer.setRenderTarget(mirror);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        group.visible = mirror.scissorTest = false;
        parts.forEach((part) => (part.frustumCulled = true));
        object.ready = anew = true;
      });
      if (!working) next();
    });
  }

  // Where the visitor stands at every stop, worked out from the shape of the window.
  const camera = new T.PerspectiveCamera(45, 1, 0.12, 170),
    ghost = camera.clone();
  let route = new T.CatmullRomCurve3(),
    strides: number[][] = [],
    views: { yaw: number; pitch: number }[] = [],
    tops: number[] = [],
    end = 1,
    [width, height] = [1, 1];
  const size = new T.Vector2();
  // Prepares the graphics chip for both ways a thing is drawn, on the page and in the floor, without holding up the page.
  function warm(thing: T.Object3D) {
    const both = [null, mirror].map((target) => {
      renderer.setRenderTarget(target);
      return renderer.compileAsync(thing, camera, scene);
    });
    renderer.setRenderTarget(null);
    return Promise.all(both);
  }
  function measure() {
    renderer.getSize(size);
    [width, height] = [size.x, size.y];
    const aspect = width / height,
      upright = aspect < 0.9,
      // In an upright window the screen hangs right under the header, wherever the canvas begins.
      brow = (2 * (76 - parseFloat(getComputedStyle(renderer.domElement).top))) / height;
    camera.aspect = aspect;
    camera.fov = upright ? 62 : aspect > 2 ? 40 : 45;
    camera.updateProjectionMatrix();
    const tall = tan((camera.fov * PI) / 360),
      across = tall * aspect,
      eye = upright ? 2.7 : 1.7;
    const points: T.Vector3[] = [new T.Vector3(0, eye, upright ? 13 : 8.5), new T.Vector3(0, eye, -2)];
    views = [{ yaw: 0, pitch: upright ? -0.16 : 0.05 }];
    // The whole logo fits into an upright window.
    door.scale.setScalar(upright ? 0.66 : 1);
    screens.forEach(({ at, w, h, turn, hand, along, out }, i) => {
      const end = i === stage,
        // The name lies clear of the words at the side. On a phone it is smaller, nearer and never cut off.
        [size, near, a] = upright ? [0.78, 2.45, 2.1 - w / 2 + (hand > 0 ? 1.1 : 0.5)] : [1, 2.1, 3.8 - w / 2];
      walls[i].label.scale.setScalar(size);
      walls[i].label.position.set(at.x + out.x * near + along.x * a, 0.012, at.z + out.z * near + along.z * a);
      const far = max(w / 2 / ((upright ? (end ? 0.84 : min(0.95, 0.63 / aspect)) : end ? 0.4 : 0.54) * across), h / 2 / ((upright ? 0.46 : end ? 0.76 : 0.56) * tall)),
        from = turn * 0.7,
        [px, pz] = [at.x + far * sin(from), at.z + far * cos(from)];
      const [dx, dy, dz] = [at.x - px, at.y - eye, at.z - pz];
      views.push({
        yaw: atan2(-dx, -dz) + atan((upright ? 0 : 0.22) * across),
        pitch: atan2(dy, hypot(dx, dz)) - atan(upright ? (1 - brow) * tall - (0.53 * h) / far : (end ? 0.06 : 0.2) * tall),
      });
      points.push(new T.Vector3(px, eye, pz));
      // Past the inner edge of the screen, then on to the next.
      if (!end) points.push(new T.Vector3(hand > 0 ? -1.3 : 3, eye, at.z - 0.8));
    });
    // At the end the last film fills the window.
    const { at: last, h: tallest } = screens[stage],
      near = tallest / 2 / ((upright ? 0.98 : 1.16) * tall);
    points.push(new T.Vector3((points[points.length - 1].x + last.x) / 2, mix(eye, last.y, 0.6), (points[points.length - 1].z + last.z + near) / 2), new T.Vector3(last.x, last.y, last.z + near));
    views.push({ yaw: 0, pitch: 0 });
    route = new T.CatmullRomCurve3(points);
    // The points do not lie evenly, so every stretch between two stops notes how far along it the visitor is after each part of it.
    strides = Array.from({ length: total + 1 }, (_, s) => {
      const way = Array.from({ length: 25 }, (_, j) => route.getPoint((s + j / 24) / (total + 1)));
      let sum = 0;
      return way.map((p, j) => (sum += j ? p.distanceTo(way[j - 1]) : 0)).map((n) => n / sum);
    });
    objects.forEach((object, i) => object && place(object.group, i));
    tops = stops.map((stop) => stop.offsetTop);
    end = max(1, section.offsetHeight - height - tops[stage]);
    const share = (phone ? 0.42 : 0.5) * renderer.getPixelRatio();
    mirror.setSize(round(width * share), round(height * share));
    eyeAt.uSize.value = height * renderer.getPixelRatio() * 0.055;
    anew = true;
  }
  /** The place on the route for a walk at an even pace. */
  const stride = (at: number) => {
    const s = clamp(Math.floor(at + 1), 0, total),
      part = clamp(at + 1 - s),
      way = strides[s],
      j = clamp(way.findIndex((n) => n >= part), 1, 24);
    return (s + (j - 1 + (part - way[j - 1]) / (way[j] - way[j - 1])) / 24) / (total + 1);
  };
  // From minus one at the entrance through 0 to 7 at the screens, and on to 8 behind the last.
  const progress = (down: number) => {
    if (down < tops[0]) return max(-1, down / tops[0] - 1);
    if (down >= tops[stage]) return stage + min(1, (down - tops[stage]) / end);
    const i = tops.findLastIndex((top) => top <= down);
    return i + (down - tops[i]) / (tops[i + 1] - tops[i]);
  };

  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    page = new T.Mesh<T.PlaneGeometry, T.ShaderMaterial>(new T.PlaneGeometry(2, 2)),
    sheet = new T.Scene().add(page);
  const develops = (fragmentShader: string, uniforms: Record<string, T.IUniform>, more: T.ShaderMaterialParameters = {}) =>
    new T.ShaderMaterial({
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader,
      uniforms: { uMap: { value: null as T.Texture | null }, ...uniforms },
      depthTest: false,
      depthWrite: false,
      ...more,
    });
  const copy = develops(
      // Every hall keeps something of its own colour, whatever plays.
      `uniform sampler2D uMap; uniform vec3 uTint; uniform float uLod, uShare; varying vec2 vUv;
        void main() {
          vec3 c = pow(textureLod(uMap, vUv, uLod).rgb, vec3(2.2)), all = pow(textureLod(uMap, vec2(.5), 9.).rgb, vec3(2.2));
          float level = dot(all, vec3(.3, .6, .1)) + .06;
          gl_FragColor = vec4(mix(c / level * .4, uTint * (.45 + .55 * dot(c, vec3(.3, .6, .1)) / level), .66) * (1. + level), uShare);
        }`,
      { uTint: { value: new T.Color() }, uLod: { value: 5 }, uShare: { value: 1 } },
      { transparent: true },
    ),
    keep = develops("uniform sampler2D uMap; varying vec2 vUv; void main() { gl_FragColor = vec4(texture(uMap, vUv).rgb, 1.); }", {}),
    glass = develops(lens, { uPart: { value: new T.Vector2(1, 1) }, uTime: shared.uTime }),
    backing = { uSize: { value: size }, uBox: { value: new T.Vector4() }, uSoft: { value: 1 }, uDark: { value: 0 } },
    behind = develops(hush, backing, { transparent: true });
  /** Runs one picture through a shader, into a part of a sheet. */
  function pour(look: T.ShaderMaterial, map: T.Texture, onto: T.WebGLRenderTarget, x: number, y: number, w: number, h: number) {
    page.material = look;
    look.uniforms.uMap.value = map;
    onto.viewport.set(x, y, w, h);
    onto.scissor.set(x, y, w, h);
    onto.scissorTest = true;
    renderer.autoClear = false;
    renderer.setRenderTarget(onto);
    renderer.render(sheet, flat);
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
  }
  /** Keeps two small copies of a film, which light the hall. A new film changes the light little by little. */
  function develop(i: number, share: number) {
    copy.uniforms.uTint.value = shared.uKey.value[i];
    copy.uniforms.uShare.value = share;
    [5, 8.4].forEach((lod, row) => {
      copy.uniforms.uLod.value = films[i] ? lod - (phone ? 0.7 : 0) : 0;
      pour(copy, films[i]?.map ?? blank, cards, i * 32, row * 18, 32, 18);
    });
  }

  // The security screen is a window onto the sheet of four pictures. A camera that is chosen comes closer, and then has the sheet to itself.
  const view = new T.Vector3(0, 0, 1),
    left3 = view.clone(),
    dials = walls.flatMap(({ show }) => [show.uniforms.uSwitch, show.uniforms.uDim]),
    marks: number[][] = [];
  let chosen = 0,
    since = -9,
    alone = -1,
    tick = 0;
  /** Where a point of the hall ends up in a picture, once the lens has bent it. */
  const spotted = (x: number, y: number, z: number) => {
    corner.set(x, y, z).project(guard);
    const [a, b] = [corner.x / 2, corner.y / 2];
    let [u, v] = [a, b];
    for (let i = 0; i < 5; i++) {
      const pull = (1 + bend / 2) / (1 + bend * (u * u + v * v));
      [u, v] = [a * pull, b * pull];
    }
    return [u + 0.5, v + 0.5];
  };
  /** One picture from one of the four cameras: the entrance, the hall, the loading bay and the control room. */
  function observe(k: number) {
    const { x, z } = camera.position,
      there = [0, watch, 2, watch][k],
      { at, out } = screens[there],
      // Where nobody is, the camera pans to and fro.
      pan = k % 2 ? 0 : sin(shared.uTime.value * 0.3 + k) * 0.7;
    // Where it hangs, where it looks, and how many metres of height it sees there.
    const [from, to, sees] = [
      [[5.4, 5.6, 8.4], [-0.3 + pan, 2.5, -3], 8.4],
      [[side - 1.2, 5, z + 6.4], [x + 1.5, 1.6, z - 1.6], 6],
      [[-5.5, 4.4, at.z + 6.5], [4.9 + pan, 1.7, at.z + 2.2], 5],
      [[at.x - 2.4, 4.2, at.z + 2.2], [x + 0.5, 1.6, z], 5],
    ][k] as [number[], number[], number];
    guard.position.fromArray(from);
    corner.fromArray(to);
    guard.fov = (atan(sees / 2 / corner.distanceTo(guard.position)) * 360) / PI;
    guard.updateProjectionMatrix();
    guard.lookAt(corner);
    guard.updateMatrixWorld();
    // All of this is set again for the visitor afterwards.
    objects.forEach((object, i) => object && (object.group.visible = object.ready && i === there));
    walls.forEach(({ label }, i) => (label.visible = k % 2 > 0 && i === there));
    left.visible = right.visible = !k;
    if (!k) {
      left.rotation.y = right.rotation.y = 0;
      right.position.x = -(left.position.x = -3.4);
      metal.opacity = 1;
      metal.emissiveIntensity = 0;
    }
    lamps[0].color.copy(k ? shared.uKey.value[there] : white).lerp(white, 0.4);
    lamps[0].intensity = 60;
    if (k) lamps[0].position.copy(at).addScaledVector(out, 1.4);
    else lamps[0].position.set(3, 5, 3);
    visitor.body.visible = k % 2 > 0;
    visitor.body.position.set(x, visitor.body.position.y, z);
    visitor.body.rotation.y = camera.rotation.y;
    floor.material = matt;
    air.visible = false;
    shared.uMirrored.value = 1;
    // For them every light is on, and every screen.
    const [wash, lights, levels] = [shared.uWash.value, [...on], dials.map((dial) => dial.value)];
    shared.uWash.value = 0.9;
    on.fill(1);
    dials.forEach((dial) => (dial.value = 1));
    const [w, h] = alone < 0 ? [sheetWide / 2, sheetHigh / 2] : [sheetWide, sheetHigh];
    shot.viewport.set(0, 0, w, h);
    renderer.setRenderTarget(shot);
    renderer.render(scene, guard);
    visitor.body.visible = false;
    floor.material = lacquered;
    air.visible = true;
    shared.uMirrored.value = 0;
    shared.uWash.value = wash;
    lights.forEach((light, i) => (on[i] = light));
    dials.forEach((dial, i) => (dial.value = levels[i]));
    glass.uniforms.uPart.value.set(w / sheetWide, h / sheetHigh);
    pour(glass, shot.texture, feed, alone < 0 ? (k % 2) * w : 0, alone < 0 && k < 2 ? h : 0, w, h);
    if (k % 2) {
      const [foot, head] = [spotted(x, -0.05, z), spotted(x, 1.9, z)],
        tall = head[1] - foot[1];
      marks[k] = [(foot[0] + head[0]) / 2, (foot[1] + head[1]) / 2, tall * 0.34, tall * 1.08];
    }
  }
  function watchOver(pick: number, clock: number, still: boolean, calm: boolean, busy: boolean) {
    const seen = walls[watch].show.uniforms;
    if (pick !== chosen) {
      chosen = pick;
      since = clock;
      left3.copy(view);
      // The others are back on the wall before the view leaves the one that was alone.
      if (alone >= 0) {
        alone = -1;
        [0, 1, 2, 3].forEach(observe);
      }
    }
    const by = calm ? 1 : soft((clock - since) / 0.75);
    if (pick) view.set(((pick - 1) % 2) / 2, pick > 2 ? 0 : 0.5, 0.5);
    else view.set(0, 0, 1);
    view.lerpVectors(left3, view, by);
    const moving = by < 1;
    if (!moving && pick && alone < 0) {
      alone = pick - 1;
      filmed = 0;
    }
    if (!busy && clock - filmed > (still ? 1 : (alone < 0 ? 0.9 : 1.8) / (phone ? 30 : 60))) {
      // The two with somebody in them come round more often. A calm visitor jumps from stop to stop, so there all four follow at once.
      if (alone >= 0) observe(alone);
      else if (filmed && !calm) observe([1, 3, 0, 1, 3, 2][tick++ % 6]);
      else [0, 1, 2, 3].forEach(observe);
      filmed = clock;
    }
    seen.uFeed.value = alone < 0 ? 2 : 1;
    if (alone < 0) seen.uView.value.copy(view);
    else seen.uView.value.set(0, 0, 1);
    watching.draw(view, marks, clock, moving, still);
  }

  let t = NaN,
    speed = 0,
    now = 0,
    gathered = 0,
    awake = 0,
    here = -9,
    talk: HTMLElement | null = null,
    away = true,
    was = 0,
    lit = 0.3,
    filmed = 0,
    clap = 0,
    melting = -1,
    melt = 0,
    anew = true,
    odd = false;
  const warming = Array<number>(total).fill(0),
    held = Array<number>(total).fill(NaN);
  const white = new T.Color(1, 1, 1),
    corner = new T.Vector3(),
    turned = new T.Matrix4(),
    ahead = new T.Vector3();
  const bias = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  /** Whoever stands in front of a stop sees its words, and can press its screen. */
  const enter = (next: number) => {
    if (next === here) return;
    stops[here]?.removeAttribute("data-here");
    stops[next]?.setAttribute("data-here", "");
    doorway.toggleAttribute("data-here", next === -1);
    here = next;
    if (next > -2) talk = (stops[next] ?? doorway).querySelector(".words");
  };
  /** The visitor has left the hall: no screen lies over the page, and no film runs on. */
  function rest() {
    if (away) return;
    away = true;
    enter(-9);
    films.forEach((film) => film?.rest?.());
    filmed = 0;
    anew = true;
  }

  /** Draws the hall for a place on the page, on a canvas that begins that far over the window. A calm visitor is not walked through it: the view changes from stop to stop. */
  function draw(box: { top: number; bottom: number }, over: number, step: number, eye: { x: number; y: number }, calm: boolean) {
    const down = -box.top,
      want = progress(down),
      paused = section.dataset.films === "off",
      clock = performance.now() / 1000,
      // The lights and the letters keep to the clock, so that a slow start does not leave the hall dark.
      passed = away ? 0 : min(0.25, clock - was);
    away = false;
    was = clock;
    now += step;
    if (!calm && !paused) shared.uTime.value += step;
    // The floor is blurred, so nobody sees that its picture is one behind: it is drawn every second time.
    odd = !odd;
    const floors = anew || calm || odd;
    anew = false;
    // Which words are on, and which screen can be pressed.
    const near = height * min(1, (tops[1] - tops[0]) / height / 1.25),
      last = tops.findLastIndex((top) => top - down < near * 0.46);
    enter(last < 0 ? (down < tops[0] - height * 0.95 ? -1 : -9) : last === stage || tops[last + 1] - down > near * (height > width ? 0.82 : 0.95) ? last : -9);
    // A long way is not walked but cut, like in a film.
    if (Number.isNaN(t) || abs(want - t) > 2.4) {
      t = want - sign(want - t || 0) * (Number.isNaN(t) ? 0 : 0.9);
      speed = 0;
      anew = true;
    }
    if (calm) t = last < 0 ? -1 : last;
    else {
      // The visitor has some weight: no jolt when the page starts to move, and none when it stops.
      const pull = 11 * step,
        fade = 1 / (1 + pull + 0.48 * pull ** 2 + 0.235 * pull ** 3),
        push = (speed + 11 * (t - want)) * step;
      speed = (speed - 11 * push) * fade;
      t = want + (t - want + push) * fade;
    }
    // It stays at a stop until the words have gone, and never quite stands still while you scroll.
    const whole = clamp(Math.floor(t), -1, total - 1),
      part = t - whole,
      at = whole + (whole === total - 1 ? part : 0.16 * part + 0.84 * soft((part - 0.16) / (height > width ? 0.56 : 0.84))),
      /** Moves a value on by one picture, or all the way for a calm visitor. */
      ease = (from: number, to: number, pace: number) => (calm ? to : from + (to - from) * (1 - Math.exp(-step * pace)));

    const picks = stops.map((stop) => Number(stop.dataset.pick ?? 0));
    // The hall goes dark for the fold up mirror, until somebody turns up its light.
    lit = ease(lit, lightLevels[picks[morning]] ?? 1, 6);
    const dawn = soft((at - 4.86) / 0.16) * lit,
      dusk = soft((at - 4.42) / 0.3) * (1 - soft((at - 5.35) / 0.35)),
      night = dusk * (1 - dawn);
    // Whoever comes in at a later stop still sees the lights go on.
    awake = calm ? 1 : min(1, awake + passed * 0.9);
    shared.uWash.value = soft(awake * 1.6) * (soft((at + 0.62) / 0.5) * 0.5 * (1 - 0.94 * night) + 0.05);

    screens.forEach((_, i) => {
      const film = films[i],
        fresh = Number.isNaN(held[i]);
      if (picks[i] !== held[i] && !fresh && !calm) {
        // What was on melts into the new film. A slider only moves what is there.
        if (![2, 4, watch].includes(i)) {
          pour(keep, walls[i].show.uniforms.uMap.value, before, 0, 0, sheetWide, sheetHigh);
          melting = i;
          melt = 1;
        }
        if (i === stage) clap = 1;
      }
      held[i] = picks[i];
      const changed = film ? film.run(now, picks[i], !calm && !paused && i > at - 0.9 && i < at + 1.15) : fresh;
      if (changed) {
        // Words that would come up one by one are simply there.
        if (calm) film?.run(now + 9, picks[i], false);
        if (film) walls[i].show.uniforms.uMap.value = film.map;
        warming[i] = 1;
      }
      if (changed || warming[i] > 0) develop(i, fresh || calm ? 1 : 1 - Math.exp(-step * 5));
      warming[i] -= step;
      walls[i].show.uniforms.uFade.value = i === melting ? soft(melt) : 0;
      // One after the other the screens light up while you come in.
      const open = clamp((at + 0.66 - i * 0.052) / 0.13) * soft((awake - 0.25 - 0.1 * min(3.5, abs(i - round(at)))) / 0.4),
        // The one in front of the visitor has the hall to itself.
        dim = i === min(round(at), stage) || at < -0.4 ? 1 : 1 - 0.62 * soft(1.35 - abs(at - round(at)) * 3);
      walls[i].show.uniforms.uSwitch.value = open;
      walls[i].show.uniforms.uDim.value = dim * (i === morning ? 1 : 1 - 0.8 * night);
      on[i] = soft(open) * dim * (i === morning ? 1 : 1 - 0.95 * night);
    });
    melt = max(0, melt - step * 1.7);

    // Where the visitor stands and looks.
    corner.copy(camera.position);
    route.getPoint(stride(at), camera.position);
    const k = clamp(whole + 1, 0, views.length - 2),
      by = soft(at - whole),
      sway = height > width ? 0.3 : 1,
      // At a stop an upright window looks down, to leave room for the words. On the way it looks up again, and the hall fills it.
      nod = height > width && whole >= 0 && whole < stage ? 0.72 * by * (1 - by) : 0;
    camera.position.x += eye.x * 0.22 * sway;
    camera.position.y += eye.y * 0.1 * sway;
    camera.rotation.set(mix(views[k].pitch, views[k + 1].pitch, by) + nod + eye.y * 0.014, mix(views[k].yaw, views[k + 1].yaw, by) - eye.x * 0.035 * sway, 0, "YXZ");
    camera.updateMatrixWorld();
    eyeAt.uEye.value.copy(camera.position);

    // The security cameras watch while the visitor is near their screen. From afar one picture a second will do.
    if (at > watch - 1.1 && at < watch + 0.9) {
      visitor.walk(corner.distanceTo(camera.position), step);
      watchOver(picks[watch], clock, calm || paused || at < watch - 0.75, calm, phone && !calm && floors);
    }
    walls.forEach(({ label }, i) => (label.visible = i > at - 1.2 && i < at + 2.4));
    // The words of the last stop stand where its name lies, so the name goes out on the way there.
    walls[stage].label.material.uniforms.uShow.value = soft((stage - at - 0.2) / 0.4);

    // Dust becomes the letters, and the letters swing open.
    gathered = calm ? 1 : clamp(gathered + passed * (box.top < height * 0.5 ? 0.5 : -1));
    const solid = soft((gathered - 0.74) / 0.22),
      open = soft((at + 0.72) / 0.34);
    left.visible = right.visible = solid > 0 && at < -0.2;
    cloud.visible = solid < 1 && at < -0.2;
    metal.opacity = solid;
    metal.emissiveIntensity = 1.4 * solid * (1 - soft((gathered - 0.86) / 0.14));
    grain.uGather.value = gathered / 0.8;
    grain.uGlow.value = 1 - solid;
    scene.environmentIntensity = 0.55 * (1 - 0.9 * night);
    left.rotation.y = open * 1.25;
    right.rotation.y = -open * 1.25;
    left.position.x = -3.4 - open * 3.4;
    right.position.x = 3.4 + open * 3.4;

    lamps.forEach((lamp, n) => {
      const i = clamp(Math.floor(at + 0.35) + n, 0, total - 1),
        { at: hang, out } = screens[i];
      lamp.position.copy(hang).addScaledVector(out, 0.7);
      lamp.color.copy(shared.uKey.value[i]).lerp(white, 0.25);
      lamp.intensity = on[i] * 46;
    });

    exhibits.forEach(({ id, roll = 0 }, i) => {
      const object = objects[i];
      if (!object) return;
      object.group.visible = object.ready && abs(i - at) < 1.4;
      if (!object.group.visible) return;
      const turn = i === 3 ? picks[i] : i === watch ? 1 : 0;
      object.act = ease(object.act, turn, 3.5);
      if (i === stage) {
        clap = max(0, clap - step * 2.6);
        object.act = clap > 0.35 ? min(1, object.act + step * 14) : max(0, object.act - step * 5);
      }
      const pass = clamp(at - i, -1, 1);
      object.model.pose(pass * roll * 0.5, eye.x * 0.5, eye.y * 0.5, object.act, i === 4 ? picks[i] + 3 : -9, i === morning ? lit * dawn : 1);
      if (id !== "murmuration") object.model.turn.children[0].rotation.set(0, 0, 0);
      object.model.turn.rotation.y = eye.x * 0.16 + pass * (roll ? 0.1 : 0.5);
    });

    // The hall upside down, for the floor.
    if (floors) {
      ghost.projectionMatrix.copy(camera.projectionMatrix);
      ghost.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      ghost.position.copy(camera.position).setY(-camera.position.y);
      turned.extractRotation(camera.matrixWorld);
      ghost.up.set(0, 1, 0).applyMatrix4(turned);
      ghost.up.y *= -1;
      ahead.set(0, 0, -1).applyMatrix4(turned);
      ahead.y *= -1;
      ghost.lookAt(ahead.add(ghost.position));
      ghost.updateMatrixWorld();
      floorAt.uMirrorAt.value.copy(bias).multiply(ghost.projectionMatrix).multiply(ghost.matrixWorldInverse);
      floor.visible = air.visible = false;
      walls.forEach(({ label }) => (label.userData.shown = label.visible) && (label.visible = false));
      shared.uMirrored.value = 1;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, ghost);
      shared.uMirrored.value = 0;
      floor.visible = air.visible = true;
      walls.forEach(({ label }) => (label.visible = label.userData.shown));
    }

    renderer.setRenderTarget(null);
    const upper = max(0, box.top - over),
      lower = min(height, box.bottom - over);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, height - lower, width, lower - upper);
    renderer.setScissorTest(true);
    renderer.render(scene, camera);
    backing.uDark.value = ease(backing.uDark.value, here > -2 && !low.matches ? 0.9 : 0, here > -2 ? 5 : 16);
    if (talk && backing.uDark.value > 0.01) {
      const words = talk.getBoundingClientRect(),
        upright = camera.aspect < 0.9,
        // Beside the words it stops where they do. In an upright window it goes on to the edges.
        right = upright ? width * 2 : words.right - 60,
        lowest = upright ? -height : height - words.bottom + over;
      const highest = height - words.top + over - 20;
      backing.uBox.value.set((right - width) / 2, (highest + lowest) / 2, (right + width) / 2, (highest - lowest) / 2);
      backing.uSoft.value = upright ? 120 : 210;
      page.material = behind;
      renderer.autoClear = false;
      renderer.render(sheet, flat);
      renderer.autoClear = true;
    }

    // The giant screen is a link, exactly as large as it looks, and never beyond the hall.
    const look = looks[here];
    if (look) {
      const { at: centre, along, w, h } = screens[here];
      look.style.clipPath = `polygon(${[[-1, 1], [1, 1], [1, -1], [-1, -1]]
        .map(([x, y]) => {
          corner.copy(centre).addScaledVector(along, (x * w) / 2).setY(centre.y + (y * h) / 2).project(camera);
          return `${((corner.x + 1) / 2) * width}px ${clamp(((1 - corner.y) / 2) * height, upper, lower) + over}px`;
        })
        .join()})`;
    }
  }

  // Someone who moves on with the keyboard is taken to the stop, not left between two. In a low window the words are always there.
  const follow = (e: FocusEvent) => {
    const stop = !low.matches && (e.target as Element).closest("article");
    if (stop && !stop.hasAttribute("data-here") && (e.target as Element).matches(":focus-visible")) stop.scrollIntoView();
  };
  section.addEventListener("focusin", follow);
  // A press on one of the four pictures brings it closer, and another one puts it back.
  const closer = (e: MouseEvent) => {
    e.preventDefault();
    const { at, along, out } = screens[watch],
      frame = renderer.domElement.getBoundingClientRect();
    corner.set(((e.clientX - frame.left) / width) * 2 - 1, 1 - ((e.clientY - frame.top) / height) * 2, 0.5).unproject(camera).sub(camera.position);
    corner.multiplyScalar(ahead.copy(at).sub(camera.position).dot(out) / corner.dot(out)).add(camera.position).sub(at);
    const pick = chosen ? 0 : 1 + Number(corner.dot(along) > 0) + 2 * Number(corner.y < 0);
    stops[watch].querySelectorAll<HTMLButtonElement>(".switch button")[pick]?.click();
  };
  looks[watch]?.addEventListener("click", closer);

  // Everything is made ready on the way here, one thing at a time, so that nobody trips over the work.
  let working = 0;
  const work: (() => void)[] = [
    ...screens.flatMap((_, i) => [
      () => renderer.initTexture(names[i]),
      () => {
        if (!films[i]?.run(0, Number(stops[i].dataset.pick ?? 0), false)) return;
        walls[i].show.uniforms.uMap.value = films[i]!.map;
        develop(i, 1);
      },
      () => exhibit(i),
    ]),
    // The first look through a security camera takes the longest, so nobody waits for it.
    ...[0, 1, 2, 3].map((k) => () => {
      if (alone < 0) observe(k);
    }),
  ];
  const next = () => {
    work.shift()?.();
    working = work.length ? window.setTimeout(next, 40) : 0;
  };
  measure();
  // These are only put in place while they are used, so they are prepared apart from the hall.
  const spare = [copy, keep, glass, behind].map((look) => {
    page.material = look;
    renderer.setRenderTarget(look === behind ? null : mirror);
    return renderer.compileAsync(sheet, flat);
  });
  floor.material = matt;
  spare.push(warm(floor).then(() => sheet));
  floor.material = lacquered;
  return {
    draw,
    rest,
    measure,
    ready: Promise.all([warm(scene), ...spare]).then(() => {
      if (!working) next();
    }),
    close() {
      clearTimeout(working);
      working = -1; // whatever is still being prepared may not start the queue again
      delete section.dataset.live;
      section.removeEventListener("focusin", follow);
      looks[watch]?.removeEventListener("click", closer);
      films.forEach((film) => film?.close());
      [scene, sheet].forEach((all) =>
        all.traverse((m) => {
          if (m instanceof T.Mesh || m instanceof T.Points) {
            m.geometry.dispose();
            (m.material as T.Material).dispose();
          }
        }),
      );
      [cards, mirror, shot, feed, before, matt, copy, keep, glass, behind, blank, watching.map, ...names].forEach((thing) => thing.dispose());
    },
  };
}
