"use client";
import { useState } from "react";
export function Decision() {
  const [quote, choose] = useState(320);
  const reserve = quote === 320;
  return (
    <div data-cue="shift" className="decision" id="decision">
      <div className="question">
        <span>Carrier quote</span>
        <div
          className="choice"
          role="group"
          aria-label="Simulated carrier quote"
          data-alt={!reserve}
        >
          {[320, 280].map((q) => (
            <button
              key={q}
              onClick={() => choose(q)}
              aria-pressed={quote === q}
            >
              £{q}
            </button>
          ))}
        </div>
      </div>
      <svg
        className="supply"
        aria-hidden="true"
        viewBox="0 0 490 115"
        fill="none"
        strokeWidth="2"
      >
        <g stroke="#61739e">
          <path d="M22 56H80Q100 56 110 38T145 20H325Q347 20 362 38T398 56H467M80 56Q100 56 110 74T145 92H325Q347 92 362 74T398 56" />
          <path strokeDasharray="3 5" d="M86 56H398" />
        </g>
        <path
          key={quote}
          pathLength="1"
          className="road"
          stroke="#9bf2dc"
          strokeWidth="4"
          d={
            reserve
              ? "M22 56H80Q100 56 110 38T145 20H325Q347 20 362 38T398 56H467"
              : "M22 56H80Q100 56 110 74T145 92H325Q347 92 362 74T398 56H467"
          }
        />
        <circle
          key={"van" + quote}
          className="vehicle-dot"
          r="5"
          cx="0"
          cy="0"
          style={{
            offsetPath: reserve
              ? 'path("M22 56H80Q100 56 110 38T145 20H325Q347 20 362 38T398 56H467")'
              : 'path("M22 56H80Q100 56 110 74T145 92H325Q347 92 362 74T398 56H467")',
          }}
        />
        <path stroke="#ffab95" strokeWidth="4" d="m226 47 18 18m0-18-18 18" />
        <g fill="white">
          {[22, 467].map((x) => (
            <circle key={x} cx={x} cy={56} r={7} />
          ))}
          <text x="146" y="12">
            Reserve
          </text>
          <text x="146" y="111">
            Carrier
          </text>
        </g>
      </svg>
      <div aria-live="polite" aria-atomic="true">
        <div className="answer">
          <span>Recommended plan</span>
          <strong key={quote}>
            {reserve ? "Reserve vehicle" : "Spot carrier"}
          </strong>
        </div>
        <p>
          Both plans deliver all 26 orders on time. The{" "}
          {reserve ? "reserve vehicle" : "spot carrier"} contributes{" "}
          <b>{reserve ? "£15.62" : "£24.38"} more</b> at this price.
        </p>
        <div className="compare" data-alt={!reserve}>
          <div>
            Reserve vehicle <b>£640.93</b>
          </div>
          <div>
            Spot carrier <b>{reserve ? "£625.31" : "£665.31"}</b>
          </div>
        </div>
      </div>
      <small>
        Illustrative routes · Simulated shift · £135 reserve callout
        <br />
        The plans tie at a £304.38 carrier quote.
      </small>
    </div>
  );
}
