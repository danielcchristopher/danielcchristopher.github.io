"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { carrierLeaves, money, reserveLeaves } from "@/lib/carrier-quote";
import { deliveryMonths } from "@/lib/olist-delivery-comparison";

// Every control in the hall changes the giant screen beside it, by leaving a number on its stop.
const tell = (control: HTMLElement, pick: number) => {
  control.closest<HTMLElement>("article")!.dataset.pick = String(pick);
};

/** Every option comes with what the screen then shows, for whoever cannot see it. */
export function Pick({ label, shown, options, lang }: { label: string; shown?: boolean; options: [name: ReactNode, screen: ReactNode][]; lang?: string }) {
  const [pick, choose] = useState(0);
  return (
    <>
      <div className="switch" role="group" aria-label={label}>
        {shown && <span aria-hidden="true">{label}</span>}
        {options.map(([name], i) => (
          <button
            type="button"
            key={i}
            lang={lang}
            aria-pressed={pick === i}
            onClick={(e) => {
              choose(i);
              tell(e.currentTarget, i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="hall-tells visually-hidden" role="status">
        {options[pick][1]}
      </p>
    </>
  );
}

export function Quote() {
  const [quote, set] = useState(320);
  const gap = reserveLeaves - carrierLeaves(quote);
  const answer = `${gap > 0 ? "Send the reserve van" : "Pay the carrier"}. It contributes ${money.format(Math.abs(gap))} more.`;
  return (
    <div className="dial">
      <label htmlFor="quote">Move the carrier’s quote</label>
      <output htmlFor="quote" aria-live="off">
        <strong>£{quote}</strong>
        <span>{answer}</span>
      </output>
      <input
        id="quote"
        type="range"
        min={260}
        max={350}
        step={5}
        value={quote}
        aria-valuetext={`£${quote}. ${answer}`}
        onChange={(e) => {
          set(Number(e.target.value));
          tell(e.target, Number(e.target.value));
        }}
      />
    </div>
  );
}

const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const count = new Intl.NumberFormat("en-GB");
export const march = deliveryMonths.findIndex(([key]) => key === "2018-03");
export function Months() {
  const [index, turn] = useState(march);
  const [key, , late, eligible] = deliveryMonths[index];
  const name = month.format(new Date(key + "-15T12:00:00Z")),
    rate = ((100 * late) / eligible).toFixed(1) + "%";
  return (
    <div className="dial">
      <label htmlFor="month">Choose a month</label>
      <output htmlFor="month" aria-live="off">
        <strong>{rate}</strong>
        <span>late in {name}</span>
      </output>
      <input
        id="month"
        type="range"
        min={0}
        max={deliveryMonths.length - 1}
        value={index}
        aria-valuetext={`${name}, ${rate} late, ${count.format(late)} of ${count.format(eligible)} eligible deliveries`}
        onChange={(e) => {
          turn(Number(e.target.value));
          tell(e.target, Number(e.target.value));
        }}
      />
    </div>
  );
}

/** The films loop, so the way to stop them stays in the corner for as long as their room is on screen. */
export function Films() {
  const button = useRef<HTMLButtonElement>(null);
  const [off, set] = useState(false);
  useEffect(() => {
    button.current!.closest<HTMLElement>("section")!.dataset.films = off ? "off" : "on";
  }, [off]);
  const name = off ? "Play the films" : "Pause the films";
  return (
    <button ref={button} type="button" className="hall-films" aria-label={name} title={name} onClick={() => set(!off)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={off ? "M8 5l11 7-11 7z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"} />
      </svg>
    </button>
  );
}
