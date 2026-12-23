"use client";
import { useSyncExternalStore } from "react";
import { NativeLink as Link } from "./native-link";
import { matches, portfolioProjects } from "@/lib/portfolio-projects";
import { Cover } from "./cover";

const categories = [
  { key: "", label: "All", match: undefined },
  { key: "marketing", label: "Marketing", match: "Marketing" },
  { key: "research", label: "Analytics", match: "Research and analysis" },
  { key: "digital", label: "Digital builds", match: "Digital builds" },
  { key: "coursework", label: "Coursework", match: "Coursework" },
] as const;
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
  const { key, label, match } =
    categories.find((c) => c.key === params.get("interest")) ?? categories[0];
  const projects = ordered.filter(
    (p) =>
      (match === "Coursework"
        ? (p.basis.includes("MSc") && !p.basis.startsWith("Independent")) ||
          /coursework|proposal/.test(p.basis)
        : !match || p.category === match || p.alsoIn === match) &&
      matches(p, query),
  );
  return (
    <>
      <noscript>
        <style>{".finding{display:none!important}"}</style>
      </noscript>
      <div className="finding">
        <div className="switch" role="group" aria-label="Filter projects">
          {categories.map((c) => (
            <button
              type="button"
              key={c.key}
              aria-pressed={key === c.key}
              aria-controls="project-results"
              onClick={() => browse({ interest: c.key })}
            >
              {c.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search, for example SPSS or German"
          value={query}
          onChange={(e) => browse({ q: e.target.value }, true)}
        />
        <p role="status">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>
      </div>
      <div id="project-results">
        <h2 className="visually-hidden" id="browse-title">
          {label === "All" ? "All projects" : label}
        </h2>
        <ul className="shelf">
          {projects.map((p, i) => (
            <li key={p.id} data-project={p.id}>
              <Cover project={p} first={!i} />
              <p className="which">
                {p.category === "Research and analysis" ? "Analytics" : p.category}
              </p>
              <h3>
                <Link href={p.href}>{p.title}</Link>
              </h3>
              <p>{p.summary}</p>
              <p className="note">{p.basis}</p>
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
              <p>Nothing matches “{query}”.</p>
              <button type="button" className="act" onClick={() => browse({ interest: "", q: "" })}>
                Show all projects
              </button>
            </div>
          )}
      </div>
    </>
  );
}
