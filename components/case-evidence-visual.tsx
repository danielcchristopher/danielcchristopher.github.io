import type { CSSProperties } from 'react';
import { LoanRiskVisual } from '@/components/loan-risk-visual';
import { Thousand } from '@/components/thousand';

type CaseEvidenceVisualProps = {
  slug: string;
};

export function CaseEvidenceVisual({ slug }: CaseEvidenceVisualProps) {
  if (slug === 'loan-affordability') return <LoanRiskVisual />;

  if (slug === 'customer-intelligence') {
    const road = (width: number, text: string, straight = false) => (
      <span className="road" data-straight={straight || undefined} style={{ '--wide': width } as CSSProperties}>
        <i aria-hidden="true" />
        <em>{text}</em>
      </span>
    );
    return (
      <figure className="case-visual" aria-labelledby="mediation-caption">
        <figcaption id="mediation-caption">
          <span>Each road is as wide as its coefficient</span>
          <strong>Most of the link runs through trust.</strong>
        </figcaption>
        <div className="roads">
          <b>Personalisation</b>
          {road(0.575, '.575 to trust')}
          <b>Trust</b>
          {road(0.526, '.526 to loyalty')}
          <b>Loyalty</b>
          {road(0.048, '.048 direct', true)}
        </div>
        <div className="visual-result-strip">
          <div><span>Through trust, both roads together</span><strong>.303</strong></div>
          <div><span>95% bootstrap interval</span><strong>[.199, .422]</strong></div>
          <div><span>Direct, too small to tell apart from zero (p = .552)</span><strong>.048</strong></div>
        </div>
        <p className="visual-caveat">A survey at one point in time shows links. It cannot show what causes what.</p>
      </figure>
    );
  }

  if (slug === 'predictive-analytics') {
    return (
      <figure className="case-visual" aria-labelledby="models-caption">
        <figcaption id="models-caption">
          <span>One plate for each member in a hundred the model got wrong</span>
          <strong>The lightest bar wins.</strong>
        </figcaption>
        <dl className="barbells">
          {([['Neural network', 4.42], ['Logistic regression', 6.18], ['Decision tree', 10.52], ['Guessing that nobody leaves', 26.46]] as const).map(([name, wrong], row) => (
            <div key={name} data-guess={row === 3 || undefined}>
              <dt>{name}</dt>
              <dd>
                <span aria-hidden="true">
                  {Array.from({ length: Math.ceil(wrong) }, (_, i) => <i key={i} style={{ flexGrow: Math.min(1, wrong - i) }} />)}
                  <u style={{ flexGrow: 27 - wrong }} />
                </span>
                <strong>{wrong}%</strong>
              </dd>
            </div>
          ))}
        </dl>
        <p className="visual-caveat">Checked on the 1,198 members I kept back. The tree made the most mistakes of the three, but its rules are the easiest to read. The groups at the top of this page come from it.</p>
      </figure>
    );
  }

  if (slug === 'ecommerce-bi') {
    return (
      <figure className="case-visual" aria-labelledby="bi-caption">
        <figcaption id="bi-caption">
          <span>Ecommerce BI, team coursework</span>
          <strong>Eight tables and a calendar became one report.</strong>
        </figcaption>
        <div className="visual-result-strip">
          <div><span>Cleaned order rows</span><strong>98,582</strong></div>
          <div><span>Source tables and a date table</span><strong>8 + 1</strong></div>
          <div><span>Subjects: delivery, sellers, reviews</span><strong>3</strong></div>
        </div>
      </figure>
    );
  }

  if (slug === 'process-redesign') return <Thousand />;

  return (
    <figure className="case-visual" aria-labelledby="decision-caption">
      <figcaption id="decision-caption">
        <span>Our group mark</span>
        <strong>What the assessor confirmed.</strong>
      </figcaption>
      <div className="marked">
        <p>
          <span className="visually-hidden">Group mark </span>75
          <svg viewBox="0 0 200 130" aria-hidden="true">
            <path pathLength="1" d="M152 21C112 3 44 8 21 46c-22 37 14 70 78 71 58 1 90-25 84-60C177 24 132 9 84 15" />
          </svg>
        </p>
        <ul>
          {['Checked the data systematically', 'Cleaned it properly', 'Built a dashboard people can use', 'Got the optimisation right', 'Justified the recommendation'].map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <p className="visual-caveat">The feedback, in our own words. It was a model for an assessed brief, so no shop has opened because of it.</p>
    </figure>
  );
}

