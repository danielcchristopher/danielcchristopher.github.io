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
      <source media="(max-width: 600px)" srcSet={publicPath("/campaigns/gable-commute-small.webp")} />
      <Image
        src={publicPath("/campaigns/gable-commute.webp")}
        alt={decorative ? "" : "A cyclist in a green jacket riding along a city street"}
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

export function SpiegelruhArtwork({ landing = false }: { landing?: boolean }) {
  return (
    <div className="campaign-art campaign-art--spiegelruh" lang="de">
      <div>
        <span>Spiegelruh · Lichtspiegel</span>
        <strong>Dein Licht am Morgen.</strong>
        <p>Drei Lichtstufen für deinen Schminkplatz.</p>
        {landing && <span className="spiegelruh-cta">Lichtspiegel ansehen</span>}
      </div>
      <div className="spiegelruh-mirror" aria-hidden="true">
        <i />
      </div>
    </div>
  );
}

export function BakeryArtwork() {
  return (
    <div className="campaign-art campaign-art--bakery">
      <Image
        src={publicPath("/bakery/images/country-loaf-800.webp")}
        alt="Floured sourdough loaf"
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
