"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { portfolioProjects } from "@/lib/portfolio-projects";
import { publicPath } from "@/lib/paths";
import { Arrow, Mark } from "./mark";
import { NativeLink } from "./native-link";

const scenes = [
  {
    id: "murmuration",
    title: "Murmuration",
    kind: "Independent redesign",
    line: "I gave members a way to find their credit union while staff compared banking software.",
    film: "murmuration",
    still: "/media/murmuration-walkthrough-poster.jpg",
  },
  {
    id: "route",
    title: "Route & Margin",
    kind: "Delivery simulation",
    line: "One van breaks down. I built a way to compare four options for the remaining 26 orders.",
    film: "route",
    still: "/media/route-and-margin-poster.jpg",
  },
  {
    id: "spiegelruh",
    title: "Spiegelruh",
    kind: "Fictional brand",
    line: "“Morgens ist es hier ziemlich dunkel.” I opened my German campaign with a familiar frustration on dark mornings.",
    still: "/covers/spiegelruh.webp",
  },
  {
    id: "olist",
    title: "Olist, revisited",
    kind: "Python reconstruction",
    line: "When I grouped orders by month, the late delivery rate for March 2018 was more than twice the overall rate.",
  },
].map((scene) => ({
  ...scene,
  href: portfolioProjects.find((p) => p.id === scene.id)!.href,
}));

export function Reel() {
  const swipe = useRef<[number, number] | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [take, setTake] = useState(0);
  const scene = scenes[index];

  function jump(n: number) {
    setFinished(false);
    setIndex((n + scenes.length) % scenes.length);
    setTake((t) => t + 1);
  }

  function launch() {
    jump(0);
    setRunning(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    setOpen(true);
    box.current?.showModal();
  }

  useEffect(() => {
    if (!open) return;
    close.current?.focus({ preventScroll: true });
    const pause = () => {
      if (document.hidden) setRunning(false);
    };
    const leave = () => box.current?.close();
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      window.removeEventListener("pagehide", leave);
    };
  }, [open]);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    if (running && open) void v.play().catch(() => {});
    else v.pause();
  }, [take, running, open]);

  return (
    <>
      <button
        type="button"
        className="start-reel"
        aria-haspopup="dialog"
        data-cue="open"
        onClick={launch}
      >
        <span aria-hidden="true" /> Work reel <small>0:24</small>
      </button>
      <dialog
        ref={box}
        className="work-reel"
        aria-label="Daniel Christopher work reel"
        onClose={() => {
          setRunning(false);
          setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) box.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            jump(index + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        {open && (
          <div className="reel-stage" data-running={running}>
            <div className="reel-top">
              <Mark />
              <span>Selected work &nbsp; / &nbsp; 0{index + 1}</span>
              <button
                ref={close}
                type="button"
                data-cue="close"
                onClick={() => box.current?.close()}
              >
                Close &nbsp; ×
              </button>
            </div>
            <div key={take} className="reel-frame" data-id={scene.id}>
              <div
                className="reel-art"
                onTouchStart={(e) => {
                  const pt = e.touches[0];
                  swipe.current =
                    e.touches.length === 1 ? [pt.clientX, pt.clientY] : null;
                }}
                onTouchCancel={() => {
                  swipe.current = null;
                }}
                onTouchEnd={(e) => {
                  if (!swipe.current) return;
                  const [x, y] = swipe.current,
                    pt = e.changedTouches[0],
                    dx = pt.clientX - x;
                  swipe.current = null;
                  if (
                    Math.abs(dx) > 45 &&
                    Math.abs(dx) > 1.6 * Math.abs(pt.clientY - y)
                  )
                    jump(index + (dx < 0 ? 1 : -1));
                }}
              >
                {scene.film ? (
                  <video
                    ref={film}
                    muted
                    playsInline
                    preload="metadata"
                    aria-label={scene.title + " silent walkthrough"}
                    poster={publicPath(scene.still!)}
                    src={publicPath("/reel/" + scene.film + ".mp4")}
                  />
                ) : scene.still ? (
                  <Image
                    src={publicPath(scene.still)}
                    width={1200}
                    height={675}
                    alt="Spiegelruh folding mirror campaign"
                  />
                ) : (
                  <div className="reel-chart">
                    <span>Late deliveries by order date</span>
                    <div>
                      Overall <strong>8.1%</strong>
                    </div>
                    <i />
                    <div>
                      March 2018 <strong>21.4%</strong>
                    </div>
                    <i />
                  </div>
                )}
              </div>
              <div className="reel-copy" aria-live="polite">
                <small>{scene.kind}</small>
                <h2>{scene.title}</h2>
                <p>{scene.line}</p>
                <NativeLink href={scene.href}>
                  View case <Arrow size={17} />
                </NativeLink>
              </div>
            </div>
            <div className="reel-track">
              {scenes.map((item, n) => (
                <button
                  type="button"
                  key={item.id}
                  data-cue="shift"
                  aria-label={"Show " + item.title}
                  data-seen={n < index}
                  aria-pressed={n === index}
                  onClick={() => jump(n)}
                >
                  <span>
                    {n === index && (
                      <i
                        key={take}
                        onAnimationEnd={() => {
                          if (index === scenes.length - 1) {
                            setRunning(false);
                            setFinished(true);
                          } else jump(index + 1);
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="reel-bar">
              <button
                type="button"
                onClick={() => {
                  if (finished) jump(0);
                  setRunning(!running);
                }}
              >
                {finished ? "Replay" : running ? "Pause" : "Play"}
              </button>
              <div>
                <button
                  type="button"
                  data-cue="back"
                  onClick={() => jump(index - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  data-cue="next"
                  onClick={() => jump(index + 1)}
                >
                  Next <Arrow turn={45} size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
