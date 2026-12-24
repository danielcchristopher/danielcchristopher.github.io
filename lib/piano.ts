// The piano in the photograph. u counts its 52 white keys from the lowest, v runs from the front edge (0) to the back (1).
// The eight numbers turn u and v into pixels of the 1276 by 2000 picture. They were measured from the picture itself.
const h = [-123.3968, -137.6715, 872.0581, 153.2884, 79.00411, 1507.302, 0.8801573, -0.01633589];
export type Point = [number, number];

export function at(u: number, v: number): Point {
  const U = u / 52,
    d = h[6] * U + h[7] * v + 1;
  return [(h[0] * U + h[1] * v + h[2]) / d, (h[3] * U + h[4] * v + h[5]) / d];
}
/** The other way round: from a pixel of the picture to a place on the keyboard. */
export function under(x: number, y: number): Point {
  const a = h[0] - x * h[6],
    b = h[1] - x * h[7],
    c = h[3] - y * h[6],
    d = h[4] - y * h[7],
    det = a * d - b * c;
  return [(((x - h[2]) * d - b * (y - h[5])) / det) * 52, (a * (y - h[5]) - (x - h[2]) * c) / det];
}

const LOWEST = 21; // A0, as MIDI counts
const whites = [0, 2, 3, 5, 7, 8, 10]; // A B C D E F G
/** Where each black key sits against the line between its two white ones, by its step above A. */
const lean: Record<number, number> = { 1: 0.32, 4: 0.02, 6: 0.18, 9: -0.07, 11: 0.06 };
const white = (i: number) => LOWEST + 12 * Math.floor(i / 7) + whites[i % 7];

/** The note under a pixel of the picture, or nothing. */
export function keyAt(x: number, y: number) {
  const [u, v] = under(x, y);
  if (u < 0 || u >= 52 || v < -0.08 || v > 1.08) return;
  if (v > 0.45)
    for (const line of [Math.floor(u), Math.floor(u) + 1]) {
      const note = white(line - 1) + 1,
        shift = lean[(note - LOWEST) % 12];
      if (line > 0 && line < 52 && shift !== undefined && Math.abs(u - line - shift) < 0.42) return note;
    }
  return white(Math.floor(u));
}
/** The left and right edge of a key in u, and where its front begins. */
export function span(note: number): [number, number, number] {
  const octave = Math.floor((note - LOWEST) / 12),
    step = (note - LOWEST) % 12,
    i = whites.indexOf(step);
  if (i >= 0) return [octave * 7 + i, octave * 7 + i + 1, 0];
  const line = octave * 7 + whites.indexOf(step - 1) + 1 + lean[step];
  return [line - 0.42, line + 0.42, 0.45];
}
/** A stretch of keyboard as the corners of a polygon. */
export const quad = (a: number, b: number, front: number, back: number): Point[] => [at(a, front), at(a, back), at(b, back), at(b, front)];
export const points = (corners: Point[]) => corners.map((c) => c.map((n) => n.toFixed(1)).join()).join(" ");

/** Eight stretches that look equally wide in the picture, lowest first: one for each kind of work. */
export const edges = [0, 4, 8, 13, 18, 24, 32, 41, 52];
export const stretchOf = (note: number) => {
  const [a, b] = span(note);
  return edges.findLastIndex((edge) => edge <= (a + b) / 2);
};

const beat = 0.208;
const bars = [
  [60, 64, 67, 72, 76],
  [60, 62, 69, 74, 77],
  [59, 62, 67, 74, 77],
  [60, 64, 67, 72, 76],
];
/** The first four bars of Bach's Prelude in C, BWV 846, and a run up the whole keyboard to finish: [seconds, note, loudness]. */
export const tune: [number, number, number][] = [
  ...bars.flatMap((bar, i) =>
    [0, 1, 2, 3, 4, 2, 3, 4, 0, 1, 2, 3, 4, 2, 3, 4].map((n, j): [number, number, number] => [(i * 16 + j) * beat, bar[n], j % 8 ? 0.5 : 0.7]),
  ),
  ...[24, 31, 36, 43, 48, 52, 55, 60, 64, 67, 72, 76, 79, 84, 88, 91, 96, 100, 103, 108].map((note, j): [number, number, number] => [64 * beat + j * 0.075, note, j ? 0.42 + j * 0.012 : 0.8]),
];
