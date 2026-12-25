import { Fragment } from "react";
import { Audience } from "@/components/audience";
import { CaseOpening, NextCase } from "@/components/case-opening";
import { NativeLink } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { pageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import { publicPath } from "@/lib/paths";

const changes = [
  ["Two clear paths.", "The first screen offers “Book an introduction” for credit unions and “Find your credit union” for members."],
  ["Jamie’s journey.", "Home follows one fictional member through four steps from application to approved membership, so visitors see how the platform works instead of reading claims."],
  ["Sourced figures.", "Sector figures come from the Bank of England’s published credit union statistics, with the source shown. Pricing and ownership details come from Murmuration’s own pages and are attributed as their proposed model."],
  ["Honest demos.", "Booking an introduction and finding a credit union each end with “Demo complete. Nothing was sent or booked.” The loan planner is labelled illustrative. The cookie banner is part of the concept, and nothing is tracked or collected."],
  ["Motion with a choice.", "There are light and dark themes, motion can be paused and reduced motion is respected. Live starlings fly over a real photo of a murmuration at Brighton’s West Pier, and a double click stills them."],
] as const;

export const metadata = pageMetadata(
  "Murmuration, reimagined | Website redesign concept",
  "Independent redesign concept for a UK credit union banking software company, with separate paths for credit unions and members. Not affiliated.",
  "/murmuration-redesign/",
);

export default function MurmurationRedesignPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="marketing-case">
        <span id="murmuration-new-tab" hidden>Opens in a new tab</span>
        <CaseOpening edition="pier"
          back={{ href: "/work/?interest=websites#projects", label: "Websites" }}
          category="Independent redesign · unaffiliated"
          title={<>Murmuration</>}
          brief="Compare the page for staff choosing software with the one for members looking for their credit union."
          artwork={<Audience detailed />}
          action={{ href: "/murmuration/", label: "Explore the website ↗", newTab: true, describedBy: "murmuration-new-tab" }}
          contribution="I set the direction, wrote the brief and made the design and content decisions across eight pages, then checked every change."
        />
        <section className="shell campaign-section" aria-labelledby="murmuration-video">
          <h2 id="murmuration-video">The walkthrough</h2>
          <figure className="case-video">
            <video
              src={publicPath("/media/murmuration-walkthrough.mp4")}
              poster={publicPath("/media/murmuration-walkthrough-poster.webp")}
              controls
              playsInline
              preload="none"
              aria-describedby="murmuration-video-caption"
            />
            <figcaption id="murmuration-video-caption">
              A 32 second walkthrough of the website, from the first screen to Jamie’s journey and the demos. It has music only and no narration; every caption appears on screen. The live concept works best on a laptop or desktop.
            </figcaption>
          </figure>
        </section>

        <section className="shell campaign-section" aria-labelledby="murmuration-problem">
          <h2 id="murmuration-problem">The problem</h2>
          <p>The site has to serve two very different people: credit union staff who might buy the platform, and members looking for their own credit union. One message for both risks leaving each of them hunting for their route. I wanted each to know where to go from the first screen.</p>
        </section>

        <section className="shell campaign-section" aria-labelledby="murmuration-changes">
          <h2 id="murmuration-changes">What I changed</h2>
          <figure className="screens">
            <Image src={publicPath("/previews/murmuration-jamie.webp")} width={1580} height={952} loading="lazy" alt="Step 2 of Jamie’s journey: identity and address checks have passed and the decision is with the credit union’s team." />
            <Image src={publicPath("/previews/murmuration-figures.webp")} width={1100} height={663} loading="lazy" alt="Sector figures from the Bank of England, with the source named underneath and the members of each nation as bars." />
            <Image src={publicPath("/previews/murmuration-dark.webp")} width={1100} height={663} loading="lazy" alt="The first screen in the dark theme, with two buttons and the starlings over the pier." />
            <figcaption>Jamie’s journey, the sourced figures and the dark theme</figcaption>
          </figure>
          <dl className="campaign-plan">
            {changes.map(([lead, text]) => (
              <Fragment key={lead}>
                <dt>{lead}</dt>
                <dd>{text}</dd>
              </Fragment>
            ))}
          </dl>
        </section>

        <section className="shell campaign-section" aria-labelledby="murmuration-measure">
          <h2 id="murmuration-measure">What I would measure</h2>
          <p>If the site went live, I would measure qualified partner enquiries, meetings held and signed partners, rather than counting clicks. Member referrals would be tracked separately.</p>
        </section>

        <section className="shell campaign-section" aria-labelledby="murmuration-made">
          <h2 id="murmuration-made">How it was made</h2>
          <p>I set the direction, wrote the brief, made the design and content decisions and checked every change. Automated axe checks for WCAG 2.1 AA pass on all eight pages, though automated checks are not a full audit, and first load is about 170 KB on a laptop.</p>
          <p>
            <NativeLink className="portfolio-text-link" href="/murmuration/" target="_blank" rel="noopener noreferrer" aria-describedby="murmuration-new-tab">
              Explore the website
            </NativeLink>
          </p>
          <p className="campaign-note">An independent concept, not affiliated with or endorsed by Murmuration Solutions. Photo of a murmuration at Brighton’s West Pier by Hamish Duncan on Unsplash.</p>
        </section>
        <NextCase href="/cotton-and-crumb" />
      </main>
      <PageFooter />
    </>
  );
}
