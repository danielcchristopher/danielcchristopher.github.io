import { publicPath } from "@/lib/paths";
import { Deck } from "@/components/archive-deck";
import { portfolioProjects } from "@/lib/portfolio-projects";
import { pageMetadata } from "@/lib/page-metadata";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { ProjectGallery } from "@/components/project-gallery";
import { InteractiveEvidenceLab } from "@/components/interactive-evidence-lab";
import { CaseQuickIndex } from "@/components/case-quick-index";
export const metadata = pageMetadata(
  "Projects",
  "Explore digital tools, marketing concepts, customer research and analytical projects by Daniel Christopher.",
  "/work/",
);
export default function WorkPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":"ItemList",name:"Projects by Daniel Christopher",
        itemListElement:portfolioProjects.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.title,
          url:new URL(publicPath(item.href),"https://danielcchristopher.github.io").href}))
      })}}/>
      <main id="main-content" className="projects-page">
        <section className="shell portfolio-page-intro">
          <div>
            <h1 className="portfolio-title">
              Work<sup>({portfolioProjects.length})</sup>
            </h1>
            <p>Websites, campaigns, prototypes and research.</p>
          </div>
          <Deck />
        </section>
        <section
          className="shell portfolio-projects"
          id="projects"
          aria-labelledby="browse-title"
        >
          <ProjectGallery />
        </section>
        <section className="shell portfolio-supporting">
          <h2>Looking for the supporting detail?</h2>
          <details className="portfolio-disclosure" id="case-index">
            <summary>
              <span>
                <strong>Compare the six MSc cases</strong>
                <small>Questions, findings and ownership</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <CaseQuickIndex />
            </div>
          </details>
          <details className="portfolio-disclosure" id="visual-methods">
            <summary>
              <span>
                <strong>Explore the analytical models</strong>
                <small>Interactive diagrams with reported results</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <InteractiveEvidenceLab />
            </div>
          </details>
          <details className="portfolio-disclosure">
            <summary>
              <span>
                <strong>Further writing</strong>
                <small>Digital transformation and technology</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div className="portfolio-writing">
              <article id="shopify-transformation">
                <h3>Shopify digital transformation</h3>
                <p>
                  Individual coursework applying PESTLE, technochange and
                  Kotter’s change model to platform growth and merchant
                  capability.
                </p>
              </article>
              <article id="siemens-industry-4">
                <h3>Cyber physical systems at Siemens</h3>
                <p>
                  Individual coursework examining operations, workforce
                  capability, cybersecurity and sustainability.
                </p>
              </article>
            </div>
          </details>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
