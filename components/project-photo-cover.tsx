import Image from "next/image";
import { EvidenceFrame } from "@/components/evidence-frame";
import { GablePhoto } from "@/components/campaign-creative";
import { publicPath } from "@/lib/paths";

const photos = {
  murmuration: {
    src: "/covers/murmuration.webp",
    alt: "The redesigned Murmuration home page with starlings over Brighton’s West Pier and a list of membership applications",
    caption: "Murmuration redesign concept · home page",
  },
  spiegelruh: {
    src: "/covers/spiegelruh.webp",
    alt: "Concept image of a plum oval vanity mirror with a lit rim",
    caption: "Spiegelruh product concept · generated image",
  },
  bakery: {
    src: "/bakery/images/country-loaf-800.webp",
    alt: "A flour-dusted sourdough loaf on crumpled baking paper",
    caption: "Saturday sourdough campaign · photo from the bakery demo",
    width: 800,
    height: 1200,
  },
  campaign: {
    src: "/covers/mailchimp.webp",
    alt: "A precarious stack of blue and yellow wooden blocks",
    caption: "Proposed campaign metaphor · generated illustration",
  },
  nature: {
    src: "/covers/community.webp",
    alt: "A person looking across a lake through binoculars",
    caption: "Birdwatching research theme · photo by Adefemi Adedoyin",
  },
  research: {
    src: "/covers/dining.webp",
    alt: "A plate of food and diners raising their glasses in a restaurant",
    caption: "Dining research theme · photo by The Castlebar",
  },
  peaky: {
    src: "/covers/birmingham.webp",
    alt: "Birmingham’s Gas Street Basin in the rain, seen from under a bridge",
    caption: "Birmingham canal · photo by Chris McKenna",
    width: 1024,
    height: 576,
  },
  route: {
    src: "/covers/route-map.webp",
    alt: "Route & Margin application map with numbered stops on the reserve vehicle route",
    caption: "Route & Margin working demo · simulated dispatch",
    width: 622,
    height: 458,
  },
} satisfies Record<string, { src: string; alt: string; caption: string; width?: number; height?: number }>;

export function ProjectPhotoCover({
  kind,
  priority = false,
}: {
  kind: keyof typeof photos | "first-commute";
  priority?: boolean;
}) {
  if (kind === "first-commute") {
    return (
      <EvidenceFrame caption="First Commute campaign · photo by Matheus Bertelli" variant="photo">
        <div className="project-photo project-photo--first-commute"><GablePhoto eager={priority} /></div>
      </EvidenceFrame>
    );
  }

  const photo = photos[kind];
  return (
    <EvidenceFrame caption={photo.caption} variant="photo">
      <div className={`project-photo project-photo--${kind}`}>
        <Image
          src={publicPath(photo.src)}
          alt={photo.alt}
          width={"width" in photo ? photo.width : 1200}
          height={"height" in photo ? photo.height : 675}
          sizes="(max-width: 760px) 90vw, 50vw"
          loading={priority ? "eager" : "lazy"}
        />
      </div>
    </EvidenceFrame>
  );
}
