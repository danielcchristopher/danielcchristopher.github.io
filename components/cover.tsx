import Image from "next/image";
import { shapeFor } from "@/lib/order-columns";
import { publicPath } from "@/lib/paths";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import { Spot } from "./spot";

// The three photographed campaigns keep their photograph. Everything else shows its own 3D object.
const photos = ["first-commute", "spiegelruh", "bakery"];

export function Cover({ project, first = false, row = false }: { project: PortfolioProject; first?: boolean; /** A row beside its words on a phone. */ row?: boolean }) {
  return (
    <div className="cover" data-project={project.id}>
      {photos.includes(project.visual) ? (
        <Image src={publicPath(`/covers/small/${project.visual}.webp`)} alt="" width={900} height={600} />
      ) : (
        <Spot shape={shapeFor(project.id)} first={first} resting sizes={`${row ? "(max-width: 600px) 34vw, " : ""}(max-width: 860px) 100vw, 30vw`} />
      )}
    </div>
  );
}
