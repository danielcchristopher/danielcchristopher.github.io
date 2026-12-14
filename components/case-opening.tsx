import type { ReactNode } from "react";
import { NativeLink } from "@/components/native-link";

export function CaseOpening({
  edition,
  back,
  category,
  title,
  brief,
  artwork,
  action,
  contribution,
}: {
  edition?: string;
  back: { href: string; label: string };
  category: string;
  title: ReactNode;
  brief: ReactNode;
  artwork: ReactNode;
  action: {
    href: string;
    label: string;
    describedBy?: string;
    newTab?: boolean;
  };
  contribution?: ReactNode;
}) {
  return (
    <header data-edition={edition} className="shell case-opening">
      <div className="case-opening-intro">
        <NativeLink className="portfolio-text-link case-back" href={back.href}>
          ← {back.label}
        </NativeLink>
        <p className="portfolio-eyebrow">{category}</p>
        <h1 className="portfolio-title">{title}</h1>
        <p className="case-brief">{brief}</p>
      </div>
      <div className="case-opening-artwork">{artwork}</div>
      <div className="case-opening-action" data-cue={({
        bake:"paper", thesis:"turn", cycle:"shift", pier:"flight", olist:"glass", meal:"confirm", mirror:"identity",
        loans:"paper", trust:"touch", powerbi:"glass", data:"next", churn:"filter", decision:"turn"
      } as Record<string,string>)[edition ?? ""]}>
        <NativeLink
          href={action.href}
          className="portfolio-button"
          aria-describedby={action.describedBy}
          target={action.newTab ? "_blank" : undefined}
          rel={action.newTab ? "noopener noreferrer" : undefined}
        >
          {action.label}
        </NativeLink>
      </div>
      {contribution && (
        <div className="case-opening-contribution">{contribution}</div>
      )}
    </header>
  );
}

export function NextCase({ href, title }: { href: string; title: string }) {
  return (
    <nav className="shell next-case" aria-label="Next case study">
      <p className="portfolio-eyebrow">Next case</p>
      <NativeLink href={href} className="portfolio-text-link">
        {title} <span aria-hidden="true">↗</span>
      </NativeLink>
    </nav>
  );
}
