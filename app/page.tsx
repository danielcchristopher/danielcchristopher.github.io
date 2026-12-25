import Image from "next/image";
import { Blocks } from "@/components/mark";
import { Lettering } from "@/components/flow";
import { NativeLink as Link } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { Sheen } from "@/components/sheen";
import { Rail } from "@/components/rail";
import { Range } from "@/components/range";
import { SiteHeader } from "@/components/site-header";
import { Spot } from "@/components/spot";
import { Gate } from "@/components/gate";
import { Hall } from "@/components/hall";
import { Stage } from "@/components/stage";
import { Tower } from "@/components/tower";
import { Visit } from "@/components/visit";
import { publicPath } from "@/lib/paths";
import { facts } from "@/lib/tower-facts";
import { portfolioProjects } from "@/lib/portfolio-projects";

// Every kind of work on this page, in the order it comes, and an object that stands for it.
const range = [
  { kind: "campaigns", name: "Campaigns", shape: "first-commute" },
  { kind: "websites", name: "Websites", shape: "murmuration" },
  { kind: "apps", name: "Apps", shape: "route" },
  { kind: "research", name: "Research", shape: "trust" },
  { kind: "data", name: "Data", shape: "orders" },
  { kind: "german", name: "German", shape: "spiegelruh" },
  { kind: "shifts", name: "Shift work", shape: "torch" },
  { kind: "camera", name: "On camera", shape: "clapper" },
];
const shown = ["trust", "first-commute", "murmuration", "spiegelruh", "olist", "route"];
const more = portfolioProjects.filter((p) => !shown.includes(p.id));

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Gate />
      <Stage />
      <SiteHeader />
      <main id="main-content" className="fx">
        <section className="open">
          <div className="open-photo">
            <picture>
              <source media="(max-width: 860px) and (min-height: 501px), (max-width: 860px) and (orientation: portrait)" type="image/avif" srcSet={publicPath("/photos/tux-fade-phone.avif")} width={860} height={1100} />
              <source type="image/avif" srcSet={publicPath("/photos/tux-fade.avif")} />
              <img
                className="figure"
                src={publicPath("/photos/tux-fade.webp")}
                alt="Daniel Christopher in a dinner jacket on a staircase with a ribbed gold wall"
                width={1400}
                height={1568}
                fetchPriority="high"
              />
            </picture>
            <Sheen />
          </div>
          <div className="open-words">
            <Lettering />
            <h1>
              <span className="visually-hidden">Daniel </span>Christopher
            </h1>
            <p className="claim">
              I make things people can read, click, book and <span className="gold">play.</span>
            </p>
            <p className="proof">In English and German. Based in Manchester, available immediately.</p>
            <div className="ways">
              <Link href="/cv" className="act">
                View CV
              </Link>
              <a href="#play" className="act play">
                <Blocks />
                Play a quick game
              </a>
            </div>
          </div>
          <nav className="band" aria-label="Kinds of work">
            {range.map(({ kind, name, shape }) => (
              <a key={kind} href={"#" + kind} data-kind={kind}>
                <Image src={publicPath(`/objects/${shape}-450.avif`)} alt="" width={450} height={450} />
                {name}
              </a>
            ))}
          </nav>
        </section>

        <Range kinds={range.map(({ kind, name }) => ({ kind, name }))} />

        <section className="game room" id="play" aria-labelledby="play-title">
          <div>
            <p className="which">
              <strong>The tower</strong> A game made of my work
            </p>
            <h2 id="play-title">Can you keep it standing?</h2>
            <Tower />
            <p className="note tower-flat">This browser cannot draw the tower in 3D, so this is a picture of it.</p>
          </div>
          <Spot shape="tower" turn={-0.7} sizes="(max-width: 860px) 100vw, 60vw" />
          <details className="facts">
            <summary>What is in the tower?</summary>
            <p>
              My team at Birmingham City University explained{" "}
              <Link href="/bcu#mailchimp">a Mailchimp campaign idea</Link> with a
              tower of wooden blocks. This one you can play.
            </p>
            <ul>
              {facts.map(([word, text, href]) => (
                <li key={word}>
                  <Link href={href}>{text}</Link>
                </li>
              ))}
            </ul>
          </details>
        </section>

        <Hall />

        <section className="me" data-kind="shifts" id="jobs" aria-labelledby="me-title">
          <picture>
            <source type="image/avif" srcSet={publicPath("/photos/orange-sofa.avif")} />
            <img
              src={publicPath("/photos/orange-sofa.webp")}
              alt="Daniel Christopher sitting on an orange sofa in a walnut panelled room, looking at the camera"
              width={1024}
              height={1536}
              loading="lazy"
            />
          </picture>
          <div>
            <p className="which">
              <strong>Shift work</strong> Security, hospitality, food
            </p>
            <h2 id="me-title">I write the report, so the next shift knows what happened.</h2>
            <ul>
              <li>
                <Link href="/profile#experience">Security Officer</Link>
                <span>Constant Security Services, since October 2025</span>
                <p>I am SIA licensed and often work alone. I control access, watch the CCTV and help people.</p>
              </li>
              <li>
                <Link href="/profile#experience">Hospitality Host</Link>
                <span>Manchester United, 2023 to 2024</span>
                <p>I looked after guests in the matchday suites at Old Trafford.</p>
              </li>
              <li>
                <Link href="/profile#experience">Food Production Operative</Link>
                <span>Greggs, 2023 to 2024</span>
                <p>I picked and packed bread on shifts.</p>
              </li>
            </ul>
            <p>
              I grew up speaking German and moved to Manchester in Year 8. The
              campaign, website, app and German launch above were all made
              outside my degrees.
            </p>
            <p className="note">
              MSc Business Analytics, Merit. BA (Hons) Digital Marketing, 2:1.
            </p>
            <Link href="/profile" className="read">
              More about me
            </Link>
          </div>
        </section>

        <section className="rest" id="more" aria-labelledby="more-title">
          <header>
            <h2 id="more-title">{more.length} more projects</h2>
            <Link href="/work" className="read">
              See all {portfolioProjects.length} projects
            </Link>
          </header>
          <ul className="shelf small">
            {more.map((p) => (
              <li key={p.id} data-project={p.id}>
                <Spot shape={p.id} resting sizes="(max-width: 860px) 38vw, 22vw" />
                <h3>
                  <Link href={p.href}>{p.title}</Link>
                </h3>
              </li>
            ))}
          </ul>
        </section>

        <Visit />
      </main>
      <Rail kinds={range.map(({ kind, name }) => ({ kind, name }))} />
      <PageFooter />
    </>
  );
}
