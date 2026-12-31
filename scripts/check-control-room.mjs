// The control room: in every window all eight screens are whole, inside their box and clear of each other, and each has its still.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { corners, fit, hang } from "../lib/control-room.ts";

for (const [across, w, h] of [[4, 1272, 380], [4, 1740, 500], [4, 700, 260], [2, 350, 430], [2, 280, 350], [2, 700, 860]]) {
  const places = hang(across),
    far = fit(places, { w, h }, 1000);
  const seen = places.map((place) => {
    const points = corners(place).map(([x, y, z]) => [(x * 1000) / (far - z), (y * 1000) / (far - z)]),
      [xs, ys] = [0, 1].map((k) => points.map((p) => p[k]));
    return { left: Math.min(...xs), right: Math.max(...xs), low: Math.min(...ys), high: Math.max(...ys) };
  });
  const near = (n, most) => assert.ok(n <= most + 1e-6, `a screen leaves a box of ${w} by ${h}`);
  for (const { left, right, low, high } of seen) {
    near(Math.max(-left, right), w / 2);
    near(Math.max(-low, high), h / 2);
  }
  seen.forEach((a, i) =>
    seen.slice(i + 1).forEach((b) => assert.ok(a.right < b.left || b.right < a.left || a.high < b.low || b.high < a.low, `two screens overlap in ${w} by ${h}`)),
  );
  assert.ok(seen.some(({ right, high }) => right > w / 2 - 1 || high > h / 2 - 1), "the wall fills its box");
}
const kinds = [...readFileSync(new URL("../lib/portfolio-projects.ts", import.meta.url), "utf8").matchAll(/\bkind: "(\w+)"/g)].map(([, kind]) => kind);
for (const kind of kinds) assert.ok(existsSync(new URL(`../public/control-room/${kind}.webp`, import.meta.url)), `the still ${kind} is there`);
console.log("control room: eight screens fit six windows,", kinds.length, "stills");
