// The wall of the control room, in metres, and where its camera stands. The wall is a part of a cylinder round the operator's chair.
// Under each film is a chin with its name. A place is the middle of the whole set.
export const screen = { w: 1.6, h: 0.9, chin: 0.24, gap: 0.1 };
export const height = screen.h + screen.chin;
export type Place = { x: number; y: number; z: number; turn: number };
export type Box = { x: number; y: number; w: number; h: number };

const step = 0.235;
export const radius = (screen.w + screen.gap) / step;
/** Where the eight screens hang: four by two, or two by four in an upright window. */
export const hang = (across: number): Place[] =>
  Array.from({ length: 8 }, (_, i) => {
    const turn = ((i % across) - (across - 1) / 2) * step;
    return { x: radius * Math.sin(turn), y: ((8 / across - 1) / 2 - Math.floor(i / across)) * (height + screen.gap), z: radius * (1 - Math.cos(turn)), turn: -turn };
  });
export const corners = ({ x, y, z, turn }: Place) =>
  [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [x + (a * screen.w * Math.cos(turn)) / 2, y + (b * height) / 2, z - (a * screen.w * Math.sin(turn)) / 2]);

/** How far back the camera stands, with this many pixels to a metre at one metre, so that the wall just fills a box. */
export function fit(places: Place[], box: Pick<Box, "w" | "h">, scale: number) {
  const points = places.flatMap(corners);
  return Math.max(...points.map(([x, y, z]) => z + Math.max((Math.abs(x) * 2) / box.w, (Math.abs(y) * 2) / box.h) * scale));
}
