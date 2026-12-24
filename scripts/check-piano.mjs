// The piano in the photograph: every key must be where the picture shows it and answer with its own note.
import assert from "node:assert/strict";
import { at, edges, keyAt, span, stretchOf, tune, under } from "../lib/piano.ts";

const notes = Array.from({ length: 88 }, (_, i) => 21 + i);
for (const note of notes) {
  const [a, b, front] = span(note);
  // just inside the front of a white key, or the middle of a black one
  assert.equal(keyAt(...at((a + b) / 2, front ? 0.75 : 0.2)), note, `key ${note} answers with its own note`);
}
const [u, v] = under(...at(23.5, 0.4));
assert.ok(Math.abs(u - 23.5) < 1e-6 && Math.abs(v - 0.4) < 1e-6, "the two directions agree");
// read off the picture by eye: the lowest black key, the lowest white one, a D sharp, an F sharp, and the F above the third gap between black keys
for (const [x, y, note] of [[760, 1555, 22], [850, 1505, 21], [715, 1500, 27], [690, 1460, 30], [604, 1189, 53]]) assert.equal(keyAt(x, y), note, `${x},${y}`);
assert.equal(keyAt(1000, 1500), undefined, "his knee is not a key");
assert.equal(new Set(notes.map(stretchOf)).size, 8, "all eight kinds of work have keys");
assert.equal(edges.at(-1), 52);
assert.ok(tune.every(([, note]) => notes.includes(note)), "the tune stays on the keyboard");
assert.equal(new Set(tune.map(([, note]) => stretchOf(note))).size, 8, "the tune visits every kind of work");
console.log("piano: 88 keys in place, 8 kinds of work, tune of", tune.length, "notes");
