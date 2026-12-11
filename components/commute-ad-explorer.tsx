"use client";

import { useState } from "react";
import { FirstCommuteArtwork, GablePhoto } from "@/components/campaign-creative";
import { EvidenceFrame } from "@/components/evidence-frame";
import { NativeLink } from "@/components/native-link";
import { firstCommuteAdLink, socialAds } from "@/lib/first-commute";

type Preview = "cover" | (typeof socialAds)[number]["id"];

function PreviewArtwork({ preview }: { preview: Preview }) {
  if (preview === "cover") {
    return <div className="project-photo project-photo--first-commute"><GablePhoto /></div>;
  }

  return (
    <div className={`campaign-social-artwork campaign-social-artwork--${preview}`}>
      <FirstCommuteArtwork variant={preview} />
    </div>
  );
}

export function CommuteAdExplorer() {
  const [{ selected, previous }, setSelection] = useState<{ selected: Preview; previous: Preview | null }>({
    selected: "cover",
    previous: null,
  });
  const ad = socialAds.find(({ id }) => id === selected);

  function select(next: Preview) {
    setSelection(current => next === current.selected ? current : { selected: next, previous: current.selected });
  }

  return (
    <div className="artwork-explorer commute-explorer">
      <div className="project-filters artwork-options" role="group" aria-label="Compare the First Commute ads">
        <button type="button" aria-controls="commute-preview" aria-pressed={selected === "cover"} onClick={() => select("cover")}>
          Campaign cover
        </button>
        {socialAds.map(({ id, format }) => (
          <button type="button" key={id} aria-controls="commute-preview" aria-pressed={selected === id} onClick={() => select(id)}>
            {format}
          </button>
        ))}
      </div>
      <div id="commute-preview">
        <EvidenceFrame
          caption={ad?.format ?? "First Commute campaign"}
          detail={ad ? "Campaign creative" : "Photo by Matheus Bertelli"}
          variant="creative"
        >
          <div className="commute-preview-stage">
            {previous && <div className="commute-preview-image commute-preview-previous" key={`previous-${previous}`} data-preview={previous} aria-hidden="true">
              <PreviewArtwork preview={previous} />
            </div>}
            <div className="commute-preview-image" key={selected} data-preview={selected} data-changed={previous !== null || undefined}>
              <PreviewArtwork preview={selected} />
            </div>
          </div>
        </EvidenceFrame>
        <div className="commute-preview-action">
          <NativeLink className="portfolio-text-link" href={ad ? firstCommuteAdLink(ad.id) : "/first-commute/#social-ads"}>
            {ad?.cta ?? "See both ads in the case study"} <span aria-hidden="true">↗</span>
          </NativeLink>
        </div>
      </div>
    </div>
  );
}
