import { RidePlan } from "@/components/campaign-details";
import { GablePhoto } from "@/components/campaign-creative";
import { CommuteSlotPreview } from "@/components/commute-slot-preview";
import { NativeLink } from "@/components/native-link";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...pageMetadata(
    "First Commute workshop",
    "Sample workshop booking for Gable, a fictional Manchester cycle studio.",
    "/first-commute/demo/",
  ),
  robots: { index: false, follow: true },
};

export default function FirstCommuteDemoPage() {
  return (
    <main className="first-commute-demo" id="main-content">
      <div className="first-commute-demo-inner">
        <header className="first-commute-demo-header">
          <strong>Gable Cycle Studio</strong>
          <NativeLink href="/first-commute#social-ads" className="first-commute-demo-back">← Back to the campaign</NativeLink>
        </header>
        <section className="first-commute-demo-opening" aria-labelledby="first-commute-demo-title">
          <div>
            <h1 id="first-commute-demo-title">Plan your first ride to work.</h1>
            <p className="first-commute-demo-kicker">First Commute · Beginner workshop</p>
            <p>Bring a route or a question. In 25 minutes, work out where to ride, where to lock up and what to carry.</p>
            <a className="first-commute-demo-button" href="#workshop-sessions">Choose a workshop time</a>
          </div>
          <figure className="rider"><GablePhoto eager /></figure>
        </section>
        <section className="first-commute-demo-steps" id="workshop-sessions" aria-labelledby="first-commute-steps">
          <h2 id="first-commute-steps"><span id="first-commute-demo-note">Book a workshop</span></h2>
          <p className="gable-booking-intro">Gable is a fictional studio, so this is a sample booking. It takes three steps and needs no contact details.</p>
          <CommuteSlotPreview />
        </section>
      </div>
    <RidePlan />
      </main>
  );
}
