import Image from "next/image";
import { EvidenceFrame } from "@/components/evidence-frame";
import { GablePhoto } from "@/components/campaign-creative";
import { publicPath } from "@/lib/paths";

const photos = {
  murmuration: {
    src: "/covers/murmuration.webp",
    alt: "The redesigned Murmuration home page with starlings over Brighton’s West Pier and a list of membership applications",
  },
  spiegelruh: {
    src: "/covers/spiegelruh.webp",
    alt: "Concept image of a plum oval vanity mirror with a lit rim",
  },
  bakery: {
    src: "/editions/loaf1440.webp",
    alt: "A crusty loaf in an ivory bakery bag with orange checks",
    width: 1440,
    height: 960,
  },
  campaign: {
    src: "/covers/mailchimp.webp",
    alt: "A precarious stack of blue and yellow wooden blocks",
  },
  nature: {
    src: "/editions/nature.svg",
    alt: "Bird silhouettes in a crossing formation",
  },
  research: {
    src: "/editions/research.svg",
    alt: "Flames drawn on three illustrated plates",
  },
  peaky: {
    src: "/editions/peaky.svg",
    alt: "Canal arches and their reflections",
  },
  route: {
    src: "/covers/route-map.webp",
    alt: "Route & Margin application map with numbered stops on the reserve vehicle route",
    width: 622,
    height: 458,
  },
} satisfies Record<
  string,
  { src: string; alt: string; width?: number; height?: number }
>;

export function ProjectPhotoCover({
  kind,
  priority = false,
}: {
  kind: keyof typeof photos | "first-commute";
  priority?: boolean;
}) {
  if (kind === "first-commute") {
    return (
      <EvidenceFrame variant="photo">
        <div className="project-photo project-photo--first-commute">
          <GablePhoto eager={priority} />
        </div>
      </EvidenceFrame>
    );
  }

  const photo = photos[kind];
  return (
    <EvidenceFrame variant="photo">
      <div className={`project-photo project-photo--${kind}`}>
        <picture>
          {kind === "bakery" && (
            <source
              media="(max-width: 680px)"
              srcSet={publicPath("/editions/loaf680.webp")}
            />
          )}
          <Image
            src={publicPath(photo.src)}
            alt={photo.alt}
            width={"width" in photo ? photo.width : 1200}
            height={"height" in photo ? photo.height : 675}
            sizes="(max-width: 760px) 90vw, 50vw"
            loading={priority ? "eager" : "lazy"}
          />
        </picture>
      </div>
    </EvidenceFrame>
  );
}
