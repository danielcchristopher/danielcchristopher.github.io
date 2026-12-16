import { CopyEmail } from "./copy-email";
import { ThemeSwitch } from "./theme-switch";
import { NativeLink as Link } from "./native-link";
import { Mark, Arrow } from "./mark";
export function PageFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer id="contact" className="end">
      <div className="shell">
        {!compact && (
          <>
            <h2>
              Write to me in
              <br />
              English or German
            </h2>
            <div className="send">
              <a href="mailto:dccchidera@gmail.com">
                dccchidera@gmail.com <Arrow />
              </a>
              <CopyEmail />
            </div>
          </>
        )}
        <details><summary>Privacy</summary><p>I count clicks on the planner, CV, contact page and email links. Vercel processes requests, including network information, and the counter stores only totals. It uses no cookies and respects Do Not Track and Global Privacy Control.</p></details>
        <div className="end-links">
          <Link href="/" aria-label="Daniel Christopher home">
            <Mark />
          </Link>
          <a href="https://www.linkedin.com/in/daniel-christopher-3a42a0254">
            LinkedIn
          </a>
          <a href="https://github.com/danielcchristopher">GitHub</a>
          <Link href="/contact">Contact</Link>
          <Link href="/cv">View CV</Link>
          <Link href="/Daniel%20Christopher%20CV.pdf" download>
            Download CV
          </Link>
          <div>
            Theme <ThemeSwitch />
          </div>
        </div>
      </div>
    </footer>
  );
}
