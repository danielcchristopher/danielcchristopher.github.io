import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { Pulse } from "@/components/instruments";
import { SiteHeader } from "@/components/site-header";
import { PageFooter } from "@/components/page-footer";
import { NativeLink } from "@/components/native-link";
import { OlistReconstructionDashboard } from "@/components/olist-reconstruction-dashboard";
import { CaseOpening, NextCase } from "@/components/case-opening";
import { march2018Deliveries, formatDeliveryRate } from "@/lib/olist-delivery-comparison";
import { periodTotals } from "@/lib/olist-reconstruction-data";

const [, , allLate, allEligible] = periodTotals.all;

export const metadata: Metadata = {
  ...pageMetadata(
    "Olist ecommerce dashboard",
    "Interactive, aggregate only Olist ecommerce dashboard built in Python from the eight table cleaned workbook of an MSc team Power BI project.",
    "/olist-reconstruction/",
    {url:"/og-olist.jpg",alt:"Olist delivery comparison"},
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
          back={{ href: "/work/?interest=research#projects", label: "Analytics" }}
          category="Independent rebuild · MSc team project data"
          title={<>Olist, <em>revisited.</em></>}
          brief={march2018Deliveries ? <>
            <strong>{formatDeliveryRate(march2018Deliveries.late / march2018Deliveries.eligible)}</strong> of eligible March 2018 deliveries arrived after the estimate, compared with <strong>{formatDeliveryRate(allLate / allEligible)}</strong> across all months.
          </> : "An independent Python rebuild of an ecommerce dashboard covering 98,582 orders."}
          artwork={<Pulse/>}
          action={{ href: "#olist-findings-title", label: "Explore the findings ↓" }}
          contribution={<>
            <p>Our MSc team cleaned 98,582 orders for the original Power BI report. I rebuilt the analysis in Python to explore delivery timing, categories and customer geography.</p>
            <p>I’d next break down the March rate by seller, carrier and location.</p>
          </>}
        />
        <section
          className="shell olist-reconstruction"
          aria-label="Interactive Olist analysis"
        >
          <OlistReconstructionDashboard />
        </section>
        <section className="shell olist-reconstruction__closing">
          <p className="overline">What I would test next</p>
          <h2>A dashboard points to a question; it does not answer why.</h2>
          <p>
            Add the payments table to compare delivery performance with order
            value; break the March 2018 delivery pattern down by seller, carrier
            and location; then test whether late deliveries lower review scores.
            The rates shown here are descriptive, so the next step is to find
            the drivers behind them.
          </p>
          <p>
            <a
              className="arrow-link"
              href="https://github.com/danielcchristopher/danielcchristopher.github.io/tree/main/projects/olist-reconstruction"
              target="_blank"
              rel="noopener noreferrer"
            >
              Inspect the reproducible Python analysis and tests ↗
            </a>
          </p>
          <NativeLink className="portfolio-text-link" href="/powerbi">
            View the original team case ↗
          </NativeLink>
        </section>
        <NextCase href="/dissertation" title="Personalisation, trust & loyalty" />
      </main>
      <PageFooter />
    </>
  );
}
