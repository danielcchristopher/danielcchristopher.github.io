import Image from "next/image";
import { NativeLink } from "@/components/native-link";
import { ProjectVisual } from "@/components/project-visual";
import { portfolioProjects } from "@/lib/portfolio-projects";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { publicPath } from "@/lib/paths";
import "./plain-home.css";

const selectedWork = [
  {
    title: "Gym membership churn",
    href: "/churn",
    summary: "Compared three models to predict which members would leave. The best had 95.6% validation accuracy.",
    tools: ["SAS Enterprise Miner"],
    ownership: "Individual MSc project",
  },
  {
    title: "Merchant database",
    href: "/sql",
    summary: "Our team found delivery fees missing for 99.7% of 1,000 merchant records and designed a six table database. I shared the report, modelling and SQL work.",
    tools: ["SQL", "ERD"],
    ownership: "Four person MSc team project",
  },
  {
    title: "Loan affordability",
    href: "/credit-risk",
    summary: "Our team checked 44,986 public loan records and modelled a loan to income ratio for a Nationwide case study.",
    tools: ["SPSS", "Regression"],
    ownership: "Four person MSc team project",
  },
];

const featured = portfolioProjects.filter(({ id }) => id === "first-commute" || id === "olist");

const toolkit = [
  "SQL",
  "Power BI and DAX",
  "Excel",
  "Microsoft Office (Word, PowerPoint, Outlook, Teams)",
  "SPSS",
  "SAS Enterprise Miner",
  "Python (Pandas)",
  "Qualtrics",
  "Google Analytics (GA4)",
  "HubSpot CRM",
  "Google Ads (basic)",
  "Mailchimp",
  "Shopify",
  "Canva",
];

const certificates = [
  "Google Data Analytics Professional Certificate",
  "Google Analytics (GA4)",
  "DMI Certified Digital Marketing Associate",
  "HubSpot Content Marketing",
  "HackerRank SQL (Basic)",
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="portfolio-home plain-home">
        <section className="shell plain-intro" aria-labelledby="plain-intro-title">
          <div className="plain-intro-heading">
            <Image
              src={publicPath("/daniel-portrait-small.webp")}
              alt=""
              width={66}
              height={82}
            />
            <div>
              <h1 id="plain-intro-title">Daniel Christopher</h1>
              <p>Manchester, UK · Native German speaker</p>
            </div>
          </div>
          <p className="plain-positioning">Digital marketing, backed by analytics.</p>
          <p className="plain-intro-qualifications">
            BA (Hons) Digital Marketing · MSc Business Analytics (Merit)
          </p>
          <ul className="plain-actions">
            <li>
              <NativeLink className="portfolio-button" href="/work/?interest=marketing#projects">
                Marketing work
              </NativeLink>
            </li>
            <li>
              <NativeLink className="portfolio-button plain-secondary-button" href="/work/?interest=research#projects">
                Analytics work
              </NativeLink>
            </li>
            <li>
              <NativeLink className="portfolio-text-link" href="/cv">View CV ↗</NativeLink>
            </li>
          </ul>
        </section>

        <section className="shell plain-section" aria-labelledby="selected-work-title">
          <h2 id="selected-work-title">Selected work</h2>
          <div className="home-evidence">
            {featured.map((project) => (
              <article className="home-evidence-card" key={project.id} data-visual={project.visual}>
                <h3>
                  <NativeLink href={project.href}>
                    {project.title}<span aria-hidden="true">↗</span>
                  </NativeLink>
                </h3>
                <ProjectVisual kind={project.visual} compact />
                <p>{project.summary}</p>
                <small>{project.basis}</small>
              </article>
            ))}
          </div>
          <h3 id="further-work-title">More analytics work</h3>
          <ul className="plain-cards" aria-labelledby="further-work-title">
            {selectedWork.map((project) => (
              <li key={project.href}>
                <NativeLink href={project.href}>
                  <h4>{project.title}</h4>
                  <p>{project.summary}</p>
                  <ul className="plain-tags" aria-label="Tools used">
                    {project.tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                  <small>{project.ownership}</small>
                </NativeLink>
              </li>
            ))}
          </ul>
          <p className="plain-more">
            <NativeLink href="/work" className="portfolio-text-link">
              More projects
            </NativeLink>
          </p>
        </section>

        <section className="shell plain-section" aria-labelledby="toolkit-title">
          <h2 id="toolkit-title">Tools I have used</h2>
          <ul className="plain-tags plain-toolkit">
            {toolkit.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <h3>Certificates</h3>
          <ul className="plain-tags plain-certs">
            {certificates.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
