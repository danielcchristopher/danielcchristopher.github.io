"use client";
import Image from "next/image";
import { useState } from "react";
import { NativeLink } from "./native-link";
import { publicPath } from "@/lib/paths";
import { Arrow } from "./mark";
const frames = [
  ["First Commute", "editions/commute680.webp", "/first-commute/"],
  ["Cotton & Crumb", "editions/loaf680.webp", "/cotton-and-crumb/"],
  ["Gym membership churn", "prints/churn.webp", "/churn/"],
  [
    "Mobile Route Planner",
    "prints/planner.webp",
    "/projects/mobile-route-planner/",
  ],
  ["Spiegelruh", "covers/spiegelruh.webp", "/spiegelruh/"],
];
export function Deck() {
  const [n, pick] = useState(1);
  const [title, , href] = frames[n];
  return (
    <div className="deck">
      <div className="sleeves">
        {frames.map(([t, src], i) => {
          const d = ((i - n + 7) % 5) - 2;
          return (
            <button
              key={t}
              aria-label={"Preview " + t}
              aria-pressed={i === n}
              data-cue="paper"
              onClick={() => pick(i === n ? (n + 1) % 5 : i)}
              style={{
                transform:
                  "translateX(" +
                  d * 51 +
                  "%) translateY(" +
                  Math.abs(d) * 6 +
                  "%) rotate(" +
                  d * 8 +
                  "deg)",
                zIndex: 5 - Math.abs(d),
              }}
            >
              <Image
                src={publicPath("/" + src)}
                alt=""
                width={280}
                height={200}
              />
            </button>
          );
        })}
      </div>
      <div className="sleeve-controls">
        <button
          aria-label="Previous cover"
          data-cue="back"
          onClick={() => pick((n + 4) % 5)}
        >
          <Arrow size={17} turn={225} />
        </button>
        <NativeLink href={href} aria-live="polite">
          {title} <Arrow size={14} />
        </NativeLink>
        <button
          aria-label="Next cover"
          data-cue="next"
          onClick={() => pick((n + 1) % 5)}
        >
          <Arrow size={17} turn={45} />
        </button>
      </div>
    </div>
  );
}
