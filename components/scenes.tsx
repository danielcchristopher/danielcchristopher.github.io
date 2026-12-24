"use client";
import { Lens } from "./lens";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FirstCommuteArtwork } from "./campaign-creative";
import { chartSpan, columnAt } from "@/lib/order-columns";
import { loadGsap } from "@/lib/gsap";
import { deliveryMonths } from "@/lib/olist-delivery-comparison";
import { monthTrend } from "@/lib/olist-reconstruction-data";

// Each control changes the object beside it by editing the nearest spot.
function spotNear(el: HTMLElement) {
  return el.closest("[data-scene]")!.querySelector<HTMLElement>(".spot")!;
}

// The step crossing the reading line sets the object's pose and light.
function useFollow(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          const { act, light, turn } = (target as HTMLElement).dataset;
          Object.assign(spotNear(target as HTMLElement).dataset, act && { act }, light && { light }, turn && { turn });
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

export function TrustSwitch() {
  const [people, show] = useState(false);
  return (
    <div className="switch" role="group" aria-label="What the beads show">
      {["The model", "139 shoppers"].map((label, i) => (
        <button
          type="button"
          key={label}
          aria-pressed={people === Boolean(i)}
          onClick={(e) => {
            show(Boolean(i));
            spotNear(e.currentTarget).dataset.act = String(i);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const month = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const whole = new Intl.NumberFormat("en-GB");
const names = deliveryMonths.map(([key]) => month.format(new Date(key + "-15T12:00:00Z")));
const offset = monthTrend.indexOf(deliveryMonths[0]);
const march = deliveryMonths.findIndex(([key]) => key === "2018-03");

// Lines the slider up with the columns above it.
const share = (index: number) => (columnAt(index + offset) + chartSpan / 2) / chartSpan;
export function MonthDial() {
  const [index, turn] = useState(march);
  const slider = useRef<HTMLInputElement>(null);
  const taken = useRef(false);
  function pick(next: number) {
    turn(next);
    spotNear(slider.current!).dataset.pick = String(next + offset);
  }
  // Scrolling walks the months up to March 2018, until someone takes the slider.
  useEffect(() => {
    let live = true,
      stop = () => {};
    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (!live) return;
        const media = gsap.matchMedia();
        stop = () => media.revert();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const lock = slider.current!.closest<HTMLElement>(".land-lock")!;
          let shown = -1;
          const walk = ({ progress }: { progress: number }) => {
            // March arrives early and stays for the last part. Whoever jumps straight here starts with it.
            const next = location.hash === "#data" ? march : Math.min(march, Math.round(progress * 1.25 * march));
            if (taken.current || next === shown) return;
            shown = next;
            pick(next);
          };
          ScrollTrigger.create({
            trigger: lock.parentElement,
            start: "top 70%",
            // Where the chart does not lock, March arrives as it nears the top.
            end: () => `bottom ${(parseFloat(getComputedStyle(lock).top) || innerHeight * 0.12) + lock.offsetHeight}`,
            onUpdate: walk,
            onRefresh: walk,
          });
        });
      })
      // Without the library the chart stays on March.
      .catch(() => {});
    return () => {
      live = false;
      stop();
    };
  }, []);
  const [, , late, eligible] = deliveryMonths[index];
  const rate = ((100 * late) / eligible).toFixed(1) + "%";
  return (
    <div className="dial">
      <output htmlFor="month" aria-live="off">
        <strong>{rate}</strong>
        <span>
          late in {names[index]}
          <br />
          {whole.format(late)} of {whole.format(eligible)} eligible deliveries
        </span>
      </output>
      <input
        ref={slider}
        id="month"
        type="range"
        style={{
          marginLeft: `calc(${100 * share(0)}% - 15px)`,
          width: `calc(${100 * (share(deliveryMonths.length - 1) - share(0))}% + 30px)`,
        }}
        min={0}
        max={deliveryMonths.length - 1}
        value={index}
        aria-label="Purchase month"
        aria-valuetext={`${names[index]}, ${rate} late`}
        onChange={(e) => {
          taken.current = true;
          pick(Number(e.target.value));
        }}
      />
    </div>
  );
}

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
// From the simulation: the reserve van earns the same whatever the carrier charges,
// and the carrier plan loses a pound for every pound added to the quote.
const reserve = 640.93;
const carrierBeforeQuote = 945.31;

export function CarrierQuote() {
  const [quote, set] = useState(320);
  const carrier = carrierBeforeQuote - quote;
  const gap = reserve - carrier;
  return (
    <div className="dial quote">
      <output htmlFor="quote" aria-live="off">
        <strong>£{quote}</strong>
        <span>
          {gap > 0 ? "Send the reserve van." : "Pay the carrier."}
          <br />
          It contributes {money.format(Math.abs(gap))} more.
        </span>
      </output>
      <input
        id="quote"
        type="range"
        min={260}
        max={350}
        step={5}
        value={quote}
        aria-label="Carrier quote in pounds"
        aria-valuetext={`£${quote}. ${gap > 0 ? "Reserve van" : "Carrier"} contributes ${money.format(Math.abs(gap))} more`}
        onChange={(e) => set(Number(e.target.value))}
      />
      <dl>
        <div data-best={gap > 0 || undefined}>
          <dt>Reserve van</dt>
          <dd>{money.format(reserve)}</dd>
        </div>
        <div data-best={gap <= 0 || undefined}>
          <dt>Carrier</dt>
          <dd>{money.format(carrier)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function CommuteAds() {
  return (
    <Lens>
    <div className="ads">
      {(["first_ride", "questions"] as const).map((id) => (
        <figure key={id}>
          <FirstCommuteArtwork variant={id} />
          <figcaption>{id === "first_ride" ? "Instagram Story" : "Instagram feed"}</figcaption>
        </figure>
      ))}
    </div>
    </Lens>
  );
}
