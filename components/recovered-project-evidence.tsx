/**
 * Source-checked project evidence from Daniel's September 2026 MSc archive.
 * No participant-level data, university identifiers, fabricated SQL, or speculative outcomes.
 * This deliberately reuses the site's case-study visual classes.
 */
export function RecoveredProjectEvidence({ slug }: { slug: string }) {
  if (slug === 'process-redesign') {
    return (
      <figure className="case-visual" aria-label="Evidence from the submitted Data Management report">
        <figcaption>
          <span>From the submitted group report</span>
          <strong>Data quality before database design.</strong>
        </figcaption>
        <p>
          Our four person team analysed a 1,000 record Alabama merchant dataset.
          Delivery fee values were missing in 997 records (99.7%), while
          promotions were absent in 890 records (89.0%). These are findings about
          the coursework dataset, not claims about Uber Eats’ production systems.
        </p>
        <h3>What the proposed schema addressed</h3>
        <p>
          The team proposed separating merchant identity from changing operational
          information in six related tables. The submitted assignment includes a
          proposed entity relationship diagram and describes a SQL prototype.
          No production deployment or achieved commercial improvement is claimed.
        </p>
        <details className="case-model-disclosure">
          <summary>Seven analytical questions described in the report</summary>
          <ol className="implication-list">
            <li>Rank merchant ratings within each city.</li>
            <li>Compare delivery fees and their data coverage across cities.</li>
            <li>List promotions alongside review performance.</li>
            <li>Identify high rated merchants with active promotions.</li>
            <li>Summarise performance by price category.</li>
            <li>Assess delivery time and fee coverage by city.</li>
            <li>Profile open merchants using available operational fields.</li>
          </ol>
          <p className="visual-caveat">
            These are the report’s descriptions of the seven query purposes; the
            scripts themselves are not published.
          </p>
        </details>
        <p className="visual-caveat">
          Source: Data Management Group Assignment, submitted MSc coursework.
          Group work is attributed to the team, not solely to Daniel.
        </p>
      </figure>
    );
  }

  if (slug === 'ecommerce-bi') {
    return (
      <figure className="case-visual" aria-label="Olist project dataset">
        <figcaption>
          <span>Team project workbook · cleaned data</span>
          <strong>Eight linked tables, ready for reporting.</strong>
        </figcaption>
        <p>
          The cleaned <code>Olist Dataset Clean v3.xlsx</code> workbook contains
          eight source tables covering customers, orders, order items, reviews,
          products, sellers, category translation and geolocation. A DAX date
          table completed the nine table Power BI model.
        </p>
        <details className="case-model-disclosure">
          <summary>Workbook inventory</summary>
          <ol className="implication-list">
            <li>Customers · 99,441 data rows</li>
            <li>Orders · 98,582 data rows</li>
            <li>Order Items · 110,929 data rows</li>
            <li>Order Reviews · 97,334 data rows</li>
            <li>Products · 32,341 data rows</li>
            <li>Sellers · 3,095 data rows</li>
            <li>Category Translation · 73 data rows</li>
            <li>Geolocation · 50,000 data rows</li>
          </ol>
        </details>
      </figure>
    );
  }

  if (slug === 'customer-intelligence') {
    return (
      <figure className="case-visual" aria-label="Verified dissertation statistics and interpretation">
        <figcaption>
          <span>From the submitted dissertation</span>
          <strong>Statistical mediation is not proof of causation.</strong>
        </figcaption>
        <p>
          I analysed 139 eligible UK ecommerce survey responses in SPSS,
          using Python for supporting analysis and figures. The final
          dissertation reports the following estimates:
        </p>
        <p>
          The estimated indirect association through trust was statistically
          supported, while the direct personalisation coefficient in the joint
          loyalty model was not statistically significant. The research was
          cross sectional and cannot establish causal effects or realised
          commercial improvements.
        </p>
        <p className="visual-caveat">
          Source: final individual MSc dissertation, Chapter 4. Raw Qualtrics
          responses and participant level information are not published.
        </p>
      </figure>
    );
  }

  return null;
}
