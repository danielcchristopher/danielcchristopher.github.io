import Image from "next/image";
import { NativeLink } from "@/components/native-link";
import { ProjectVisual } from "@/components/project-visual";
import { portfolioProjects } from "@/lib/portfolio-projects";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { publicPath } from "@/lib/paths";
import "./plain-home.css";

const featured = portfolioProjects.filter(({ id }) =>
  ["murmuration", "spiegelruh", "olist"].includes(id),
);
const further = [
  { title: "First Commute", href: "/first-commute", category: "Marketing" },
  { title: "Cotton & Crumb", href: "/cotton-and-crumb", category: "Marketing" },
  { title: "Personalisation, trust & loyalty", href: "/dissertation", category: "Analytics" },
  { title: "Gym membership churn", href: "/churn", category: "Analytics" },
  { title: "Merchant database", href: "/sql", category: "Analytics" },
  { title: "Loan affordability", href: "/credit-risk", category: "Analytics" },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="portfolio-home">
        <section className="shell home-intro" aria-labelledby="plain-intro-title">
          <div className="home-intro-copy">
            <h1 id="plain-intro-title">Digital marketing, <em>backed by analytics.</em></h1>
            <div className="home-intro-details">
              <p className="home-location">Manchester, UK · Native German speaker</p>
              <p className="home-credentials">BA (Hons) Digital Marketing · MSc Business Analytics (Merit)</p>
            </div>
            <nav className="portfolio-inline-actions" aria-label="Recruiter paths">
              <NativeLink className="portfolio-button" href="/work/?interest=marketing#projects">Marketing</NativeLink>
              <NativeLink className="portfolio-text-link" href="/work/?interest=research#projects">Analytics ↗</NativeLink>
              <NativeLink className="portfolio-text-link" href="/cv">View CV ↗</NativeLink>
            </nav>
          </div>
          <picture className="home-portrait editorial-portrait">
            <source media="(max-width: 600px)" srcSet={publicPath("/daniel-portrait-small.webp")} />
            <Image
              src={publicPath("/daniel-portrait.webp")}
              alt="Daniel Christopher on a staircase"
              width={1000}
              height={1500}
              loading="eager"
            />
          </picture>
        </section>

        <section className="shell home-selected" aria-labelledby="selected-work-title">
          <div className="home-section-heading">
            <h2 id="selected-work-title">Selected work</h2>
            <NativeLink href="/work" className="portfolio-text-link">All projects ↗</NativeLink>
          </div>
          <noscript><style>{".artwork-options{display:none}"}</style></noscript>
          <span id="home-new-tab" hidden>Opens in a new tab</span>
          <div className="home-work-grid">
            {featured.map((project) => (
              <article className="home-feature" key={project.id} data-feature={project.id}>
                <div className="home-feature-copy">
                  <p className="portfolio-eyebrow">
                    {project.id === "olist" ? "Analytics" : project.id === "murmuration" ? "Website concept" : "Marketing"}
                  </p>
                  <h3><NativeLink href={project.href}>{project.title}<span aria-hidden="true"> ↗</span></NativeLink></h3>
                  <p>{project.summary}</p>
                  <small>{project.basis}</small>
                  {project.id === "murmuration" && (
                    <NativeLink
                      className="portfolio-text-link home-feature-action"
                      href="/murmuration/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-describedby="home-new-tab"
                    >
                      Open the live concept <span aria-hidden="true">↗</span>
                    </NativeLink>
                  )}
                  {project.id === "spiegelruh" && (
                    <NativeLink className="portfolio-text-link home-feature-action" href="/spiegelruh/#spiegelruh-hero">
                      Try the light levels <span aria-hidden="true">↗</span>
                    </NativeLink>
                  )}
                </div>
                <ProjectVisual kind={project.visual} compact interactive={project.id === "olist"} />
              </article>
            ))}
          </div>
        </section>

        <section className="shell home-further" aria-labelledby="further-work-title">
          <div className="home-section-heading">
            <h2 id="further-work-title">Further work</h2>
          </div>
          <ul>
            {further.map(({ title, href, category }) => (
              <li key={href}>
                <NativeLink href={href}>
                  <span>{title}</span>
                  <small>{category}</small>
                  <span className="home-index-arrow" aria-hidden="true">↗</span>
                </NativeLink>
              </li>
            ))}
            <li id="toolkit-title">
              <NativeLink href="/profile#toolkit">
                <span>Tools I’ve used</span>
                <small>About</small>
                <span className="home-index-arrow" aria-hidden="true">↗</span>
              </NativeLink>
            </li>
          </ul>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
