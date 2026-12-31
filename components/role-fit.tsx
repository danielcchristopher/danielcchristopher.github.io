"use client";
import { useState } from "react";
import { NativeLink } from "@/components/native-link";
import { jobs } from "@/lib/jobs";

export function RoleFit() {
  const [chosen, setChosen] = useState(jobs[0].kind);
  const { kind, question, skills, proofs } = jobs.find((k) => k.kind === chosen)!;
  return (
    <section className="fit" id="role-fit" aria-labelledby="role-fit-title">
      <h3 id="role-fit-title">Projects by kind of work</h3>
      <div className="band" role="group" aria-labelledby="role-fit-title">
        {jobs.map((w) => (
          <button key={w.kind} type="button" data-kind={w.kind} aria-pressed={w.kind === chosen} onClick={() => setChosen(w.kind)}>
            {w.label}
          </button>
        ))}
      </div>
      <div className="fit-room" data-kind={kind} aria-live="polite">
        <h4>{question}</h4>
        <p>{skills}</p>
        <ul>
          {proofs.map(({ name, detail, whose, href }) => (
            <li key={name}>
              <NativeLink href={href}>{name}</NativeLink>
              <span>{detail}</span>
              <small>{whose}</small>
            </li>
          ))}
        </ul>
        <NativeLink href={`/for/${kind}`} className="read">
          The page for this kind of job
        </NativeLink>
      </div>
    </section>
  );
}
