// The quick games of the job pages: their sums are right, and every question has one right answer.
import assert from "node:assert/strict";
import { cloud, contrast, dice, lay, long, pills, shortest, words } from "../lib/games.ts";
import { monthTrend } from "../lib/olist-reconstruction-data.ts";

/** Every order there is, without a shortcut. */
const orders = (list) => (list.length ? list.flatMap((first, i) => orders(list.toSpliced(i, 1)).map((rest) => [first, ...rest])) : [[]]);
const every = orders([1, 2, 3, 4, 5, 6]).map((rest) => [0, ...rest]);
for (let seed = 1; seed < 9; seed++) {
  const town = lay(6, dice(seed)),
    best = Math.min(...every.map((order) => long(town, order)));
  assert.ok(Math.abs(long(town, shortest(town)) - best) < 1e-9, "the shortest round is the shortest");
}

for (const r of [0.05, 0.3, 0.591, 0.95]) {
  const dots = cloud(r, dice(7)),
    mean = (of) => dots.reduce((sum, dot) => sum + of(dot), 0) / dots.length,
    x = mean((dot) => dot.x),
    y = mean((dot) => dot.y),
    shared = mean((dot) => (dot.x - x) * (dot.y - y)),
    apart = Math.sqrt(mean((dot) => (dot.x - x) ** 2) * mean((dot) => (dot.y - y) ** 2));
  assert.ok(Math.abs(-shared / apart - r) < 1e-9, "the dots have exactly the link the answer names");
  assert.ok(dots.every((dot) => dot.x > 0 && dot.x < 100 && dot.y > 0 && dot.y < 100), "and all of them are on the board");
}

assert.equal(contrast([0, 0, 0], [0, 0, 100]).toFixed(2), "21.00", "black on white");
assert.equal(contrast([0, 0, 100], [240, 100, 50]).toFixed(2), "8.59", "white on pure blue");
for (const times of [2.4, 1.2]) {
  const [low, high] = pills(times)
    .map(({ ratio }) => ratio)
    .sort((a, b) => a - b);
  assert.ok(Math.abs(high / low - times) < 0.05, "one button is this many times easier to read");
}

for (const [word, right, wrong] of words) assert.equal(new Set([right, ...wrong]).size, 3, word + " has three different answers");
const march = monthTrend.find(([month]) => month === "2018-03");
assert.equal(((march[2] / march[3]) * 100).toFixed(1), "21.4", "the worst month is the one on the Olist page");
