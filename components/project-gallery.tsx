"use client";
import { useSyncExternalStore } from "react";
import { NativeLink } from "@/components/native-link";
import { ProjectVisual } from "@/components/project-visual";
import { PortfolioIcon } from "@/components/portfolio-icon";
import {
  portfolioProjects,
  type PortfolioProject,
} from "@/lib/portfolio-projects";

const categories = [
  { key: "", label: "All projects", title: "All projects", match: undefined, icon: undefined },
  { key: "digital", label: "Digital builds", title: "Digital builds", match: "Digital builds", icon: "build" },
  { key: "marketing", label: "Marketing", title: "Marketing projects", match: "Marketing", icon: "marketing" },
  { key: "research", label: "Research & analysis", title: "Analytics projects", match: "Research and analysis", icon: "research" },
] as const;

const featuredMarketing = portfolioProjects.filter(({ id }) =>
  ["first-commute", "spiegelruh", "bakery", "trust"].includes(id),
);

const subscribe = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  window.addEventListener("portfolio:browse", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("portfolio:browse", callback);
  };
};
const snapshot = () => window.location.search;
function updateBrowse(key: "interest" | "q", value: string) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  url.hash = "projects";
  if (url.href === window.location.href) return;
  if (key === "interest") window.history.pushState(window.history.state, "", url);
  else window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event("portfolio:browse"));
}
export function ProjectTile({
  project,
  priority = false,
}: {
  project: PortfolioProject;
  priority?: boolean;
}) {
  return (
    <article className="project-tile" data-visual={project.visual}>
      <NativeLink
        href={project.href}
        className="project-tile-link"
        aria-label={`Explore ${project.title}`}
      >
        <div className="project-tile-heading">
          <span className="project-kind">{project.category}</span>
          <h3>
            {project.title}
            <span aria-hidden="true">↗</span>
          </h3>
        </div>
        <ProjectVisual kind={project.visual} priority={priority} compact />
        <div className="project-tile-copy">
          <p>{project.summary}</p>
          <small>{project.basis}</small>
        </div>
      </NativeLink>
    </article>
  );
}
export function ProjectGallery() {
  const search = useSyncExternalStore(subscribe, snapshot, () => "");
  const params = new URLSearchParams(search);
  const selected = categories.find(({ key }) => key === params.get("interest")) ?? categories[0];
  const category = selected.match;
  const query = params.get("q") ?? "";
  const projects = portfolioProjects.filter(
    (p) =>
      (!category || p.category === category || p.alsoIn === category) &&
      `${p.title} ${p.summary} ${p.basis}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function reset() {
    const url = new URL(location.href);
    url.searchParams.delete("q");
    url.searchParams.delete("interest");
    history.pushState(history.state, "", url);
    window.dispatchEvent(new Event("portfolio:browse"));
  }
  return (
    <>
      <h2 className="project-browse-title" id="browse-title">{selected.title}</h2>
      {(!category || selected.key === "marketing") && (
        <nav className="project-fast-links" aria-label="Selected marketing work">
          <ul>
            {featuredMarketing.map(({ id, href, title }) => (
              <li key={id}><NativeLink href={href}>{id === "trust" ? "Customer insight dissertation" : title}<span aria-hidden="true">↗</span></NativeLink></li>
            ))}
          </ul>
        </nav>
      )}
      <noscript>
        <style>{".project-controls,.project-result-count{display:none}"}</style>
        <p>The full project collection is below. Filtering and search require JavaScript.</p>
      </noscript>
      <div className="project-controls">
        <div
          className="project-filters"
          role="group"
          aria-label="Filter projects by interest"
        >
          {categories.map((c) => (
            <button
              type="button"
              key={c.key}
              aria-pressed={selected.key === c.key}
              onClick={() => updateBrowse("interest", c.key)}
            >
              {c.icon && <PortfolioIcon kind={c.icon} />}{" "}
              {c.label}
            </button>
          ))}
        </div>
        <label className="project-search">
          <span>Find a project</span>
          <input
            type="search"
            aria-label="Find a project"
            value={query}
            onChange={(e) => updateBrowse("q", e.target.value)}
            placeholder="Search a project or topic"
          />
        </label>
      </div>
      <p className="project-result-count" role="status">
        {projects.length} {projects.length === 1 ? "project" : "projects"}
        {category ? ` · ${category}` : ""}
      </p>
      <div className="project-grid">
        {projects.map((p, i) => (
          <ProjectTile key={p.id} project={p} priority={i === 0} />
        ))}
      </div>
      {!projects.length && (
        <div className="project-empty">
          <p>No projects match that search.</p>
          <button type="button" onClick={reset}>
            Show all projects
          </button>
        </div>
      )}
    </>
  );
}
