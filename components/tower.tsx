"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { audible, knock, onSound, toggleSound } from "@/lib/sound";
import * as tower from "@/lib/tower";
import { facts } from "@/lib/tower-facts";
import { NativeLink } from "./native-link";

const cheer = (moved: number, goal: number) =>
  moved > goal ? "Your best yet." : moved > 9 ? "It is starting to lean." : moved > 4 ? "Steady hands." : "";
const feels = { loose: "Loose. It should slide.", snug: "Snug. Go slowly.", tight: "Tight. It will drag the tower with it." };

// The score and the controls. The tower itself is a .spot that the stage draws.
export function Tower() {
  const { state, moved, best, before, last, choices } = useSyncExternalStore(tower.subscribe, tower.look, tower.lookAsleep);
  const sound = useSyncExternalStore(onSound, audible, () => false);
  const [choice, choose] = useState(-1);
  const list = useRef<HTMLSelectElement>(null),
    rebuild = useRef<HTMLButtonElement>(null);
  // The block that was chosen may have moved to the top since.
  const chosen = choices.some(({ id }) => id === choice) ? choice : (choices[0]?.id ?? -1);
  useEffect(() => {
    tower.onKnock(knock);
    try {
      const kept = Number(sessionStorage.getItem("tower"));
      if (kept) tower.recall(kept);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      if (best) sessionStorage.setItem("tower", String(best));
    } catch {}
  }, [best]);
  const down = state === "fallen";
  const goal = Math.max(10, before);
  const lit = state === "ready" ? tower.bright() : -1;
  // Facts stay found when the tower falls.
  const [found, find] = useState<number[]>([]);
  const fact = last < 0 ? -1 : tower.factOn(last);
  if (fact >= 0 && !found.includes(fact)) find([...found, fact]);
  // Whoever plays from the keyboard is taken to the way back in.
  useEffect(() => {
    if (down && list.current?.form?.contains(document.activeElement)) rebuild.current?.focus();
  }, [down]);
  // The chosen block lights up as soon as a rebuilt tower offers it.
  useEffect(() => {
    if (document.activeElement === list.current) tower.mark(chosen);
  }, [chosen]);
  return (
    <div className="tower">
      <div className="tally">
        {/* The first move swaps the instructions for the score. */}
        <output>
          {moved || down || state === "falling" ? (
            <>
              <strong>{moved}</strong>
              <span>
                {!down && state !== "falling" && fact >= 0 ? (
                  <>
                    {facts[fact][1]} <NativeLink href={facts[fact][2]}>See it</NativeLink>
                  </>
                ) : (
                  <>
                    {down ? "It fell." : state === "falling" ? "There it goes." : `${moved === 1 ? "block" : "blocks"} moved. ${cheer(moved, goal)}`}
                    <br />
                    {down ? moved > goal ? "Your best yet." : `Can you beat ${Math.max(10, best)}?` : moved <= goal && `Beat ${goal}.`} {down && found.length > 0 && `You read ${found.length} of ${facts.length} blocks.`}
                  </>
                )}
              </span>
            </>
          ) : (
            "All 18 projects and three jobs are in here. Pull a block out to read about one, and it goes back on top. Start with the gold one."
          )}
        </output>
        {down && (
          <button
            ref={rebuild}
            type="button"
            className="act"
            onClick={(e) => {
              tower.again();
              // This button goes away, so a keyboard moves on to the list of blocks.
              if (!e.detail) list.current?.focus();
            }}
          >
            Build it again
          </button>
        )}
      </div>
      <p className="feel" aria-hidden="true" data-feel={lit < 0 ? undefined : tower.feel(lit)}>
        {lit >= 0 && feels[tower.feel(lit)]}
      </p>
      <button type="button" className="hush" data-quiet="" aria-pressed={sound} onClick={toggleSound}>
        Sound {sound ? "on" : "off"}
      </button>
      {/* The same game without a pointer. It appears when the keyboard reaches it. */}
      <form
        className="tower-keys"
        onSubmit={(e) => {
          e.preventDefault();
          tower.take(chosen);
        }}
      >
        <label>
          Choose a block
          <select
            ref={list}
            value={chosen}
            onFocus={() => tower.mark(chosen)}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {choices.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Pull it out</button>
      </form>
    </div>
  );
}
