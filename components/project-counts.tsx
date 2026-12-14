"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { projectCode } from "@/lib/project-code";

export function ProjectCounts() {
  const path = usePathname();
  useEffect(() => {
    const endpoint = process.env.NEXT_PUBLIC_COUNT_ENDPOINT;
    if (
      !endpoint ||
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    )
      return;
    const code = projectCode[path.replace(/\/$/, "")];
    if (!code || !Object.hasOwn(projectCode, path.replace(/\/$/, ""))) return;
    const count = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", count);
      void fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        body: code,
      }).catch(() => {});
    };
    document.addEventListener("visibilitychange", count);
    count();
    return () => document.removeEventListener("visibilitychange", count);
  }, [path]);
  return null;
}
