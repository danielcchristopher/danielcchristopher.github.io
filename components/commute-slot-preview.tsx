"use client";

import { useState } from "react";

const demoSlots = ["Thursday at 6 pm", "Saturday at 10 am"];

export function CommuteSlotPreview() {
  const [selection, setSelection] = useState("");

  return (
    <div>
      <h3>Choose a sample session</h3>
      <div className="first-commute-demo-slots">
        {demoSlots.map((slot) => (
          <button
            key={slot}
            type="button"
            aria-pressed={selection === slot}
            onClick={() => setSelection(slot)}
          >
            {slot}
          </button>
        ))}
      </div>
      <p role="status">{selection && `${selection} selected. This completes the demo.`}</p>
    </div>
  );
}
