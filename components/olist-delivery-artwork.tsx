"use client";

import { useState } from "react";
import { periodTotals, type OlistPeriod } from "@/lib/olist-reconstruction-data";
import { march2018Deliveries, formatDeliveryRate } from "@/lib/olist-delivery-comparison";

const numbers = new Intl.NumberFormat("en-GB");
const periods = [
  { value: "all", label: "All months" },
  { value: "2017", label: "2017" },
  { value: "2018", label: "2018" },
] satisfies { value: OlistPeriod; label: string }[];

const largestRate = Math.max(
  march2018Deliveries ? march2018Deliveries.late / march2018Deliveries.eligible : 0,
  ...periods.map(({ value }) => {
    const [, , lateCount, eligibleCount] = periodTotals[value];
    return lateCount / eligibleCount;
  }),
);
const axisEnd = Math.ceil(largestRate * 20) / 20;

export function OlistDeliveryArtwork({ interactive = false }: { interactive?: boolean }) {
  const [comparison, setComparison] = useState(periods[0]);
  if (!march2018Deliveries) return null;
  const { late, eligible } = march2018Deliveries;

  const [, , comparisonLate, comparisonEligible] = periodTotals[comparison.value];
  const series = [
    { id: "march", label: "March 2018", rate: late / eligible },
    { id: "comparison", label: comparison.label, rate: comparisonLate / comparisonEligible },
  ];

  return (
    <div className="olist-artwork">
      <p className="olist-artwork-heading">Deliveries after estimate</p>
      {interactive && (
        <div className="project-filters olist-artwork-options artwork-options" role="group" aria-label="Compare March 2018 with">
          {periods.map(period => (
            <button type="button" key={period.value} aria-pressed={period === comparison} onClick={() => setComparison(period)}>
              {period.label}
            </button>
          ))}
        </div>
      )}
      <dl className="olist-artwork-chart" aria-live={interactive ? "polite" : undefined} aria-atomic={interactive || undefined}>
        {series.map(({ id, label, rate }) => (
          <div className="olist-artwork-row" key={id}>
            <dt>{label}</dt>
            <dd>
              <span className="olist-artwork-track" aria-hidden="true">
                <span style={{ scale: `${rate / axisEnd} 1` }} />
              </span>
              <strong>{formatDeliveryRate(rate)}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <div className="olist-artwork-axis" aria-hidden="true"><span>0%</span><span>{formatDeliveryRate(axisEnd)}</span></div>
      <p className="olist-artwork-note">{numbers.format(late)} of {numbers.format(eligible)} eligible March deliveries</p>
    </div>
  );
}
