import { NativeLink } from "@/components/native-link";

export function PageFooter() {
  return (
    <footer className="page-footer">
      <div className="shell page-footer-inner">
        <div className="page-footer-invitation">
          <span className="portfolio-eyebrow">
            A project, a role or a question
          </span>
          <h2>
            Get in <em>touch.</em>
          </h2>
        </div>
        <div className="page-footer-actions">
          <a className="page-footer-email" href="mailto:dccchidera@gmail.com">
            dccchidera@gmail.com <span aria-hidden="true">↗</span>
          </a>
          <div>
            <NativeLink href="/contact">Contact details ↗</NativeLink>
            <NativeLink href="/cv">View CV ↗</NativeLink>
          </div>
        </div>
      </div>
      <div className="shell page-footer-meta">
        <span>Daniel Christopher</span>
        <span>Manchester, UK</span>
      </div>
    </footer>
  );
}
