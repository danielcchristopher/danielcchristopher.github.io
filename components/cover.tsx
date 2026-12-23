import Image from "next/image";
import { shapeFor } from "@/lib/order-columns";
import { publicPath } from "@/lib/paths";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { Spot } from "./spot";

// The work itself. Projects that are only figures keep their 3D object.
const photos = ["murmuration", "first-commute", "spiegelruh", "route", "bakery", "campaign", "churn", "loans", "planner", "powerbi", "decision"];
const drawings = ["nature", "research", "peaky"];
const pictureFor = (kind: string) =>
  photos.includes(kind) ? `/covers/small/${kind}.webp` : drawings.includes(kind) ? `/editions/${kind}.svg` : undefined;

export function Cover({ project, first = false }: { project: PortfolioProject; first?: boolean }) {
  const picture = pictureFor(project.visual);
  return (
    <div className="cover" data-project={project.id}>
      {picture ? (
        <Image src={publicPath(picture)} alt="" width={900} height={600} />
      ) : (
        <Spot shape={shapeFor(project.id)} first={first} resting sizes="(max-width: 860px) 100vw, 30vw" />
      )}
    </div>
  );
}
