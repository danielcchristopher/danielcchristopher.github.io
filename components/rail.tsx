"use client";

import { useEffect, useState, type CSSProperties } from "react";

/** The eight keys wait at the edge of the page, as a shortcut for the mouse, and lie at the foot of a phone, as a sign of place. The band and the piano hold the same links for everyone. */
export function Rail({ kinds }: { kinds: { kind: string; name: string }[] }) {
  const [here, setHere] = useState("");
  useEffect(() => {
    const spy = new IntersectionObserver((seen) => seen.forEach((s) => s.isIntersecting && setHere(s.target.id)), {
      rootMargin: "-50% 0px",
    });
    document.querySelectorAll("main > :not(.hall), .hall > [id], footer").forEach((part) => spy.observe(part));
    return () => spy.disconnect();
  }, []);
  const at = kinds.findIndex(({ kind }) => kind === here),
    hall = at >= 0 || here === "hall",
    shown = hall || ["play", "jobs", "visit", "more"].includes(here);
  return (
    <div className="rail" data-shown={shown || undefined} data-hall={hall || undefined} aria-hidden="true">
      {kinds.map(({ kind, name }, i) => (
        <a key={kind} href={"#" + kind} tabIndex={-1} data-kind={kind} data-here={i === at || undefined} style={{ "--push": at < 0 ? 0 : Math.sign(i - at) } as CSSProperties}>
          {name}
        </a>
      ))}
      {at >= 0 && (
        <b data-kind={here} style={{ "--at": at } as CSSProperties}>
          {kinds[at].name}
        </b>
      )}
    </div>
  );
}
