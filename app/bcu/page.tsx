import Image from "next/image";
import {publicPath} from "@/lib/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { NativeLink } from "@/components/native-link";
import { bcuModules, bcuProjects } from "@/lib/bcu-projects";
import { Stage } from "@/components/stage";
import { Spot } from "@/components/spot";
import { ProjectVisual } from "@/components/project-visual";
import type { ProjectVisualKind } from "@/lib/portfolio-projects";
export const metadata = pageMetadata(
  "Marketing projects",
  "Audience research and campaign proposals from Daniel Christopher’s Digital Marketing degree: Flock Together, Nando’s, Mailchimp and Peaky Blinders.",
  "/bcu/",
);
const visual: Record<string, ProjectVisualKind> = {
  "flock-together": "nature",
  nandos: "research",
  mailchimp: "campaign",
  "peaky-blinders": "peaky",
};
const roles: Record<string, string> = {
  "flock-together":
    "Research into nature, social connection and comparable organisations.",
  nandos:
    "Team coursework combining observation, survey research and secondary sources.",
  mailchimp:
    "Team research and planning connecting audiences, creative ideas and content.",
  "peaky-blinders":
    "Four person team proposal drawing on audience research and a digital audit.",
};
const scope: Record<string, string> = {
  "flock-together":
    "Small exploratory research supporting a team proposal. My credited role was research; no measured campaign impact is claimed.",
  nandos:
    "University coursework. The findings do not represent all Nando’s customers.",
  mailchimp:
    "The team proposed targets and a test plan. No campaign was run.",
  "peaky-blinders":
    "Four person coursework proposal. No BBC commission, campaign launch or audience growth is claimed.",
};
export default function BcuPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="marketing-page">
        <Stage />
        <section className="case-top room" data-project="mailchimp">
          <Spot shape="mailchimp" first />
          <div className="case-opening-intro">
          <h1>Marketing projects</h1>
          <p className="case-brief">
            My teams at Birmingham City University surveyed 37 people, watched
            customers in three Nando’s restaurants and explained Mailchimp with
            a tower of blocks. The campaigns were proposals, not live work.
          </p>
          <nav
            className="marketing-jump-links print-index"
            aria-label="Jump to a marketing project"
          >
            <a href="#flock-together"><Image src={publicPath("/editions/nature.svg")} alt="" width={48} height={60}/>Flock Together</a>
            <a href="#nandos"><Image src={publicPath("/editions/research.svg")} alt="" width={48} height={60}/>Nando’s</a>
            <a href="#mailchimp"><Image src={publicPath("/covers/mailchimp.webp")} alt="" width={48} height={60}/>Mailchimp</a>
            <a href="#peaky-blinders"><Image src={publicPath("/editions/peaky.svg")} alt="" width={48} height={60}/>Peaky Blinders</a>
          </nav>
          <NativeLink
            href="/work?interest=campaigns#projects"
            className="portfolio-text-link"
          >
            All campaigns
          </NativeLink>
          </div>
        </section>
        <section className="shell marketing-projects">
          {bcuProjects.map((project) => (
            <article
              className="marketing-project"
              id={project.id}
              data-project={project.id.split("-")[0]}
              key={project.id}
            >
              <div className="marketing-project-opening">
                <header>
                  <p className="portfolio-eyebrow">{project.ownership}</p>
                  <h2>{project.title}</h2>
                  <p className="marketing-project-summary">{project.summary}</p>
                  <div className="marketing-role">
                    <span>My involvement</span>
                    <p>{roles[project.id]}</p>
                  </div>
                </header>
                <ProjectVisual kind={visual[project.id]} />
              </div>
              <p className="marketing-scope">{scope[project.id]}</p>
              {project.id === "mailchimp" && (
                <NativeLink href="/#play" className="portfolio-text-link">
                  Play the tower of blocks
                </NativeLink>
              )}
              <details className="portfolio-disclosure">
                <summary>
                  <span>
                    <strong>Brief, contribution and evidence</strong>
                    <small>
                      The question, what I did and what came out of it
                    </small>
                  </span>
                  <span aria-hidden="true">+</span>
                </summary>
                <div className="marketing-evidence-columns">
                  <div>
                    <h3>The brief</h3>
                    <p>{project.question}</p>
                    <h3>My contribution</h3>
                    <p>{project.contribution}</p>
                  </div>
                  <div>
                    <h3>Evidence and output</h3>
                    <p>{project.evidence}</p>
                    <p>{project.outcome}</p>
                    <h3>Scope</h3>
                    <p>{project.limits}</p>
                  </div>
                  <p className="marketing-skills">{project.skills}</p>
                </div>
              </details>
            </article>
          ))}
          <article className="marketing-project" id="ai-gen-z">
            <p className="portfolio-eyebrow">Final BA project</p>
            <h2>AI and Generation Z marketing</h2>
            <p>
              Research on personalisation, chatbots, predictive
              analytics, trust and privacy. It does not report survey results.
            </p>
            <NativeLink href="/research-case" className="portfolio-text-link">
              Explore the later MSc study
            </NativeLink>
          </article>
        </section>
        <section className="shell portfolio-supporting" id="modules">
          <details className="portfolio-disclosure">
            <summary>
              <span>
                <strong>Degree modules</strong>
                <small>Accelerated two year programme · 360 credits</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <ul className="bcu-modules">
                {bcuModules.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </details>
          <NativeLink href="/work" className="portfolio-text-link">
            Explore all projects
          </NativeLink>
        </section>
        <details className="shell credits"><summary>Image credits</summary><p>I used a generated image of wooden blocks for the Mailchimp campaign. The birds, canal and plates are portfolio illustrations.</p></details>
      </main>
      <PageFooter />
    </>
  );
}
