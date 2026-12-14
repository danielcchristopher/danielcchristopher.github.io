"use client";
import { useId, useRef, useState } from "react";
import {
  deliveryMonths,
  formatDeliveryRate,
} from "@/lib/olist-delivery-comparison";
import { planningApproaches } from "@/lib/planning-example";
import { publicPath } from "@/lib/paths";
import type { Print } from "./print-cover";
import type { PortfolioProject } from "@/lib/portfolio-projects";

const plans = Object.values(planningApproaches);
const demos = {
  planner: {
    title: "Who takes each visit?",
    action: "Move visits",
    cue: "shift",
    source: "Independent prototype · Four illustrative visits",
    labels: plans.map((p) => p.label),
    values: [0, 0, 0],
  },
  powerbi: {
    title: "How often was delivery late?",
    action: "Explore deliveries",
    cue: "glass",
    source: "My reconstruction of the team study · Purchase month",
    labels: ["2017-11", "2018-03", "2018-06"].map((m) =>
      new Date(m + "-01T12:00Z").toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    ),
    values: ["2017-11", "2018-03", "2018-06"].map((m) => {
      const row = deliveryMonths.find((d) => d[0] === m)!;
      return row[2] / row[3];
    }),
  },
  churn: {
    title: "Which model made fewer errors?",
    action: "Compare models",
    cue: "filter",
    source: "My SAS analysis · Validation errors",
    labels: ["Neural network", "Logistic regression", "Decision tree"],
    values: [4.42, 6.18, 10.52],
  },
  decision: {
    title: "What does five points buy?",
    action: "Test margins",
    cue: "turn",
    source: "Team scenario range · Illustration using £100 sales",
    labels: ["60% margin", "65% margin", "70% margin"],
    values: [60, 65, 70],
  },
  loans: {
    title: "What moves the ratio?",
    action: "Try the ratio",
    cue: "paper",
    source: "Team research · Illustrative amounts in pounds",
    labels: ["Starting point", "Larger loan", "Higher income"],
    values: [0.5, 0.75, 0.4],
  },
};
export function CoverLab({
  kind,
  project,
}: {
  kind: Print;
  project: PortfolioProject;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [index, select] = useState(kind === "powerbi" ? 1 : 0);
  const demo = demos[kind];
  const value = demo.values[index];
  const rate = kind === "powerbi";
  const month = rate
    ? deliveryMonths.find(
        (d) => d[0] === ["2017-11", "2018-03", "2018-06"][index],
      )
    : null;
  function format(v: number) {
    if (rate) return formatDeliveryRate(v);
    if (kind === "decision") return "£" + v;
    if (kind === "loans") return v.toFixed(2) + "×";
    return v.toFixed(2) + "%";
  }
  return (
    <>
      <button
        className="sample-trigger"
        data-cue={demo.cue}
        aria-haspopup="dialog"
        aria-label={demo.action + " for " + project.title}
        onClick={() => dialog.current?.showModal()}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M2 14V8M7 14V2M12 14V5" />
        </svg>
        {demo.action}
      </button>
      <dialog
        className="sample"
        ref={dialog}
        aria-labelledby={id}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <span>{project.title}</span>
            <button
              aria-label="Close preview"
              data-cue="close"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </header>
          <h2 id={id}>{demo.title}</h2>
          <p>{demo.source}</p>
          <div className="sample-options">
            {demo.labels.map((label, i) => (
              <button
                key={label}
                data-cue={demo.cue}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                {kind !== "planner" && (
                  <i
                    aria-hidden="true"
                    style={{
                      width:
                        (demo.values[i] / Math.max(...demo.values)) * 100 + "%",
                    }}
                  />
                )}
                <span>{label}</span>
                <strong>
                  {kind === "planner"
                    ? plans[i].lanes.map((row) => row.join("")).join(" / ")
                    : format(demo.values[i])}
                </strong>
              </button>
            ))}
          </div>
          <div className="sample-answer" aria-live="polite" aria-atomic="true">
            {kind === "planner" ? (
              <>
                <div className="sample-map" aria-hidden="true">
                  {["A", "B", "C", "D"].map((stop) => {
                    const pos = plans[index].lanes
                      .flat()
                      .findIndex((s) => s === stop);
                    return (
                      <b key={stop} style={{ left: pos * 24 + 2 + "%" }}>
                        {stop}
                      </b>
                    );
                  })}
                </div>
                Two visits each. {plans[index].meaning}
              </>
            ) : (
              <>
                <strong key={index}>{format(value)}</strong>
                {month &&
                  month[2].toLocaleString("en-GB") +
                    " late deliveries among " +
                    month[3].toLocaleString("en-GB") +
                    " eligible orders. Grouping by purchase month keeps the comparison consistent."}
                {kind === "loans" &&
                  [
                    "£10,000 borrowed on £20,000 income.",
                    "£15,000 borrowed on £20,000 income.",
                    "£10,000 borrowed on £25,000 income.",
                  ][index]}
                {kind === "loans" &&
                  " Both inputs define the ratio. Their association alone says little about repayment risk."}
                {kind === "decision" &&
                  "On £100 of sales this leaves £" +
                    (100 - value) +
                    " for costs within the margin calculation. Our team also tested location and store configuration."}
                {kind === "churn" &&
                  (index === 0
                    ? "Lowest error on the validation sample. Future retention still needs a separate test."
                    : (value - 4.42).toFixed(2) +
                      " percentage points above the neural network on this validation sample.")}
              </>
            )}
          </div>
          <a href={publicPath(rate ? "/olist-reconstruction" : project.href)}>
            Explore the full {rate ? "reconstruction" : "project"} →
          </a>
        </div>
      </dialog>
    </>
  );
}
