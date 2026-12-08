import { EvidenceFrame } from "@/components/evidence-frame";
import { planningApproaches } from "@/lib/planning-example";

const churnResults = [
  { label: "Neural network", rate: 4.42 },
  { label: "Logistic regression", rate: 6.18 },
  { label: "Decision tree", rate: 10.52 },
];

const merchantTables = ["Delivery", "Promotion", "Status", "Reviews", "Scan"];
const reportingViews = ["Delivery", "Seller activity", "Customer reviews"];
const restaurantMeasures = [
  { label: "Per bill", lunch: 17.17, dinner: 20.80 },
  { label: "Per diner", lunch: 7.32, dinner: 8.11 },
];

const restaurantBarMax = 24;

export function ProjectDataCover({
  kind,
}: {
  kind: "trust" | "churn" | "data" | "decision" | "powerbi" | "planner" | "service";
}) {
  if (kind === "trust") {
    return (
      <EvidenceFrame caption="Dissertation finding · 95% bootstrap interval">
        <div className="project-data-cover project-data-cover--trust">
          <p className="project-data-label">Indirect association through trust</p>
          <strong className="project-data-number">.303</strong>
          <div className="project-trust-interval" aria-hidden="true"><span /><i /></div>
          <p className="project-data-footnote">.199 to .422 · 139 survey responses</p>
        </div>
      </EvidenceFrame>
    );
  }

  if (kind === "churn") {
    return (
      <EvidenceFrame caption="Reported SAS validation results">
        <div className="project-data-cover project-data-cover--churn">
          <p className="project-data-label">Validation misclassification</p>
          <dl className="project-churn-bars">
            {churnResults.map(({ label, rate }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <span className="project-churn-track" aria-hidden="true">
                    <span style={{ width: `${rate / 12 * 100}%` }} />
                  </span>
                  <strong>{rate.toFixed(2)}%</strong>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </EvidenceFrame>
    );
  }

  if (kind === "data") {
    return (
      <EvidenceFrame caption="Coursework data audit and proposed six-table schema">
        <div className="project-data-cover project-data-cover--sql">
          <p className="project-data-label">Missing delivery fees</p>
          <p className="project-cover-stat"><strong>997</strong> of 1,000 records</p>
          <p className="project-data-footnote">Proposed links by location</p>
          <div className="project-data-branch">
            <strong>Location</strong>
            <ul aria-label="Five tables linked to Location in the proposed schema">
              {merchantTables.map(table => <li key={table}>{table}</li>)}
            </ul>
          </div>
        </div>
      </EvidenceFrame>
    );
  }

  if (kind === "decision") {
    return (
      <EvidenceFrame caption="Decision model · assessed team coursework">
        <div className="project-data-cover project-data-cover--decision">
          <p className="project-data-label">Which location and store format?</p>
          <p className="project-data-footnote">Margin range tested</p>
          <div className="project-decision-range">
            <strong>60%</strong><span aria-hidden="true" /><strong>70%</strong>
          </div>
          <div className="project-decision-outcome">
            <span>Compare store options</span>
            <span aria-hidden="true">→</span>
            <strong>Choose location and format</strong>
          </div>
        </div>
      </EvidenceFrame>
    );
  }

  if (kind === "powerbi") {
    return (
      <EvidenceFrame caption="Reporting views from the team’s original Power BI project">
        <div className="project-data-cover project-data-cover--reporting">
          <p className="project-data-label">One model, three reporting views</p>
          <div className="project-data-branch project-reporting-branch">
            <div>
              <p className="project-cover-stat"><strong>98,582</strong></p>
              <p className="project-data-footnote">cleaned orders</p>
            </div>
            <ul aria-label="Three Power BI reporting views">
              {reportingViews.map(view => <li key={view}>{view}</li>)}
            </ul>
          </div>
          <p className="project-data-footnote">8 source tables + 1 DAX date table</p>
        </div>
      </EvidenceFrame>
    );
  }

  if (kind === "service") {
    return (
      <EvidenceFrame caption="Average bill values · 244 public sample bills">
        <div className="project-data-cover project-data-cover--service">
          <p className="project-data-label">Mean spend at lunch and dinner</p>
          <div className="project-service-measures">
            {restaurantMeasures.map(({ label, lunch, dinner }) => (
              <div className="project-service-measure" key={label}>
                <p>{label}</p>
                <dl>
                  <div style={{ backgroundSize: `${lunch / restaurantBarMax * 100}% 4px` }}>
                    <dt>Lunch</dt><dd>{lunch.toFixed(2)}</dd>
                  </div>
                  <div style={{ backgroundSize: `${dinner / restaurantBarMax * 100}% 4px` }}>
                    <dt>Dinner</dt><dd>{dinner.toFixed(2)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
          <p className="project-data-footnote">68 lunch bills · 176 dinner bills · dataset units</p>
        </div>
      </EvidenceFrame>
    );
  }

  return (
    <EvidenceFrame caption="Planning demo · four illustrative visits">
      <div className="project-data-cover project-data-cover--planner">
        <p className="project-data-label">Reshared visit assignments</p>
        {planningApproaches.reshared.lanes.map((visits, index) => (
          <div className="project-planner-route" key={index}>
            <span>Technician {index + 1}</span>
            <ol aria-label={`Technician ${index + 1} visit order`}>
              <li>{visits[0]}</li>
              <li>{visits[1]}</li>
            </ol>
          </div>
        ))}
      </div>
    </EvidenceFrame>
  );
}
