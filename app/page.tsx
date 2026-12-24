import type { CSSProperties } from "react";
import Image from "next/image";
import { Audience } from "@/components/audience";
import { Takes } from "@/components/gym-clip";
import { Blocks } from "@/components/mark";
import { Lettering } from "@/components/flow";
import { NativeLink as Link } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { CarrierQuote, CommuteAds, MonthDial, Steps, TrustSwitch } from "@/components/scenes";
import { Sheen } from "@/components/sheen";
import { Rail } from "@/components/rail";
import { Range } from "@/components/range";
import { SiteHeader } from "@/components/site-header";
import { Spot } from "@/components/spot";
import { Gate } from "@/components/gate";
import { Stage } from "@/components/stage";
import { Tower } from "@/components/tower";
import { Visit } from "@/components/visit";
import { publicPath } from "@/lib/paths";
import { facts } from "@/lib/tower-facts";
import { chartSpan } from "@/lib/order-columns";
import { monthTrend } from "@/lib/olist-reconstruction-data";
import { portfolioProjects } from "@/lib/portfolio-projects";

const march = monthTrend.findIndex(([month]) => month === "2018-03");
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
          <div>
            <p className="note">
              My team at Birmingham City University explained a Mailchimp
              campaign idea with a tower of wooden blocks. This one you can play.
            </p>
            <details className="facts">
              <summary>Read the blocks as a list</summary>
              <ul>
                {facts.map(([word, text, href]) => (
                  <li key={word}>
                    <Link href={href}>{text}</Link>
                  </li>
                ))}
              </ul>
            </details>
            <Link href="/bcu#mailchimp" className="read">
              See that project
            </Link>
          </div>
        </section>

        <section className="ride room day" data-project="first-commute" data-kind="campaigns" id="campaigns" aria-labelledby="commute-title">
          <p className="which">
              <strong>First Commute</strong> Marketing campaign
            </p>
            <h2 id="commute-title">Two ads for people who rarely cycle to work.</h2>
          <Spot shape="first-commute" turn={-0.18} roll />
          <div className="ride-story">
            <div>
              <p>
                First Commute is my campaign for Gable, a fictional Manchester
                cycle studio. One ad pictures the ride. The other answers the
                practical worries. Both lead to the same booking page, so a
                pilot would compare the ideas and nothing else.
              </p>
              <Link href="/first-commute" className="read">
                Read the campaign case
              </Link>
              <Link href="/first-commute/demo/" className="read">
                Try the booking demo
              </Link>
            </div>
            <CommuteAds />
          </div>
        </section>

        <section className="site room" data-project="murmuration" data-kind="websites" id="websites" aria-labelledby="site-title">
          <div>
            <p className="which">
              <strong>Murmuration, reimagined</strong> Website design
            </p>
            <h2 id="site-title">One website for credit unions, two ways in.</h2>
            <p>
              Staff are choosing banking software. Members just want to find
              their credit union. In my independent redesign, each gets its own
              landing page. Switch between them to see what changes.
            </p>
            <Link href="/murmuration-redesign" className="read">
              Read the design case
            </Link>
            <Link href="/murmuration/" className="read">
              Explore the website
            </Link>
          </div>
          <Audience />
        </section>

        <section className="tale flip room day" data-project="route" data-kind="apps" id="apps" aria-labelledby="route-title">
          <div className="words">
            <p className="which">
              <strong>Route &amp; Margin</strong> Interactive prototype
            </p>
            <h2 id="route-title">A van breaks down. Is outside help worth the price?</h2>
            <p>
              Route &amp; Margin is my simulation of a delivery shift with 26
              orders still to go. Both plans arrive on time, so the answer
              depends on the carrier’s quote. Move it and watch the decision
              change at £304.38.
            </p>
            <CarrierQuote />
            <p className="note">Simulated orders and costs, with a £135 reserve callout.</p>
            <div className="ways">
              <Link href="/projects/route-and-margin">Read the decision case</Link>
              <Link href="/demos/RouteAndMargin.html">Open the full demo</Link>
            </div>
          </div>
          <Spot shape="route" turn={-0.55} roll />
        </section>

        <section className="tale room" data-project="trust" data-scene="" data-kind="research" id="research" aria-labelledby="trust-title">
          <div className="words">
            <p className="which">
              <strong>Personalisation, trust &amp; loyalty</strong> MSc dissertation
            </p>
            <h2 id="trust-title">Between personalisation and loyalty, there is trust.</h2>
            <p>
              For my MSc dissertation I surveyed 139 UK online shoppers. Once trust was in the model, the direct link between personalisation and loyalty was small and no longer significant.
            </p>
            <dl className="paths">
              <div>
                <dt>Runs through trust</dt>
                <dd>.303</dd>
              </div>
              <div style={{ "--long": 0.048 / 0.303 } as CSSProperties}>
                <dt>Left over, not significant</dt>
                <dd>.048</dd>
              </div>
            </dl>
            <p>
              So before spending more on personalisation, I would tell shoppers
              why they see a product and measure trust next to repeat purchases.
              A survey shows a link, not a cause.
            </p>
            <TrustSwitch />
            <Link href="/dissertation" className="read">
              Read the dissertation case
            </Link>
          </div>
          <Spot shape="trust" />
        </section>

        <section className="land room" data-project="olist" data-scene="" data-kind="data" id="data" aria-labelledby="orders-title">
          <p className="which">
              <strong>Olist, revisited</strong> Data analysis
            </p>
            <h2 id="orders-title">More than one in five deliveries came late in March 2018.</h2>
          <div className="land-track">
            <div className="land-lock">
              <Spot shape="orders" span={[chartSpan, 3.8]} turn={0} pick={march} />
              <MonthDial />
            </div>
          </div>
          <div className="land-words">
            <p>
              Each column is a month, as tall as its orders. The gold cap is the
              share that came late. Slide to another month.
            </p>
            <p>
              My MSc team cleaned 98,582 Olist orders for a Power BI report,
              then I rebuilt the analysis in Python. Overall 8.1% were late, so
              March 2018 is where I would start asking questions.
            </p>
            <Link href="/olist-reconstruction" className="read">
              Read the delivery case
            </Link>
          </div>
        </section>

        <section className="dawn room" data-project="spiegelruh" data-scene="" data-kind="german" id="german" aria-labelledby="mirror-title">
          <Steps>
            <div data-step="" data-light="0.03" data-turn="-0.75">
              <p className="which">
              <strong>Spiegelruh</strong> Campaign in German
            </p>
            <h2 id="mirror-title" lang="de">
                „Morgens ist es hier ziemlich dunkel.“
              </h2>
            </div>
            <div data-step="" data-light="1" data-turn="-0.4">
              <p className="line">“It’s quite dark here in the mornings.”</p>
              <p>
                That line opens my launch for Spiegelruh, a fictional folding
                mirror. German is my first language, so I wrote the script, the
                email and the creator brief in it.
              </p>
              <p>
                The creators and the report are made up. Jule brought the most
                visits, but Mara’s visitors bought more often, so I would brief
                Mara again.
              </p>
              <Link href="/spiegelruh" className="read">
                Read the launch case
              </Link>
            </div>
          </Steps>
          <Spot shape="spiegelruh" light={0.03} turn={-0.75} />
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

        <section className="me" data-kind="shifts" id="shifts" aria-labelledby="me-title">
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
              <strong>Shift work</strong> Security, hospitality and food production
            </p>
            <h2 id="me-title">I write the report, so the next shift knows what happened.</h2>
            <ul>
              <li>
                <Link href="/profile#experience">Security Officer</Link>
                <span>Constant Security Services, October 2025 to now</span>
                <p>I am SIA licensed and often work alone. I control access, watch the CCTV and help staff, students and visitors.</p>
              </li>
              <li>
                <Link href="/profile#experience">Hospitality Host</Link>
                <span>Manchester United, Old Trafford, August 2023 to February 2024</span>
                <p>I looked after guests in the matchday hospitality suites, as part of the floor team.</p>
              </li>
              <li>
                <Link href="/profile#experience">Food Production Operative</Link>
                <span>Greggs, Openshaw, August 2023 to December 2024</span>
                <p>I worked shifts, picking and packing bread accurately.</p>
              </li>
            </ul>
            <p>
              I grew up speaking German and moved to Manchester in Year 8. I made
              the campaign, the website, the app and the German launch on this
              page outside my degrees.
            </p>
            <p className="note">
              MSc Business Analytics, Merit. BA (Hons) Digital Marketing, 2:1.
            </p>
            <Link href="/profile" className="read">
              More about me
            </Link>
          </div>
        </section>

        <section className="gym" data-kind="camera" id="camera" aria-labelledby="gym-title">
          <Takes />
          <div>
            <p className="which">
              <strong>On camera</strong> Skits and training
            </p>
            <h2 id="gym-title">Over seven years in the gym. Now with a camera.</h2>
            <p>
              HYROX, Fighting Fit, or just a normal session. The gym taught me
              to keep turning up before the results show.
            </p>
            <p>
              I do skits there too, and this is me on set for one. Call it the
              soft launch of my modelling career.
            </p>
            <Link href="/profile#training" className="read">
              What training taught me
            </Link>
          </div>
        </section>
        <Visit />
      </main>
      <Rail kinds={range.map(({ kind, name }) => ({ kind, name }))} />
      <PageFooter />
    </>
  );
}
