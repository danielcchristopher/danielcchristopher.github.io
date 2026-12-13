import type { ReactNode } from "react";

export function EvidenceFrame({
  children,
  caption,
  detail,
  variant,
}: {
  children: ReactNode;
  caption?: string;
  detail?: string;
  variant?: string;
}) {
  return (
    <figure
      className={
        variant
          ? `evidence-preview evidence-preview--${variant}`
          : "evidence-preview"
      }
    >
      {children}
      {caption && variant !== "photo" && variant !== "creative" && (
        <figcaption className="evidence-caption">
          {caption}
          {detail && <span> · {detail}</span>}
        </figcaption>
      )}
    </figure>
  );
}
