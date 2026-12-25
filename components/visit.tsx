"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { look } from "@/lib/tower";
import { NativeLink } from "./native-link";

// The rooms of the home page, the kind of work each one shows and the case it leads to.
const rooms = [
  { at: ".open", name: "The first screen" },
  { at: "#play", name: "The tower" },
  { at: "#hall", name: "The entrance" },
  { at: "#campaigns", name: "First Commute", kind: "campaigns", href: "/first-commute" },
  { at: "#websites", name: "Murmuration", kind: "websites", href: "/murmuration-redesign" },
  { at: "#apps", name: "Route & Margin", kind: "apps", href: "/projects/route-and-margin" },
  { at: "#research", name: "the dissertation", kind: "research", href: "/dissertation" },
  { at: "#data", name: "Olist", kind: "data", href: "/olist-reconstruction" },
  { at: "#german", name: "Spiegelruh", kind: "German", href: "/spiegelruh" },
  { at: "#shifts", name: "Shift work", kind: "shift work" },
  { at: "#camera", name: "The gym", kind: "skits" },
  { at: "#jobs", name: "My job list" },
  { at: ".rest", name: "The project list" },
  { at: ".visit", name: "This report" },
];
const kinds = rooms.filter(({ kind }) => kind);
type Stay = { room: number; s: number };
const list = new Intl.ListFormat("en-GB");
const time = (s: number) => {
  const whole = Math.max(Math.round(s), 1);
  return whole < 60 ? `${whole} ${whole === 1 ? "second" : "seconds"}` : `${Math.floor(whole / 60)} min ${whole % 60} s`;
};

const seen = () => {
  try {
    return (sessionStorage.getItem("seen") ?? "").split(" ");
  } catch {
    return [];
  }
};
// Every page notes that it was opened, for the report, unless the visitor has deleted it.
export function Seen() {
  useEffect(() => {
    try {
      const path = location.pathname.replace(/\/$/, "");
      if (path && sessionStorage.getItem("visit") !== '"off"') sessionStorage.setItem("seen", [...seen(), path].join(" "));
    } catch {}
  }, []);
  return null;
}
// What this tab has kept so far: the time in each room, or "off" once the visitor has deleted it.
const kept = (): Stay[] | "off" | null => {
  try {
    return JSON.parse(sessionStorage.getItem("visit") ?? "null");
  } catch {
    return null;
  }
};
// A report of the visitor's own visit. It is counted, kept and shown in this tab only, and they can delete it.
export function Visit() {
  const log = useRef<Stay[]>([]);
  const stop = useRef(() => {});
  const title = useRef<HTMLHeadingElement>(null);
  const part = useRef<HTMLElement>(null);
  const [report, setReport] = useState<{ stays: Stay[]; tones: string[]; blocks: number; opened: string[] } | "deleted" | null>(null);
  const showing = report && report !== "deleted";
  const erase = () => {
    stop.current();
    log.current = [];
    setReport("deleted");
  };
  useEffect(() => {
    const before = kept();
    if (before === "off") {
      const later = setTimeout(() => setReport("deleted"));
      return () => clearTimeout(later);
    }
    if (before) log.current = before;
    let room = -1,
      since = 0;
    const count = () => {
      const now = performance.now();
      // A phone that was locked wakes up with one very long second.
      const s = document.hidden || room < 0 ? 0 : Math.min((now - since) / 1000, 2);
      since = now;
      const last = log.current.at(-1);
      if (last?.room === room) last.s += s;
      else if (s > 0.6) log.current.push({ room, s });
    };
    // Whichever room crosses the middle of the screen is the one being read.
    const middle = new IntersectionObserver(
      (seen) =>
        seen.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          count();
          room = rooms.findIndex(({ at }) => target.matches(at));
        }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    rooms.forEach(({ at }) => {
      const found = document.querySelector("main " + at);
      if (found) middle.observe(found);
    });
    const keep = () => {
      count();
      try {
        if (kept() !== "off") sessionStorage.setItem("visit", JSON.stringify(log.current.slice(-400)));
      } catch {}
    };
    // The Back button can bring this page back as it was, with a record that has since grown or been deleted.
    const back = ({ persisted }: PageTransitionEvent) => {
      const now = persisted && kept();
      if (now === "off") erase();
      else if (now) log.current = now;
    };
    const beat = setInterval(count, 1000);
    document.addEventListener("visibilitychange", count);
    addEventListener("pagehide", keep);
    addEventListener("pageshow", back);
    stop.current = () => {
      clearInterval(beat);
      middle.disconnect();
      document.removeEventListener("visibilitychange", count);
      removeEventListener("pagehide", keep);
      removeEventListener("pageshow", back);
    };
    return () => stop.current();
  }, []);
  // It is written shortly before it comes into view, and grows while it is being read.
  useEffect(() => {
    let beat = 0;
    const write = () => {
      if (new Set(log.current.map(({ room }) => room)).size < 2) return;
      const tones = rooms.map(({ at }) => {
        const found = document.querySelector("main " + at);
        return (found && getComputedStyle(found).getPropertyValue("--lit").trim()) || "";
      });
      setReport((now) => (now === "deleted" ? now : { stays: log.current.map((stay) => ({ ...stay })), tones, blocks: look().best, opened: seen() }));
    };
    const near = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        clearInterval(beat);
        if (!isIntersecting) return;
        write();
        beat = window.setInterval(write, 1000);
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(part.current!);
    return () => {
      near.disconnect();
      clearInterval(beat);
    };
  }, []);
  const forget = () => {
    erase();
    try {
      sessionStorage.removeItem("seen");
      sessionStorage.setItem("visit", '"off"');
    } catch {}
    title.current?.focus({ preventScroll: true });
  };

  let body = null;
  if (showing) {
    const total = rooms.map((_, room) => report.stays.reduce((sum, stay) => sum + (stay.room === room ? stay.s : 0), 0));
    const all = total.reduce((a, b) => a + b, 0);
    const longest = total.slice(1, -1).reduce((best, s, i) => (s > total[best] ? i + 1 : best), 1);
    const missed = kinds.filter((room) => !total[rooms.indexOf(room)] && !report.opened.includes(room.href ?? "none")).map(({ kind }) => kind!);
    // Shown longest and not opened yet comes first.
    const next = rooms
      .map((room, i) => ({ ...room, s: total[i] }))
      .filter((room) => room.href && !report.opened.includes(room.href))
      .sort((a, b) => b.s - a.s)[0];
    body = (
      <>
        <div className="barcode" role="img" aria-label={"Your visit in order: " + report.stays.map(({ room, s }) => `${rooms[room].name}, ${time(s)}`).join("; ")}>
          {report.stays.map(({ room, s }, i) => (
            <i key={i} data-here={room === rooms.length - 1 || undefined} title={`${rooms[room].name}, ${time(s)}`} style={{ flexGrow: s, "--lit": report.tones[room] || undefined, "--n": Math.min(i, 24) } as CSSProperties}>
              {s > all / 9 && <span>{rooms[room].name}</span>}
            </i>
          ))}
        </div>
        <dl>
          <div>
            <dt>What happened</dt>
            <dd>
              You have been on this page for {time(all)} and have seen {kinds.length - missed.length} of my {kinds.length} kinds of work.
              {total[longest] > 0 && ` After the first screen, ${rooms[longest].name.replace(/^(The|My)/, (word) => word.toLowerCase())} was on screen longest, for ${time(total[longest])}.`}
              {report.blocks > 0 && ` Your best tower is ${report.blocks} ${report.blocks === 1 ? "block" : "blocks"}.`}
            </dd>
          </div>
          <div>
            <dt>What this cannot say</dt>
            <dd>Whether you were interested or making tea. Time on screen is not attention, and one visit is a sample of one.</dd>
          </div>
          <div>
            <dt>What I would do next</dt>
            {next ? (
              <dd>
                Show you {next.name}, because {next.s > 1 ? `it was on screen for ${time(next.s)} and you have not opened it yet` : "you went straight past it"}.
                {missed.length > 0 && missed.length < 4 && ` You also missed my ${list.format(missed)}.`}{" "}
                <NativeLink href={next.href!}>Open {next.name}</NativeLink>
              </dd>
            ) : (
              <dd>
                Say hello. You have opened all six big projects on this page. <NativeLink href="/contact">Write to me</NativeLink>
              </dd>
            )}
          </div>
        </dl>
      </>
    );
  }
  return (
    <section ref={part} className="visit" id="visit" aria-labelledby="visit-title">
      <h2 id="visit-title" ref={title} tabIndex={-1}>Your visit, as I would report it.</h2>
      <p aria-live="polite">
        {report === "deleted"
          ? "Deleted. This page has stopped keeping time."
          : "This page kept time while you read and noted which pages you opened. Only you can see it, and it goes when you close the tab."}
      </p>
      {body}
      {report !== "deleted" && (
        <p className="ways">
          <button type="button" className="quiet" onClick={forget}>
            Delete it
          </button>
        </p>
      )}
    </section>
  );
}
