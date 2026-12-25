"use client";
import { useRef, useState } from "react";
import { publicPath } from "@/lib/paths";
const chapters = [
  {
    year: "2004",
    place: ["Germany", "Deutschland"],
    story: [
      "I grew up speaking German. I used it to write the script and email for Spiegelruh. I keep it fresh too: in September 2026 my Duolingo streak stood at more than 600 days.",
      "Ich bin mit Deutsch als Muttersprache aufgewachsen. Für Spiegelruh habe ich das Drehbuch und die Mail auf Deutsch geschrieben. Und ich bleibe dran: Im September 2026 lag meine Serie auf Duolingo bei über 600 Tagen.",
    ],
    link: ["Read the campaign", "Zur Kampagne"],
    href: "/spiegelruh/",
  },
  {
    year: "2017",
    place: ["Manchester", "Manchester"],
    story: [
      "I moved to Manchester in Year 8. I went to St Peter’s RC High School, then spent two years at Xaverian College.",
      "2017 bin ich nach Manchester gezogen und dort in Year 8 eingestiegen. Nach der St Peter’s RC High School war ich zwei Jahre am Xaverian College.",
    ],
    link: ["See my degrees", "Zu meinen Abschlüssen"],
    href: "#education",
  },
  {
    year: "2022",
    place: ["Birmingham", "Birmingham"],
    story: [
      "At Birmingham City University, my team used a tower of wooden blocks to explain a Mailchimp campaign idea.",
      "An der Birmingham City University haben wir unsere Kampagnenidee für Mailchimp mit einem Turm aus Holzklötzen erklärt.",
    ],
    link: ["Explore the team project", "Zum Teamprojekt"],
    href: "/bcu/#mailchimp",
  },
  {
    year: "2025",
    place: ["Manchester", "Manchester"],
    story: [
      "For my master’s dissertation I analysed survey responses from 139 UK shoppers about trust and personalisation.",
      "Für meine Masterarbeit habe ich 139 Antworten zu Vertrauen und Personalisierung beim Onlineshopping in Großbritannien ausgewertet.",
    ],
    link: ["Read the research", "Zur Studie"],
    href: "/dissertation/",
  },
];
/** Four white step edges, measured in the 1333 by 1520 photograph: both ends of the upper line, the lower right corner, and how far above it a press still counts. */
const edges = [
  [652, 1221, 840, 1127, 858, 1152, 2],
  [470, 1412, 940, 1165, 965, 1195, 1],
  [600, 1487, 1073, 1205, 1105, 1240, 1],
  [920, 1510, 1283, 1270, 1322, 1315, 1],
];
/** Lays a button along an edge. Lengths are hundredths of the photograph's width, so it fits at every size. */
function along([x1, y1, x2, y2, x3, y3, above]: number[]) {
  const length = Math.hypot(x2 - x1, y2 - y1),
    [dx, dy] = [x3 - x2, y3 - y2],
    depth = Math.hypot(dx, dy),
    size = (n: number) => (n / 13.33).toFixed(3) + "cqw";
  return {
    right: ((1333 - x2 + above * dx) / 13.33).toFixed(3) + "%",
    top: ((y2 - above * dy) / 15.2).toFixed(3) + "%",
    width: size(length),
    height: size(depth * (1 + above)),
    paddingTop: size(depth * above),
    fontSize: `max(12px, ${size(Math.min(depth, 47) * 0.76)})`,
    transform: `matrix(${[(x2 - x1) / length, (y2 - y1) / length, dx / depth, dy / depth].map((n) => n.toFixed(4)).join()},0,0)`,
  };
}
export function Chapters() {
  const [step, go] = useState(0),
    [de, translate] = useState(false),
    said = Number(de),
    told = useRef<HTMLDivElement>(null);
  // on a phone the story can still be below the screen when a step is pressed
  const tell = (i: number) => {
    go(i);
    requestAnimationFrame(() => told.current?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <section className="climb" id="journey" lang={de ? "de" : "en"} aria-labelledby="climb-title">
      <div className="climb-head">
        <h2 id="climb-title">{de ? "Mein Weg" : "My journey"}</h2>
        <button
          type="button"
          className="act"
          lang={de ? "en" : "de"}
          data-cue="glass"
          onClick={() => translate(!de)}
        >
          {de ? "Read in English" : "Auf Deutsch lesen"}
        </button>
      </div>
      <div className="climb-photo">
        <picture>
          <source type="image/avif" srcSet={publicPath("/photos/steps.avif")} />
          <img
            src={publicPath("/photos/steps.webp")}
            alt={de ? "Daniel Christopher steht auf einer Treppe und schaut die Stufen hinunter" : "Daniel Christopher standing on a staircase, looking down the steps"}
            width={1333}
            height={1520}
            loading="lazy"
          />
        </picture>
        <div role="group" aria-label={de ? "Kapitel" : "Chapters"} data-cue="shift">
          {chapters.map((c, i) => (
            <button key={c.year} type="button" style={along(edges[i])} aria-pressed={i === step} onClick={() => tell(i)}>
              <span>
                <b>{c.year}</b> <i>{c.place[said]}</i>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="climb-story" aria-live="polite" ref={told}>
        {chapters.map(({ year, place, story, link, href }, i) => (
          <div key={year} hidden={i !== step}>
            <p className="climb-year" aria-hidden="true">
              {year}
            </p>
            <h3>
              {place[said]}
              <span className="visually-hidden">, {year}</span>
            </h3>
            <p>{story[said]}</p>
            <a className="read" href={href.startsWith("#") ? href : publicPath(href)}>
              {link[said]}
            </a>
          </div>
        ))}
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
