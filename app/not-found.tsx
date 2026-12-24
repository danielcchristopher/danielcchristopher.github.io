"use client";
import { lazy, Suspense } from "react";

// Every page carries the error page along, so its parts load only when it is shown.
const Lost = lazy(() => import("@/components/lost"));

export default function NotFound() {
  return (
    <Suspense>
      <Lost />
    </Suspense>
  );
}
