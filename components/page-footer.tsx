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
