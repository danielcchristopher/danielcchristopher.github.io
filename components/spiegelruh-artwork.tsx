"use client";

import { useState } from "react";

const levels = [
  { id: "low", label: "Sanft" },
  { id: "medium", label: "Mittel" },
  { id: "high", label: "Hell" },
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
      <div className="spiegelruh-mirror" aria-hidden="true"><i /></div>
    </div>
  );
}
