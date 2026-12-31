// The sums behind the quick games. scripts/check-games.mjs tests them before every build.
const { PI, abs, cos, hypot, log, max, min, random, sqrt } = Math;
type Chance = () => number;
/** The same row of numbers every time, for the board that is part of the page before anybody plays. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* The shortest round through a town. */
export type Place = { x: number; y: number };
const far = (a: Place, b: Place) => hypot(a.x - b.x, a.y - b.y);
export const long = (town: Place[], order: number[]) => order.reduce((sum, stop, i) => sum + far(town[stop], town[order[(i + 1) % order.length]]), 0);
export function lay(stops: number, chance: Chance) {
  const town = [{ x: 50, y: 50 }];
  while (town.length <= stops) {
    const place = { x: 9 + 82 * chance(), y: 9 + 82 * chance() };
    if (town.every((other) => far(other, place) > 19)) town.push(place);
  }
  return town;
}
/** Tries every order, and gives up on one as soon as it is longer than the best so far. */
export function shortest(town: Place[]) {
  let best = Infinity,
    order: number[] = [];
  const drive = (way: number[], so: number) => {
    if (so >= best) return;
    if (way.length === town.length) {
      const whole = long(town, way);
      if (whole < best) [best, order] = [whole, way];
      return;
    }
    town.forEach((place, i) => {
      if (!way.includes(i)) drive([...way, i], so + far(town[way[way.length - 1]], place));
    });
  };
  drive([0], 0);
  return order;
}

/* A cloud of dots with a known link. */
const people = 139;
/** Dots with exactly this correlation, as many as answered my survey. */
export function cloud(r: number, chance: Chance): Place[] {
  const bell = () => {
    for (;;) {
      const v = sqrt(-2 * log(1 - chance())) * cos(2 * PI * chance());
      if (abs(v) < 2.7) return v;
    }
  };
  const even = (list: number[]) => {
    const middle = list.reduce((sum, v) => sum + v, 0) / people,
      size = sqrt(list.reduce((sum, v) => sum + (v - middle) ** 2, 0) / people);
    return list.map((v) => (v - middle) / size);
  };
  const across = even(Array.from({ length: people }, bell)),
    other = even(Array.from({ length: people }, bell)),
    shared = across.reduce((sum, v, i) => sum + v * other[i], 0) / people,
    apart = even(other.map((v, i) => v - shared * across[i]));
  return across.map((v, i) => ({ x: 50 + 15 * v, y: 50 - 15 * (r * v + sqrt(1 - r * r) * apart[i]) }));
}

/* Two buttons and how easy they are to read. */
export type Paint = [hue: number, strong: number, light: number];
export const paint = ([hue, strong, light]: Paint) => `hsl(${hue} ${strong}% ${light}%)`;
/** The brightness that the web accessibility guidelines work with. */
function bright([hue, strong, light]: Paint) {
  const part = (n: number) => {
    const k = (n + hue / 30) % 12,
      value = light / 100 - (strong / 100) * min(light / 100, 1 - light / 100) * max(-1, min(k - 3, 9 - k, 1));
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * part(0) + 0.7152 * part(8) + 0.0722 * part(4);
}
export const contrast = (a: Paint, b: Paint) => {
  const [low, high] = [bright(a), bright(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
export type Pill = { back: Paint; front: Paint; ratio: number };
/** Two buttons, one this many times stronger than the other. */
export function pills(times: number): Pill[] {
  const make = (): Pill => {
    const hue = 360 * random(),
      dark = random() < 0.5,
      back: Paint = [hue, 35 + 45 * random(), dark ? 18 + 32 * random() : 62 + 30 * random()],
      front: Paint = [hue + 20 * random(), 60 * random(), dark ? 70 + 30 * random() : 8 + 34 * random()];
    return { back, front, ratio: contrast(back, front) };
  };
  for (;;) {
    const pair = [make(), make()],
      [low, high] = pair.map(({ ratio }) => ratio).sort((a, b) => a - b);
    if (low > 1.7 && high < 13 && abs(high / low - times) < 0.05 && abs(pair[0].back[0] - pair[1].back[0]) > 40) return pair;
  }
}

/* German words that look English. The right answer comes first, the game mixes them. */
export const words: [word: string, right: string, wrong: string[], why: string][] = [
  ["Gift", "Poison", ["A present", "A talent"], "A present is ein Geschenk."],
  ["Handy", "A mobile phone", ["Useful", "A glove"], "Useful is praktisch."],
  ["Chef", "The boss", ["A cook", "A knife"], "A cook is ein Koch."],
  ["bekommen", "To get", ["To become", "To welcome"], "To become is werden."],
  ["Rat", "Advice", ["An animal", "A wheel"], "The animal is eine Ratte."],
  ["Wand", "A wall", ["A magic stick", "A walk"], "The magic one is ein Zauberstab."],
  ["hell", "Bright", ["A very hot place", "Loud"], "It is the strongest light on my Spiegelruh mirror."],
  ["bald", "Soon", ["Without hair", "Brave"], "Without hair is kahl."],
  ["Brief", "A letter", ["Short", "A suitcase"], "Short is kurz."],
  ["Gymnasium", "A school", ["A place to train", "A stadium"], "I train in a Fitnessstudio."],
  ["also", "So", ["As well", "Always"], "As well is auch."],
  ["Fabrik", "A factory", ["Cloth", "A shop"], "Cloth is Stoff."],
];
