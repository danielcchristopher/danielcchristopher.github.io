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
    if (stops && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      previous.current = new Map(Array.from(stops, (stop) => [stop.dataset.stop!, stop.getBoundingClientRect()]));
      stops.forEach((stop) => stop.getAnimations().forEach((animation) => animation.cancel()));
    }
    setActive(next);
  }

  useLayoutEffect(() => {
    const positions = previous.current;
    previous.current = new Map();
    if (!positions.size || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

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
      const bendX = -y / distance * clearance;
      const bendY = x / distance * clearance;
      const path = [0, .25, .5, .75, 1].map((progress) => {
        const curve = Math.sin(Math.PI * progress);
        const dx = x * (1 - progress) + bendX * curve;
        const dy = y * (1 - progress) + bendY * curve;
        return { translate: `${dx}px ${dy}px`, offset: progress };
      });
      stop.animate(path, { duration: 460, easing: "cubic-bezier(.2, .72, .25, 1)" });
    });
  }, [active]);

  return (
    <section className="planning-comparison" aria-label="Illustrative route planning comparison">
      <strong className="planning-heading">Four visits, two technicians</strong>
      <div className="planning-choices" role="group" aria-label="Choose a planning approach">
        {approaches.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={active === index} onClick={() => changePlan(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="planning-lanes" ref={lanes}>
        {plan.lanes.map((stops, index) => (
          <div className="planning-lane" key={index}>
            <span>Technician {index + 1}</span>
            <ol aria-label={`Technician ${index + 1} visit order`}>
              {stops.map((stop) => (
                <li key={stop}><b data-stop={stop}>{stop}</b></li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="planning-meaning" role="status">{plan.meaning}</p>
      <small>
        Illustrative visits only. This example shows assignment and sequence
        changes, not assessment records or calculated travel savings.
      </small>
    </section>
  );
}
