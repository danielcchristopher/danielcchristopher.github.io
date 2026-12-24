"use client";

import { useEffect, useState } from "react";

/** The eight keys wait at the edge of the page. Only a shortcut for the mouse: the band and the piano hold the same links for everyone. */
export function Rail({ kinds }: { kinds: { kind: string; name: string }[] }) {
  const [here, setHere] = useState("");
  useEffect(() => {
    const spy = new IntersectionObserver((seen) => seen.forEach((s) => s.isIntersecting && setHere(s.target.id)), {
      rootMargin: "-50% 0px",
    });
    document.querySelectorAll("main > *, footer").forEach((part) => spy.observe(part));
    return () => spy.disconnect();
  }, []);
  const shown = here === "play" || here === "more" || kinds.some(({ kind }) => kind === here);
  return (
    <div className="rail" data-shown={shown || undefined} aria-hidden="true">
      {kinds.map(({ kind, name }) => (
        <a key={kind} href={"#" + kind} tabIndex={-1} data-kind={kind} data-here={kind === here || undefined}>
          {name}
        </a>
      ))}
    </div>
  );
}
