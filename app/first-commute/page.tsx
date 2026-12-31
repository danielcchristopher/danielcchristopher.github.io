import { CommuteSlotPreview } from "@/components/commute-slot-preview";
import { FirstCommuteArtwork,GablePhoto } from "@/components/campaign-creative";
import { CaseOpening, NextCase } from "@/components/case-opening";
import { Lens } from "@/components/lens";
import { NativeLink } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { pageMetadata } from "@/lib/page-metadata";
import { demoPath, firstCommuteAdLink, socialAds } from "@/lib/first-commute";

export const metadata = pageMetadata(
  "First Commute at Gable Cycle Studio",
  "Independent campaign for a fictional Manchester cycling studio, with two social ads, an email, a mobile workshop booking demo and a measurement plan.",
  "/first-commute/"
);

export default function FirstCommutePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="marketing-case">
        <CaseOpening edition="cycle"
          back={{ href: "/work/?interest=campaigns#projects", label: "Campaigns" }}
          category="Campaign for a fictional Manchester cycling studio"
          title={<>First <em>Commute</em></>}
          short={[
            "How do you get apprentices who rarely cycle to work to try it? I assumed the planning puts them off: the route, the lock, the shift.",
            "Two ads that lead to the same booking page, so a test would compare only the ads.",
            "Two ads, an email and a booking you can try. Gable is fictional, so the campaign never ran.",
          ]}
          artwork={<figure className="rider"><GablePhoto eager/><svg viewBox="0 0 400 80" aria-hidden="true">{[0,1,2].map(i=><path key={i} style={{animationDelay:i*130+"ms"}} d={`M${30+i*46} 6l35 34 -35 34h25l35-34L${55+i*46} 6Z`}/>)}</svg></figure>}
          action={{ href: `${demoPath}#workshop-sessions`, label: "Try the sample booking" }}
          contribution="I chose the audience, wrote two ads and an email, built the mobile booking journey and set out how I’d measure booking starts."
        />
<div className="shell"><section id="social-ads" className="commute-case-creative" aria-labelledby="first-commute-social">
              <h2 id="first-commute-social">Two ads, one workshop</h2>
              <Lens>
              <div className="commute-ad-pair">
                {socialAds.map((ad) => (
                  <figure key={ad.id}>
                    <div className={`campaign-social-artwork campaign-social-artwork--${ad.id}`}>
                      <FirstCommuteArtwork variant={ad.id} />
                    </div>
                    <figcaption>{ad.format}</figcaption>
                  </figure>
                ))}
              </div>
              </Lens>
            </section></div>
        <section className="shell campaign-section" aria-labelledby="first-commute-approach">
          <h2 id="first-commute-approach">Why these two ads?</h2>
          <p>The Story asks people to picture their first ride. The feed ad picks out three everyday details they can bring to the workshop.</p>
          <div className="campaign-grid">
            {socialAds.map((ad) => (
              <article className="campaign-panel" key={ad.id}>
                <h3>{ad.label}</h3>
                <p>{ad.copy}</p>
                <NativeLink className="portfolio-text-link" href={firstCommuteAdLink(ad.id)}>
                  {ad.cta}
                </NativeLink>
              </article>
            ))}
          </div>
        </section>

        <section className="shell campaign-section" id="booking" aria-labelledby="first-commute-booking">
          <h2 id="first-commute-booking">Where both ads land</h2>
          <p>The ads and the email open the same page. Pick a time and go through the three steps. Gable is a fictional studio, so nothing is reserved.</p>
          <div className="gable"><CommuteSlotPreview /></div>
          <NativeLink className="portfolio-text-link" href={demoPath}>Open the whole page</NativeLink>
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
            <dd>Paid Story or feed ad → tagged landing page → choose a workshop time → review the booking → see the confirmation and what to do next. The email provides another route for people who already asked for workshop updates.</dd>
            <dt>Pilot</dt>
            <dd>Run a two week pilot ahead of the next workshop series. Give both ads the same audience, placement, budget and schedule, using matching crops for the test. Adapt the better performing concept for other placements afterwards.</dd>
            <dt>Measurement</dt>
            <dd>Count one booking start per tagged landing session when someone first selects a workshop time. Divide starts by tagged landing sessions. Compare outbound click rate and cost per start by creative. In a pilot, also count confirmed bookings per start. The demo records no events.</dd>
            <dt>If people click and stall</dt>
            <dd>Compare outbound clicks with mobile landing sessions and check the slot picker loads. If sessions arrive and starts stay low, randomly split comparable visitors between the existing page and one with a reassurance line beside the button: “You can come without your bike. Bring a route idea or just a question.” Keep the creative, placement, slots and button fixed. Compare starts per landing session and check confirmed bookings per start.</dd>
          </dl>
        </section>
        <details className="shell credits"><summary>Image credits</summary><p>The cycling scene was generated for this fictional studio.</p></details>
        <NextCase href="/spiegelruh" />
      </main>
      <PageFooter />
    </>
  );
}
