import { Repair } from "./chapters";
import { NativeLink } from "./native-link";
import { PageFooter } from "./page-footer";
import { SiteHeader } from "./site-header";
import { EditorialTitle } from "./editorial-title";

export default function Lost() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader lost />

      <main id="main-content">
        <section className="shell portfolio-page-intro">
          <div>
            <Repair />
            <p className="portfolio-eyebrow">404</p>
            <EditorialTitle text="Page not found." />
            <p>
              The address may have changed. Return to the projects or the
              portfolio home page.
            </p>
            <div className="portfolio-inline-actions">
              <NativeLink className="portfolio-button" href="/">
                Portfolio home
              </NativeLink>
              <NativeLink className="portfolio-text-link" href="/work">
                Browse and search projects
              </NativeLink>
            </div>
          </div>
        </section>
      </main>

      <PageFooter compact />
    </>
  );
}
