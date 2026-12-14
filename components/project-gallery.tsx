"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NativeLink } from "@/components/native-link";
import { CoverLab } from "./cover-lab";
import { isPrint } from "./print-cover";
import { ProjectVisual } from "@/components/project-visual";
import {
  portfolioProjects,
  matches,
  type PortfolioProject,
} from "@/lib/portfolio-projects";

import { Arrow } from "./mark";
import { flushSync } from "react-dom";
function transition(change: () => void) {
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    document.startViewTransition(() => flushSync(change));
  } else change();
}
const categories = [
  { key: "", label: "All projects", match: undefined },
  { key: "marketing", label: "Marketing", match: "Marketing" },
  { key: "research", label: "Analytics", match: "Research and analysis" },
  { key: "digital", label: "Digital builds", match: "Digital builds" },
  { key: "coursework", label: "Coursework", match: "Coursework" },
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
function updateBrowse(key: "interest" | "q" | "view", value: string) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  url.hash = "projects";
  if (url.href === window.location.href) return;
  if (key === "interest")
    window.history.pushState(
      { ...window.history.state, filmCover: null },
      "",
      url,
    );
  else
    window.history.replaceState(
      { ...window.history.state, filmCover: null },
      "",
      url,
    );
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
    <article
      style={{ viewTransitionName: "tile-" + project.id }}
      className="project-tile"
      data-visual={project.visual}
    >
      <NativeLink
        href={project.href}
        className="project-tile-link"
        onClick={(e) => {
          if (
            e.currentTarget.closest(".filmstrip") &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey
          )
            history.replaceState(
              { ...history.state, filmCover: e.currentTarget.href },
              "",
            );
        }}
      >
        <ProjectVisual kind={project.visual} priority={priority} compact />
        <div className="project-tile-heading">
          <span className="project-kind">
            {project.category === "Research and analysis"
              ? "Analytics"
              : project.category}
          </span>
          <h3>
            {project.title}
            <Arrow />
          </h3>
        </div>
        <div className="project-tile-copy">
          <p>{project.summary}</p>
        </div>
      </NativeLink>
      {isPrint(project.visual) && <CoverLab project={project} kind={project.visual} />}
    </article>
  );
}
export function ProjectGallery() {
  const search = useSyncExternalStore(subscribe, snapshot, () => "");
  const params = new URLSearchParams(search);
  const selected =
    categories.find(({ key }) => key === params.get("interest")) ??
    categories[0];
  const category = selected.match;
  const view = params.get("view");
  const strip = view === "film";
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  function advance(direction: number) {
    const row = track.current;
    if (!row) return;
    const tiles = row.querySelectorAll<HTMLElement>(".project-tile");
    const next =
      tiles[Math.max(0, Math.min(tiles.length - 1, position + direction))];
    if (next)
      row.scrollTo({
        left: next.offsetLeft - tiles[0].offsetLeft,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  useEffect(() => {
    const row = track.current;
    if (!strip || !row) return;
    delete document.documentElement.dataset.earlyFilm;
    const returning = [
      ...row.querySelectorAll<HTMLAnchorElement>(".project-tile-link"),
    ].find((link) => link.href === history.state?.filmCover);
    row.scrollLeft = returning?.parentElement?.offsetLeft ?? 0;
    function update() {
      if (!row) return;
      const first = row.children[0] as HTMLElement;
      const second = row.children[1] as HTMLElement;
      setPosition(
        second
          ? Math.round(row.scrollLeft / (second.offsetLeft - first.offsetLeft))
          : 0,
      );
    }
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [search, strip]);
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
      (category === "Coursework"
        ? (p.basis.includes("MSc") && !p.basis.startsWith("Independent")) ||
          /coursework|proposal/.test(p.basis)
        : !category || p.category === category || p.alsoIn === category) &&
      matches(p, query),
  );
  function reset() {
    const url = new URL(location.href);
    url.searchParams.delete("q");
    url.searchParams.delete("interest");
    history.pushState({ ...history.state, filmCover: null }, "", url);
    window.dispatchEvent(new Event("portfolio:browse"));
  }
  return (
    <>
      <h2 className="visually-hidden" id="browse-title">
        {selected.label}
      </h2>
      <noscript>
        <style>{".project-controls,.project-result-count{display:none}"}</style>
        <p>
          The full project collection is below. Filtering and search require
          JavaScript.
        </p>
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
              onClick={() => transition(() => updateBrowse("interest", c.key))}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="switcher" role="group" aria-label="Project view">
          {(
            [
              ["", "Gallery"],
              ["film", "Filmstrip"],
              ["list", "List"],
            ] as const
          ).map(([key, name]) => (
            <button
              key={key}
              aria-pressed={(view ?? "") === key}
              aria-controls="project-results"
              onClick={() => transition(() => updateBrowse("view", key))}
            >
              {name}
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
      <div
        className="project-search-panel"
        id="project-search"
        hidden={!searchOpen}
      >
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
        {projects.length} {projects.length === 1 ? "project" : "projects"}{" "}
        {query && <>matching “{query}”</>}{" "}
        {(query || category) && <button onClick={reset}>Clear filters</button>}
      </p>
      {strip && projects.length > 0 && (
        <div className="filmstep">
          <button
            disabled={position === 0}
            data-cue="back"
            aria-label="Previous project"
            onClick={() => advance(-1)}
          >
            <Arrow turn={225} />
          </button>
          <span aria-live="polite">
            {String(Math.min(position + 1, projects.length)).padStart(2, "0")} /{" "}
            {String(projects.length).padStart(2, "0")}
          </span>
          <button
            disabled={position >= projects.length - 1}
            data-cue="next"
            aria-label="Next project"
            onClick={() => advance(1)}
          >
            <Arrow turn={45} />
          </button>
        </div>
      )}
      <div
        ref={track}
        className={
          view === "list"
            ? "project-grid compact-list"
            : strip
              ? "project-grid filmstrip"
              : "project-grid"
        }
        id="project-results"
        role={strip ? "region" : undefined}
        aria-label={strip ? "Project filmstrip" : undefined}
        tabIndex={strip ? 0 : undefined}
        onKeyDown={(e) => {
          if (
            !strip ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            !["ArrowLeft", "ArrowRight"].includes(e.key)
          )
            return;
          e.preventDefault();
          const direction = e.key === "ArrowLeft" ? -1 : 1;
          if (e.target === e.currentTarget) advance(direction);
          else {
            const links = [
              ...e.currentTarget.querySelectorAll<HTMLAnchorElement>(
                ".project-tile-link",
              ),
            ];
            links[
              links.indexOf(e.target as HTMLAnchorElement) + direction
            ]?.focus();
          }
        }}
      >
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
