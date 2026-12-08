import { BakeryArtwork } from "@/components/campaign-creative";
import { EditorialTitle } from "@/components/editorial-title";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { NativeLink } from "@/components/native-link";

const preorder = "/bakery/order/";
const socialPreorder = `${preorder}?utm_source=instagram&utm_medium=organic_social&utm_campaign=saturday_sourdough`;
const emailPreorder = `${preorder}?utm_source=cotton_and_crumb&utm_medium=email&utm_campaign=saturday_sourdough`;

export const metadata = pageMetadata(
  "Cotton & Crumb | Bakery preorder campaign",
  "A social post and welcome email for a fictional Manchester bakery, linked to a working preorder flow with a proposed measurement plan.",
  "/cotton-and-crumb/",
);

export default function CottonAndCrumbPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="marketing-case">
        <header className="shell portfolio-page-intro campaign-opening">
          <div>
            <NativeLink href="/work/?interest=marketing#projects" className="portfolio-text-link">← Marketing work</NativeLink>
            <p className="portfolio-eyebrow">Independent project · Fictional Manchester bakery</p>
            <EditorialTitle text="Cotton & Crumb." />
            <p>
              The brief was to give people near New Islington a simple way to reserve Saturday sourdough and know where and when to collect it.
            </p>
            <p>
              I created the brand and built the preorder journey. I added a finished social post, a welcome email and a plan to measure where customers might get stuck.
            </p>
            <nav className="campaign-jump" aria-label="Quick links to Cotton &amp; Crumb work">
              <NativeLink className="portfolio-button" href={preorder} aria-describedby="preorder-demo-note">Try the preorder demo</NativeLink>
              <a className="portfolio-text-link" href="#bakery-assets">See the campaign ↓</a>
              <a className="portfolio-text-link" href="#bakery-measurement">Measurement plan ↓</a>
            </nav>
            <p className="campaign-note" id="preorder-demo-note">Use fictional details. Demo reservations stay in your browser.</p>
          </div>
          <figure className="campaign-opening-visual">
            <BakeryArtwork />
            <figcaption>Saturday sourdough · Instagram post creative</figcaption>
          </figure>
        </header>

        <section className="shell campaign-section" aria-labelledby="bakery-assets">
          <h2 id="bakery-assets">From the first post to the bakery counter</h2>
          <div className="campaign-grid">
            <article className="campaign-panel">
              <h3>Instagram post</h3>
              <BakeryArtwork />
              <p>
                Picking up bread on Saturday? Reserve a country loaf by 8 pm on Friday, choose a half hour slot and collect from the counter on Old Mill Street. We’ll have your loaf ready when you get here.
              </p>
              <p>Tap the link in our bio to choose a slot.</p>
              <NativeLink className="portfolio-text-link" href={socialPreorder}>Choose a collection slot in the demo ↗</NativeLink>
            </article>
            <article className="campaign-letter">
              <h3>Welcome email</h3>
              <dl className="campaign-email-details">
                <dt>From</dt><dd>Cotton &amp; Crumb</dd>
                <dt>Subject</dt><dd>Your Saturday loaf starts here</dd>
                <dt>Preview</dt><dd>How to reserve a loaf and collect it from our New Islington counter.</dd>
              </dl>
              <p>Hi there,</p>
              <p>
                Thanks for signing up. If you fancy sourdough this Saturday, you can reserve a loaf for collection from our counter on Old Mill Street.
              </p>
              <p>
                Pick your loaf and a half hour slot by 8 pm on Friday. Bring the reference from your confirmation and pay at the counter when you collect.
              </p>
              <NativeLink className="portfolio-button" href={emailPreorder}>Pick a loaf in the demo</NativeLink>
              <p>See you at the counter,<br />Cotton &amp; Crumb</p>
              <footer className="campaign-note"><small>Unsubscribe · Email preferences (mock footer)</small></footer>
            </article>
          </div>
        </section>

        <section className="shell campaign-section" aria-labelledby="bakery-measurement">
          <p className="portfolio-eyebrow">Proposed GA4 style measurement · No live tracking</p>
          <h2 id="bakery-measurement">Would clearer collection instructions help?</h2>
          <p>
            I’d add “Collect from our Old Mill Street counter and bring your order reference” above the slot picker. Showing where to go and what to bring before people choose a slot could help more of them finish the demo.
          </p>
          <dl className="campaign-plan">
            <dt><code>view_item</code></dt>
            <dd>Record the first time a bake card enters view for each item in a session. Include the item ID in the GA4 items array. Use campaign tags to distinguish social and email.</dd>
            <dt><code>start_preorder</code></dt>
            <dd>Record the first entry to the preorder step with an item in the basket, including when someone adds their first item from the order page. Send the variant and entry route.</dd>
            <dt><code>confirm_demo_preorder</code></dt>
            <dd>Record only when the local receipt is created, once per demo order. Send item IDs and variant. Keep names, emails and receipt references out of analytics.</dd>
            <dt>Primary metric</dt>
            <dd>Share of preorder start sessions that reach a demo confirmation. Compare the current instructions with the new line, using a stable session split and the same campaign traffic and slot availability.</dd>
            <dt>Guardrail</dt>
            <dd>Share of sessions that start a preorder and hit a missing or unavailable slot error. Use a separate preorder_slot_error event and count each impacted session once. Check that the rate stays level or falls.</dd>
          </dl>
        </section>
        <section className="shell" aria-label="Site preview">
          <figure className="case-visual">
            <figcaption>
              <span>Demo recording · desktop width</span>
              <strong>A bakery counter on screen.</strong>
            </figcaption>
            <video
              src={publicPath("/media/cotton-and-crumb-demo.mp4")}
              poster={publicPath("/previews/cotton-and-crumb.jpg")}
              controls
              muted
              playsInline
              preload="metadata"
              aria-label="Cotton and Crumb: the home page, the bake process section, adding a loaf to the basket and choosing a collection slot"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
            <p className="visual-caveat">
              Cotton & Crumb is fictional. Photography is from Unsplash.
            </p>
          </figure>
        </section>
        <section
          className="shell site-build-intro"
          aria-label="Project details"
        >
          <p className="overline">Type / ownership</p>
          <div>
            <h2>A fictional business, built properly.</h2>
            <p>
              There is no real bakery, no real orders and no payments. The
              project shows how I approach a small business online end to end:
              brand and tone of voice, design direction, ordering rules, motion,
              accessibility and performance.
            </p>
          </div>
        </section>
        <section
          className="shell site-build-grid"
          aria-label="Website build details"
        >
          <article>
            <span>01 / Brand</span>
            <h2>Designing the shop counter.</h2>
            <p>
              The first version looked like every other bakery template, so I
              rebuilt it around a shop counter: a striped awning, a red ticket
              machine showing what is now baking, a split flap stock board and
              loaves on wooden shelves with kraft paper price tags.
            </p>
          </article>
          <article>
            <span>02 / Ordering</span>
            <h2>A preorder flow with real rules.</h2>
            <p>
              Customers choose a collection day and a 30 minute slot, with an
              8pm cutoff in UK time that stays correct across clock changes.
              Stock and slot limits, a receipt style confirmation with a
              calendar download and an owner Kitchen view complete the flow.
              Orders are kept in the browser, so there is nothing to run or pay
              for.
            </p>
          </article>
          <article>
            <span>03 / Engineering</span>
            <h2>Static pages, then hydrated.</h2>
            <p>
              Built with Vite, React 19, TypeScript, Tailwind CSS v4, React
              Router, GSAP ScrollTrigger and Lenis. Pages are prerendered to
              static HTML and then hydrated, and the ordering and time rules
              are pure functions covered by 171 automated tests.
            </p>
          </article>
          <article>
            <span>04 / Quality</span>
            <h2>Accessible and fast on mobile.</h2>
            <p>
              Measured locally on the production build, Lighthouse on mobile
              scored 100 for accessibility, best practices and SEO on the home
              and order pages. The whole flow works by keyboard and every
              motion has a reduced motion fallback.
            </p>
          </article>
        </section>
        <section className="shell site-build-close">
          <p className="overline">Demo scope</p>
          <h2>Reservations stay in your browser.</h2>
          <p>
            The demo shows how someone can choose a bake, pick a slot and get a receipt.
            Shared stock, payments and email confirmations would need a backend.
          </p>
          <NativeLink href="/bakery/" className="arrow-link">
            Explore the bakery website ↗
          </NativeLink>
          <NativeLink href="/contact" className="arrow-link">
            Discuss a digital or marketing project ↗
          </NativeLink>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
