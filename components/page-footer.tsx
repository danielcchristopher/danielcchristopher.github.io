import Image from "next/image";
import { publicPath } from "@/lib/paths";
import { CopyEmail } from "./copy-email";
import { NativeLink as Link } from "./native-link";
import { Mark, Arrow } from "./mark";
export function PageFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer id="contact" className={compact ? "end" : "end full"}>
      <div className="shell">
        {!compact && (
          <div className="last-word">
            <div>
              <h2>
                Write to me{" "}
                <br />
                in English{" "}
                <br />
                or German
              </h2>
              <div className="send">
                <a href="mailto:dccchidera@gmail.com">
                  dccchidera@gmail.com <Arrow />
                </a>
                <CopyEmail />
              </div>
            </div>
            <Image
              src={publicPath("/photos/rail-940.webp")}
              alt="Daniel Christopher leaning on a stair rail and looking at the camera"
              width={940}
              height={980}
            />
          </div>
        )}
        <details><summary>Privacy</summary><p>I count clicks on the planner, CV, contact page and email links. Vercel processes requests, including network information, and the counter stores only totals. It uses no cookies and respects Do Not Track and Global Privacy Control. The route planner demo loads its map and fonts from other companies, who see your network address when you open it.</p></details>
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
        </div>
      </div>
    </footer>
  );
}
