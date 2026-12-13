import { PrintCover, isPrint } from "./print-cover";
import Image from "next/image";
import { EvidenceFrame } from "@/components/evidence-frame";
import { OlistDeliveryArtwork } from "@/components/olist-delivery-artwork";
import { ProjectPhotoCover } from "@/components/project-photo-cover";
import { ProjectDataCover } from "@/components/project-data-cover";
import type { ProjectVisualKind } from "@/lib/portfolio-projects";
import { publicPath } from "@/lib/paths";

const originals: Partial<
  Record<
    ProjectVisualKind,
    { src: string; alt: string; label: string; note: string; screen?: boolean }
  >
> = {
  web: {
    src: "/previews/portfolio-home.png",
    alt: "The working portfolio home page with the Route and Margin map preview and direct project navigation",
    label: "Working website",
    note: "Home page · independent digital build",
    screen: true,
  },
};

export function ProjectVisual({
  kind,
  priority = false,
  compact = false,
  interactive = false,
}: {
  kind: ProjectVisualKind;
  priority?: boolean;
  compact?: boolean;
  interactive?: boolean;
}) {
  if (compact && isPrint(kind)) return <PrintCover kind={kind} />;
  if (kind === "olist") {
    return (
      <EvidenceFrame caption="Delivery timing" detail={compact ? undefined : "Original aggregate data · descriptive comparison"} variant="data">
        <OlistDeliveryArtwork interactive={interactive} />
      </EvidenceFrame>
    );
  }
  if (kind === "first-commute" || kind === "spiegelruh" || kind === "bakery" || kind === "campaign" ||
      kind === "nature" || kind === "research" || kind === "peaky" || kind === "route" || kind === "murmuration") {
    return <ProjectPhotoCover kind={kind} priority={priority} />;
  }
  if (kind === "trust" || kind === "churn" || kind === "data" || kind === "planner" ||
      kind === "decision" || kind === "powerbi" || kind === "service") {
    return <ProjectDataCover kind={kind} />;
  }
  const original = originals[kind];
  if (original)
    return (
      <EvidenceFrame
        caption={original.label}
        detail={compact ? undefined : original.note}
        variant={original.screen ? "screen" : "original"}
      >
        <div className="evidence-media">
          <Image
            src={publicPath(original.src)}
            alt={original.alt}
            width={1280}
            height={720}
            sizes="(max-width: 700px) 100vw, 50vw"
            priority={priority}
          />
        </div>
      </EvidenceFrame>
    );
  if (kind === "loans")
    return (
      <EvidenceFrame caption="Reported SPSS results" detail="The ratio contains loan size and income. Interpret with care.">
        <div
          className="evidence-media evidence-plot"
          role="img"
          aria-label="Reported standardised coefficients: loan amount positive .767 and income negative .488. The outcome is a loan to income ratio."
        >
          <p>Two reported model coefficients</p>
          <svg viewBox="0 0 560 245" aria-hidden="true">
            <path d="M280 35v155" stroke="currentColor" opacity=".3" />
            <text x="24" y="70">
              Loan amount
            </text>
            <rect
              x="280"
              y="48"
              width={0.767 * 170}
              height="28"
              rx="4"
              className="evidence-positive"
            />
            <text x="532" y="70" textAnchor="end">
              +.767
            </text>
            <text x="24" y="145">
              Income
            </text>
            <rect
              x={280 - 0.488 * 170}
              y="123"
              width={0.488 * 170}
              height="28"
              rx="4"
              className="evidence-negative"
            />
            <text x="532" y="145" textAnchor="end">
              −.488
            </text>
            <text x="110" y="220" textAnchor="middle">
              −1
            </text>
            <text x="280" y="220" textAnchor="middle">
              0
            </text>
            <text x="450" y="220" textAnchor="middle">
              +1
            </text>
          </svg>
        </div>
      </EvidenceFrame>
    );
  return null;
}
