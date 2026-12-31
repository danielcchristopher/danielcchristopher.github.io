"use client";
import type { SyntheticEvent } from "react";
import { portfolioProjects, range } from "@/lib/portfolio-projects";
import { NativeLink } from "./native-link";
import { Spot } from "./spot";

// The key under the pointer or the focus comes forward and turns once.
function choose({ currentTarget, target, type }: SyntheticEvent<HTMLElement>) {
  const { dataset } = currentTarget.querySelector<HTMLElement>(".spot")!,
    item = /over|focus/.test(type) && (target as Element).closest("li");
  dataset.act = item ? "1" : "0";
  if (item) dataset.pick = String([...item.parentElement!.children].indexOf(item));
}

/** Eight keys on one rail, drawn in two halves so that a phone can put them under each other. */
export function KeyRack() {
  return (
    <section className="key-rack" id="keys" aria-labelledby="keys-title">
      <header>
        <h2 id="keys-title">Hiring? Take the key for your job.</h2>
        <p>It opens my work from your side, and there is a quick game behind every one.</p>
        <NativeLink href="/work" className="read">
          See all {portfolioProjects.length} projects
        </NativeLink>
      </header>
      {[0, 4].map((first) => (
        <div className="rack" key={first} onPointerOver={choose} onPointerLeave={choose} onFocus={choose} onBlur={choose}>
          <Spot shape={first ? "keys-b" : "keys-a"} span={[10.4, 4.8]} turn={0} pick={0} roll sizes="(max-width: 860px) 100vw, 50vw" />
          <ul>
            {range.slice(first, first + 4).map(({ kind, name }) => (
              <li key={kind} data-kind={kind}>
                <NativeLink href={`/for/${kind}`}>{name}</NativeLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
