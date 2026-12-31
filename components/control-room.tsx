import { publicPath } from "@/lib/paths";
import { portfolioProjects, range } from "@/lib/portfolio-projects";
import { Films } from "./hall-controls";
import { NativeLink } from "./native-link";

/** Eight screens on one wall, and behind every one the page for that kind of job. The stage hangs the wall in 3D. Until then, and where it cannot, these stills are the wall. */
export function ControlRoom() {
  return (
    <section className="control-room" id="control-room" aria-labelledby="control-room-title">
      <header>
        <h2 id="control-room-title">Hiring? Pick a screen.</h2>
        <p>Each one opens my work from your side, with a quick game to play.</p>
        <NativeLink href="/work" className="read">
          See all {portfolioProjects.length} projects
        </NativeLink>
      </header>
      <ul>
        {range.map(({ kind, name }) => (
          <li key={kind} data-kind={kind}>
            <NativeLink href={`/for/${kind}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already the size it is shown at */}
              <img src={publicPath(`/control-room/${kind}.webp`)} alt="" width={1280} height={720} loading="lazy" />
              <span>{name}</span>
            </NativeLink>
          </li>
        ))}
      </ul>
      <Films />
    </section>
  );
}
