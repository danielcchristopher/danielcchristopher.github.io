// A tower of wooden blocks, three to a row. This file only does the sums:
// components/objects-tower.ts draws the blocks and components/tower.tsx keeps score.
export const W = 0.45,
  H = 0.268,
  D = 1.36;
const { abs, min, max, sin, cos, sqrt, exp, sign, PI } = Math;
const ROWS = 12,
  GRAVITY = 22;
// Tuned so that a careless player moves about 6 blocks, a thoughtful one 13 and a patient one 29.
const LEAN = 0.045,
  SLIP = 0.1,
  SAG = 0.02;

export type Block = {
  row: number;
  slot: number;
  // Real blocks differ by a hair, so some carry the load and some sit loose. 0 is loose.
  tight: number;
  jog: number;
  yaw: number;
  // How far it has been pulled along its own length.
  out: number;
  p: number[];
  q: number[];
  // Only used while falling: speed, spin, rotation matrix, reach and how long it has been quiet.
  v: number[];
  w: number[];
  m: number[];
  // Half the size of the upright box around it.
  far: number[];
  calm: number;
  tipped?: boolean;
};
type View = {
  state: "asleep" | "ready" | "falling" | "fallen";
  moved: number;
  best: number;
  // The best before this game.
  before: number;
  // The block that landed last.
  last: number;
  choices: { id: number; label: string }[];
};

export const blocks: Block[] = [];
// x and z: how far the tower leans, how fast, and the lean it rests at.
const lean = [0, 0],
  pace = [0, 0],
  rest = [0, 0];
// Rows get dragged out of line when a tight block leaves, and they stay there.
let slip: number[][] = [];
let phase: "still" | "carry" | "fall" | "down" | "build" = "still";
let clock = 0,
  held = -1,
  aim = 0,
  alone = false,
  touched = false,
  // The highest row, and the height the camera takes in.
  top = ROWS - 1,
  shown = 0;
let carry = { id: 0, from: [0, 0, 0], clear: [0, 0, 0], q: [0, 0, 0, 1], row: 0, slot: 0 };
let origin: { p: number[]; q: number[] }[] = [];
export const gold = 7 * 3 + 2;
// Which fact a block carries. The gold one has the first, and the ones in the middle have none.
export const factOn = (id: number) => {
  if (id === gold) return 0;
  if (id % 3 === 1) return -1;
  const place = Math.floor(id / 3) * 2 + (id % 3 ? 1 : 0);
  return id > gold ? place : place + 1;
};
let marked = -1;

let view: View = { state: "asleep", moved: 0, best: 0, before: 0, last: -1, choices: [] };
const asleep = view;
const listeners = new Set<() => void>();
export const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const recall = (best: number) => tell({ best, before: best });
export const look = () => view;
export const lookAsleep = () => asleep;
// The sound and the buzz belong to the page, so it hands them over.
let knock: (force: number) => void = () => {};
export const onKnock = (fn: typeof knock) => void (knock = fn);
function tell(change: Partial<View>) {
  view = { ...view, ...change };
  listeners.forEach((fn) => fn());
}

const inRow = (row: number, but = -1) => blocks.filter((b, i) => b.row === row && i !== but);
// The rule of the real game: the top row stays, and so does the one below until the top is full.
export function free(id: number) {
  return phase === "still" && id >= 0 && blocks[id].row < (inRow(top).length === 3 ? top : top - 1);
}

function seat(b: Block) {
  const tall = (top + 1) * H,
    y = (b.row + 0.5) * H,
    s = y / tall,
    odd = b.row % 2,
    [sx, sz] = slip[b.row] ?? [0, 0],
    across = (b.slot - 1) * W,
    along = b.jog + b.out;
  const bend = 0.75 * s * s * tall;
  const tx = 1.5 * s * lean[0],
    tz = 1.5 * s * lean[1];
  b.p = [sx + (odd ? along : across) + bend * lean[0], y, sz + (odd ? across : along) + bend * lean[1]];
  const a = (odd ? PI / 2 : 0) + b.yaw,
    c = cos(a / 2),
    n = sin(a / 2);
  // A small tip towards the lean, then the turn that crosses each row over the last.
  b.q = unit([(tz * c - tx * n) / 2, n, (-tx * c - tz * n) / 2, c]);
}
function unit(q: number[]) {
  const l = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
  return q.map((n) => n / l);
}

// What part of the weight above each block of a row carries.
function load(id: number) {
  const b = blocks[id],
    row = inRow(b.row),
    above = blocks.filter((o) => o.row > b.row);
  const axis = b.row % 2 ? 2 : 0;
  let share = 1;
  if (row.length === 3) share = (0.12 + b.tight) / row.reduce((sum, o) => sum + 0.12 + o.tight, 0);
  if (row.length === 2) {
    const other = row.find((o) => o !== b)!,
      weight = above.reduce((sum, o) => sum + o.p[axis], 0) / (above.length || 1);
    share = min(1, max(0, (weight - other.p[axis]) / (b.p[axis] - other.p[axis])));
  }
  return min(1, 0.06 + (1.05 * share * above.length) / blocks.length);
}

export const feel = (id: number) => {
  const grip = load(id);
  return grip < 0.2 ? "loose" : grip < 0.42 ? "snug" : "tight";
};

// Rows with gaps bend more, and the tower settles towards the side with less under it.
let give = 1;
function settle() {
  const flying = phase === "carry" ? carry.id : -1;
  top = blocks.reduce((high, b, id) => (id === flying ? high : max(high, b.row)), 0);
  rest[0] = rest[1] = 0;
  give = 0;
  for (let row = 0; row < top; row++) {
    const here = inRow(row),
      axis = row % 2 ? 2 : 0;
    give += [0, 2.6, 1.5, 1][here.length] ?? 1;
    const above = blocks.filter((o) => o.row > row);
    if (!here.length || !above.length) continue;
    const middle = here.reduce((sum, o) => sum + (o.slot - 1) * W, 0) / here.length;
    rest[axis / 2] -= (SAG * middle * above.length) / (W / 2) / blocks.length;
  }
  give /= ROWS;
}

// Finds a row whose edge the weight above has gone past, counting the speed it is moving at.
function tipping() {
  const tall = (top + 1) * H;
  let mass = 0;
  const sum = [0, 0, 0];
  const skip = phase === "carry" ? carry.id : -1;
  for (let row = top; row > 0; row--) {
    for (const b of inRow(row, skip)) {
      mass++;
      for (let k = 0; k < 3; k++) sum[k] += b.p[k];
    }
    const under = inRow(row - 1, skip);
    if (!under.length) return { row: row - 1, axis: 0, side: 1, edge: 0 };
    const axis = (row - 1) % 2 ? 2 : 0,
      high = sum[1] / mass,
      foot = row * H;
    const swing = 0.75 * pace[axis / 2] * ((high / tall) ** 2 - (foot / tall) ** 2) * tall;
    const weight = sum[axis] / mass + swing * sqrt((high - foot) / GRAVITY);
    const far = max(...under.map((b) => b.p[axis])) + W / 2,
      near = min(...under.map((b) => b.p[axis])) - W / 2;
    if (weight > far) return { row: row - 1, axis, side: 1, edge: far };
    if (weight < near) return { row: row - 1, axis, side: -1, edge: near };
  }
  return null;
}

/* The fall. Each block feels for contact at points along its edges. */
const probes: number[][] = [];
for (const y of [-1, 1]) {
  for (const x of [-1, 1]) for (let z = -7; z < 8; z += 2) probes.push([(x * W) / 2, (y * H) / 2, (z * D) / 14]);
  for (const z of [-1, 1]) probes.push([0, (y * H) / 2, (z * D) / 2]);
}
const ease = [12 / (H * H + D * D), 12 / (W * W + D * D), 12 / (W * W + H * H)];
const moving = (b: Block | null) => (b && b.calm < 1 ? 1 : 0);

function matrix(b: Block) {
  const [x, y, z, w] = b.q;
  b.m = [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  ];
  for (let k = 0; k < 9; k += 3) b.far[k / 3] = (abs(b.m[k]) * W + abs(b.m[k + 1]) * H + abs(b.m[k + 2]) * D) / 2;
}
// How easily a push along n, at arm r from the centre, moves this block.
function yields(b: Block | null, rx: number, ry: number, rz: number, nx: number, ny: number, nz: number) {
  if (!b || !moving(b)) return 0;
  const cx = ry * nz - rz * ny,
    cy = rz * nx - rx * nz,
    cz = rx * ny - ry * nx,
    m = b.m;
  let sum = 1;
  for (let k = 0; k < 3; k++) sum += ease[k] * (m[k] * cx + m[3 + k] * cy + m[6 + k] * cz) ** 2;
  return sum;
}
function push(b: Block | null, rx: number, ry: number, rz: number, jx: number, jy: number, jz: number) {
  if (!b || !moving(b)) return;
  const cx = ry * jz - rz * jy,
    cy = rz * jx - rx * jz,
    cz = rx * jy - ry * jx,
    m = b.m;
  b.v[0] += jx;
  b.v[1] += jy;
  b.v[2] += jz;
  for (let k = 0; k < 3; k++) {
    const turn = ease[k] * (m[k] * cx + m[3 + k] * cy + m[6 + k] * cz);
    b.w[0] += m[k] * turn;
    b.w[1] += m[3 + k] * turn;
    b.w[2] += m[6 + k] * turn;
  }
}
function rouse(b: Block) {
  b.calm = 0;
  // Whatever was resting on it has nothing to rest on now.
  for (const o of blocks) if (o.calm >= 1 && o.p[1] > b.p[1] && (o.p[0] - b.p[0]) ** 2 + (o.p[2] - b.p[2]) ** 2 < 1) o.calm = 0;
}
let loudest = 0;
// The point where two blocks meet.
const spot = [0, 0, 0];
function bump(a: Block, b: Block | null, nx: number, ny: number, nz: number, deep: number, dt: number) {
  const ax = spot[0] - a.p[0],
    ay = spot[1] - a.p[1],
    az = spot[2] - a.p[2];
  const bx = b ? spot[0] - b.p[0] : 0,
    by = b ? spot[1] - b.p[1] : 0,
    bz = b ? spot[2] - b.p[2] : 0;
  let vx = a.v[0] + a.w[1] * az - a.w[2] * ay,
    vy = a.v[1] + a.w[2] * ax - a.w[0] * az,
    vz = a.v[2] + a.w[0] * ay - a.w[1] * ax;
  if (b) {
    vx -= b.v[0] + b.w[1] * bz - b.w[2] * by;
    vy -= b.v[1] + b.w[2] * bx - b.w[0] * bz;
    vz -= b.v[2] + b.w[0] * by - b.w[1] * bx;
  }
  const speed = vx * nx + vy * ny + vz * nz,
    lift = min(0.6, (max(0, deep - 0.004) * 0.12) / dt);
  if (speed > lift) return;
  if (speed < -0.9) {
    if (!moving(a)) rouse(a);
    if (b && !moving(b)) rouse(b);
    loudest = max(loudest, -speed);
  }
  const soft = yields(a, ax, ay, az, nx, ny, nz) + yields(b, bx, by, bz, nx, ny, nz);
  if (!soft) return;
  const hit = (lift - speed * (speed < -1 ? 1.18 : 1)) / soft;
  push(a, ax, ay, az, nx * hit, ny * hit, nz * hit);
  push(b, bx, by, bz, -nx * hit, -ny * hit, -nz * hit);
  // Wood on wood grips sideways too.
  const tx = vx - speed * nx,
    ty = vy - speed * ny,
    tz = vz - speed * nz,
    slide = sqrt(tx * tx + ty * ty + tz * tz);
  if (slide < 1e-5) return;
  const ux = tx / slide,
    uy = ty / slide,
    uz = tz / slide;
  const drag = min((b ? 0.42 : 0.6) * hit, slide / (yields(a, ax, ay, az, ux, uy, uz) + yields(b, bx, by, bz, ux, uy, uz)));
  push(a, ax, ay, az, -ux * drag, -uy * drag, -uz * drag);
  push(b, bx, by, bz, ux * drag, uy * drag, uz * drag);
}
const touching = (a: Block, b: Block) =>
  abs(a.p[1] - b.p[1]) < a.far[1] + b.far[1] && abs(a.p[0] - b.p[0]) < a.far[0] + b.far[0] && abs(a.p[2] - b.p[2]) < a.far[2] + b.far[2];
// Two boxes push apart along the direction in which they overlap least: a face of either, or the cross of two edges.
const half = [W / 2, H / 2, D / 2],
  way = [0, 0, 0];
let least = 0,
  owner = 0;
function apart(a: Block, b: Block, x: number, y: number, z: number, who: number) {
  const l = sqrt(x * x + y * y + z * z);
  if (l < 1e-3) return false;
  x /= l;
  y /= l;
  z /= l;
  const gap = (a.p[0] - b.p[0]) * x + (a.p[1] - b.p[1]) * y + (a.p[2] - b.p[2]) * z;
  let deep = -abs(gap);
  for (let k = 0; k < 3; k++)
    deep += half[k] * (abs(a.m[k] * x + a.m[3 + k] * y + a.m[6 + k] * z) + abs(b.m[k] * x + b.m[3 + k] * y + b.m[6 + k] * z));
  if (deep < 0) return true;
  // Faces are preferred, because blocks rest on faces.
  if (deep + (who === 2 ? 0.01 : 0) < least) {
    least = deep;
    owner = who;
    const s = gap < 0 ? -1 : 1;
    way[0] = s * x;
    way[1] = s * y;
    way[2] = s * z;
  }
  return false;
}
function press(a: Block, b: Block, dt: number) {
  const m = a.m,
    n = b.m;
  least = 9;
  for (let k = 0; k < 3; k++) if (apart(a, b, m[k], m[3 + k], m[6 + k], 0) || apart(a, b, n[k], n[3 + k], n[6 + k], 1)) return;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (apart(a, b, m[3 + i] * n[6 + j] - m[6 + i] * n[3 + j], m[6 + i] * n[j] - m[i] * n[6 + j], m[i] * n[3 + j] - m[3 + i] * n[j], 2)) return;
  // The points of one block that are inside the other.
  if (!inside(owner ? a : b, owner ? b : a, a, b, dt)) inside(owner ? b : a, owner ? a : b, a, b, dt);
}
function inside(one: Block, other: Block, a: Block, b: Block, dt: number) {
  const m = one.m,
    n = other.m,
    [nx, ny, nz] = way,
    s = other === b ? 1 : -1;
  let reach = 0,
    found = false;
  for (let k = 0; k < 3; k++) reach += half[k] * abs(n[k] * nx + n[3 + k] * ny + n[6 + k] * nz);
  for (const p of probes) {
    const x = one.p[0] - other.p[0] + m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
      y = one.p[1] - other.p[1] + m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
      z = one.p[2] - other.p[2] + m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
    if (abs(n[1] * x + n[4] * y + n[7] * z) > H / 2 || abs(n[0] * x + n[3] * y + n[6] * z) > W / 2 || abs(n[2] * x + n[5] * y + n[8] * z) > D / 2) continue;
    found = true;
    spot[0] = other.p[0] + x;
    spot[1] = other.p[1] + y;
    spot[2] = other.p[2] + z;
    bump(a, b, nx, ny, nz, min(least, reach - s * (x * nx + y * ny + z * nz)), dt);
  }
  return found;
}
function tumble(dt: number) {
  for (const b of blocks) if (moving(b)) b.v[1] -= GRAVITY * dt;
  for (let i = 0; i < blocks.length; i++) {
    const a = blocks[i];
    if (moving(a) && a.p[1] < a.far[1])
      for (const p of probes) {
        for (let k = 0; k < 3; k++) spot[k] = a.p[k] + a.m[3 * k] * p[0] + a.m[3 * k + 1] * p[1] + a.m[3 * k + 2] * p[2];
        if (spot[1] < 0) bump(a, null, 0, 1, 0, -spot[1], dt);
      }
    for (let j = i + 1; j < blocks.length; j++) {
      const b = blocks[j];
      if ((!moving(a) && !moving(b)) || !touching(a, b)) continue;
      press(a, b, dt);
    }
  }
  // Falling wood loses its energy by itself. A little help stops the last rocking.
  const tired = clock > 5.5 ? 8 : clock > 3 ? 2.5 : clock > 1.9 ? 1 : 0.25,
    quiet = clock > 5.5 ? 0.5 : clock > 3 ? 0.12 : 0.05;
  for (const b of blocks) {
    if (!moving(b)) continue;
    const { p, q, v, w } = b;
    const fast = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + 0.1 * (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]);
    b.calm = fast < quiet ? b.calm + dt * 2.5 : 0;
    // Nothing balances on its end for long: once it is quiet it tips over its thin side.
    if (b.calm >= 1 && abs(b.m[5]) > 0.9 && !b.tipped) {
      b.tipped = true;
      b.calm = 0;
      for (let k = 0; k < 3; k++) w[k] = 1.5 * b.m[3 * k];
      v[0] = -w[2] * D * 0.5;
      v[2] = w[0] * D * 0.5;
    }
    for (let k = 0; k < 3; k++) {
      p[k] += v[k] * dt;
      v[k] *= 1 - tired * dt;
      w[k] *= 1 - (0.6 + tired) * dt;
    }
    const [x, y, z, r] = q,
      [wx, wy, wz] = w,
      t = dt / 2;
    b.q = unit([x + t * (wx * r + wy * z - wz * y), y + t * (wy * r + wz * x - wx * z), z + t * (wz * r + wx * y - wy * x), r - t * (wx * x + wy * y + wz * z)]);
    matrix(b);
    // Blocks give a little under a heap. The floor does not.
    p[1] = max(p[1], b.far[1] - 0.01);
  }
}
function fall({ row, axis, side, edge }: NonNullable<ReturnType<typeof tipping>>) {
  const flying = phase === "carry" ? carry.id : -1;
  phase = "fall";
  clock = 0;
  held = -1;
  const foot = (row + 1) * H;
  blocks.forEach((b, id) => {
    const above = b.row > row && id !== flying;
    // The part above starts to roll over the edge it has passed.
    const roll = above ? side * (0.55 + 0.1 * Math.random()) : 0;
    b.v = [0, 0, 0];
    b.tipped = false;
    b.v[axis] = roll * (b.p[1] - foot);
    b.v[1] = -roll * (b.p[axis] - edge);
    b.w = axis ? [roll, 0, 0] : [0, 0, -roll];
    // The rows underneath sleep until something hits them. A block in the hand is let go.
    b.calm = above || id === flying || abs(b.out) > D / 2 ? 0 : 1;
    matrix(b);
  });
  tell({ state: "falling", choices: [] });
}

/* The hand */
export function grab(id: number) {
  // A block that is finishing its own move cannot be left half out.
  if (!free(id) || (alone && held >= 0)) return false;
  held = marked = id;
  aim = blocks[id].out;
  alone = false;
  touched = true;
  tell({});
  return true;
}
export function pull(to: number) {
  if (held >= 0 && !alone) aim = max(-1.6, min(1.6, to));
}
// Lets go, or finishes the move by itself after a tap.
export function drop(finish = 0) {
  if (held < 0 || alone) return;
  if (finish) {
    alone = true;
    aim = (sign(blocks[held].out) || finish) * D;
  } else {
    held = marked = -1;
    tell({});
  }
}
// A block chosen while another is on its way waits its turn.
let waiting: [number, number] | null = null;
export function take(id: number, way = 1) {
  if (phase === "carry" || (alone && held >= 0)) waiting = [id, way];
  else if (grab(id)) drop(way);
  tell({});
}
// Lights up the block under the pointer, or the one chosen from the list.
export const mark = (id: number) => {
  if (held >= 0) return;
  const next = free(id) ? id : -1;
  if (next === marked) return;
  marked = next;
  tell({});
};
export const bright = () => marked;

function slide(dt: number) {
  const b = blocks[held],
    grip = load(held),
    axis = b.row % 2 ? 0 : 1;
  const want = alone ? b.out + sign(aim) * dt * (2.6 - 1.5 * grip) : aim;
  const step = max(-9 * dt, min(9 * dt, (want - b.out) * (alone ? 1 : 1 - exp(-dt * (26 - 20 * grip)))));
  b.out += step;
  const speed = step / dt;
  // The rows above are dragged along, more by a tight block, a quick hand or a tower full of gaps.
  const drag = (LEAN * grip * give * max(-2.4, min(2.4, speed / 1.4)) - tug[axis]) * (1 - exp(-dt * 18));
  rest[axis] += drag;
  tug[axis] += drag;
  const shove = SLIP * grip * give * step * (0.3 + min(2, abs(speed) / 3.5));
  for (let row = b.row + 1; row < slip.length; row++) slip[row][axis] += shove;
  if (abs(b.out) > 0.74 * D) lift();
}
const tug = [0, 0];

function lift() {
  const id = held,
    b = blocks[id];
  const full = inRow(top).length === 3;
  const row = full ? top + 1 : top,
    taken = inRow(row).map((o) => o.slot);
  const slot = [1, 0, 2].find((s) => !taken.includes(s))!;
  const far = { ...b, out: sign(b.out) * (D + 0.22) };
  seat(far);
  carry = { id, from: [...b.p], clear: far.p, q: b.q, row, slot };
  slip[row] ??= [...slip[top]];
  held = -1;
  phase = "carry";
  clock = 0;
  settle();
}
function land() {
  const b = blocks[carry.id];
  Object.assign(b, { row: carry.row, slot: carry.slot, out: 0, tight: Math.random(), jog: 0.05 * (Math.random() - 0.5), yaw: 0.05 * (Math.random() - 0.5) });
  phase = "still";
  marked = -1;
  settle();
  seat(b);
  pace[0] += 0.09 * (Math.random() - 0.5);
  pace[1] += 0.09 * (Math.random() - 0.5);
  knock(0.55);
  const moved = view.moved + 1;
  tell({ moved, best: max(view.best, moved), last: carry.id });
  list();
  const then = waiting;
  waiting = null;
  if (then) take(...then);
}
const smooth = (t: number) => t * t * (3 - 2 * t);
const part = (t: number, a: number, b: number) => min(1, max(0, (t - a) / (b - a)));
const blend = (a: number[], b: number[], t: number) => a.map((n, i) => n + (b[i] - n) * t);
function between(a: number[], b: number[], t: number) {
  const same = a.reduce((sum, n, i) => sum + n * b[i], 0) < 0 ? -1 : 1;
  return unit(blend(a, b.map((n) => n * same), t));
}
function fly(t: number) {
  const b = blocks[carry.id],
    end = { ...b, row: carry.row, slot: carry.slot, out: 0 };
  seat(end);
  const over = [end.p[0], end.p[1] + 0.5, end.p[2]];
  const up = smooth(part(t, 0.16, 0.6)),
    across = smooth(part(t, 0.32, 0.7)),
    down = part(t, 0.74, 1) ** 2;
  const from = blend(carry.from, carry.clear, smooth(part(t, 0, 0.26)));
  b.p = [from[0] + (over[0] - from[0]) * across, from[1] + (over[1] - from[1]) * up - 0.5 * down, from[2] + (over[2] - from[2]) * across];
  b.q = between(carry.q, end.q, across);
}

function reset() {
  slip = Array.from({ length: ROWS }, () => [0, 0]);
  lean.fill(0);
  pace.fill(0);
  tug.fill(0);
  blocks.length = ROWS * 3;
  for (let id = 0; id < blocks.length; id++) {
    const wob = (k: number) => sin(id * 12.9 + k * 78.2) * 0.5;
    const b = { row: Math.floor(id / 3), slot: id % 3, tight: id === gold ? 0 : Math.random(), jog: 0.03 * wob(1), yaw: 0.022 * wob(2), out: 0, p: [], q: [], v: [], w: [], m: [], far: [], calm: 0 };
    blocks[id] = b;
  }
  settle();
  blocks.forEach(seat);
}
function list() {
  const place = ["left", "middle", "right"];
  tell({
    choices: blocks.flatMap((b, id) => {
      if (!free(id)) return [];
      return [{ id, label: `Row ${b.row + 1}, ${place[b.slot]}, ${feel(id)}` }];
    }).sort((a, b) => blocks[a.id].row - blocks[b.id].row || blocks[a.id].slot - blocks[b.id].slot),
  });
}
export function again() {
  if (phase !== "still" && view.state !== "fallen") return;
  origin = blocks.map(({ p, q }) => ({ p, q }));
  reset();
  phase = "build";
  clock = 0;
  marked = -1;
  waiting = null;
  tell({ state: "ready", moved: 0, before: view.best, last: -1, choices: [] });
}

// The height the camera should take in, eased so that it follows the tower up.
export const height = () => shown;

function tick(dt: number, still: boolean) {
  clock += dt;
  const tall = (top + 1) * H;
  const next = still ? tall : shown + (tall - shown) * (1 - exp(-dt * 2.5));
  const zooming = abs(tall - next) > 0.002;
  shown = zooming ? next : tall;
  if (phase === "down") return zooming;
  if (phase === "fall") {
    // The first moment is slowed down, because that is the good part.
    const slow = still ? 1 : 0.38 + 0.62 * smooth(part(clock, 0.35, 0.9));
    loudest = 0;
    for (let i = 0; i < 4; i++) tumble((dt * slow) / 4);
    if (loudest > 1.6) knock(min(1, loudest / 9));
    // The result can be read while the last blocks are still rocking.
    if (clock > 2.4 && view.state === "falling") tell({ state: "fallen" });
    if (clock > 8 || blocks.every((b) => b.calm >= 1)) {
      phase = "down";
      if (view.state === "falling") tell({ state: "fallen" });
    }
    return true;
  }
  if (phase === "build") {
    let done = true;
    blocks.forEach((b, id) => {
      const t = still ? 1 : part(clock, id * 0.026, id * 0.026 + 0.55);
      if (t < 1) done = false;
      seat(b);
      const s = smooth(t);
      b.p = blend(origin[id].p, b.p, s);
      b.p[1] += 0.9 * sin(PI * s);
      b.q = between(origin[id].q, b.q, s);
    });
    if (done) {
      phase = "still";
      touched = false;
      clock = 0;
      list();
    }
    return true;
  }
  // The gold block slides out and back a few times, until someone takes the hint.
  const hint = blocks[gold];
  if (!touched && !still) hint.out = 0.2 + (clock < 9 ? 0.14 * sin(clock * 2.1) ** 3 : 0);
  else if (!touched) hint.out = 0.2;
  if (held >= 0) slide(dt);
  else
    for (let k = 0; k < 2; k++) {
      const off = tug[k] * (1 - exp(-dt * 18));
      tug[k] -= off;
      rest[k] -= off;
    }
  let swaying = false;
  const spring = 118 / (give * (tall / (ROWS * H)));
  for (let k = 0; k < 2; k++) {
    if (still) lean[k] = rest[k];
    pace[k] += (spring * (rest[k] - lean[k]) - 0.3 * sqrt(spring) * pace[k]) * dt;
    if (still) pace[k] = 0;
    lean[k] += pace[k] * dt;
    if (abs(pace[k]) > 0.002 || abs(rest[k] - lean[k]) > 0.0004) swaying = true;
  }
  blocks.forEach((b, id) => {
    if (phase !== "carry" || id !== carry.id) seat(b);
  });
  const over = tipping();
  if (over) fall(over);
  else if (phase === "carry") {
    const t = still ? 1 : clock / 0.98;
    if (t >= 1) land();
    else fly(t);
  }
  return swaying || held >= 0 || phase !== "still" || zooming || (!touched && !still && clock < 9);
}
// Returns true while anything is still moving.
export function step(dt: number, still = false) {
  if (view.state === "asleep") {
    tell({ state: "ready" });
    list();
  }
  let busy = false;
  // With reduced motion the fall is worked out at once and only its result is shown.
  do {
    for (let left = still && phase === "fall" ? 0.25 : dt; left > 1e-5; left -= 1 / 120) busy = tick(min(left, 1 / 120), still) || busy;
  } while (still && phase === "fall");
  return busy;
}
reset();
shown = ROWS * H;
