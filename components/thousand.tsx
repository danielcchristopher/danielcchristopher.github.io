"use client";
import { useState } from "react";

// How many of the 1,000 merchants had a value in each column, from the group report.
const columns = [
  ["Delivery fee", 3, "Three fees cannot tell you what delivery costs, so we would not report an average."],
  ["Open when checked", 14, "One look cannot tell a closed business from one that has shut for the night."],
  ["Offer", 110, "Offers come and go, so the new design keeps them in a table of their own."],
  ["Rating", 418, "More than half had no rating. That tells us nothing about how good they were."],
] as const;

export function Thousand() {
  const [at, choose] = useState(0);
  const [name, count, note] = columns[at];
  const rows = Math.floor(count / 50),
    rest = count % 50;
  return (
    <figure className="case-visual thousand" aria-labelledby="thousand-caption">
      <figcaption id="thousand-caption">
        <span>One square for each merchant</span>
        <strong>What did the 1,000 records tell us?</strong>
      </figcaption>
      <div className="switch" role="group" aria-label="Choose a column">
        {columns.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === at} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 50 20" aria-hidden="true">
        <defs>
          {["none", "some"].map((id) => (
            <pattern key={id} id={"cell-" + id} width="1" height="1" patternUnits="userSpaceOnUse">
              <rect className={id} x="0.09" y="0.09" width="0.82" height="0.82" rx="0.14" />
            </pattern>
          ))}
        </defs>
        <rect width="50" height="20" fill="url(#cell-none)" />
        <path key={at} d={`M0 0H50V${rows}H${rest}V${rows + 1}H0Z`} fill="url(#cell-some)" />
      </svg>
      <p aria-live="polite">
        <strong>
          {count} of 1,000 {name === "Open when checked" ? "were open when checked." : `had ${name === "Offer" ? "an offer" : name === "Rating" ? "a rating" : "a delivery fee"}.`}
        </strong>{" "}
        {note}
      </p>
    </figure>
  );
}
