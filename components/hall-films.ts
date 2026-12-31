import * as T from "three";
import { carrierLeaves, money, reserveLeaves } from "@/lib/carrier-quote";
import { deliveryMonths } from "@/lib/olist-delivery-comparison";
import { publicPath } from "@/lib/paths";

// What plays on the eight screens of the hall. Pictures are kept as they are and turned into light by the screen itself.
export type Film = {
  /** The picture to show now. */
  map: T.Texture;
  /** Moves the film on, and says whether there is a new picture. */
  run: (seconds: number, pick: number, playing: boolean) => boolean;
  /** Stops a video until the film runs again. */
  rest?: () => void;
  close: () => void;
};
type Pen = CanvasRenderingContext2D;

const { ceil, floor, max, min, PI, sin } = Math;
const soft = (n: number) => min(1, max(0, n)) ** 2 * (3 - 2 * min(1, max(0, n)));
const mix = (a: number, b: number, by: number) => a + (b - a) * by;
const wide = 1280,
  high = 720;
// Smaller copies are what the floor and the walls see, so every picture brings them along.
const smooth = <M extends T.Texture>(map: M) => Object.assign(map, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 8 });

/** Real films. One of them plays, and its still stands in until the first frame is here. */
function reel(...clips: { still: string; film?: string; from?: number }[]): Film {
  let fresh = true,
    seen = -1;
  const takes = clips.map((clip) => {
    const picture = smooth(new T.Texture<HTMLImageElement>()),
      image = new Image();
    image.src = publicPath(clip.still);
    // Unpacked before it is needed, so that the page does not wait for it.
    void image.decode().then(
      () => {
        picture.image = image;
        picture.needsUpdate = fresh = true;
      },
      () => {},
    );
    return { ...clip, picture, video: null as HTMLVideoElement | null, moving: null as T.VideoTexture | null };
  });
  const film: Film = {
    map: takes[0].picture,
    run(_, pick, playing) {
      const take = takes[pick] ?? takes[0];
      if (playing && take.film && !take.video) {
        const video = (take.video = document.createElement("video"));
        Object.assign(video, { muted: true, loop: true, playsInline: true, src: publicPath(take.film) });
        video.setAttribute("playsinline", "");
        if (take.from) video.currentTime = take.from;
        video.addEventListener("playing", () => (take.moving = smooth(new T.VideoTexture(video))), { once: true });
      }
      takes.forEach((other) => (other !== take || !playing) && other.video?.pause());
      // A phone that saves power refuses to play. The still stays.
      if (playing && take.video?.paused) take.video.play().catch(() => {});
      const map = take.moving ?? take.picture;
      const changed = fresh || map !== film.map || map.version !== seen;
      film.map = map;
      seen = map.version;
      fresh = false;
      return changed;
    },
    rest: () => takes.forEach(({ video }) => video?.pause()),
    close: () =>
      takes.forEach(({ picture, moving, video }) => {
        video?.pause();
        video?.removeAttribute("src");
        picture.dispose();
        moving?.dispose();
      }),
  };
  return film;
}

/** Films drawn by hand, from what the site already says. `since` counts from the last change of mind, and `ends` says when nothing moves any more. A photograph in it may arrive late. */
function drawn(draw: (pen: Pen, seconds: number, pick: number, since: number) => void, ends: (pick: number) => number, scale: number, photograph?: HTMLImageElement): Film {
  const canvas = document.createElement("canvas");
  canvas.width = wide * scale;
  canvas.height = high * scale;
  const pen = canvas.getContext("2d", { alpha: false })!;
  pen.scale(scale, scale);
  const map = smooth(new T.CanvasTexture(canvas));
  let last = -1,
    start = -1,
    held = NaN,
    whole = false;
  return {
    map,
    run(seconds, pick, playing) {
      const arrived = !photograph || photograph.naturalWidth > 0;
      if (pick !== held) {
        start = seconds;
        held = pick;
        // Whatever changes still plays out when the films are stopped.
      } else if (arrived === whole && (seconds - last < 1 / 24 || last - start > (playing ? ends(pick) : 3))) return false;
      whole = arrived;
      last = seconds;
      pen.save();
      draw(pen, seconds, pick, seconds - start);
      pen.restore();
      map.needsUpdate = true;
      return true;
    },
    close: () => map.dispose(),
  };
}

let brand = "";
function write(pen: Pen, text: string, x: number, y: number, size: number, { weight = 700, color = "#fff", show = 1 } = {}) {
  brand ||= getComputedStyle(document.body).getPropertyValue("--font-brand") || "sans-serif";
  pen.font = `${weight} ${size}px ${brand}, sans-serif`;
  pen.letterSpacing = size > 60 ? "-0.045em" : "-0.015em";
  pen.globalAlpha = max(0, show);
  pen.fillStyle = color;
  pen.fillText(text, x, y + (1 - show) * size * 0.25);
  pen.globalAlpha = 1;
}
function wash(pen: Pen, x1: number, y1: number, x2: number, y2: number, ...colors: string[]) {
  const fade = pen.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, i) => fade.addColorStop(i / (colors.length - 1), color));
  pen.fillStyle = fade;
  pen.fillRect(0, 0, wide, high);
}
function photo(src: string) {
  const image = new Image();
  image.src = publicPath(src);
  /** Fills a part of the screen with the photograph, looking at one point of it. */
  const show = (pen: Pen, x: number, y: number, w: number, h: number, zoom: number, atX: number, atY: number) => {
    if (!image.naturalWidth) return;
    const scale = max(w / image.naturalWidth, h / image.naturalHeight) * zoom,
      [sw, sh] = [w / scale, h / scale];
    pen.drawImage(image, (image.naturalWidth - sw) * atX, (image.naturalHeight - sh) * atY, sw, sh, x, y, w, h);
  };
  return [image, show] as const;
}

function adverts(scale: number) {
  const [photograph, rider] = photo("/editions/commute1440.webp");
  return drawn((pen, s, pick, since) => {
    if (pick) {
      pen.fillStyle = "#e4e9bb";
      pen.fillRect(0, 0, wide, high);
      rider(pen, 770, 0, 510, high, 1.12 + 0.03 * sin(s * 0.3), 0.72, 0.4);
      write(pen, "Gable Cycle Studio", 64, 92, 34, { weight: 600, color: "#252f29" });
      ["Route.", "Lock.", "Work bag."].forEach((word, i) => write(pen, word, 58, 260 + i * 142, 150, { color: "#252f29", show: soft((since - 0.15 - i * 0.4) / 0.4) }));
      write(pen, "Bring your questions to a beginner workshop.", 64, 650, 32, { weight: 600, color: "#252f29" });
      return;
    }
    rider(pen, 0, 0, wide, high, 1.1 + 0.07 * sin(s * 0.22), 0.6 + 0.1 * sin(s * 0.17), 0.45);
    wash(pen, 0, 0, 860, 0, "#1b3e32f5", "#1b3e32c4", "#1b3e3200");
    write(pen, "Gable Cycle Studio", 64, 92, 34, { weight: 600, color: "#fff5df" });
    ["Ride to work", "for the", "first time."].forEach((line, i) => write(pen, line, 58, 330 + i * 116, 122, { color: "#fff5df", show: soft((since - 0.15 - i * 0.22) / 0.45) }));
    write(pen, "Plan your first commute with Gable.", 64, 650, 32, { weight: 600, color: "#fff5df" });
  }, () => Infinity, scale, photograph);
}

// The two plans of the simulation side by side, once a visitor has moved the quote.
const decision = (pen: Pen, _: number, quote: number) => {
  const carrier = carrierLeaves(quote),
    best = max(carrier, reserveLeaves);
  wash(pen, 0, 0, wide, high, "#0c4c5b", "#062a33");
  write(pen, carrier >= reserveLeaves ? "Pay the carrier." : "Send the reserve van.", 58, 176, 108);
  ([["Reserve van", reserveLeaves], [`Carrier, quoted at £${quote}`, carrier]] as const).forEach(([name, left], i) => {
    const y = 270 + i * 210,
      won = left === best;
    pen.fillStyle = won ? "#ffd07a" : "#ffffff3d";
    pen.beginPath();
    pen.roundRect(64, y, 1152 * (left / 700), 92, 12);
    pen.fill();
    write(pen, money.format(left), 90, y + 66, 54, { color: won ? "#14100a" : "#fff" });
    write(pen, name, 64, y + 146, 36, { weight: 600 });
  });
};

// Personalisation reaches loyalty mostly by way of trust. The numbers are those of the dissertation.
const paths = (pen: Pen, s: number, people: number, since: number) => {
  wash(pen, 0, 0, wide, high, "#3a2796", "#1a1038");
  if (people) {
    const each = floor(min(139, since * 110));
    for (let i = 0; i < each; i++) {
      const [column, row] = [i % 20, floor(i / 20)];
      pen.fillStyle = i % 7 === 3 ? "#ffd07a" : "#efe8db";
      pen.beginPath();
      pen.arc(92 + column * 57.8, 330 + row * 52, 17, 0, 2 * PI);
      pen.fill();
    }
    write(pen, "139 UK online shoppers", 58, 190, 104);
    return;
  }
  const nodes = { Personalisation: [250, 520], Trust: [640, 235], Loyalty: [1030, 520] } as const;
  const line = (from: readonly number[], to: readonly number[], bend: number, width: number, color: string, beads: number, bead: string) => {
    const [cx, cy] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + bend];
    pen.beginPath();
    pen.moveTo(from[0], from[1]);
    pen.quadraticCurveTo(cx, cy, to[0], to[1]);
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.stroke();
    for (let i = 0; i < beads; i++) {
      const t = (s * 0.16 + i / beads) % 1,
        at = (k: 0 | 1, c: number) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * c + t * t * to[k];
      pen.fillStyle = bead;
      pen.beginPath();
      pen.arc(at(0, cx), at(1, cy), width * 0.62, 0, 2 * PI);
      pen.fill();
    }
  };
  line(nodes.Personalisation, nodes.Loyalty, 60, 7, "#ffffff40", 5, "#cfc6ea");
  line(nodes.Personalisation, nodes.Trust, -60, 26, "#c9933a", 8, "#fff0cc");
  line(nodes.Trust, nodes.Loyalty, -60, 26, "#c9933a", 8, "#fff0cc");
  for (const [name, [x, y]] of Object.entries(nodes)) {
    pen.fillStyle = name === "Trust" ? "#ffd07a" : "#efe8db";
    pen.beginPath();
    pen.arc(x, y, name === "Trust" ? 62 : 44, 0, 2 * PI);
    pen.fill();
    pen.textAlign = "center";
    write(pen, name, x, name === "Trust" ? y - 88 : y + 104, 50);
    pen.textAlign = "left";
  }
  write(pen, ".303", 556, 412, 100, { color: "#ffd07a" });
  write(pen, "runs through trust", 498, 460, 34, { weight: 600 });
  write(pen, ".048 left over, not significant", 398, 690, 34, { weight: 600, color: "#d9d2ee" });
};

const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const count = new Intl.NumberFormat("en-GB");
const lateness = (pen: Pen, _: number, pick: number, since: number) => {
  const [key, , late, eligible] = deliveryMonths[pick] ?? deliveryMonths[0];
  wash(pen, 0, 0, 0, high, "#12785a", "#0a4433", "#06251b");
  write(pen, ((100 * late) / eligible).toFixed(1) + "%", 40, 300, 300, { show: soft(0.3 + since * 3) });
  write(pen, `late in ${month.format(new Date(key + "-15T12:00:00Z"))}`, 60, 388, 60);
  write(pen, `${count.format(late)} of ${count.format(eligible)} eligible deliveries`, 62, 446, 36, { weight: 600, color: "#cfe9dd" });
};

// Before sunrise until somebody turns up the light. It opens the script of the campaign, and the last line closes it.
export const lightLevels = [0.3, 0.66, 1];
const morning = (pen: Pen, s: number, pick: number, since: number) => {
  const level = mix(0.05, lightLevels[pick] ?? 1, soft(since / 1.1));
  const tone = (dark: number[], bright: number[]) => `rgb(${dark.map((n, k) => ceil(mix(n, bright[k], level))).join()})`;
  wash(pen, 0, 0, 260, high, tone([16, 6, 12], [226, 132, 126]), tone([14, 5, 10], [255, 190, 150]), tone([8, 3, 6], [255, 224, 190]));
  const [x, y, r] = [1010, 350, 226];
  const halo = pen.createRadialGradient(x, y, r, x, y, 560);
  halo.addColorStop(0, `rgba(255,240,214,${0.75 * level})`);
  halo.addColorStop(1, "rgba(255,240,214,0)");
  pen.fillStyle = halo;
  pen.fillRect(0, 0, wide, high);
  pen.lineWidth = 30;
  pen.strokeStyle = tone([92, 74, 78], [255, 252, 240]);
  pen.beginPath();
  pen.arc(x, y, r, 0, 2 * PI);
  pen.stroke();
  const ink = level > 0.5 ? "#2a0f1c" : "#ffe9dc";
  if (level > 0.5) {
    write(pen, "Dein Licht", 60, 340, 132, { color: ink });
    write(pen, "am Morgen.", 60, 470, 132, { color: ink });
  } else {
    write(pen, "„Morgens ist es hier", 60, 330, 72, { color: ink });
    write(pen, "ziemlich dunkel.“", 60, 416, 72, { color: ink });
  }
  write(pen, "Spiegelruh", 62, 640, 38, { weight: 600, color: ink });
};

/** One film for every stop, in the order of the hall. The camera of the shift works from inside the hall, so it is missing here. */
export function cast(scale = innerWidth < 760 ? 0.6 : 1): (Film | null)[] {
  const app = reel({ still: "/media/route-and-margin-poster.webp", film: "/media/route-and-margin-demo.mp4", from: 8.4 }),
    plans = drawn(decision, () => 0.1, scale);
  return [
    adverts(scale),
    reel({ still: "/covers/murmuration.webp", film: "/reel/murmuration.mp4" }, { still: "/og-members.jpg" }),
    {
      ...app,
      get map() {
        return this.quoted ? plans.map : app.map;
      },
      quoted: false,
      // No quote yet, so the recording of the app plays.
      run(seconds, quote, playing) {
        const changed = this.quoted !== quote > 0;
        this.quoted = quote > 0;
        if (this.quoted) app.run(seconds, 0, false);
        return (this.quoted ? plans : app).run(seconds, quote, playing) || changed;
      },
      close() {
        app.close();
        plans.close();
      },
    } as Film & { quoted: boolean },
    drawn(paths, (people) => (people ? 1.4 : Infinity), scale),
    drawn(lateness, () => 0.4, scale),
    drawn(morning, () => 1.2, scale),
    null,
    reel({ still: "/media/gym-set.webp", film: "/media/gym-set.mp4" }, { still: "/media/gym-row.webp", film: "/media/gym-row.mp4" }),
  ];
}

// A round at night, drawn: the torch goes from door to door, rests on the last one and comes back.
const rounds = [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2], [0, 3], [1, 1], [-1, 1]] as const;
const corridor = (pen: Pen, s: number) => {
  /** A point of the corridor: across, down and away. */
  const at = (x: number, y: number, z: number) => [640 + (x * 640) / z, 320 + (y * 640) / z] as const;
  const face = (color: string, ...points: (readonly [number, number])[]) => {
    pen.fillStyle = color;
    pen.beginPath();
    points.forEach(([x, y]) => pen.lineTo(x, y));
    pen.fill();
  };
  const [end, low, top] = [7.4, 1.05, -0.95],
    near = 0.8;
  pen.fillStyle = "#8a7152";
  pen.fillRect(0, 0, wide, high);
  face("#4a3d2f", at(-1.5, top, near), at(1.5, top, near), at(1.5, top, end), at(-1.5, top, end));
  face("#5d4a34", at(-1.5, low, near), at(1.5, low, near), at(1.5, low, end), at(-1.5, low, end));
  for (let z = 1.2; z < end; z += 0.62) face("#473826", at(-1.5, low, z), at(1.5, low, z), at(1.5, low, z + 0.02), at(-1.5, low, z + 0.02));
  const door = (n: number) => 1.55 + n * 1.7;
  for (const hand of [-1, 1]) {
    // The rail along the wall, then three doors, each with its shine on the floor.
    face("#b98f4d", at(hand * 1.5, 0.28, near), at(hand * 1.5, 0.28, end), at(hand * 1.5, 0.33, end), at(hand * 1.5, 0.33, near));
    for (const n of [0, 1, 2]) {
      const [a, b] = [door(n), door(n) + 0.75];
      face("#d8b87e", at(hand * 1.5, -0.62, a - 0.06), at(hand * 1.5, -0.62, b + 0.06), at(hand * 1.5, low, b + 0.06), at(hand * 1.5, low, a - 0.06));
      face("#6d3f22", at(hand * 1.5, -0.56, a), at(hand * 1.5, -0.56, b), at(hand * 1.5, low, b), at(hand * 1.5, low, a));
      face("#7d6141", at(hand * 1.5, low, a), at(hand * 1.5, low, b), at(hand * 0.95, low, b), at(hand * 0.95, low, a));
      face("#ffe3a6", at(hand * 1.49, 0.2, a + 0.08), at(hand * 1.49, 0.2, a + 0.2), at(hand * 1.49, 0.25, a + 0.2), at(hand * 1.49, 0.25, a + 0.08));
    }
  }
  face("#6d5a43", at(-1.5, top, end), at(1.5, top, end), at(1.5, low, end), at(-1.5, low, end));
  face("#5a3520", at(-0.5, -0.6, end), at(0.5, -0.6, end), at(0.5, low, end), at(-0.5, low, end));
  // Everything is dark but for what the torch finds.
  const time = ((s % 14) / 14) * rounds.length,
    target = (n: number) => {
      const [hand, far] = rounds[n % rounds.length];
      return hand ? [...at(hand * 1.45, 0.2, door(far) + 0.4), 330 / (1 + far * 0.62)] : [...at(0, 0.1, end), 120];
    },
    [from, to] = [target(floor(time)), target(floor(time) + 1)],
    by = soft((time % 1) / 0.72),
    [x, y, r] = from.map((n, k) => mix(n, to[k], by) + (k < 2 ? 5 * sin(s * (2.1 + k)) : 0));
  const beam = pen.createRadialGradient(x, y, 0, x, y, r * 2.4);
  beam.addColorStop(0, "#fff0c824");
  beam.addColorStop(0.26, "#0b080500");
  beam.addColorStop(0.44, "#080604a8");
  beam.addColorStop(1, "#060504f0");
  pen.fillStyle = beam;
  pen.fillRect(0, 0, wide, high);
  const [l, t] = at(-0.2, -0.42, end),
    [right, b] = at(0.2, 0.02, end);
  pen.fillStyle = "#ffd88f";
  pen.shadowColor = "#ffb84d";
  pen.shadowBlur = 40;
  pen.fillRect(l, t, right - l, b - t);
  pen.shadowBlur = 0;
  write(pen, `02:14:${String(floor(s) % 60).padStart(2, "0")}`, 56, 84, 40, { weight: 600, color: "#e9dfcb" });
};
export const round = (scale: number) => drawn(corridor, () => Infinity, scale);

/** What the security monitor adds to its pictures: the name of every camera, the time, and a frame round whoever is in them. */
export function monitor() {
  const canvas = document.createElement("canvas"),
    phone = innerWidth < 900,
    scale = phone ? 0.75 : 1,
    size = phone ? 42 : 25;
  canvas.width = wide * scale;
  canvas.height = high * scale;
  const pen = canvas.getContext("2d")!,
    map = new T.CanvasTexture(canvas),
    // On a small screen the date would run over the lorry.
    clock = new Intl.DateTimeFormat("en-GB", { dateStyle: phone ? undefined : "medium", timeStyle: "medium" });
  pen.scale(scale, scale);
  let drawn = -9;
  return {
    map,
    /** The view is the part of the four pictures that fills the monitor: its corner and its size. */
    draw({ x, y, z }: T.Vector3, marks: number[][], seconds: number, moving: boolean, still: boolean) {
      if (!moving && seconds - drawn < (still ? 0.9 : 1 / 28)) return;
      drawn = seconds;
      pen.clearRect(0, 0, wide, high);
      pen.shadowColor = "#000d";
      pen.shadowBlur = size * 0.5;
      ["Entrance", "Hall", "Loading bay", "Control room"].forEach((name, k) => {
        const [w, h] = [wide / 2 / z, high / 2 / z],
          left = ((k % 2) / 2 - x) * w * 2,
          top = high - ((k > 1 ? 0.5 : 1) - y) * h * 2;
        if (left > wide - 9 || top > high - 9 || left + w < 9 || top + h < 9) return;
        pen.save();
        pen.beginPath();
        pen.rect(left, top, w, h);
        pen.clip();
        // A plate with a light that blinks, the number and the name.
        const [l, t] = [left + size * 0.6, top + size * 0.6];
        write(pen, "", 0, 0, size, { weight: 650 });
        pen.fillStyle = "#0b0a09c4";
        pen.beginPath();
        pen.roundRect(l, t, size * 3 + pen.measureText(name).width, size * 1.7, size * 0.85);
        pen.fill();
        pen.fillStyle = "#ff5a3c";
        pen.globalAlpha = still || floor(seconds * 1.4) % 2 ? 1 : 0.35;
        pen.beginPath();
        pen.arc(l + size * 0.85, t + size * 0.85, size * 0.26, 0, 2 * PI);
        pen.fill();
        pen.globalAlpha = 1;
        write(pen, String(k + 1), l + size * 1.4, t + size * 1.2, size, { weight: 750, color: "#ffd07a" });
        write(pen, name, l + size * 2.25, t + size * 1.2, size, { weight: 650 });
        if (marks[k]) {
          const [middle, up, across, tall] = marks[k],
            [l, t, r, b] = [left + (middle - across / 2) * w, top + (1 - up - tall / 2) * h, left + (middle + across / 2) * w, top + (1 - up + tall / 2) * h],
            arm = (r - l) * 0.3;
          pen.strokeStyle = "#ffd07a";
          pen.lineWidth = size * 0.13;
          pen.beginPath();
          for (const [cx, cy, dx, dy] of [[l, t, 1, 1], [r, t, -1, 1], [r, b, -1, -1], [l, b, 1, -1]]) {
            pen.moveTo(cx + dx * arm, cy);
            pen.lineTo(cx, cy);
            pen.lineTo(cx, cy + dy * arm);
          }
          pen.stroke();
          pen.textAlign = "center";
          write(pen, "You", (l + r) / 2, t - size * 0.45, size, { color: "#ffd07a" });
        }
        pen.restore();
      });
      write(pen, clock.format(new Date()), size, high - size * 0.95, size * 0.84, { weight: 600 });
      map.needsUpdate = true;
    },
  };
}

/** The name of a kind of work, to lie on the floor. */
export function lettering(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 400;
  const pen = canvas.getContext("2d")!;
  write(pen, text, 0, 276, 296, { weight: 750 });
  return smooth(new T.CanvasTexture(canvas));
}
