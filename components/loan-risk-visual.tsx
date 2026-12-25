import type { CSSProperties } from 'react';

/** Standardised coefficients reported in the team's SPSS regression of the loan-to-income ratio. */
const predictors = [
  { name: 'Loan amount', beta: '.767', significant: true },
  { name: 'Income', beta: '−.488', significant: true },
  { name: 'Mortgage holder', beta: '−.169', significant: true },
  { name: 'Interest rate', beta: '−.004', significant: false },
  { name: 'Credit score', beta: '−.003', significant: false },
];

export function LoanRiskVisual({ compact = false }: { compact?: boolean }) {
  const captionId = compact ? 'loan-chapter-caption' : 'loan-caption';
  return (
    <figure className={`case-visual case-visual--models${compact ? ' case-visual--compact' : ''}`} aria-labelledby={captionId}>
      <figcaption id={captionId}>
        <span>Standardised coefficients (β) · 44,986 records</span>
        <strong>What was linked to the loan to income ratio.</strong>
      </figcaption>
      <div className="pulls">
        {predictors.map((item) => (
          <div key={item.name} data-down={item.beta.startsWith('−') || undefined} data-weak={!item.significant || undefined}>
            <span>{item.name}</span>
            <strong>{item.beta}</strong>
            <i style={{ '--pull': `max(${Math.abs(Number(item.beta.replace('−', '-'))) / 0.767}, 0.012)` } as CSSProperties} />
          </div>
        ))}
        <p><span>← Lowers the ratio</span><span>Raises it →</span></p>
        <p>Interest rate and credit score are too small to tell apart from zero.</p>
      </div>
      <div className="visual-result-strip">
        <div><span>Model fit</span><strong>R² .617</strong></div>
        <div><span>Records</span><strong>44,986</strong></div>
        <div><span>Diagnostics</span><strong>Heteroscedasticity flagged</strong></div>
      </div>
    </figure>
  );
}
