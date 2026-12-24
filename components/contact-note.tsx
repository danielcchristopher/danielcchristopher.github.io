"use client";
import { useState } from "react";
import { Lettering } from "./flow";

export function ContactNote() {
  const [german, setGerman] = useState(false);
  return (
    <div
      className="post"
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--roll",
          ((e.clientX - box.left) / box.width - 0.5) * 13 + "deg",
        );
        e.currentTarget.style.setProperty(
          "--tip",
          (0.5 - (e.clientY - box.top) / box.height) * 12 + "deg",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--roll");
        e.currentTarget.style.removeProperty("--tip");
      }}
    >
      <div className="post-paper" key={String(german)}>
        <svg
          viewBox="0 0 170 110"
          className="postmark"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <g transform="rotate(9 114 48)">
            <rect
              x="78"
              y="9"
              width="76"
              height="88"
              strokeWidth="3"
              strokeDasharray="2 2"
            />
            <rect x="82" y="13" width="68" height="80" />
            <path d="M82 71h6V59h3l1-12 2 12h5V37l3-11 3 11v20h5V41h17v4h-3v25h5V56h7v9h7v6h7M82 76h68M101 41v14m13-7v20m3-20v20m3-20v20" />
            <text
              x="116"
              y="88"
              textAnchor="middle"
              fontSize="10"
              letterSpacing="4"
              fill="currentColor"
              stroke="none"
            >
              MCR
            </text>
          </g>
          <g transform="rotate(-14 70 66)">
            <circle cx="65" cy="65" r="32" />
            <circle cx="65" cy="65" r="28" />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                transform={`translate(0 ${i * 6})`}
                d="M3 58q13 5 26 0t26 0t26 0t26 0t26 0"
              />
            ))}
          </g>
        </svg>
        <div lang={german ? "de" : "en"} aria-live="polite">
          <strong>{german ? "Hallo," : "Hello,"}</strong>
          <p>
            {german
              ? "Ich kann sofort anfangen, ob vor Ort in Manchester, hybrid oder remote. Sag mir, was du brauchst: eine Kampagne, eine Website, deutsche Texte oder Antworten aus deinen Daten."
              : "I can start straight away, in Manchester, hybrid or remote. Tell me what you need: a campaign, a website, German copy or a straight answer from your data."}
          </p>
          <span className="visually-hidden">Daniel</span>
          <Lettering />
        </div>
      </div>
      <div
        className="post-language"
        role="group"
        aria-label="Postcard language"
      >
        <button
          type="button"
          lang="en"
          aria-pressed={!german}
          onClick={() => setGerman(false)}
          data-cue="paper"
        >
          English
        </button>
        <button
          type="button"
          lang="de"
          aria-pressed={german}
          onClick={() => setGerman(true)}
          data-cue="paper"
        >
          Deutsch
        </button>
      </div>
    </div>
  );
}
