"use client";
import { useState } from "react";
import {
  monthTrend,
  customerStateBreakdown,
} from "@/lib/olist-reconstruction-data";
import { formatDeliveryRate } from "@/lib/olist-delivery-comparison";

const months = monthTrend.filter(([name, , , n]) => name >= "2017-01" && n > 0);
const states = customerStateBreakdown.slice(0, 3);
export function Pulse() {
  const [i, pick] = useState(months.findIndex((m) => m[0] === "2018-03"));
  const [k, select] = useState(0);
  const [date, , late, n] = months[i],
    [, orders, stateLate, stateN] = states[k];
  const month = new Date(date + "-01T00:00:00Z").toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <section className="instrument pulse" aria-label="Olist delivery explorer">
      <div aria-live="polite">
        <span>
          {month} · {late.toLocaleString("en-GB")} of{" "}
          {n.toLocaleString("en-GB")} eligible orders
        </span>
        <strong>{formatDeliveryRate(late / n)} late</strong>
      </div>
      <div className="pulse-chart" aria-hidden="true">
        {months.map(([date, , l, count], index) => (
          <i
            onClick={() => pick(index)}
            key={date}
            data-picked={i === index}
            style={{
              height: (400 * l) / count + "%",
              animationDelay: index * 22 + "ms",
            }}
          />
        ))}
      </div>
      <input
        type="range"
        aria-label="Purchase month"
        aria-valuetext={month}
        value={i}
        onChange={(e) => pick(+e.target.value)}
        min={0}
        max={months.length - 1}
      />
      <div className="axis">
        <span>Jan 2017</span>
        <span>Scale 0 to 25%</span>
        <span>Aug 2018</span>
      </div>
      <div className="month-buttons" data-cue="filter">
        <button
          disabled={i === 0}
          onClick={() => pick(i - 1)}
          aria-label="Previous month"
        >
          ←
        </button>
        <button
          onClick={() => pick(months.findIndex((m) => m[0] === "2018-03"))}
        >
          March peak
        </button>
        <button
          disabled={i === months.length - 1}
          onClick={() => pick(i + 1)}
          aria-label="Next month"
        >
          →
        </button>
      </div>
      <h3 aria-level={2}>Largest customer states · all months</h3>
      <div className="dial">
        {["São Paulo", "Rio de Janeiro", "Minas Gerais"].map((s, j) => (
          <button key={s} aria-pressed={j === k} onClick={() => select(j)}>
            {s}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {orders.toLocaleString("en-GB")} orders ·{" "}
        {formatDeliveryRate(stateLate / stateN)} late among{" "}
        {stateN.toLocaleString("en-GB")} eligible orders
      </p>
    </section>
  );
}

const design = {
  trust: ["Indirect association", "Trust", "Interval"],
  thesis: ["139 UK shoppers", "Personalisation", "Loyalty"],
  loans: ["Standardised coefficients", "Loan amount", "Income"],
  data: [
    "Proposed schema · Location",
    "Delivery",
    "Status",
    "Reviews",
    "Promotion",
    "Scan",
  ],
  churn: ["Who left", "New, short contract", "New, longer contract", "A little longer", "Long standing"],
  powerbi: ["98,582 cleaned orders", "Delivery", "Sellers", "Reviews"],
  decision: ["Margin scenarios", "60%", "65%", "70%"],
  service: ["Mean spend · 244 bills", "Per bill", "Per diner"],
} as const;
type Kind = keyof typeof design;
// Members and leavers in four groups from the decision tree, on the 1,198 members kept back for validation.
const leavers = [[309, 236], [114, 18], [177, 41], [598, 22]];
const share = (group: number) => Math.round((leavers[group][1] / leavers[group][0]) * 100) + "%";
const notes = {
  trust: [
    "The indirect estimate through trust was .303.",
    "The 95% bootstrap interval runs from .199 to .422. This survey cannot establish cause.",
  ],
  thesis: [
    "Perceived personalisation and trust had a positive association (B = .575).",
    "Trust and loyalty were positively associated (B = .526). The links are statistical, not causal.",
  ],
  loans: [
    "The loan amount is also the numerator in the outcome ratio.",
    "Income is the denominator. The negative sign partly reflects how the ratio is built.",
  ],
  data: [
    "Only 3 of 1,000 records included a delivery fee.",
    "A single observation cannot distinguish a closed business from a shop outside its opening hours.",
    "58.2% of review ratings were missing.",
    "A separate table lets offers be recorded as they change.",
    "Repeated observations would help separate lasting changes from a single snapshot.",
  ],
  churn: [
    "236 of these 309 members left.",
    "18 of these 114 members left.",
    "41 of these 177 members left.",
    "22 of these 598 members left.",
  ],
  powerbi: [
    "Compare deliveries with their estimated dates.",
    "Explore which sellers were active.",
    "Compare the customer review scores.",
  ],
  decision: [
    "Lower end of the tested margin range.",
    "Illustrative midpoint between the reported bounds.",
    "Upper end of the tested margin range.",
  ],
  service: [
    "Mean total for a table, in the sample’s unspecified currency.",
    "Dividing by party size narrows the difference.",
  ],
};
export function Instrument({ kind }: { kind: Kind }) {
  const [i, select] = useState(0),
    [title, ...options] = design[kind];
  const amount = 60 + 5 * i;
  return (
    <section className={"instrument lab-" + kind} aria-label={title}>
      <h3 aria-level={2}>{title}</h3>
      <div className="dial">
        {options.map((o, j) => (
          <button key={o} onClick={() => select(j)} aria-pressed={i === j}>
            {o}
          </button>
        ))}
      </div>
      <div className="instrument-face" aria-hidden="true">
        {kind === "loans" && (
          <>
            <strong key={i}>{i ? "−.488" : "+.767"}</strong>
            {([[0.767, "+.767"], [-0.488, "−.488"]] as const).map(([v, text], j) => (
              <div className="coefficient" key={text}>
                <span style={v < 0 ? { left: "50%" } : { right: "50%" }}>
                  {options[j]} <b>{text}</b>
                </span>
                <i
                  data-picked={i === j}
                  style={{
                    width: Math.abs(v) * 50 + "%",
                    [v < 0 ? "right" : "left"]: "50%",
                  }}
                />
              </div>
            ))}
            <div className="axis">
              <span>−1</span>
              <span>0</span>
              <span>+1</span>
            </div>
          </>
        )}
        {kind === "churn" && (
          <>
            <div className="leavers">
              {leavers.map(([members], j) => (
                <i key={members} data-picked={i === j} style={{ flexGrow: members, height: share(j) }}>
                  <b>{share(j)}</b>
                  <span>{options[j]}</span>
                </i>
              ))}
            </div>
            <p>The 1,198 members kept back for checking. Width shows how many, height shows the share who left.</p>
          </>
        )}
        {kind === "service" && (
          <>
            {(i ? [7.32, 8.11] : [17.17, 20.8]).map((v, j) => (
              <div className="race" key={j}>
                <span>
                  {j ? "Dinner" : "Lunch"} <b>{v.toFixed(2)}</b>
                </span>
                <i data-picked={j === 1} style={{ width: (v / 24) * 100 + "%" }} />
              </div>
            ))}
            <div className="axis">
              <span>0</span>
              <span>12</span>
              <span>24</span>
            </div>
          </>
        )}
        {kind === "trust" && (
          <>
            <strong key={i}>{i ? ".199 to .422" : ".303"}</strong>
            <div className="interval">
              <i
                style={
                  i
                    ? { left: "39.8%", width: "44.6%" }
                    : { left: 0, width: "60.6%" }
                }
              />
              <b />
            </div>
            <div className="axis">
              <span>0</span>
              <span>.25</span>
              <span>.5</span>
            </div>
          </>
        )}
        {kind === "thesis" && (
          <>
            <div className="relation">
              {["AI", "Trust", "Loyalty"].map((v, j) => (
                <span key={v} data-picked={i === j || i + 1 === j}>
                  {v}
                </span>
              ))}
            </div>
            <strong key={i}>{i ? "B = .526" : "B = .575"}</strong>
          </>
        )}
        {kind === "decision" && (
          <>
            <strong key={i}>{amount} / 100</strong>
            <div className="hundred">
              {Array.from({ length: 100 }, (_, j) => (
                <i
                  key={j}
                  style={{ transitionDelay: (j % 5) * 28 + "ms" }}
                  data-picked={j < amount}
                />
              ))}
            </div>
          </>
        )}
        {kind === "data" && (
          <svg viewBox="0 0 420 212" className="spokes">
            {options.map((o, j) => (
              <g key={o} opacity={i === j ? 1 : 0.72}>
                <path
                  key={String(i)}
                  strokeWidth={i === j ? 4 : 1}
                  pathLength="1"
                  d={
                    "M112 101Q177 101 194 " +
                    (65 + j * 18) +
                    "T281 " +
                    (24 + j * 41)
                  }
                  fill="none"
                  stroke="currentColor"
                />
                <text x="294" y={30 + j * 41}>
                  {o}
                </text>
              </g>
            ))}
            <text x="4" y="107">
              Location
            </text>
          </svg>
        )}
        {kind === "powerbi" && (
          <div className="layers">
            {options.map((o, j) => (
              <i
                key={o}
                style={{ translate: (i === j ? 12 : 0) + "% 0" }}
                data-picked={i === j}
              >
                {o}
              </i>
            ))}
          </div>
        )}
      </div>
      <p aria-live="polite">
        <span className="visually-hidden">
          {options[i]}.{" "}
          {kind === "loans"
            ? i
              ? "−.488"
              : "+.767"
            : kind === "churn"
              ? share(i) + " left."
              : kind === "service"
                ? i
                  ? "Lunch 7.32. Dinner 8.11."
                  : "Lunch 17.17. Dinner 20.80."
                : ""}
        </span>{" "}
        {notes[kind][i]}{" "}
        {kind === "decision" &&
          "Illustration per 100 units of sales, without a profit forecast."}
      </p>
      <p className="observation" key={i}>
        {kind === "decision" && (
          <>
            {amount} margin + {100 - amount} cost = 100 in sales.
          </>
        )}
        {kind === "loans" &&
          (i
            ? "With a fixed loan, higher income reduces the ratio."
            : "With fixed income, a larger loan raises the ratio.")}
        {kind === "service" &&
          (i
            ? "Dinner averages 0.79 more per diner."
            : "Dinner averages 3.63 more per bill.")}
        {kind === "trust" &&
          (i
            ? "Both limits sit above zero."
            : "Select Interval to see the uncertainty around this estimate.")}
        {kind === "thesis" &&
          (i
            ? "The second path runs from trust to loyalty."
            : "The first path links perceived personalisation with trust.")}
        {kind === "churn" &&
          [
            "They are about a quarter of the members and three quarters of the leavers.",
            "Just as new, but on a longer contract, and far fewer left.",
            "Fewer leave once they have settled in.",
            "Half of all the members, and only 7% of the leavers.",
          ][i]}
        {kind === "powerbi" &&
          [
            "A late order needs both an estimate and an actual delivery date.",
            "Count unique sellers to avoid counting a seller once for every item.",
            "Separate missing reviews from actual low ratings.",
          ][i]}
        {kind === "data" &&
          [
            "Keep an unknown fee distinct from a zero fee.",
            "A second observation needs its own timestamp.",
            "A missing score tells us nothing about satisfaction.",
            "Store the promotion separately from the location.",
            "Compare observations of the same location over time.",
          ][i]}
      </p>
    </section>
  );
}
