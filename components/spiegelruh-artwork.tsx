"use client";

import { useState } from "react";
import { Spot } from "./spot";

const levels = [
  { id: "low", label: "Sanft", light: 0.22 },
  { id: "medium", label: "Mittel", light: 0.6 },
  { id: "high", label: "Hell", light: 1.15 },
] as const;

export function SpiegelruhArtwork() {
  const [level, setLevel] = useState<(typeof levels)[number]["id"]>("medium");

  const [tilt,turn]=useState(false);
  return (
    <div className="campaign-art campaign-art--spiegelruh" data-light={level} data-cue="glass" data-tilt={tilt} lang="de">
      <div>
        <strong>Dein Licht am Morgen.</strong>
        <p>Drei Lichtstufen für deinen Schminkplatz.</p>
        <fieldset className="spiegelruh-light-controls">
          <legend>Lichtstufe ausprobieren</legend>
          <div>
            {levels.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={level === id} onClick={() => setLevel(id)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset><button className="tilt" aria-pressed={tilt} onClick={()=>turn(!tilt)}>Spiegel kippen ↻</button>
        <noscript><style>{".spiegelruh-light-controls{display:none}"}</style></noscript>
      </div>
      <Spot shape="spiegelruh" light={levels.find(({ id }) => id === level)!.light} turn={tilt ? 0.1 : -0.5} act={tilt ? -0.16 : 0} sizes="(max-width: 860px) 90vw, 40vw" />
    </div>
  );
}
