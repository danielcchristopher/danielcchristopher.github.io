"use client";
import { useState } from "react";
import { NativeLink } from "@/components/native-link";

// The same eight kinds of work as the band on the first screen, each with a question it answers and where to look.
const work = [
  {
    kind: "campaigns",
    label: "Campaigns",
    question: "How could a game of Jenga explain Mailchimp?",
    skills: "Audience research, campaign planning, and writing in English and German.",
    evidence: [
      ["First Commute", "Two ads, one booking page and a plan to compare them", "Own project, fictional studio", "/first-commute"],
      ["Mailchimp campaign concept", "Audience research, customer journeys and creative planning", "Team coursework", "/bcu#mailchimp"],
    ],
  },
  {
    kind: "websites",
    label: "Websites",
    question: "Can one website serve staff and members?",
    skills: "Page structure, copy, and working demos you can click through.",
    evidence: [
      ["Murmuration, reimagined", "Separate paths for credit unions and their members", "Independent redesign, unaffiliated", "/murmuration-redesign"],
      ["Cotton & Crumb", "Social post, welcome email and preorder journey", "Own project, fictional bakery", "/cotton-and-crumb"],
    ],
  },
  {
    kind: "apps",
    label: "Apps",
    question: "What happens to the plan when a quote changes?",
    skills: "Problem framing, scenario modelling and working prototypes.",
    evidence: [
      ["Route & Margin", "The better delivery plan changes with the quote", "Independent simulation", "/projects/route-and-margin"],
      ["Mobile Route Planner", "Changes the order of a day of visits, with made up stops", "Independent prototype", "/projects/mobile-route-planner"],
    ],
  },
  {
    kind: "research",
    label: "Research",
    question: "What links personalisation, trust and loyalty?",
    skills: "Survey design, observation, regression and mediation analysis.",
    evidence: [
      ["Personalisation, trust & loyalty", "Survey of 139 UK online shoppers", "Individual dissertation", "/dissertation"],
      ["Nando’s customer research", "Observation, surveys and secondary research", "Team coursework", "/bcu#nandos"],
    ],
  },
  {
    kind: "data",
    label: "Data",
    question: "How did three models compare on gym membership churn?",
    skills: "Data auditing, SQL, SPSS, SAS, Python and Power BI.",
    evidence: [
      ["Gym membership churn", "Three classifiers compared on 4,000 records", "Individual work", "/churn"],
      ["Loan affordability", "44,986 loan records, multiple regression (R² .617)", "Four person team", "/credit-risk"],
      ["Decision modelling", "Dashboard, 60 to 70% margin scenarios and optimisation", "Four person team", "/decisions"],
    ],
  },
  {
    kind: "german",
    label: "German",
    question: "How do you launch a mirror that does not exist?",
    skills: "German is my first language. I wrote the pitch and the video script in it.",
    evidence: [["Spiegelruh", "A creator campaign, pitched and scripted in German", "Own project, fictional brand", "/spiegelruh"]],
  },
  {
    kind: "shifts",
    label: "Shift work",
    question: "How does the next shift know what happened?",
    skills: "Access control, CCTV, reports, daily logs and looking after guests.",
    evidence: [
      ["Security Officer", "Constant Security Services, October 2025 to now", "SIA licensed", "/profile#experience"],
      ["Hospitality Host", "Matchday suites at Old Trafford", "Manchester United", "/profile#experience"],
    ],
  },
  {
    kind: "camera",
    label: "On camera",
    question: "What do seven years in the gym look like?",
    skills: "Training clips, and skits.",
    evidence: [["The gym", "Clips from training, and from a skit on set", "My own", "/profile#training"]],
  },
];

export function RoleFit() {
  const [chosen, setChosen] = useState(work[0].kind);
  const { kind, question, skills, evidence } = work.find((w) => w.kind === chosen)!;
  return (
    <section className="fit" id="role-fit" aria-labelledby="role-fit-title">
      <h3 id="role-fit-title">Projects by kind of work</h3>
      <div className="band" role="group" aria-labelledby="role-fit-title">
        {work.map((w) => (
          <button key={w.kind} type="button" data-kind={w.kind} aria-pressed={w.kind === chosen} onClick={() => setChosen(w.kind)}>
            {w.label}
          </button>
        ))}
      </div>
      <div className="fit-room" data-kind={kind} aria-live="polite">
        <h4>{question}</h4>
        <p>{skills}</p>
        <ul>
          {evidence.map(([name, detail, whose, href]) => (
            <li key={name}>
              <NativeLink href={href}>{name}</NativeLink>
              <span>{detail}</span>
              <small>{whose}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
