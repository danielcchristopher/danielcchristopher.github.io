import { FirstCommuteArtwork } from "@/components/campaign-creative";
import { EditorialTitle } from "@/components/editorial-title";
import { NativeLink } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { pageMetadata } from "@/lib/page-metadata";

const demoPath = "/first-commute/demo/";

const socialAds = [
  {
    id: "first_ride",
    label: "Instagram Stories · the first ride",
    copy: "Thinking about cycling to work? Bring a route you’re considering to Gable’s beginner workshop and leave with a plan for your first ride.",
    cta: "See how it works",
  },
  {
    id: "questions",
    label: "Instagram feed · the practical checklist",
    copy: "Where can I lock up? What goes in my work bag? We’ll walk through the practical bits before your first ride to work.",
    cta: "Explore workshop sessions",
  },
] as const;

export const metadata = pageMetadata(
  "First Commute at Gable Cycle Studio",
  "Independent campaign for a fictional Manchester cycling studio, with two social ads, an email, a mobile workshop booking demo and a measurement plan.",
  "/first-commute/",
  { url: "/og-first-commute.png", alt: "First Commute campaign by Daniel Christopher" },
);

export default function FirstCommutePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="marketing-case">
        <header className="shell portfolio-page-intro campaign-opening">
          <div>
            <NativeLink href="/work/?interest=marketing#projects" className="portfolio-text-link">← Marketing work</NativeLink>
            <p className="portfolio-eyebrow">Independent campaign concept · Fictional Manchester cycling studio</p>
            <EditorialTitle text="First Commute." />
            <p>
              The brief I set for Gable Cycle Studio was to get Manchester apprentices aged 18 to 24 who have access to a bike but rarely cycle to work to start booking a beginner workshop.
            </p>
            <p>
              I chose the audience, wrote two ads and an email, built the mobile booking demo and set out how I’d measure booking starts.
            </p>
            <nav className="campaign-jump" aria-label="Quick links to First Commute work">
              <NativeLink className="portfolio-button" href={demoPath}>Try the booking demo</NativeLink>
              <a href="#social-ads" className="portfolio-text-link">See the ads ↓</a>
              <a href="#campaign-plan" className="portfolio-text-link">Measurement plan ↓</a>
            </nav>
          </div>
          <figure className="campaign-opening-visual">
            <FirstCommuteArtwork variant="first_ride" />
            <figcaption>First Commute · Instagram Stories creative</figcaption>
          </figure>
        </header>

        <section className="shell campaign-section" id="social-ads" aria-labelledby="first-commute-social">
          <h2 id="first-commute-social">Two ways into the same landing page</h2>
          <p>The Story asks people to picture their first ride. The feed ad picks out three everyday details they can bring to the workshop.</p>
          <div className="campaign-grid">
            {socialAds.map((ad) => (
              <article className="campaign-panel" key={ad.id}>
                <h3>{ad.label}</h3>
                <div className={`campaign-social-artwork campaign-social-artwork--${ad.id}`}>
                  <FirstCommuteArtwork variant={ad.id} />
                </div>
                <p>{ad.copy}</p>
                <NativeLink className="portfolio-text-link" href={`${demoPath}?utm_source=instagram&utm_medium=paid_social&utm_campaign=first_commute&utm_content=${ad.id}`}>
                  {ad.cta} <span aria-hidden="true">↗</span>
                </NativeLink>
              </article>
            ))}
          </div>
        </section>

        <section className="shell campaign-section" id="email" aria-labelledby="first-commute-email">
          <h2 id="first-commute-email">Follow up email</h2>
          <p>Mock email for people already opted in to hear from the fictional cycling studio.</p>
          <article className="campaign-letter">
            <dl className="campaign-email-details">
              <dt>From</dt><dd>Gable Cycle Studio</dd>
              <dt>Subject</dt><dd>Thinking about cycling to work?</dd>
              <dt>Preview</dt><dd>Bring a route you’re considering. We’ll talk through the rest.</dd>
            </dl>
            <p>Hi there,</p>
            <p>
              If you’re thinking about cycling to work, the first ride can throw up a surprising number of questions. Which way would you go? Where would you lock your bike? What would you take with you?
            </p>
            <p>
              At our First Commute workshop, you can look through a route with us, talk through what you’d carry and make a plan for your first ride. Have a look at the sessions and choose one that suits your shift.
            </p>
            <NativeLink className="portfolio-button" href={`${demoPath}?utm_source=gable_cycle_studio&utm_medium=email&utm_campaign=first_commute&utm_content=welcome`}>See the workshop sessions</NativeLink>
            <p>Thanks,<br />The Gable team</p>
            <footer className="campaign-note">
              <p>In this campaign, the email goes to people who asked for Gable workshop updates.</p>
              <small>Unsubscribe · Email preferences (mock footer)</small>
            </footer>
          </article>
        </section>

        <section className="shell campaign-section" id="campaign-plan" aria-labelledby="first-commute-plan">
          <h2 id="first-commute-plan">One page campaign plan</h2>
          <dl className="campaign-plan">
            <dt>Audience and objective</dt>
            <dd>Get Manchester apprentices aged 18 to 24 who have access to a bike and rarely cycle to work to start booking a beginner workshop.</dd>
            <dt>Audience assumptions</dt>
            <dd>I assumed that planning a route, knowing where to lock up and fitting a workshop around a shift could put someone off. I’d ask apprentices about their last commute and test those assumptions before buying media.</dd>
            <dt>Message</dt>
            <dd>Bring a route or a question and leave with a plan for your first commute. Both ads land on the same page so the test compares the creative concepts.</dd>
            <dt>Journey</dt>
            <dd>Paid Story or feed ad → tagged landing page → “Start demo booking” → choose a sample session. The email provides another route for people who already asked for workshop updates.</dd>
            <dt>Pilot</dt>
            <dd>Run a two week pilot ahead of the next workshop series. Give both ads the same audience, placement, budget and schedule, using matching crops for the test. Adapt the better performing concept for other placements afterwards.</dd>
            <dt>Measurement</dt>
            <dd>Count one booking start per tagged landing session at the first opening of the slot picker. Divide starts by tagged landing sessions. Compare outbound click rate and cost per start by creative. In a pilot, also count confirmed bookings per start. The demo records no events.</dd>
            <dt>If people click and stall</dt>
            <dd>Compare outbound clicks with mobile landing sessions and check the slot picker loads. If sessions arrive and starts stay low, randomly split comparable visitors between the existing page and one with a reassurance line beside the button: “You can come without your bike. Bring a route idea or just a question.” Keep the creative, placement, slots and button fixed. Compare starts per landing session and check confirmed bookings per start.</dd>
          </dl>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
