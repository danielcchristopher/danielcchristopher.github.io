import { Decision } from "@/components/decision";
import { CaseOpening, NextCase } from "@/components/case-opening";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NativeLink } from "@/components/native-link";
import { OperationalFlow } from "@/components/operational-projects";
import { RouteDemoVideo } from "@/components/demo-video";
import { PlanningComparison } from "@/components/planning-comparison";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getOperationalProject,
  operationalProjects,
} from "@/lib/operational-projects";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import Image from "next/image";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return operationalProjects.map((project) => ({ slug: project.slug }));
}
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getOperationalProject(slug);
  return project
    ? pageMetadata(project.name, project.summary, `/projects/${slug}/`)
    : {};
}
export default async function OperationalProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getOperationalProject(slug);
  if (!project) notFound();
  const isRoute = slug === "route-and-margin";
  const takeaways = isRoute
    ? [
        {
          icon: "01",
          title: "Recover the service",
          text: "Compare four plans against the same delivery target.",
        },
        {
          icon: "02",
          title: "Make the choice explainable",
          text: "See how the carrier quote changes the recommendation.",
        },
        {
          icon: "03",
          title: "Challenge the margin",
          text: "Compare two customer cost allocations with the same trip totals.",
        },
      ]
    : [
        {
          icon: "01",
          title: "Recorded visit order",
          text: "Reconstruct the starting point using the made up visit times.",
        },
        {
          icon: "02",
          title: "Better sequencing",
          text: "Compare another order with the same assigned work.",
        },
        {
          icon: "03",
          title: "Reshared work",
          text: "Explore what changes when visits move between technicians.",
        },
      ];
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="visual-project-page">
        <CaseOpening edition={isRoute?"dispatch":"planner"}
          back={{ href: "/work/?interest=apps#projects", label: "Apps" }}
          category={isRoute ? "Independent dispatch prototype" : "Independent planning prototype"}
          title={project.name}
          brief="Resequencing changes the visit order and keeps each technician’s assignments. Resharing moves visits between technicians."
          short={isRoute ? [
            "A vehicle breaks down on a shift with 26 deliveries. Send the reserve, or hire a carrier?",
            "Arriving on time comes first. Of the plans that manage it, the one that keeps the most money wins.",
            <>Below a quote of <strong>£304.38</strong>, hire the carrier. Above it, send the reserve. All figures are simulated.</>,
          ] : undefined}
          artwork={isRoute ? <Decision /> : <div id="planning-demo"><PlanningComparison /></div>}
          action={project.demo
            ? { href: project.demo, label: isRoute ? "Explore the live demo ↗" : "Open the route planner ↗", newTab: true }
            : { href: "#planning-demo", label: "Try the illustrative comparison ↑" }}
          contribution={<>
            {/* The first sentence of what I did. The rest is further down. */}
            <p className="mine">{project.contribution.split(/(?<=\.) /)[0]}</p>
            {!isRoute && <p>{project.basis}</p>}
            {!isRoute && <p>It grew out of an interview assessment. The public planner runs on made up data, and the assessment itself stays private.</p>}
            {!isRoute && <p><a className="portfolio-text-link" href="#planning-demo">Try the four visit comparison ↑</a></p>}
            {isRoute && <p>The demo includes a route schematic and run sheet. For a static view, see the comparison on this page or play the recording.</p>}
            <a className="portfolio-text-link" href="#project-evidence">Methods &amp; evidence</a>
          </>}
        />
        {isRoute ? <div className="shell demo-reel"><RouteDemoVideo /></div> : (
          <figure className="shell screens planner">
            <Image src={publicPath("/previews/planner-map.webp")} width={1600} height={1001} loading="lazy" alt="The planner’s map around Manchester. Coloured arcs show the routes of eight technicians, and a list beside them gives each one’s jobs and distance." />
            <Image src={publicPath("/previews/planner-technician.webp")} width={660} height={1254} loading="lazy" alt="The technician view of the same day: stop 3 of 5, when to leave, when to arrive, the booked slot and a button to navigate." />
            <Image src={publicPath("/previews/planner-day.webp")} width={716} height={626} loading="lazy" alt="One day compared. With reshared visits, 8 technicians cover the same 40 visits in an estimated 280 kilometres, 75 fewer than recorded." />
            <figcaption>The public planner, on made up data. Map by OpenFreeMap and OpenMapTiles, data from OpenStreetMap.</figcaption>
          </figure>
        )}
        <section
          className="visual-project-overview shell"
          id="project-overview"
          aria-labelledby="overview-title"
        >
          <p className="overline">The project at a glance</p>
          <h2 id="overview-title">
            {isRoute
              ? "What the tool lets you test."
              : "Three planning approaches. One fair comparison."}
          </h2>
          <div className="project-takeaways">
            {takeaways.map((t) => (
              <article key={t.icon}>
                <span aria-hidden="true">{t.icon}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </article>
            ))}
          </div>
          {!isRoute && (
            <div className="project-planning-note">
              <span aria-hidden="true">◎</span>
              <div>
                <strong>A planning comparison, not an achieved saving.</strong>
                <p>
                  Route replay, territories and a technician view make the
                  alternatives inspectable. Real road times, stock and shift
                  constraints would still need validating.
                </p>
              </div>
            </div>
          )}
        </section>
        <section
          className="visual-project-evidence shell"
          id="project-evidence"
          aria-labelledby="details-title"
        >
          <h2 id="details-title">How it works, results and limits</h2>
          <details className="portfolio-disclosure" id="method" open>
            <summary>
              <span>
                <strong>How it works</strong>
                <small>The decision flow and modelling approach</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <OperationalFlow project={project} />
              <div className="operational-method-grid">
                {project.approach.map((step) => (
                  <article key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </details>
          <details className="portfolio-disclosure" id="evidence">
            <summary>
              <span>
                <strong>
                  {isRoute
                    ? "Results and checks"
                    : "What the comparison establishes"}
                </strong>
                <small>
                  {isRoute
                    ? "Default figures, customer allocation and reconciliation"
                    : "The outputs and their interpretation"}
                </small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <p>{project.finding}</p>
              {project.evidenceRows && (
                <div
                  className="operational-table"
                  tabIndex={0}
                  role="region"
                  aria-label="Simulated results at default assumptions"
                >
                  <table>
                    <caption>
                      Reserve callout £135 · carrier quote £320 · target 26 / 26
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Measure</th>
                        <th scope="col">Result</th>
                        <th scope="col">Basis</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.evidenceRows.map((row) => (
                        <tr key={row.measure}>
                          <th scope="row">{row.measure}</th>
                          <td>{row.value}</td>
                          <td>{row.meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p>{project.validation}</p>
              <a className="portfolio-text-link" href={project.documentation}>
                Read the evidence notes
              </a>
            </div>
          </details>
          <details className="portfolio-disclosure" id="limits">
            <summary>
              <span>
                <strong>Assumptions and limitations</strong>
                <small>
                  {isRoute
                    ? "Simulated contribution is not actual customer profitability"
                    : "Estimated journeys, hindsight and operating constraints"}
                </small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <ul className="operational-limits">
                {project.limitations.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
          </details>
          <details className="portfolio-disclosure" id="contribution">
            <summary>
              <span>
                <strong>My contribution and tools</strong>
                <small>Ownership, development and supporting technology</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <p>{project.contribution}</p>
              <ul className="operational-tools">
                {project.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              {project.demo && (
                <NativeLink
                  className="portfolio-text-link"
                  href={project.demo}
                  download={project.demo.split("/").pop()}
                >
                  Download the standalone HTML
                </NativeLink>
              )}
            </div>
          </details>
        </section>
        <NextCase href={isRoute ? "/projects/mobile-route-planner" : "/dissertation"} />
      </main>
      <PageFooter />
    </>
  );
}
