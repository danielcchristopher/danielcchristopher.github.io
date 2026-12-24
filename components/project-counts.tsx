"use client";
import { useEffect } from "react";

export function ProjectCounts() {
  useEffect(() => {
    function count(event: MouseEvent) {
      if (
        // Test copies on a computer are not visits.
        /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ||
        navigator.doNotTrack === "1" ||
        ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl) ||
        !(event.target instanceof Element)
      ) return;

      const link = event.target.closest("a");
      if (!link) return;
      const path = link.pathname.replace(/\/$/, "");
      let action;
      if (link.protocol === "mailto:") action = "contact";
      else if (link.origin !== location.origin) return;
      else if (path === "/contact") action = "contact";
      else if (path === "/cv" || path === "/Daniel%20Christopher%20CV.pdf") action = "cv";
      else if (path === "/demos/MobileRoutePlanner.html" && !link.hasAttribute("download")) action = "planner";
      else return;

      void fetch("https://dc-portfolio-counts.vercel.app/api/count", {
        method: "POST",
        mode: "no-cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        body: action,
      }).catch(() => {});
    }
    document.addEventListener("click", count, true);
    return () => document.removeEventListener("click", count, true);
  }, []);
  return null;
}
