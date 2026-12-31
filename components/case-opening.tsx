import type { ReactNode } from "react";
import { Cover } from "@/components/cover";
import { Arrow } from "@/components/mark";
import { NativeLink } from "@/components/native-link";
import { Spot } from "@/components/spot";
import { Stage } from "@/components/stage";
import { shapeFor } from "@/lib/order-columns";
import { portfolioProjects } from "@/lib/portfolio-projects";

// The names the older artwork styles use for each project.
const projectFor: Record<string, string> = {
  bake: "bakery", cycle: "first-commute", pier: "murmuration", olist: "olist", meal: "service",
  mirror: "spiegelruh", dispatch: "route", planner: "planner", loans: "loan", trust: "trust",
  powerbi: "powerbi", data: "sql", churn: "churn", decision: "decisions",
};

export function CaseOpening({
  edition,
  back,
  category,
  title,
  brief,
  short,
  artwork,
  action,
  contribution,
}: {
  edition: string;
  back: { href: string; label: string };
  category: string;
  title: ReactNode;
  brief?: ReactNode;
  /** The whole case in one screen, in place of the brief: the problem, the decision and what came of it. */
  short?: [problem: ReactNode, decision: ReactNode, result: ReactNode];
  artwork: ReactNode;
  action: {
    href: string;
    label: string;
    describedBy?: string;
    newTab?: boolean;
  };
  contribution?: ReactNode;
}) {
  const project = portfolioProjects.find((p) => p.id === projectFor[edition])!;
  return (
    <>
    {/* Beside the opening, not inside it: the canvas has to reach the objects further down the page too. */}
    <Stage />
    <header data-edition={edition} data-project={project.id} className="case-opening">
      <div className="case-top">
        <Spot shape={shapeFor(project.id)} first />
        <div className="case-opening-intro">
          <h1>{title}</h1>
          {short ? (
            <dl className="in-short">
              {["The problem", "What I decided", "What came of it"].map((what, i) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{short[i]}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="case-brief">{brief}</p>
          )}
          <p className="case-kind">{category}</p>
      <div className="case-opening-action" data-cue={({
        bake:"paper", thesis:"turn", cycle:"shift", pier:"flight", olist:"glass", meal:"confirm", mirror:"identity",
        loans:"paper", trust:"touch", powerbi:"glass", data:"next", churn:"filter", decision:"turn"
      } as Record<string,string>)[edition]}>
        <NativeLink
          href={action.href}
          className="portfolio-button"
          aria-describedby={action.describedBy}
          target={action.newTab ? "_blank" : undefined}
          rel={action.newTab ? "noopener noreferrer" : undefined}
        >
          {action.label}
        </NativeLink>
        <NativeLink className="portfolio-text-link case-back" href={back.href}>
          More {back.label.toLowerCase()}
        </NativeLink>
      </div>
        </div>
      </div>
      <div className="case-opening-artwork">{artwork}</div>
      {contribution && (
        <div className="case-opening-contribution">{typeof contribution === "string" ? <p className="mine">{contribution}</p> : contribution}</div>
      )}
    </header>
    </>
  );
}

export function NextCase({ href }: { href: string }) {
  const project = portfolioProjects.find((p) => p.href === href)!,
    last = project.title.lastIndexOf(" ") + 1;
  return (
    <nav className="next-case" data-project={project.id} aria-label="Next project">
      <div>
        <p className="which">Next project</p>
        <p className="next-title">
          <NativeLink href={href}>{project.title.slice(0, last)}<span>{project.title.slice(last)} <Arrow /></span></NativeLink>
        </p>
        <p>{project.summary}</p>
      </div>
      <Cover project={project} />
    </nav>
  );
}
