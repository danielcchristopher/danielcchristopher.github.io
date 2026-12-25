// The hall: its answers, how it treats slow devices, and that every kind of work has its stop and its photographs.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { carrierLeaves, reserveLeaves } from "../lib/carrier-quote.ts";
import { pacer } from "../lib/pace.ts";

// The two answers on the Route and Margin case page.
assert.equal((reserveLeaves - carrierLeaves(320)).toFixed(2), "15.62", "at £320 the reserve van wins");
assert.equal((carrierLeaves(280) - reserveLeaves).toFixed(2), "24.38", "at £280 the carrier wins");

/** Plays 400 pictures on a device where one of a given sharpness takes this long. */
const play = (seconds) => {
  const pace = pacer(1.5);
  let state = { ratio: 1.5, weak: false };
  for (let i = 0; i < 400; i++) state = pace(seconds(state.ratio, i));
  return state;
};
assert.deepEqual(play(() => 1 / 60), { ratio: 1.5, weak: false }, "a fast device stays sharp");
const slower = play((ratio) => 0.016 * ratio ** 2);
assert.ok(slower.ratio < 1.5 && slower.ratio > 0.7 && !slower.weak, "a slower one gets fewer pixels");
assert.ok(play((ratio, i) => (i % 2 && ratio > 1.2 ? 1 / 30 : 1 / 60)).ratio < 1.2, "one where every second picture is late does too");
assert.deepEqual(play(() => 1 / 30), { ratio: 1.5, weak: false }, "one that saves power at 30 pictures a second stays sharp");
assert.deepEqual(play((_, i) => (i < 60 && i % 5 === 0 ? 0.25 : 1 / 30)), { ratio: 1.5, weak: false }, "and hiccups at the start change nothing");
assert.ok(play(() => 0.2).weak, "one that cannot keep up is not walked through");
assert.deepEqual(play((ratio) => (ratio === 1.5 ? 9 : 1 / 60)), { ratio: 1.5, weak: false }, "a tab that was away says nothing about speed");

const kinds = (file) => [...readFileSync(new URL("../" + file, import.meta.url), "utf8").matchAll(/\bkind: "(\w+)"/g)].map(([, kind]) => kind),
  stops = kinds("components/hall.tsx");
assert.equal(stops.length, 8);
assert.deepEqual(stops, kinds("lib/portfolio-projects.ts"), "every name on the piano leads to its own stop, in the same order");
for (const name of ["hall", ...stops]) for (const shape of ["", "-phone"]) assert.ok(existsSync(new URL(`../public/hall/${name}${shape}.webp`, import.meta.url)), `the photograph ${name}${shape} is there`);
console.log("hall:", stops.length, "stops with photographs, two answers, five kinds of device");
