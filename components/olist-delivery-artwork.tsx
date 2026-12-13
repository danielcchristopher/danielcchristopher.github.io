"use client";

import { useState } from "react";
import {
  periodTotals,
  type OlistPeriod,
} from "@/lib/olist-reconstruction-data";
import {
  deliveryMonths as months,
  deliveryRates as rates,
  formatDeliveryRate,
} from "@/lib/olist-delivery-comparison";

const numbers = new Intl.NumberFormat("en-GB");
const periods = [
  { value: "all", label: "All months" },
  { value: "2017", label: "2017" },
  { value: "2018", label: "2018" },
] satisfies { value: OlistPeriod; label: string }[];

const marchIndex = months.findIndex(([month]) => month === "2018-03");
const monthNames = months.map(([month]) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
);

const axisEnd =
  Math.ceil(
    Math.max(
      ...rates,
      ...periods.map(({ value }) => {
        const [, , late, eligible] = periodTotals[value];
        return late / eligible;
      }),
    ) * 20,
  ) / 20;

export function OlistDeliveryArtwork({
  interactive = false,
  explore = false,
}: {
  interactive?: boolean;
  explore?: boolean;
}) {
  const [comparison, setComparison] = useState(periods[0]);
  const [index, choose] = useState(marchIndex);
  if (!months[index]) return null;
  const [, , late, eligible] = months[index];
  const label = monthNames[index];

  const [, , comparisonLate, comparisonEligible] =
    periodTotals[comparison.value];
  const series = [
    { id: "month", label, rate: late / eligible },
    {
      id: "comparison",
      label: comparison.label,
      rate: comparisonLate / comparisonEligible,
    },
  ];

  return (
    <div className="olist-artwork">
      <p className="olist-artwork-heading">Deliveries after estimate</p>
      {interactive && (
        <div
          className="project-filters olist-artwork-options artwork-options"
          role="group"
          aria-label={`Compare ${label} with`}
        >
          {periods.map((period) => (
            <button
              type="button"
              key={period.value}
              aria-pressed={period === comparison}
              onClick={() => setComparison(period)}
            >
              {period.label}
            </button>
          ))}
        </div>
      )}
      <dl
        className="olist-artwork-chart"
        aria-live={interactive ? "polite" : undefined}
        aria-atomic={interactive || undefined}
      >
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
      <div className="olist-artwork-axis" aria-hidden="true">
        <span>0%</span>
        <span>{formatDeliveryRate(axisEnd)}</span>
      </div>
      <p className="olist-artwork-note">
        {numbers.format(late)} of {numbers.format(eligible)} eligible{" "}
        {explore ? label : "March"} deliveries
      </p>
      {explore && interactive && (
        <div className="months">
          <div className="month-scale">
            <strong>Order month</strong>
            <button type="button" onClick={() => choose(marchIndex)}>
              Reset to Mar 2018
            </button>
          </div>
          <div className="month-bars">
            {rates.map((rate, i) => (
              <i
                key={monthNames[i]}
                aria-hidden="true"
                data-selected={index === i}
                style={{ height: (rate / axisEnd) * 100 + "%" }}
              />
            ))}
            <input
              type="range"
              min={0}
              max={months.length - 1}
              value={index}
              onChange={(e) => choose(e.currentTarget.valueAsNumber)}
              aria-label="Order month"
              aria-valuetext={
                label + ", " + formatDeliveryRate(rates[index]) + " late"
              }
            />
          </div>
          <div className="month-scale" aria-hidden="true">
            <span>{monthNames[0]}</span>
            <span>{monthNames.at(-1)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
