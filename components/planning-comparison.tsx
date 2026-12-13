"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { planningApproaches } from "@/lib/planning-example";

const approaches = Object.values(planningApproaches);

export function PlanningComparison() {
  const [active, setActive] = useState(0);
  const lanes = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, DOMRect>());
  const plan = approaches[active];

  function changePlan(next: number) {
    if (active === next) return;

    const stops = lanes.current?.querySelectorAll<HTMLElement>("[data-stop]");
    if (
      stops &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      previous.current = new Map(
        Array.from(stops, (stop) => [
          stop.dataset.stop!,
          stop.getBoundingClientRect(),
        ]),
      );
      stops.forEach((stop) =>
        stop.getAnimations().forEach((animation) => animation.cancel()),
      );
    }
    setActive(next);
  }

  useLayoutEffect(() => {
    const positions = previous.current;
    previous.current = new Map();
    if (
      !positions.size ||
      !matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      return;

    const stops = lanes.current?.querySelectorAll<HTMLElement>("[data-stop]");
    stops?.forEach((stop) => {
      const start = positions.get(stop.dataset.stop!);
      if (!start) return;

      const end = stop.getBoundingClientRect();
      const x = start.left - end.left;
      const y = start.top - end.top;
      const distance = Math.hypot(x, y);
      if (distance < 1) return;

      // Send opposing visits around the crossing instead of through each other.
      const clearance = Math.abs(y) < 1 ? 21 : 28;
      const bendX = (-y / distance) * clearance;
      const bendY = (x / distance) * clearance;
      const path = [0, 0.25, 0.5, 0.75, 1].map((progress) => {
        const curve = Math.sin(Math.PI * progress);
        const dx = x * (1 - progress) + bendX * curve;
        const dy = y * (1 - progress) + bendY * curve;
        return { translate: `${dx}px ${dy}px`, offset: progress };
      });
      stop.animate(path, {
        duration: 460,
        easing: "cubic-bezier(.2, .72, .25, 1)",
      });
    });
  }, [active]);

  return (
    <section
      className="planning-comparison"
      aria-label="Illustrative route planning comparison"
    >
      <strong className="planning-heading">Four visits, two technicians</strong>
      <div
        className="planning-choices"
        role="group"
        aria-label="Choose a planning approach"
      >
        {approaches.map(({ label }, index) => (
          <button
            type="button"
            key={label}
            aria-pressed={active === index}
            onClick={() => changePlan(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 380 140" className="map-stops" aria-hidden="true">
        {plan.lanes.map((pair, j) => {
          const positions = {
            A: [120, 36],
            B: [279, 36],
            C: [120, 105],
            D: [279, 105],
          };
          const [a, c] = pair.map((s) => positions[s]);
          const ink = j ? "#974113" : "#123b98";
          return (
            <g key={j} fill={ink}>
              <path
                key={active}
                pathLength="1"
                fill="none"
                stroke={ink}
                strokeWidth="3"
                d={
                  "M" +
                  (j ? 352 : 24) +
                  " 72 Q" +
                  (j ? 322 : 52) +
                  " " +
                  a[1] +
                  " " +
                  a.join(" ") +
                  " L" +
                  c.join(" ")
                }
              />
              <circle cx={j ? 352 : 24} cy={72} r="11" />
              <text x={j ? 352 : 24} y="76" textAnchor="middle">
                {j + 1}
              </text>
              {pair.map((s, k) => (
                <g
                  key={s}
                  transform={"translate(" + positions[s].join(" ") + ")"}
                >
                  <circle r="15" stroke="#fff" strokeWidth="2" />
                  <text y="5" textAnchor="middle">
                    {s}
                  </text>
                  {k === 1 && <circle r="20" fill="none" stroke={ink} />}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <div className="planning-lanes" ref={lanes}>
        {plan.lanes.map((stops, index) => (
          <div className="planning-lane" key={index}>
            <span>Technician {index + 1}</span>
            <ol aria-label={`Technician ${index + 1} visit order`}>
              {stops.map((stop) => (
                <li key={stop}>
                  <b data-stop={stop}>{stop}</b>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="planning-meaning" role="status">
        {plan.meaning}
      </p>
      <small>
        Illustrative visits only. This example shows assignment and sequence
        changes, not assessment records or calculated travel savings.
      </small>
    </section>
  );
}
