import type { ReactNode } from "react";
import { publicPath } from "@/lib/paths";
import { Films, march, Months, Pick, Quote } from "./hall-controls";
import { NativeLink as Link } from "./native-link";

type Stop = {
  kind: string;
  /** Lies on the floor in front of the screen. */
  name: string;
  title: ReactNode;
  text: ReactNode;
  control: ReactNode;
  pick?: number;
  /** What the photograph of this stop shows. */
  still: string;
  links: [href: string, label: string][];
};
const camera = (n: number) => (
  <>
    <span className="visually-hidden">Camera </span>
    {n}
  </>
);
const stops: Stop[] = [
  {
    kind: "campaigns",
    name: "Campaigns",
    title: "First Commute",
    text: "Two ads for people who rarely cycle to work. Gable is a fictional cycle studio.",
    control: (
      <Pick
        label="Choose an ad"
        options={[
          ["The ride", "The screen shows a cyclist and the words: Ride to work for the first time."],
          ["The worries", "The screen shows the words: Route. Lock. Work bag. Bring your questions to a beginner workshop."],
        ]}
      />
    ),
    still: "A giant screen shows a cyclist and the words: Ride to work for the first time. A bicycle stands in front of it.",
    links: [["/first-commute", "Campaign case"], ["/first-commute/demo/", "Booking demo"]],
  },
  {
    kind: "websites",
    name: "Websites",
    title: "Murmuration, reimagined",
    text: "My independent redesign, with one way in for staff and one for members.",
    control: (
      <Pick
        label="Choose a landing page"
        options={[
          ["Staff", "The screen shows the page for staff: Run modern member banking under your credit union’s own name. West Pier photo by Hamish Duncan."],
          ["Members", "The screen shows the page for members: Banking with your credit union."],
        ]}
      />
    ),
    still: "A giant screen shows the page for staff: Run modern member banking under your credit union’s own name. Gold paper birds fly past it.",
    links: [["/murmuration-redesign", "Design case"], ["/murmuration/", "The website"]],
  },
  {
    kind: "apps",
    name: "Apps",
    title: <>Route &amp; Margin</>,
    text: "A van breaks down with 26 orders to go. Is outside help worth it? All figures are simulated.",
    control: <Quote />,
    still: "A giant screen shows the Route & Margin app and its answer: Release the reserve vehicle. A lorry stands in front of it.",
    links: [["/projects/route-and-margin", "Decision case"], ["/demos/RouteAndMargin.html", "Full demo"]],
  },
  {
    kind: "research",
    name: "Research",
    title: "Between personalisation and loyalty, there is trust.",
    text: "I surveyed 139 UK online shoppers for my MSc dissertation. It shows a link, not a cause.",
    control: (
      <Pick
        label="What the screen shows"
        options={[
          ["The model", "The path from personalisation through trust to loyalty is marked .303. Once trust is in the model, the direct path is .048 and no longer significant."],
          ["139 shoppers", "The screen shows 139 dots, one for every shopper."],
        ]}
      />
    ),
    still: "A giant screen shows the path from personalisation through trust to loyalty, marked .303. The direct path, .048, is not significant.",
    links: [["/dissertation", "Dissertation case"]],
  },
  {
    kind: "data",
    name: "Data",
    title: "Olist, revisited",
    text: "My MSc team cleaned 98,582 orders, then I rebuilt the analysis in Python. Gold is the share that came late.",
    control: <Months />,
    pick: march,
    still: "A giant screen shows 21.4% late in March 2018, which is 1,496 of 7,003 eligible deliveries. A row of columns, one for each month, stands in front of it.",
    links: [["/olist-reconstruction", "Delivery case"]],
  },
  {
    kind: "german",
    name: "German",
    title: <span lang="de">„Morgens ist es hier ziemlich dunkel.“</span>,
    text: "“It’s quite dark here in the mornings.” My script for a fictional mirror, in my first language.",
    control: (
      <Pick
        label="Turn up the light"
        shown
        lang="de"
        options={[
          ["Sanft", "The hall is dark. The screen repeats the line above."],
          ["Mittel", <>The light comes up. The screen says: <span lang="de">Dein Licht am Morgen.</span></>],
          ["Hell", <>The hall is bright. The screen says: <span lang="de">Dein Licht am Morgen.</span></>],
        ]}
      />
    ),
    still: "A bright screen says: Dein Licht am Morgen. A gold folding mirror stands in front of it.",
    links: [["/spiegelruh", "Launch case"]],
  },
  {
    kind: "shifts",
    name: "Shift work",
    title: "Somebody has to watch the screens.",
    text: "I work as a Security Officer, often alone. The person in the gold frame is you.",
    control: (
      <Pick
        label="Choose a camera"
        options={[
          ["All", "The screen shows four live pictures of this hall: the entrance, the hall, the loading bay and the control room. You are in two of them, in a gold frame."],
          [camera(1), "The screen shows my logo in gold at the entrance."],
          [camera(2), "The screen shows you from behind, on your way through the hall."],
          [camera(3), "The screen shows a lorry at the loading bay."],
          [camera(4), "The screen shows you from the front, looking at this screen."],
        ]}
      />
    ),
    still: "A giant security monitor shows four pictures of this hall. Two of them show a person in a gold frame marked You. A torch lies on the floor and lights the words Shift work.",
    links: [["#jobs", "All my shifts"]],
  },
  {
    kind: "camera",
    name: "On camera",
    title: "Over seven years in the gym. Now with a camera.",
    text: "This is me on set for a skit. Call it the soft launch of my modelling career.",
    control: (
      <Pick
        label="Choose a clip"
        options={[
          ["On set", "The screen shows me on a gym bench, talking and laughing with someone standing nearby while a camera operator films."],
          ["Training", "The screen shows me pulling hard on a rowing machine in a gym studio."],
        ]}
      />
    ),
    still: "A tall screen shows me laughing on a gym bench while a camera operator films. A clapperboard stands beside it.",
    links: [["/profile#training", "What training taught me"]],
  },
];

/** Where there is no 3D, a photograph of the hall stands in for it. */
function Still({ name, alt }: { name: string; alt: string }) {
  return (
    <picture className="hall-still">
      <source media="(orientation: portrait)" srcSet={publicPath(`/hall/${name}-phone.webp`)} />
      <img src={publicPath(`/hall/${name}.webp`)} alt={alt} width={1600} height={1000} loading="lazy" />
    </picture>
  );
}

/** One place instead of eight sections. Scrolling walks the visitor past a giant screen for every kind of work. */
export function Hall() {
  return (
    <section className="hall" aria-labelledby="hall-title">
      <Films />
      <header id="hall">
        <Still name="hall" alt="My logo in gold stands across a dark hall with ribbed gold walls." />
        <div className="words">
          <h2 id="hall-title">Walk through my work.</h2>
          <p>Eight screens, one for every kind of work I do.</p>
        </div>
      </header>
      {stops.map(({ kind, name, title, text, control, pick, still, links }) => (
        <article key={kind} id={kind} data-kind={kind} data-name={name} data-pick={pick ?? (kind === "german" ? 0 : undefined)} aria-labelledby={kind + "-title"}>
          <Still name={kind} alt={still} />
          <Link href={links[0][0]} className="hall-look" tabIndex={-1} aria-hidden="true">
            {links[0][1]}
          </Link>
          <div className="words">
            <h3 id={kind + "-title"}>{title}</h3>
            <p>{text}</p>
            {control}
            <div className="ways">
              {links.map(([href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
