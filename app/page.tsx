import { PlanningComparison } from "@/components/planning-comparison";
import { ScrollScore, CampaignLine } from "@/components/scroll-score";
import { Reel } from "@/components/showreel";
import { StudioStage } from "@/components/studio-stage";
import { PrintWheel } from "@/components/kinetic";
import { Audience } from "@/components/audience";
import Image from "next/image";
import { NativeLink as Link } from "@/components/native-link";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { Flow, Lettering } from "@/components/flow";
import { Arrow } from "@/components/mark";
import { Decision } from "@/components/decision";
import { highlights } from "@/lib/portfolio-projects";
import { publicPath } from "@/lib/paths";
import { OlistDeliveryArtwork } from "@/components/olist-delivery-artwork";

const archiveImages: Record<string, string> = {
  bakery: "/editions/loaf680.webp",
  "first-commute": "/editions/commute680.webp",
  trust: "/editions/research.svg",
};
const features = {
  planner: { title: "Mobile Route Planner", type: "Independent prototype", text: "Four visits, two technicians. Would you change the order of the stops or swap jobs between them? I built this planner to compare both options. Try all three plans with sample visits.", demo: "Open the route planner" },
  murmuration: {
    title: "Murmuration",
    type: "Website design",
    text: "Staff are choosing banking software. Members just want to find their credit union. For this independent redesign, I built two ways in. Switch between them to see what changes.",
    demo: "Explore website",
  },
  route: {
    title: "Route & Margin",
    type: "Interactive prototype",
    text: "A vehicle breaks down with 26 orders still to deliver. I built a simulation to compare four responses. Try a lower carrier quote and see when it pays to hire help.",
    demo: "Try the full demo",
  },
  spiegelruh: {
    title: "Spiegelruh",
    type: "Campaign in German",
    text: "I wrote a launch campaign for a fictional folding mirror brand in my first language. I then used a sample report to choose which creator to brief again.",
    demo: "Try the light levels",
  },
  olist: {
    title: "Olist, revisited",
    type: "Data analysis",
    text: "In my Python reconstruction, 21.4% of eligible deliveries for orders placed in March 2018 arrived late. The overall rate was 8.1%. Slide through the months to find the next biggest spike.",
    demo: "Explore the data",
  },
} as const;
export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <ScrollScore />
      <main id="main-content" className="motion">
        <section className="opening" aria-labelledby="plain-intro-title">
          <Flow />
          <span id="home-new-tab" hidden>Opens in a new tab</span>
          <svg className="handover" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({length:22},(_,i)=><path key={i} pathLength="1" d={`M-20 ${180-i*3} C380 ${218-i*6} 720 ${-94+i*18} 1220 ${122-i*4}`}/>)}
          </svg>
          <h1 id="plain-intro-title" aria-label="Daniel Christopher">
            <span className="visually-hidden">Daniel </span>
            <Lettering />
            <span className="family">
              {Array.from("Christopher").map((c, i) => (
                <span key={i} style={{ animationDelay: 160 + i * 44 + "ms" }}>
                  {c}
                </span>
              ))}
            </span>
          </h1>
          <div className="intro">
            <p>
              I grew up in Germany. Now in Manchester, I write campaigns in
              English and German, build digital tools and study how people make
              decisions.
            </p>
            <div className="hero-actions">
              <Reel />
              <a href="#work">
                Selected work <Arrow turn={135} size={24} />
              </a>
            </div>
          </div>
        </section>
        <section
          id="work"
          className="showcase"
          aria-labelledby="selected-work-title"
        >
          <div className="folio-cut">
            <StudioStage />
            <div className="shell chapter-title">
              <h2 id="selected-work-title">
                Selected <em>work</em>
              </h2>
              <Link href="/work">
                All projects <Arrow />
              </Link>
            </div>
          </div>
          <div className="films">
            <nav className="reel-index" aria-label="Selected projects">
              {highlights.filter(p => p.id in features).map((p, i) => (
                <a href={"#scene-" + p.id} key={p.id} data-cue="filter">
                  <span>0{i + 1}</span>
                  {features[p.id as keyof typeof features].title}
                </a>
              ))}
            </nav>
            {highlights.filter(p => p.id in features).map((project, i) => {
              const { title, type, text, demo } =
                features[project.id as keyof typeof features];
              return (
                <article
                  key={project.id}
                  id={"scene-" + project.id}
                  className={"feature project-" + project.id}
                >
                  <div className="sculpture" aria-hidden="true" data-sculpture={project.id}>
                    <Image src={publicPath("/sculpture/" + project.id + ".webp")} alt="" width={1100} height={780} />
                  </div>
                  <div className="story">
                    <div className="eyeline">
                      <span>0{i + 1}</span> {type}
                    </div>
                    <h3>
                      <Link href={project.href}>{title}</Link>
                    </h3>
                    {project.id === "spiegelruh" && <CampaignLine />}
                    <p>{text}</p>

                    <div className="links">
                      <Link href={project.href}>
                        Read the case <Arrow size={17} />
                      </Link>
                      <Link href={project.demo!}>
                        {demo} <Arrow size={17} />
                      </Link>
                    </div>
                  </div>
                  {project.id === "murmuration" ? (
                    <Audience />
                  ) : project.id === "route" ? (
                    <Decision />
                  ) : project.id === "planner" ? (
                    <div className="planner-panel"><PlanningComparison /></div>
                  ) : project.id === "olist" ? (
                    <div className="data-pane">
                      <OlistDeliveryArtwork interactive explore />
                    </div>
                  ) : (
                    <figure>
                      <Link
                        href={project.href}
                        className={"scene " + project.id}
                      >
                        <picture>
                          <source
                            media="(max-width: 650px)"
                            srcSet={publicPath("/covers/spiegelruh760.webp")}
                          />
                          <Image
                            width={1200}
                            height={675}
                            src={publicPath(
                              "/covers/" + project.visual + ".webp",
                            )}
                            alt="Concept artwork of the Spiegelruh mirror with a glowing rim"
                          />
                        </picture>
                      </Link>
                    </figure>
                  )}
                </article>
              );
            })}
          </div>
        </section>
        <PrintWheel />
        <section className="journey" id="experience">
          <div className="shell">
            <div>
              <div className="eyeline">About me</div>
              <h2>
                From Germany
                <br />
                to Manchester
              </h2>
              <p>
                I moved to Manchester from Germany in Year 8. I studied digital
                marketing in Birmingham and business analytics in Manchester.
                For my dissertation, I analysed 139 survey responses from UK
                shoppers about personalisation and trust.
              </p>
              <div className="links">
                <Link href="/profile">
                  My background <Arrow />
                </Link>
                <Link href="/cv">
                  View CV <Arrow />
                </Link>
              </div>
            </div>
            <ol>
              <li>
                <small>2022 to 2024 · Birmingham City University</small>
                <h3>BA (Hons) Digital Marketing</h3>
                <Link href="/bcu">
                  2:1 · See the campaigns <Arrow size={15} />
                </Link>
              </li>
              <li>
                <small>2025 to 2026 · Manchester Metropolitan University</small>
                <h3>MSc Business Analytics</h3>
                <Link href="/dissertation">
                  Merit · Read the dissertation <Arrow size={15} />
                </Link>
              </li>
              <li>
                <small>Joined October 2025 · Constant Security Services</small>
                <h3>Security Officer</h3>
                <p>
                  Shift work, incident recording and handovers in Manchester.
                </p>
              </li>
            </ol>
          </div>
        </section>
        <section className="shell index" aria-labelledby="further-work-title">
          <div className="chapter-title">
            <h2 id="further-work-title">Elsewhere in the archive</h2>
            <Link href="/work">
              All projects <Arrow />
            </Link>
          </div>
          {highlights.filter(p => !(p.id in features)).map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className="archive-glimpse"
              data-cue="paper"
            >
              {archiveImages[p.id] && (
                <Image
                  width={172}
                  height={108}
                  alt=""
                  loading="lazy"
                  src={publicPath(archiveImages[p.id])}
                />
              )}
              <strong>{p.title}</strong>
              <span>
                {p.category === "Research and analysis"
                  ? "Research"
                  : p.category}
              </span>
              <Arrow />
            </Link>
          ))}
          <Link id="toolkit-title" href="/profile#toolkit">
            <strong>Tools I’ve used</strong>
            <span>Skills and training</span>
            <Arrow />
          </Link>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
