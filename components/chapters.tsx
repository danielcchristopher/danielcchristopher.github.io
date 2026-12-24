"use client";
import Image from "next/image";
import { publicPath } from "@/lib/paths";
import { useState } from "react";
const chapters = [
  [
    "Germany",
    "Deutschland",
    "I grew up speaking German. I used it to write the script and email for Spiegelruh.",
    "Ich bin mit Deutsch als Muttersprache aufgewachsen. Für Spiegelruh habe ich das Drehbuch und die Mail auf Deutsch geschrieben.",
    "/spiegelruh/",
  ],
  [
    "Manchester",
    "Manchester",
    "I moved to Manchester in Year 8. I went to St Peter’s, then Xaverian College.",
    "In der achten Klasse bin ich nach Manchester gezogen. Nach St Peter’s ging ich ans Xaverian College.",
    "#journey",
  ],
  [
    "Birmingham",
    "Birmingham",
    "At Birmingham City University, my team used a tower of wooden blocks to explain a Mailchimp campaign idea.",
    "An der Birmingham City University haben wir unsere Kampagnenidee für Mailchimp mit einem Turm aus Holzklötzen erklärt.",
    "/bcu/#mailchimp",
  ],
  [
    "Manchester",
    "Manchester",
    "For my master’s dissertation I analysed survey responses from 139 UK shoppers about trust and personalisation.",
    "Für meine Masterarbeit habe ich 139 Antworten zu Vertrauen und Personalisierung beim Onlineshopping in Großbritannien ausgewertet.",
    "/dissertation/",
  ],
];
function ChapterArt({ step }: { step: number }) {
  if (step === 1)
    return (
      <svg
        className="skyline"
        viewBox="0 0 400 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <circle
          cx="249"
          cy="96"
          r="64"
          fill="#eac68b"
          fillOpacity=".1"
          strokeWidth=".7"
        />
        <path
          pathLength="1"
          d="M0 167H26V114H43V100H54V151H74V85H82L85 72L88 85H99V132H116V60H121V42H184V63H178V154H190V107H212V84H237V141H266V107L283 88V107H306V61L332 44V157H357V116H377V168H400M117 64H180M125 72V154M133 72V155M141 72V156M149 72V153M157 72V155M165 72V151M313 67V151M320 61V150M327 55V148"
        />
        <path
          pathLength="1"
          fill="#151722"
          d="M0 151H400V192H382A46 34 0 0 0 290 192H270A64 34 0 0 0 142 192H122A46 34 0 0 0 30 192H0ZM0 145H400"
        />
        <path
          pathLength="1"
          d="M0 199H400M44 207H91M144 212H257M201 219H242M310 205H366M21 220H68"
        />
      </svg>
    );
  if (step === 3)
    return (
      <svg className="responses" viewBox="0 0 400 240">
        {Array.from({ length: 139 }, (_, i) => (
          <circle
            key={i}
            cx={32 + (i % 16) * 22.4}
            cy={31 + Math.floor(i / 16) * 22.4}
            r="5.8"
            fill="currentColor"
            style={{ animationDelay: i * 5 + "ms" }}
          />
        ))}
      </svg>
    );
  return (
    <Image
      width={760}
      height={430}
      alt=""
      src={publicPath(
        step === 0 ? "/covers/spiegelruh760.webp" : "/covers/mailchimp.webp",
      )}
    />
  );
}
export function Chapters() {
  const [step, go] = useState(0),
    [de, translate] = useState(false);
  return (
    <section className="chapters" data-project={["spiegelruh", "murmuration", "mailchimp", "trust"][step]} lang={de ? "de" : "en"}>
      <div className="chapter-bar">
        <h2>{de ? "Mein Weg" : "My journey"}</h2>
        <button
          lang={de ? "en" : "de"}
          data-cue="glass"
          onClick={() => translate(!de)}
        >
          {de ? "Read in English" : "Auf Deutsch lesen"}
        </button>
      </div>
      <div
        className="stops"
        data-cue="shift"
        role="group"
        aria-label={de ? "Kapitel" : "Chapters"}
      >
        <i style={{ scale: step / 3 + " 1" }} />
        {["2004", "2017", "2022", "2025"].map((year, i) => (
          <button key={i} onClick={() => go(i)} aria-pressed={i === step}>
            {year}
          </button>
        ))}
      </div>
      <div className="chapter-leaf" aria-live="polite">
        <div className="chapter-art" key={step} aria-hidden="true">
          <ChapterArt step={step} />
        </div>
        <div className="chapter-story">
          <svg
            key={step}
            className="journey-icon"
            viewBox="0 0 124 67"
            aria-hidden="true"
          >
            <path
              pathLength="1"
              d={
                [
                  "M4 52H119M8 43V13Q34 7 59 18Q86 7 112 13V43Q85 39 59 48Q35 39 8 43M59 18V48M18 20L45 24M18 27L45 30M73 25L102 20M73 31L102 26",
                  "M3 54H118M14 54V29H27V54M32 54V18L44 10V54M49 54V31H63V54M69 54V10L84 4V54M89 54V27L103 17V54M6 61H115",
                  "M4 50H119M11 50V18H113V50M18 50V37A17 17 0 0 1 52 37V50M68 50V37A17 17 0 0 1 102 37V50M7 56H39M49 56H82M89 56H118M26 62H94",
                  "M3 25L62 4L120 25L62 47Z M22 32V47Q61 68 102 47V32M62 25H112V48M108 56L112 48L116 56Z",
                ][step]
              }
            />
          </svg>
          <h3 key={step + String(de)}>{chapters[step][Number(de)]}</h3>
          <p>{chapters[step][2 + Number(de)]} </p>
          <a href={publicPath(chapters[step][4])}>
            {
              (de
                ? [
                    "Zur Kampagne",
                    "Zum Werdegang",
                    "Zum Teamprojekt",
                    "Zur Studie",
                  ]
                : [
                    "Read the campaign",
                    "See my background",
                    "Explore the team project",
                    "Read the research",
                  ])[step]
            }
          </a>
        </div>
      </div>
    </section>
  );
}
export function Repair() {
  const [fixed, join] = useState(false);
  return (
    <button
      type="button"
      data-cue="confirm"
      className="repair"
      aria-pressed={fixed}
      onClick={() => join(!fixed)}
    >
      <svg
        viewBox="0 0 160 84"
        fill="none"
        stroke="currentColor"
        strokeWidth="13"
        aria-hidden="true"
      >
        <path d="M79 41C69 54 61 64 45 64H29L39 16H52C69 16 76 36 81 42" />
        <path d="M131 18C105 5 91 22 78 41M80 40C94 61 106 70 127 59" />
      </svg>
      {fixed ? "Connected. Separate again" : "Join the letters"}
    </button>
  );
}
