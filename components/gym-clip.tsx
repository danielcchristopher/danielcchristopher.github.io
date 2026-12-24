"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { publicPath } from "@/lib/paths";

const clips = {
  row: "Daniel pulling hard on a rowing machine in a gym studio",
  think: "Daniel sitting on a gym bench, chin on hand, looking away",
  bench: "Daniel pressing two heavy dumbbells on a flat bench",
  press: "Daniel pressing two dumbbells overhead on an inclined bench",
  set: "Daniel on a gym bench, talking and laughing with someone standing nearby while a camera operator films",
};

// A few silent seconds on a loop. Plays only while on screen, and never by itself under reduced motion.
export function GymClip({ name }: { name: keyof typeof clips }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const film = video.current;
    if (!film) return;
    stopped.current =
      matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
      else if (!stopped.current) film.play().catch(() => {});
    }, { threshold: 0.3 });
    seen.observe(film);
    return () => seen.disconnect();
  }, []);
  return (
    <figure className="clip">
      {/* A video cover cannot load lazily, so the still sits beneath. */}
      <Image src={publicPath(`/media/gym-${name}.webp`)} alt="" width={720} height={900} />
      <video
        ref={video}
        src={publicPath(`/media/gym-${name}.mp4`)}
        muted
        loop
        playsInline
        preload="none"
        aria-label={clips[name]}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={() => {
          const film = video.current;
          if (!film) return;
          stopped.current = !film.paused;
          if (film.paused) film.play().catch(() => {});
          else film.pause();
        }}
      >
        {playing ? "Pause" : "Play"}
        <span className="visually-hidden"> video: {clips[name]}</span>
      </button>
    </figure>
  );
}
