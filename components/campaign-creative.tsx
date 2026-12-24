import Image from "next/image";
import { publicPath } from "@/lib/paths";

const commuteAds = {
  first_ride: {
    headline: "Ride to work for the first time.",
    line: "Plan your first commute with Gable.",
  },
  questions: {
    headline: "Route. Lock. Work bag.",
    line: "Bring your questions to a beginner workshop.",
  },
} as const;

export function GablePhoto({ decorative = false, eager = false }: { decorative?: boolean; eager?: boolean }) {
  return (
    <picture>
      <source
        srcSet={`${publicPath("/editions/commute680.webp")} 680w, ${publicPath("/editions/commute1440.webp")} 1440w`}
        sizes={decorative ? "(max-width: 860px) 62vw, 24vw" : "100vw"}
      />
      <Image
        src={publicPath("/editions/commute1440.webp")}
        alt={decorative ? "" : "A cyclist in a chartreuse jacket riding past a brick warehouse"}
        width={1440}
        height={960}
        loading={eager ? "eager" : "lazy"}
      />
    </picture>
  );
}

export function FirstCommuteArtwork({ variant }: { variant: keyof typeof commuteAds }) {
  const ad = commuteAds[variant];

  return (
    <div className={`campaign-art campaign-art--first-commute campaign-art--${variant}`}>
      {variant === "first_ride" && <GablePhoto decorative />}
      <div className="campaign-art-copy">
        <span>Gable Cycle Studio</span>
        <strong>{ad.headline}</strong>
        <p>{ad.line}</p>
      </div>
    </div>
  );
}

export function BakeryArtwork() {
  return (
    <div className="campaign-art campaign-art--bakery">
      <Image
        src={publicPath("/editions/loaf680.webp")}
        alt="Country loaf in a checked paper bag"
        width={800}
        height={800}
        sizes="(max-width: 700px) 100vw, 50vw"
      />
      <div>
        <span>Cotton &amp; Crumb · New Islington</span>
        <strong>Saturday starts with sourdough.</strong>
      </div>
    </div>
  );
}
