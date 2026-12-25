"use client";
import { useState } from "react";

import { publicPath } from "@/lib/paths";

const bakes = [
  ["Cardamom bun", "cardamom-bun"],
  ["Brown butter cookie", "brown-butter-cookie"],
  ["Morning bun", "morning-bun"],
];
export function Parcel() {
  const [packed, pack] = useState(false);
  const [bake, select] = useState(0);
  return (
    <section
      className="shell parcel"
      data-cue="paper"
      data-packed={packed}
      aria-labelledby="box-title"
    >
      <div className="parcel-desk" aria-hidden="true">
        <div className="carton">
          <div className="tray">
            {[0, 1].map((i) => (
              <i
                key={i + bake * 2}
                style={{
                  backgroundImage:
                    "url(" + publicPath("/editions/pastry.webp") + ")",
                  backgroundPosition: bake * 50 + "% center",
                }}
              />
            ))}
          </div>
          <div className="wall" />
          <div className="wall side" />
          <div className="lid">
            <div className="lid-face">
              Cotton &amp; Crumb<small>New Islington · Manchester</small>
            </div>
            <div className="liner" />
          </div>
          <div className="sticker">
            {bake === 1 ? "Cookie" : bake === 2 ? "Morning" : "Cardamom"}
            <br />
            {bake === 1 ? "pair" : "buns"}
          </div>
        </div>
      </div>
      <div>
        <p className="portfolio-eyebrow">Cotton &amp; Crumb</p>
        <h2 id="box-title">A box for two</h2>
        <p>
          Pick a pair, then fold the lid to see the print and seal. To try an
          order, open the preorder demo.
        </p>
        <div
          className="bake-types switch"
          role="group"
          aria-label="Choose a pair of bakes"
        >
          {bakes.map(([label], i) => (
            <button
              key={label}
              aria-pressed={i === bake}
              onClick={() => {
                pack(false);
                select(i);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="seal" onClick={() => pack(!packed)}>
          {packed ? "Open the box" : "Seal the box"}
        </button>
        <span role="status" className="visually-hidden">
          {bakes[bake][0]} pair, box {packed ? "sealed" : "open"}
        </span>
      </div>
    </section>
  );
}
