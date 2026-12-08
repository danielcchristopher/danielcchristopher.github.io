import { CommuteSlotPreview } from "@/components/commute-slot-preview";
import { NativeLink } from "@/components/native-link";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...pageMetadata(
    "First Commute workshop booking demo",
    "Try the mobile workshop booking journey for fictional Manchester cycling studio Gable.",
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
          <span>Fictional campaign demo</span>
        </header>
        <section className="first-commute-demo-opening" aria-labelledby="first-commute-demo-title">
          <p className="first-commute-demo-kicker">First Commute · Beginner workshop</p>
          <h1 id="first-commute-demo-title">Plan your first ride to work.</h1>
          <p>
            In a 25 minute workshop in Manchester, map a route you could try, work out where to lock up and decide what to carry.
          </p>
        </section>
        <section className="first-commute-demo-steps" aria-labelledby="first-commute-steps">
          <h2 id="first-commute-steps">Preview a workshop booking</h2>
          <p id="first-commute-demo-note">The sample sessions are for this demo. There’s no form or real reservation.</p>
          <details className="first-commute-demo-action">
            <summary aria-describedby="first-commute-demo-note">Start demo booking</summary>
            <CommuteSlotPreview />
          </details>
        </section>
        <NativeLink href="/first-commute#social-ads" className="first-commute-demo-back">← Back to the campaign</NativeLink>
      </div>
    </main>
  );
}
