import Image from 'next/image';
import { publicPath } from '@/lib/paths';

/** An original at its own size, beside the words about it. The whole picture opens the file. */
function Original({ file, name, alt, width, height, title, source, children }: {
  file: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  title?: string;
  source?: string;
  children: string;
}) {
  const src = publicPath(`/evidence/${file}.jpg`);
  return (
    <div className="original">
      <div>
        {title && <h3>{title}</h3>}
        <p>{children}</p>
        {source && <p className="visual-caveat">{source}</p>}
      </div>
      <div style={{ maxWidth: width }}>
        <Image src={src} alt={alt} width={width} height={height} loading="lazy" />
        <a className="portfolio-text-link" href={src} target="_blank" rel="noopener noreferrer">
          Open full size<span className="visually-hidden">: the original {name}</span>
        </a>
      </div>
    </div>
  );
}

/**
 * Figures recovered from Daniel's actual submitted MSc coursework.
 * Kept separate from the site's existing conceptual visuals and reused
 * within its established case-visual presentation.
 */
export function OriginalProjectFigures({ slug }: { slug: string }) {
  if (slug === 'loan-affordability') {
    return (
      <figure className="case-visual" aria-label="Original SPSS output from the submitted credit risk project">
        <figcaption>
          <span>Original coursework output · IBM SPSS Statistics</span>
          <strong>Inspect the model outputs.</strong>
        </figcaption>
        <Original file="spss-loan-coefficients" name="SPSS coefficients table" width={1290} height={765}
          title="ANOVA and coefficients"
          alt="Original SPSS ANOVA table with F of 6040.226 and a coefficients table for loan_percent_income, showing loan amount beta .767, income beta -.488, and nonsignificant interest rate and credit score."
          source="Source: SPSS output screenshot from the submitted team report.">
          The full regression output for the loan to income ratio, including standardised coefficients, confidence intervals and the collinearity statistics behind the VIF warning.
        </Original>
        <Original file="spss-loan-residuals" name="SPSS residual scatterplot" width={835} height={565}
          title="Residuals against predicted values"
          alt="Original SPSS scatterplot of regression standardised residuals against standardised predicted values for loan_percent_income, showing a dense cluster near zero and a diagonal tail of residuals up to about 27."
          source="Source: SPSS diagnostic plot from the submitted team report.">
          The funnel shape and long diagonal tail are why the report flags heteroscedasticity and extreme outliers, and why robust standard errors are the next step.
        </Original>
      </figure>
    );
  }

  if (slug === 'predictive-analytics') {
    return (
      <figure className="case-visual" aria-label="Original figures from the submitted gym churn project">
        <figcaption>
          <span>Original coursework figures · SAS Enterprise Miner</span>
          <strong>Inspect the model outputs.</strong>
        </figcaption>
        <Original file="sas-roc-train-validation-test" name="SAS ROC charts" width={711} height={362}
          title="ROC curves: train, validation and test"
          alt="Original SAS ROC plot with three side by side panels labelled TRAIN, VALIDATE and TEST comparing decision tree, regression and neural network curves against a baseline."
          source="Source: original SAS ROC screenshot recovered from the submitted gym churn presentation.">
          The submitted ROC figure compares all three classifiers across separate partitions. It does not give a standalone numerical test accuracy.
        </Original>
        <Original file="sas-cumulative-lift" name="SAS cumulative lift chart" width={710} height={363}
          title="Cumulative lift on the training partition"
          alt="Original SAS cumulative lift chart labelled Data Role equals TRAIN, comparing the three churn classifiers by depth."
          source="Source: original training partition cumulative lift screenshot from the submitted presentation.">
          This lift chart uses the training data, so it does not show how the models perform on new members.
        </Original>
        <Original file="sas-decision-tree" name="SAS decision tree" width={1722} height={864}
          title="Decision tree structure"
          alt="Original SAS decision tree from the gym churn assignment with branching variables including membership length, contract length, visits and age and training and validation node statistics."
          source="Source: original tree screenshot from the submitted gym membership churn coursework. Open the figure for the small node labels.">
          The decision tree visual exposes the model’s split variables, including membership length, contract length, current visits and age. This is the decision tree model, not the neural network topology.
        </Original>
        <p className="visual-caveat">
          Source: Predicting Gym Membership Churn, individual MSc presentation,
          slides 6 to 10. The proposed retention and cost reductions in later slides
          were forecasts, not achieved outcomes.
        </p>
      </figure>
    );
  }

  if (slug === 'process-redesign') {
    return (
      <figure className="case-visual" aria-label="Original database design figure from submitted group coursework">
        <figcaption>
          <span>Original coursework figure · team project</span>
          <strong>The proposed relational design.</strong>
        </figcaption>
        <Original file="sql-relational-schema" name="proposed relational schema" width={1012} height={862}
          alt="Original proposed database ERD showing six linked tables: Location, Delivery, Status, Promotion, Reviews and Scan with primary and foreign keys.">
          The group’s proposed ERD links a central Location record with Delivery, Status, Promotion, Reviews and Scan. It is a coursework design proposal, not an image of a deployed Uber Eats database.
        </Original>
        <Original file="sql-current-data-flow" name="current state data flow diagram" width={1066} height={1111}
          title="Before: submitted current state data flow"
          alt="Original level one current state data flow diagram from the group report, showing restaurant partners, platform data, cleaning, the restaurant dataset and an analyst.">
          The team mapped where merchant and platform records move and annotated the source data quality issues. This is a coursework process model, not an observed view into a live platform.
        </Original>
        <Original file="sql-proposed-data-flow" name="proposed data flow diagram" width={1050} height={834}
          title="After: proposed improved data flow"
          alt="Original level one proposed data flow diagram showing event driven ingestion, schema validation, six normalised tables and insight reporting.">
          The group’s proposed design routes merchant and platform events through validation and cleaning towards a normalised schema and analytical reporting. Proposed controls are design intentions, not implemented production changes.
        </Original>
        <p className="visual-caveat">Source: original ERD and current/proposed DFD figures from the submitted Data Management group report.</p>
      </figure>
    );
  }

  if (slug === 'customer-intelligence') {
    return (
      <figure className="case-visual" aria-label="Original mediation diagram from the submitted dissertation">
        <figcaption>
          <span>Original dissertation figure · individual research</span>
          <strong>Trust and the indirect association.</strong>
        </figcaption>
        <Original file="dissertation-mediation" name="dissertation mediation figure" width={1536} height={663}
          alt="Original dissertation mediation diagram linking perceived personalisation, customer trust and customer loyalty, with path coefficients, the nonsignificant direct association and the bootstrap confidence interval for the indirect association."
          source="Source: figure from Daniel’s final MSc dissertation. Participant level records are not published.">
          This figure documents the reported statistical paths, including the indirect association of .303 with its bootstrap confidence interval [.199, .422]. The cross sectional study does not establish causal mediation.
        </Original>
      </figure>
    );
  }

  return null;
}
