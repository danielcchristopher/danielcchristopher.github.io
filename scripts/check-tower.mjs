// Plays the tower without a screen: it must stand when left alone, keep the rules, and fall when it should.
import assert from "node:assert/strict";
import { H, again, blocks, factOn, free, look, step, take } from "../lib/tower.ts";
import { facts } from "../lib/tower-facts.ts";

const run = (seconds, still = false) => {
  for (let i = 0; i < seconds * 60; i++) step(1 / 60, still);
};
const move = (id, still) => {
  const { moved } = look();
  take(id);
  for (let i = 0; i < 600 && look().state === "ready" && look().moved === moved; i++) step(1 / 60, still);
};
const id = (row, slot) => blocks.findIndex((b) => b.row === row && b.slot === slot);

const carried = Array.from({ length: 36 }, (_, i) => factOn(i)).filter((fact) => fact >= 0);
assert.deepEqual(carried.sort((a, b) => a - b), facts.map((_, i) => i), "every fact sits on exactly one block");

for (const still of [false, true]) {
  run(8, still);
  assert.equal(look().state, "ready", "an untouched tower stands");
  assert.equal(look().choices.length, 33, "every row but the top is open");
  assert(!free(id(11, 1)), "the top row stays");

  move(id(3, 1), still);
  assert.equal(look().moved, 1, "a middle block comes out");
  assert.equal(blocks[10].row, 12, "and lands on top");
  assert(!free(id(11, 1)), "the row under an unfinished top stays too");

  move(id(3, 0), still);
  assert.equal(look().state, still ? "fallen" : "falling", "nothing stands on one outside block");
  run(7, still);
  assert.equal(look().state, "fallen");
  for (const { p, q } of blocks) {
    assert([...p, ...q].every(Number.isFinite), "no block is lost");
    assert(p[1] > H * 0.4 && Math.hypot(p[0], p[2]) < 9, "every block ends on the floor nearby");
  }

  again();
  run(3, still);
  assert.deepEqual([look().state, look().moved, look().best, look().choices.length], ["ready", 0, 1, 33], "it builds again and keeps the best score");
}
console.log("The tower stands, falls and builds again.");
