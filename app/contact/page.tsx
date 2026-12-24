import Image from "next/image";
import { ContactNote } from "@/components/contact-note";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import { CopyEmail } from "@/components/copy-email";
import { NativeLink } from "@/components/native-link";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
export const metadata = pageMetadata(
  "Contact",
  "Get in touch with Daniel Christopher about a role, a project or a question, in English or German.",
  "/contact/",
);
export default function ContactPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="portfolio-contact" data-room="gold">
        <section className="shell write-me">
          <div className="contact-email-card">
            <h1>Say hello</h1>
            <a
              href="mailto:dccchidera@gmail.com"
              className="contact-email-address"
            >
              dccchidera@gmail.com
            </a>
            <div className="portfolio-inline-actions">
              <a
                href="mailto:dccchidera@gmail.com"
                className="portfolio-button"
              >
                Write an email
              </a>
              <CopyEmail />
            </div>
            <p>
              Manchester, UK
              <br />
              Available immediately · Open to remote or hybrid work
              <br />
              Full UK right to work · Full UK driving licence
            </p>
          </div>
          <Image
            src={publicPath("/photos/laugh-830.webp")}
            alt="Daniel Christopher laughing beside a stair railing"
            width={830}
            height={830}
            loading="eager"
            fetchPriority="high"
          />
          <ContactNote />
          <nav aria-label="Links" className="elsewhere">
            <a
              href="https://www.linkedin.com/in/daniel-christopher-3a42a0254"
              target="_blank"
              rel="noreferrer"
            >
              <strong>
                LinkedIn <span aria-hidden="true">↗</span>
              </strong>
              Daniel Christopher
            </a>
            <a
              href="https://github.com/danielcchristopher"
              target="_blank"
              rel="noreferrer"
            >
              <strong>
                GitHub <span aria-hidden="true">↗</span>
              </strong>
              danielcchristopher
            </a>
            <NativeLink href="/cv">
              <strong>CV</strong>
              One page
            </NativeLink>
            <NativeLink href="/work">
              <strong>Work</strong>
              All 18 projects
            </NativeLink>
            <NativeLink href="/profile">
              <strong>About</strong>
              My journey, jobs and the gym
            </NativeLink>
          </nav>
        </section>
      </main>
      <PageFooter compact />
    </>
  );
}
