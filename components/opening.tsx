import type { ReactNode } from "react";
import { publicPath } from "@/lib/paths";
import { Lettering } from "./flow";
import { Sheen } from "./sheen";

/** The first screen: the portrait, the signature and one sentence. The doors of the introduction open onto it. */
export function Opening({ kind, job, claim, proof, ways, band }: { kind?: string; /** Read out after the name. */ job?: string; claim: ReactNode; proof: string; ways: ReactNode; band: ReactNode }) {
  return (
    <section className="open" data-kind={kind}>
      <div className="open-photo">
        <picture>
          <source media="(max-width: 860px) and (min-height: 501px), (max-width: 860px) and (orientation: portrait)" type="image/avif" srcSet={publicPath("/photos/tux-fade-phone.avif")} width={860} height={1100} />
          <source type="image/avif" srcSet={publicPath("/photos/tux-fade.avif")} />
          <img
            className="figure"
            src={publicPath("/photos/tux-fade.webp")}
            alt="Daniel Christopher in a dinner jacket on a staircase with a ribbed gold wall"
            width={1400}
            height={1568}
            fetchPriority="high"
          />
        </picture>
        <Sheen />
      </div>
      <div className="open-words">
        <Lettering />
        <h1>
          <span className="visually-hidden">Daniel </span>Christopher
          {job && <span className="visually-hidden"> for {job}</span>}
        </h1>
        <p className="claim">{claim}</p>
        <p className="proof">{proof}</p>
        <div className="ways">{ways}</div>
      </div>
      {band}
    </section>
  );
}
