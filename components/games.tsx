"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cloud, contrast, dice, lay, long, paint, pills, shortest, words, type Paint, type Pill } from "@/lib/games";
import { monthTrend } from "@/lib/olist-reconstruction-data";
import { range } from "@/lib/portfolio-projects";
import { publicPath } from "@/lib/paths";
import { play } from "@/lib/sound";
import { NativeLink as Link } from "./native-link";

const { abs, max, min, random, round } = Math;
const draw = <T,>(list: T[], many: number) =>
  list
    .map((item) => ({ item, at: random() }))
    .sort((a, b) => a.at - b.at)
    .slice(0, many)
    .map(({ item }) => item);

/** The rounds of a game, what each one earned from 0 to 1, and the sentence after an answer. */
function useRounds(total: number) {
  const [at, setAt] = useState(-1),
    [marks, setMarks] = useState<number[]>([]),
    [told, tell] = useState("");
  return {
    total,
    at,
    marks,
    told,
    asking: at >= 0 && at < total && !told,
    answer(mark: number, text: string) {
      play(mark > 0.5 ? "confirm" : "close");
      setMarks([...marks, mark]);
      tell(text);
    },
    go(to: number) {
      if (!to) setMarks([]);
      // The last answer stays on the board under the score.
      if (to < total) tell("");
      setAt(to);
    },
  };
}
type Rounds = ReturnType<typeof useRounds>;

/** A drawn picture for a board, fetched when the board comes near. */
const Scene = ({ name, avif = true, ...rest }: { name: string; avif?: boolean; className?: string }) => (
  <picture {...rest}>
    {avif && <source type="image/avif" srcSet={publicPath(`/games/${name}.avif`)} />}
    <img src={publicPath(`/games/${name}.webp`)} alt="" loading="lazy" />
  </picture>
);

/** The work a game is taken from. */
const real: Record<string, [text: string, href: string]> = {
  apps: ["See the route planner this comes from", "/projects/mobile-route-planner"],
  research: ["See what 139 real shoppers answered", "/dissertation"],
  data: ["See where and when the parcels came late", "/olist-reconstruction"],
  german: ["See the launch I wrote in German", "/spiegelruh"],
  shifts: ["See my work in security", "/profile#experience"],
  camera: ["See me in front of the camera", "/profile#training"],
  websites: ["See a website I redesigned", "/murmuration-redesign"],
};
/** The table every game is played on: what to do, the board, and what just happened. */
function Table({ game, kind, title, how, ends, deal, more, children }: { game: Rounds; kind: string; title: string; how: string; /** For a high, a fair and a low score. */ ends: [string, string, string]; /** Lays out a round. */ deal: (round: number) => void; more?: ReactNode; children: ReactNode }) {
  const { total, at, marks, told, go } = game,
    score = round((marks.reduce((sum, mark) => sum + mark, 0) / total) * 100),
    done = at >= total,
    next = done ? 0 : at + 1,
    other = range[(range.findIndex((job) => job.kind === kind) + 1) % range.length],
    table = useRef<HTMLElement>(null),
    board = useRef<HTMLDivElement>(null),
    talk = useRef<HTMLDivElement>(null);
  // On a phone the score and the next button may still be below the edge.
  const follow = () => talk.current?.scrollIntoView({ block: "nearest" });
  const onward = () => {
    if (next < total) deal(next);
    go(next);
    requestAnimationFrame(() => {
      follow();
      // The button that was pressed is gone, so whoever plays with the keyboard starts at the first thing to answer.
      if (next >= total) return;
      board.current?.scrollIntoView({ block: "nearest" });
      table.current?.querySelector<HTMLElement>(".ground button:not([data-depot]), input")?.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    if (!told) return;
    follow();
    // Enter leads straight on from an answer.
    talk.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [told]);
  useEffect(() => {
    if (at < 0) return;
    // Turned on its side, a phone has room for the board or for the words above it.
    // This listens from the first round on, so it runs after KeepPlace has put the section back.
    let width = document.documentElement.clientWidth;
    const turn = () => {
      if (width === document.documentElement.clientWidth) return;
      width = document.documentElement.clientWidth;
      const { top = 0, bottom = 0 } = table.current?.getBoundingClientRect() ?? {},
        middle = innerHeight / 2;
      // Whoever has scrolled on from the game stays where they are.
      if (top < middle && bottom > middle) (told || done ? talk : board).current?.scrollIntoView({ block: "nearest" });
    };
    addEventListener("resize", turn);
    return () => removeEventListener("resize", turn);
  }, [at, told, done]);
  return (
    <section className="quick-game room" id="game" aria-labelledby="game-title" ref={table}>
      <div className="game-words">
        <h2 id="game-title">{title}</h2>
        <p>{how}</p>
      </div>
      <div className="board" ref={board}>
        <div className="ground" inert={at < 0}>
          {children}
        </div>
        {at < 0 && (
          <button type="button" className="begin" onClick={onward}>
            <span className="act">Start</span>
          </button>
        )}
      </div>
      <div className="game-talk" ref={talk}>
        <ol className="marks" aria-label={at < 0 ? `${total} rounds` : done ? `${score} out of 100` : `Round ${at + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <li key={i} data-now={i === at || undefined} style={{ "--mark": marks[i] ?? 0 } as CSSProperties} />
          ))}
        </ol>
        <p className="say" aria-live="polite">
          {done ? (
            <>
              <strong><b>{score}</b> out of 100.</strong> {ends[score > 84 ? 0 : score > 49 ? 1 : 2]}
            </>
          ) : (
            told
          )}
        </p>
        {more}
        {(told || done) && (
          <button type="button" className="act" onClick={onward}>
            {done ? "Play again" : next < total ? "Next" : "See my score"}
          </button>
        )}
        {done && (
          <p className="after">
            <Link href={real[kind][1]} className="read">
              {real[kind][0]}
            </Link>
            <Link href={`/for/${other.kind}#${other.kind === "campaigns" ? "play" : "game"}`} className="read">
              Next game: {other.name}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

/* Apps: the shortest round through a town. */
function Route() {
  const game = useRounds(3),
    [town, setTown] = useState(() => lay(6, dice(11))),
    [way, setWay] = useState([0]),
    [best, setBest] = useState<number[]>([]);
  const whole = way.length === town.length;
  const line = (order: number[], closed: boolean) =>
    order.slice(closed ? 0 : 1).map((stop, i) => {
      const from = town[order[closed ? (i + order.length - 1) % order.length : i]],
        to = town[stop];
      return <line key={`${order[0]}-${stop}-${i}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} pathLength={1} style={{ "--n": best.length ? i : 0 } as CSSProperties} />;
    });
  function visit(stop: number) {
    if (!game.asking) return;
    if (stop && stop === way[way.length - 1]) return setWay(way.slice(0, -1));
    if (way.includes(stop)) return;
    const next = [...way, stop];
    setWay(next);
    if (next.length < town.length) return;
    const order = shortest(town),
      more = long(town, next) / long(town, order) - 1;
    setBest(order);
    game.answer(max(0, 1 - more * 3), more < 0.005 ? "That is the shortest round there is." : `Your round is ${max(1, round(more * 100))}% longer than the shortest one, drawn in colour.`);
  }
  return (
    <Table
      game={game}
      kind="apps"
      title="Can you find the shortest round?"
      how="Tap the stops in the order you would drive them. The van starts and ends at the depot."
      ends={["You could plan a real day of visits.", "Good eye. The last few minutes are the hard ones.", "The van got there. It just saw more of the town."]}
      deal={(i) => {
        setTown(lay(6 + i, random));
        setWay([0]);
        setBest([]);
      }}
    >
      <Scene name="town" className="backdrop" />
      <svg viewBox="0 0 100 100" aria-hidden="true" className="town">
        <g className="best">{line(best, true)}</g>
        <g className="way">{line(way, whole)}</g>
      </svg>
      {town.map(({ x, y }, i) => (
        <button key={i} type="button" className="stop" data-depot={!i || undefined} data-visited={way.includes(i) || undefined} style={{ left: x + "%", top: y + "%" }} onClick={() => visit(i)} aria-label={i ? `Stop ${i}${way.includes(i) ? `, visit ${way.indexOf(i)}` : ""}` : "Depot"} aria-disabled={!game.asking || !i || undefined}>
          <span>{i ? (way.includes(i) ? way.indexOf(i) : "") : ""}</span>
        </button>
      ))}
    </Table>
  );
}

/* Research: how strong is the link between two answers? */
const mine = 0.591,
  short = (r: number) => r.toFixed(2).replace(/^0/, "");
function Strength() {
  const game = useRounds(5),
    [r, setR] = useState(0.8),
    [dots, setDots] = useState(() => cloud(0.8, dice(5))),
    [guess, setGuess] = useState(0.5);
  const last = game.at === game.total - 1;
  return (
    <Table
      game={game}
      kind="research"
      title="How strong is the link?"
      how="Every dot is one made up person who gave two answers. No link is 0, a perfect one is 1. Slide to what you see."
      ends={["You read a chart like a researcher.", "A good feel for it. The ones in the middle are hard to read.", "Links hide well. That is why I test them."]}
      deal={(i) => {
        const next = i === 4 ? mine : round(5 + 90 * random()) / 100;
        setR(next);
        setDots(cloud(next, random));
        setGuess(0.5);
      }}
      more={
        game.asking && (
          <div className="guess">
            <label>
              My guess
              <output aria-hidden="true">{short(guess)}</output>
              <input type="range" aria-label="My guess" min={0} max={1} step={0.01} value={guess} onChange={(e) => setGuess(+e.target.value)} />
            </label>
            <button
              type="button"
              className="act"
              onClick={() => {
                const off = abs(guess - r);
                game.answer(max(0, 1 - max(0, off - 0.02) * 3), `It was ${short(r)}. You were ${off < 0.015 ? "right on it" : short(off) + " away"}.${last ? " That is the link between personalisation and trust in my dissertation. The dots are made up, the strength is not." : ""}`);
              }}
            >
              That is my guess
            </button>
          </div>
        )
      }
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="cloud">
        <defs>
          <radialGradient id="pearl" cx="0.35" cy="0.3">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#c3b3ff" />
          </radialGradient>
        </defs>
        {dots.map(({ x, y }, i) => (
          <circle key={i} cx={x} cy={y} r={1.15} />
        ))}
        {game.told && <line x1={8} x2={92} y1={50 + 42 * r} y2={50 - 42 * r} pathLength={1} />}
      </svg>
    </Table>
  );
}

/* Data: which month had more late deliveries? */
const months = monthTrend
  .filter(([, , , eligible]) => eligible > 500)
  .map(([month, orders, late, eligible]) => ({
    name: new Date(month + "-15").toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
    orders,
    late: (late / eligible) * 100,
  }));
type Month = (typeof months)[number];
function Late() {
  const game = useRounds(5),
    [pair, setPair] = useState<Month[]>([months[10], months[14]]),
    [chosen, choose] = useState(-1);
  const worse = pair[0].late > pair[1].late ? 0 : 1;
  return (
    <Table
      game={game}
      kind="data"
      title="Which month was late more often?"
      how="Real orders from a Brazilian marketplace. Tap the month where a bigger share came late. Each box stands for one in a hundred."
      ends={["You would have seen March 2018 coming.", "Not bad. A busy month is only half of the story.", "Gut feeling lost to the data today. That is why I check."]}
      deal={() => {
        let next: Month[];
        do next = draw(months, 2);
        while (abs(next[0].late - next[1].late) < 1.2);
        setPair(next);
        choose(-1);
      }}
    >
      <div className="versus">
        {pair.map(({ name, orders, late }, i) => (
          <button
            key={name}
            type="button"
            data-right={(game.told && i === worse) || undefined}
            data-chosen={(game.told && i === chosen) || undefined}
            aria-disabled={!game.asking || undefined}
            onClick={() => {
              if (!game.asking) return;
              choose(i);
              game.answer(+(i === worse), `${i === worse ? "Right." : "Not this time."} ${pair[worse].name} had ${pair[worse].late.toFixed(1)}% late, ${pair[1 - worse].name} ${pair[1 - worse].late.toFixed(1)}%.`);
            }}
          >
            <strong>{name}</strong>
            <span>{orders.toLocaleString("en-GB")} orders</span>
            <span className="boxes" aria-hidden="true">
              {Array.from({ length: 100 }, (_, n) => (
                <i key={n} data-late={(game.told && n >= 100 - round(late)) || undefined} style={{ "--n": 99 - n } as CSSProperties} />
              ))}
            </span>
            <b>{game.told ? late.toFixed(1) + "% late" : ""}</b>
          </button>
        ))}
      </div>
    </Table>
  );
}

/* German: words that look English. The right answer comes first and is mixed in later. */
function Friends() {
  const game = useRounds(6),
    [cards, setCards] = useState(words.slice(0, 6)),
    [options, setOptions] = useState(["A present", "Poison", "A talent"]),
    [chosen, choose] = useState("");
  const [word, right, , why] = cards[max(0, min(game.at, 5))];
  return (
    <Table
      game={game}
      kind="german"
      title="Which of these words lie to you?"
      how="They look English, but they are German. Tap what they really mean."
      ends={["Sehr gut! You can read my German launch next.", "Ganz gut! These words catch a lot of people out.", "They got you. I grew up with them, so ask me."]}
      deal={(i) => {
        const deck = i ? cards : draw(words, 6);
        setCards(deck);
        setOptions(draw([deck[i][1], ...deck[i][2]], 3));
        choose("");
      }}
    >
      <div className="friend">
        <div className="card" key={word}>
          <strong lang="de" id="friend-word">
            {word}
          </strong>
          <span>{game.told && right}</span>
        </div>
        <div role="group" aria-labelledby="friend-word">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              data-right={(game.told && option === right) || undefined}
              data-chosen={(game.told && option === chosen) || undefined}
              aria-disabled={!game.asking || undefined}
              onClick={() => {
                if (!game.asking) return;
                choose(option);
                game.answer(+(option === right), `${option === right ? "Right." : `It means: ${right.toLowerCase()}.`} ${why}`);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </Table>
  );
}

/* Shift work: four cameras, and one thing that changes. */
/** One row each in public/games/cameras: first as it should be, then one picture for every change. */
const cameras = [
  { name: "Car park", changes: ["The lamp went out.", "A car has gone.", "The barrier is up."] },
  { name: "Corridor", changes: ["The ceiling light went out.", "A door stands open.", "Somebody left a box."] },
  { name: "Reception", changes: ["Somebody is at the desk.", "The plant is gone.", "The screen came on."] },
  { name: "Loading bay", changes: ["The shutter is half open.", "A van has arrived.", "The bins were moved."] },
];
/** Every change counts from 0 to 11, three for each camera. */
const seen = (change: number) => Math.floor(change / 3);
function Watch() {
  const game = useRounds(5),
    [log, setLog] = useState<number[]>([]),
    [scene, setScene] = useState<"look" | "snow" | "ask">("ask"),
    [chosen, choose] = useState(-1),
    timers = useRef<number[]>([]);
  const now = log[log.length - 1],
    clock = (i: number) => `02:${String(14 + i * 9).padStart(2, "0")}`,
    tell = (change: number) => cameras[seen(change)].changes[change % 3];
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <Table
      game={game}
      kind="shifts"
      title="Can you watch four cameras at once?"
      how="Take a good look. The picture drops out, and then one thing has changed. Tap that camera."
      ends={["Nothing gets past you. The next shift will thank you.", "Good watch. One or two slipped past.", "Nights are long. That is why there is a report."]}
      deal={(i) => {
        const past = i ? log : [],
          left = Array.from({ length: 12 }, (_, change) => change).filter((change) => !past.includes(change) && seen(change) !== seen(past[past.length - 1] ?? -9));
        choose(-1);
        setLog(past);
        setScene("look");
        timers.current.forEach(clearTimeout);
        timers.current = [
          window.setTimeout(() => {
            setScene("snow");
            setLog([...past, draw(left, 1)[0]]);
          }, 3600 - i * 350),
          window.setTimeout(setScene, 4300 - i * 350, "ask"),
        ];
      }}
      more={
        game.at >= game.total && (
          <ul className="report">
            {log.map((change, i) => (
              <li key={change}>
                <span>{clock(i)}</span> {cameras[seen(change)].name}. {tell(change)}
              </li>
            ))}
          </ul>
        )
      }
    >
      <div className="cameras" data-scene-now={game.asking ? scene : undefined} style={{ "--look": 3600 - max(0, game.at) * 350 + "ms" } as CSSProperties}>
        {cameras.map(({ name }, i) => {
          const changed = seen(now) === i && (Boolean(game.told) || scene !== "look");
          return (
            <button
              key={name}
              type="button"
              data-right={(game.told && seen(now) === i) || undefined}
              data-chosen={(game.told && chosen === i) || undefined}
              aria-disabled={!game.asking || scene !== "ask" || undefined}
              onClick={() => {
                if (!game.asking || scene !== "ask") return;
                const right = seen(now) === i;
                choose(i);
                game.answer(+right, `${right ? "Right." : `It was the ${cameras[seen(now)].name.toLowerCase()}.`} ${tell(now)}`);
              }}
            >
              <span className="feed" style={{ "--row": i, "--col": changed ? 1 + (now % 3) : 0 } as CSSProperties}>
                <Scene name="cameras" />
              </span>
              <span className="label">
                {name} <time>{clock(max(0, min(game.at, 4)))}</time>
              </span>
            </button>
          );
        })}
      </div>
    </Table>
  );
}

/* On camera: the clap has to land when the count reaches zero. */
function Clap() {
  const game = useRounds(3),
    [count, setCount] = useState(3),
    [clapped, clap] = useState(false),
    zero = useRef(0),
    timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function press(late = false) {
    if (!game.asking) return;
    const off = (performance.now() - zero.current) / 1000;
    // Too early to be meant.
    if (off < -2.2) return;
    timers.current.forEach(clearTimeout);
    clap(true);
    game.answer(late ? 0 : max(0, 1 - max(0, abs(off) - 0.03) * 2), late ? "The take ran on without you." : abs(off) < 0.05 ? "Right on it. That sound will match the picture." : `${abs(off).toFixed(2)} seconds too ${off < 0 ? "early" : "late"}.`);
  }
  const pressed = useRef(press);
  useEffect(() => {
    pressed.current = press;
  });
  return (
    <Table
      game={game}
      kind="camera"
      title="Can you clap on cue?"
      how="After two the screen goes dark. Keep counting, and clap the moment it would reach zero."
      ends={["One take is all you need.", "Good timing. One more and you have it.", "That is what second takes are for."]}
      deal={() => {
        clap(false);
        setCount(3);
        zero.current = performance.now() + 3000;
        timers.current.forEach(clearTimeout);
        timers.current = [window.setTimeout(setCount, 1000, 2), window.setTimeout(setCount, 2000, 1), window.setTimeout(() => pressed.current(true), 5000)];
      }}
    >
      <button type="button" className="leader" key={game.at} data-idle={game.at < 0 || undefined} data-running={game.asking || undefined} data-dark={(game.asking && count < 2) || undefined} data-clapped={clapped || undefined} onPointerDown={() => press()} onKeyDown={(e) => {
          // A space bar counts when it goes down, like a finger does.
          if (e.key !== " " || e.repeat) return;
          e.preventDefault();
          press();
        }} onClick={(e) => !e.detail && press()} aria-disabled={!game.asking || undefined} aria-label="Clap">
        <span aria-hidden="true">
          <i />
          <b>{!clapped && count}</b>
        </span>
        <Scene name={clapped ? "clap-shut" : "clap-open"} avif={false} />
      </button>
    </Table>
  );
}

/* Websites: which of two buttons can more people read? */
const firstPills: Pill[] = [
  { back: [222, 70, 36], front: [40, 60, 96], ratio: 0 },
  { back: [18, 74, 66], front: [30, 40, 90], ratio: 0 },
].map((pill) => ({ ...pill, ratio: contrast(pill.back as Paint, pill.front as Paint) })) as Pill[];
function Readable() {
  const game = useRounds(5),
    [pair, setPair] = useState(firstPills),
    [chosen, choose] = useState(-1);
  const best = pair[0].ratio > pair[1].ratio ? 0 : 1;
  return (
    <Table
      game={game}
      kind="websites"
      title="Which button can more people read?"
      how="Two versions of one page. Tap the button where the words stand out more. It gets harder every round."
      ends={["You have the eye. No visitor would be lost with you.", "Good eye. The close ones need a measuring tool.", "Hard, isn’t it? That is why it gets measured."]}
      deal={(i) => {
        setPair(pills([2.4, 1.9, 1.55, 1.35, 1.2][i]));
        choose(-1);
      }}
    >
      <div className="pills">
        {pair.map(({ back, front, ratio }, i) => (
          <div key={i} data-right={(game.told && i === best) || undefined} data-chosen={(game.told && i === chosen) || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already small */}
            <img src={publicPath("/campaigns/gable-commute-small.webp")} alt="" loading="lazy" />
            <strong aria-hidden="true">First Commute</strong>
            <button
              type="button"
              style={{ background: paint(back), color: paint(front) }}
              aria-disabled={!game.asking || undefined}
              aria-label={`Button ${i + 1}: Book a place`}
              onClick={() => {
                if (!game.asking) return;
                choose(i);
                const low = pair[1 - best].ratio;
                game.answer(+(i === best), `${i === best ? "Right." : "Not this time."} ${low < 4.5 ? "Normal text needs a contrast of at least 4.5 to 1." : "Both would pass: normal text needs at least 4.5 to 1."}`);
              }}
            >
              Book a place
            </button>
            <span>{game.told ? ratio.toFixed(1) + " to 1" : ""}</span>
          </div>
        ))}
      </div>
    </Table>
  );
}

const games: Record<string, () => ReactNode> = { websites: Readable, apps: Route, research: Strength, data: Late, german: Friends, shifts: Watch, camera: Clap };
/** The quick game on the page for a job. Campaigns have the tower instead. */
export function Game({ kind }: { kind: string }) {
  const Play = games[kind];
  return <Play />;
}
