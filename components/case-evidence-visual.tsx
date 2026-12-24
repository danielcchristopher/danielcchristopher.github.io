import { LoanRiskVisual } from '@/components/loan-risk-visual';

type CaseEvidenceVisualProps = {
  slug: string;
};

export function CaseEvidenceVisual({ slug }: CaseEvidenceVisualProps) {
  if (slug === 'loan-affordability') return <LoanRiskVisual />;

  if (slug === 'customer-intelligence') {
    return (
      <figure className="case-visual case-visual--mediation" aria-labelledby="mediation-caption">
        <figcaption id="mediation-caption">
          <span>Key relationship</span>
          <strong>Trust carries the stronger signal.</strong>
        </figcaption>
        <div className="mediation-map">
          <div className="visual-node">
            <span>Perceived</span>
            <strong>Personalisation</strong>
          </div>
          <div className="visual-arrow">
            <strong>B = .575</strong>
            <span>to trust</span>
          </div>
          <div className="visual-node visual-node--signal">
            <span>Mediator</span>
            <strong>Trust</strong>
          </div>
          <div className="visual-arrow">
            <strong>B = .526</strong>
            <span>to loyalty</span>
          </div>
          <div className="visual-node">
            <span>Outcome</span>
            <strong>Loyalty</strong>
          </div>
        </div>
        <div className="visual-result-strip">
          <div><span>Indirect effect</span><strong>.303</strong></div>
          <div><span>95% bootstrap interval</span><strong>[.199, .422]</strong></div>
          <div><span>Direct coefficient · p = .552</span><strong>.048</strong></div>
        </div>
        <p className="visual-caveat">Cross sectional association; causal inference falls outside the study design.</p>
      </figure>
    );
  }

  if (slug === 'predictive-analytics') {
    return (
      <figure className="case-visual case-visual--models" aria-labelledby="models-caption">
        <figcaption id="models-caption">
          <span>Validation comparison</span>
          <strong>Lower misclassification is better.</strong>
        </figcaption>
        <div className="model-bars">
          <div className="model-bar model-bar--tree">
            <div><span>Decision tree</span><strong>10.52%</strong></div><i />
          </div>
          <div className="model-bar model-bar--logistic">
            <div><span>Logistic regression</span><strong>6.18%</strong></div><i />
          </div>
          <div className="model-bar model-bar--neural">
            <div><span>Neural network</span><strong>4.42%</strong></div><i />
          </div>
        </div>
        <div className="visual-result-strip visual-result-strip--two">
          <div><span>Dataset</span><strong>4,000 records</strong></div>
          <div><span>Partition</span><strong>40 / 30 / 30</strong></div>
        </div>
        <p className="visual-caveat">The tree made the most mistakes of the three, but it is the only one that shows its reasons. The groups at the top of this page come from it.</p>
      </figure>
    );
  }

  if (slug === 'ecommerce-bi') {
    return (
      <figure className="case-visual case-visual--pipeline" aria-labelledby="bi-caption">
        <figcaption id="bi-caption">
          <span>Ecommerce BI · team coursework</span>
          <strong>Reliable reporting starts with reliable joins.</strong>
        </figcaption>
        <div className="visual-result-strip">
          <div><span>Cleaned order rows</span><strong>98,582</strong></div>
          <div><span>Source sheets + date table</span><strong>8 + 1</strong></div>
          <div><span>Reporting themes</span><strong>3</strong></div>
        </div>
        <div className="pipeline-map">
          <div><span>01</span><strong>Assess</strong><small>Data quality</small></div>
          <b aria-hidden="true">→</b>
          <div><span>02</span><strong>Prepare</strong><small>Power Query</small></div>
          <b aria-hidden="true">→</b>
          <div><span>03</span><strong>Report</strong><small>Power BI / DAX</small></div>
        </div>
      </figure>
    );
  }

  if (slug === 'process-redesign') {
    return (
      <figure className="case-visual case-visual--pipeline" aria-labelledby="pipeline-caption">
        <figcaption id="pipeline-caption">
          <span>Delivery path</span>
          <strong>From business process to working SQL.</strong>
        </figcaption>
        <div className="pipeline-map">
          <div><span>01</span><strong>Map movement</strong><small>DFD</small></div>
          <b aria-hidden="true">→</b>
          <div><span>02</span><strong>Model relationships</strong><small>ERD</small></div>
          <b aria-hidden="true">→</b>
          <div><span>03</span><strong>Build & query</strong><small>SQL</small></div>
        </div>
        <p className="visual-caveat">Scope: assessed four person team prototype; production deployment falls outside the project evidence.</p>
      </figure>
    );
  }

  return (
    <figure className="case-visual case-visual--decision" aria-labelledby="decision-caption">
      <figcaption id="decision-caption">
        <span>Decision system</span>
        <strong>From audit to recommendation.</strong>
      </figcaption>
      <div className="decision-loop">
        <div><span>01</span><strong>Audit</strong><small>Quality & cleaning</small></div>
        <div><span>02</span><strong>Explore</strong><small>Interactive KPIs</small></div>
        <div className="decision-loop__focus"><span>03</span><strong>Stress test</strong><small>60 to 70% margins</small></div>
        <div><span>04</span><strong>Optimise</strong><small>Location & format</small></div>
      </div>
      <p className="visual-caveat">Scope: assessed four person team model; the project produced a recommendation rather than realised commercial impact.</p>
    </figure>
  );
}

