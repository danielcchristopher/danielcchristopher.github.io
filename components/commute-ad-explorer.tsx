"use client";

import { useState } from "react";
import { FirstCommuteArtwork } from "@/components/campaign-creative";
import { ProjectPhotoCover } from "@/components/project-photo-cover";
import { EvidenceFrame } from "@/components/evidence-frame";
import { NativeLink } from "@/components/native-link";
import { firstCommuteAdLink, socialAds } from "@/lib/first-commute";

export function CommuteAdExplorer() {
  const [selected, setSelected] = useState<number | null>(null);
  const ad = selected === null ? null : socialAds[selected];

  return (
    <div className="artwork-explorer">
      <div className="project-filters artwork-options" role="group" aria-label="Compare the First Commute ads">
        <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)}>Campaign cover</button>
        {socialAds.map(({ id, format }, index) => (
          <button type="button" key={id} aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {format}
          </button>
        ))}
      </div>
      {ad ? <>
      <EvidenceFrame caption={ad.format} detail="First Commute campaign creative" variant="creative">
        <FirstCommuteArtwork variant={ad.id} />
      </EvidenceFrame>
      <NativeLink className="portfolio-text-link" href={firstCommuteAdLink(ad.id)}>
        {ad.cta} <span aria-hidden="true">↗</span>
      </NativeLink>
      </> : <ProjectPhotoCover kind="first-commute" />}
    </div>
  );
}
