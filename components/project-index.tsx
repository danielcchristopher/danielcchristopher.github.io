"use client";
import { useSyncExternalStore, type CSSProperties } from "react";
import { NativeLink as Link } from "./native-link";
import { kinds, matches, oneOf, outsideUniversity, portfolioProjects, type PortfolioProject } from "@/lib/portfolio-projects";
import { Cover } from "./cover";
import { publicPath } from "@/lib/paths";

// The same eight kinds of work as on the first screen. Six are projects, two live on the About page.
const band = [
  { key: "", label: "All", fits: () => true },
  ...kinds.map((kind) => ({ key: kind.toLowerCase(), label: kind as string, fits: (p: PortfolioProject) => p.kinds.includes(kind) })),
];
const elsewhere = [
  { key: "shifts", label: "Shift work", href: "/profile#experience" },
  { key: "camera", label: "On camera", href: "/profile#training" },
];
const own = { key: "own", label: "Outside university", fits: outsideUniversity };
/** The object that stands on each colour, and how far its foot is from the edge of its picture. */
const shapes: Record<string, [string, number]> = {
  campaigns: ["first-commute", 0.2],
  websites: ["murmuration", 0.06], // it flies
  apps: ["route", 0.155],
  research: ["trust", 0.07],
  data: ["orders", 0.31],
  german: ["spiegelruh", 0.075],
  shifts: ["torch", 0.3],
  camera: ["clapper", 0.055],
};
const shape = (key: string) =>
  shapes[key] && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={publicPath(`/objects/${shapes[key][0]}-450.avif`)} alt="" width={450} height={450} style={{ "--n": Object.keys(shapes).indexOf(key), "--foot": shapes[key][1] } as CSSProperties} />
  );
const ordered = [...portfolioProjects].sort(
  (a, b) => (a.priority ?? 99) - (b.priority ?? 99),
);

const subscribe = (change: () => void) => {
  addEventListener("popstate", change);
  addEventListener("portfolio:browse", change);
  return () => {
    removeEventListener("popstate", change);
    removeEventListener("portfolio:browse", change);
  };
};
function browse(changes: { interest?: string; q?: string }, replace = false) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(changes))
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  history[replace ? "replaceState" : "pushState"](history.state, "", url);
  dispatchEvent(new Event("portfolio:browse"));
}

export function ProjectIndex() {
  const search = useSyncExternalStore(subscribe, () => location.search, () => "");
  const params = new URLSearchParams(search);
  const query = params.get("q") ?? "";
  const { key, label, fits } = [...band, own].find((f) => f.key === params.get("interest")) ?? band[0];
  const projects = ordered.filter((p) => fits(p) && matches(p, query));
  return (
    <>
      <noscript>
        <style>{".finding{display:none!important}"}</style>
      </noscript>
      <div className="finding">
        <div className="band" role="group" aria-label="Filter projects">
          {band.map((f) => (
            <button
              type="button"
              key={f.key}
              data-kind={f.key || undefined}
              aria-pressed={key === f.key}
              aria-controls="project-results"
              onClick={() => browse({ interest: f.key })}
            >
              {shape(f.key)}
              <b>{ordered.filter(f.fits).length}</b> {f.label}
            </button>
          ))}
          {elsewhere.map((f) => (
            <Link key={f.key} href={f.href} data-kind={f.key}>
              {shape(f.key)}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="M6 18 18 6M8 6h10v10" />
              </svg>
              {f.label}
              <span className="visually-hidden">, on the About page</span>
            </Link>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search, for example German"
          value={query}
          onChange={(e) => browse({ q: e.target.value }, true)}
        />
        <button
          type="button"
          className="chip"
          aria-pressed={key === own.key}
          aria-controls="project-results"
          onClick={() => browse({ interest: key === own.key ? "" : own.key })}
        >
          {own.label}
        </button>
        <p role="status">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>
      </div>
      <div id="project-results" data-kind={key in shapes ? key : undefined}>
        <h2 className="visually-hidden" id="browse-title">
          {label === "All" ? "All projects" : label}
        </h2>
        <ul className="shelf">
          {projects.map((p, i) => (
            <li key={p.id} data-project={p.id}>
              <Cover project={p} first={!i} row={i > 1} />
              <p className="which">
                {p.kinds.map((kind) => (
                  <span key={kind} className="kind" data-kind={kind.toLowerCase()}>
                    {oneOf[kind]}{" "}
                  </span>
                ))}
              </p>
              <h3>
                <Link href={p.href}>{p.title}</Link>
              </h3>
              <p>{p.summary}</p>
              <p className="note">{p.basis.replace(" ·", "\u00a0·")}</p>
              {p.demo && (
                <Link href={p.demo} className="read" aria-label={`Open the ${p.title} demo`}>
                  Open the demo
                </Link>
              )}
            </li>
          ))}
        </ul>
          {!projects.length && (
            <div className="none">
              <p>
                No project matches “{query}”. My jobs, training and certificates are on <Link href="/profile#experience">the About page</Link>.
              </p>
              <button type="button" className="act" onClick={() => browse({ interest: "", q: "" })}>
                Show all projects
              </button>
            </div>
          )}
      </div>
    </>
  );
}
