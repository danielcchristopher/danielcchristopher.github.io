import Image from "next/image";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { NativeLink } from "@/components/native-link";

export const metadata = pageMetadata(
  "CV",
  "One page CV for Daniel Christopher: MSc Business Analytics (Merit) and BA (Hons) Digital Marketing, 2:1, with analytics, digital marketing and digital build projects.",
  "/cv/",
  { url: "/og-cv.jpg", alt: "Daniel Christopher’s one page CV" },
);

const cvFile = "/Daniel%20Christopher%20CV.pdf";

export default function CvPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="cv-page">
        <section className="shell portfolio-page-intro">
          <h1 className="portfolio-title">
            My <em>CV.</em>
          </h1>
          <p>
            MSc Business Analytics (Merit) and BA (Hons) Digital Marketing, 2:1.
            A one page CV covering my education, skills, projects and
            experience.
          </p>
          <div className="portfolio-inline-actions">
            <a
              href={publicPath(cvFile)}
              download="Daniel Christopher CV.pdf"
              className="portfolio-button"
            >
              Download CV (PDF)
            </a>
            <a
              href={publicPath(cvFile)}
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-text-link"
            >
              Open searchable PDF ↗
            </a>
            <NativeLink href="/work" className="portfolio-text-link">
              See the projects ↗
            </NativeLink>
          </div>
        </section>
        <figure className="shell cv-pages">
          <input type="checkbox" id="inspect" aria-label="Enlarge document" />
          <label htmlFor="inspect" data-cue="paper">
            <span>Enlarge document</span>
            <span>Fit to page</span>
          </label>
          <picture className="paper-sheet">
            <source
              type="image/webp"
              srcSet={`${publicPath("/cv-pages/page-1-small.webp")} 640w, ${publicPath("/cv-pages/page-1.webp")} 1075w`}
              sizes="(max-width: 640px) 650px, 1000px"
            />
            <Image
              src={publicPath("/cv-pages/page-1.jpg")}
              alt="Visual preview of Daniel Christopher’s CV. Open the searchable PDF for the text."
              width={1075}
              height={1521}
              sizes="(max-width: 640px) 650px, 1000px"
            />
          </picture>
        </figure>
      </main>
      <PageFooter />
    </>
  );
}
