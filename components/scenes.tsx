"use client";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";

// Each control changes the object beside it by editing the nearest spot.
function spotNear(el: HTMLElement) {
  return el.closest("[data-scene]")!.querySelector<HTMLElement>(".spot, .monitor")!;
}

// The step crossing the reading line sets the object's pose and light.
function useFollow(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          const { act, light, turn, pick } = (target as HTMLElement).dataset;
          Object.assign(spotNear(target as HTMLElement).dataset, act && { act }, light && { light }, turn && { turn }, pick && { pick });
        }),
      { rootMargin: "-60% 0px -39% 0px" },
    );
    list.current!.querySelectorAll("[data-step]").forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [list]);
}
export function Steps({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  useFollow(list);
  return (
    <div className="steps" ref={list}>
      {children}
    </div>
  );
}
