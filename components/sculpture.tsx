"use client";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./mark";

export function Sculpture() {
  const [metal, choose] = useState("gold");
  const host = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = host.current!;
    let disposed = false,
      finish = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./weave")
        .then(({ weave }) => {
          if (!disposed) finish = weave(root);
        })
        .catch(() => {
          root.dataset.mode = "flat";
        });
    });
    observer.observe(root);
    return () => {
      disposed = true;
      observer.disconnect();
      finish();
    };
  }, []);
  return (
    <>
      <button
        data-metal={metal}
        className="sculpt"
        data-cue="turn"
        type="button"
        aria-label="Turn the DC monogram"
        ref={host}
        onClick={(e) => e.currentTarget.toggleAttribute("data-reverse")}
      >
        <Mark />
        <canvas aria-hidden="true" />
        <span>Turn the monogram ↻</span>
      </button>
      <div
        role="group"
        aria-label="Monogram finish"
        className="finish"
        data-cue="glass"
      >
        {["Gold", "Blue", "Silver"].map((f) => (
          <button
            key={f}
            onClick={() => choose(f.toLowerCase())}
            aria-pressed={metal === f.toLowerCase()}
          >
            {f}
          </button>
        ))}
      </div>
    </>
  );
}
