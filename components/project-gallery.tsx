"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NativeLink } from "@/components/native-link";
import { ProjectVisual } from "@/components/project-visual";
import {
  portfolioProjects,
  type PortfolioProject,
} from "@/lib/portfolio-projects";

const categories = [
  { key: "", label: "All projects", match: undefined },
  { key: "marketing", label: "Marketing", match: "Marketing" },
  { key: "research", label: "Analytics", match: "Research and analysis" },
  { key: "digital", label: "Digital builds", match: "Digital builds" },
] as const;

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
        <ProjectVisual kind={project.visual} priority={priority} compact />
        <div className="project-tile-heading">
          <span className="project-kind">{project.category === "Research and analysis" ? "Analytics" : project.category}</span>
          <h3>
            {project.title}
            <span aria-hidden="true">↗</span>
          </h3>
        </div>
        <div className="project-tile-copy">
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
  const [searchChoice, setSearchChoice] = useState<boolean | null>(null);
  const searchOpen = searchChoice ?? Boolean(query);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (searchChoice === true) searchInput.current?.focus();
  }, [searchChoice]);

  function toggleSearch() {
    if (searchOpen) searchTrigger.current?.focus();
    setSearchChoice(!searchOpen);
  }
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
      <h2 className="project-browse-title" id="browse-title">{selected.label}</h2>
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
              aria-controls="project-results"
              onClick={() => updateBrowse("interest", c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <button
          className="portfolio-text-link project-search-trigger"
          type="button"
          aria-controls="project-search"
          aria-expanded={searchOpen}
          onClick={toggleSearch}
          ref={searchTrigger}
        >
          {searchOpen ? "Hide search" : "Search projects"}
        </button>
      </div>
      <div className="project-search-panel" id="project-search" hidden={!searchOpen}>
        <label>
          <span>Project or topic</span>
          <input
            type="search"
            ref={searchInput}
            onKeyDown={(event) => {
              if (event.key === "Escape") toggleSearch();
            }}
            value={query}
            onChange={(e) => updateBrowse("q", e.target.value)}
            placeholder="Search projects"
          />
        </label>
      </div>
      <p className="project-result-count" role="status">
        {projects.length} {projects.length === 1 ? "project" : "projects"}
      </p>
      <div className="project-grid" id="project-results">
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
