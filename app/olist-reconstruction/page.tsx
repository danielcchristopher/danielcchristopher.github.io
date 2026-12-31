import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { Pulse } from "@/components/instruments";
import { Said } from "@/components/said";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { NativeLink } from "@/components/native-link";
import { OlistReconstructionDashboard } from "@/components/olist-reconstruction-dashboard";
import { CaseOpening, NextCase } from "@/components/case-opening";
import { march2018Deliveries, formatDeliveryRate } from "@/lib/olist-delivery-comparison";
import { monthTrend, periodTotals } from "@/lib/olist-reconstruction-data";

const [, , allLate, allEligible] = periodTotals.all;
// Without March there is no story here, so the build should stop.
const march = march2018Deliveries!;
const january = monthTrend.find(([month]) => month === "2018-01")!;

export const metadata: Metadata = {
  ...pageMetadata(
    "Olist ecommerce dashboard",
    "Interactive, aggregate only Olist ecommerce dashboard built in Python from the eight table cleaned workbook of an MSc team Power BI project.",
    "/olist-reconstruction/"
  ),
};

export default function OlistReconstructionPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <CaseOpening edition="olist"
          back={{ href: "/work/?interest=data#projects", label: "Data" }}
          category="Independent rebuild · MSc team project data"
          title={<>Olist, <em>revisited</em></>}
          short={[
            "Some orders arrived later than customers were told. Was it just the busy months?",
            "I rebuilt my MSc team’s report in Python and set each month’s orders against its share of late deliveries.",
            <>
              No. <strong>{formatDeliveryRate(march.late / march.eligible)}</strong> were late in March 2018, against {formatDeliveryRate(allLate / allEligible)} overall. January 2018 had more orders, and only {formatDeliveryRate(january[2] / january[3])} were late.
            </>,
          ]}
          artwork={<Pulse/>}
          action={{ href: "#olist-findings-title", label: "Explore the findings" }}
          contribution={<>
            <p>Our MSc team cleaned 98,582 orders for the original Power BI report. I rebuilt the analysis in Python to explore delivery timing, categories and customer geography.</p>
          </>}
        />
        <section
          className="shell olist-reconstruction"
          aria-label="Interactive Olist analysis"
        >
          <OlistReconstructionDashboard />
        </section>
        <Said wide who="Teammate on the original Olist dashboard">He kept reminding us to check for duplicates and make sure the underlying data held together before we got carried away with the charts in Power BI.</Said>
        <section className="shell olist-reconstruction__closing">
          <p className="overline">What I would test next</p>
          <h2>Order volume alone does not explain March.</h2>
          <p>
            November 2017 had more orders, 7,451 against 7,188, but a lower
              late rate: 14.3% against 21.4%. Next I would compare sellers
              and regions.
            </p>
          <p>
            <a
              className="arrow-link"
              href="https://github.com/danielcchristopher/danielcchristopher.github.io/tree/main/projects/olist-reconstruction"
              target="_blank"
              rel="noopener noreferrer"
            >
              Inspect the reproducible Python analysis and tests
            </a>
          </p>
          <NativeLink className="portfolio-text-link" href="/powerbi">
            View the original team case
          </NativeLink>
        </section>
        <NextCase href="/dissertation" />
      </main>
      <PageFooter />
    </>
  );
}
