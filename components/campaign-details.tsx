"use client";
import { useState } from "react";

type Campaign = { name: string; sessions: number; orders: number };
export function CreatorCompare({ data }: { data: Campaign[] }) {
  const [rate, select] = useState(false);
  const values = data.map((row) =>
    rate ? (100 * row.orders) / row.sessions : row.sessions,
  );
  const top = Math.max(...values);
  return (
    <div className="creator-study">
      <div
        className="study-dial"
        role="group"
        data-cue="shift"
        aria-label="Compare fictional creator performance"
      >
        {["Visits", "Order rate"].map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={Boolean(i) === rate}
            onClick={() => select(!!i)}
          >
            {label}
          </button>
        ))}
      </div>
      <ol aria-live="polite" aria-label={rate ? "Orders per visit" : "Visits"}>
        {data.map((row, i) => (
          <li key={row.name} data-lead={values[i] === top}>
            <span>{row.name.split(" ")[0]}</span>
            <i
              aria-hidden="true"
              style={{ transform: "scaleX(" + values[i] / top + ")" }}
            />
            <strong>{rate ? values[i].toFixed(2) + "%" : values[i]}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}

const tasks = [
  ["Route", "Which turn would you like to practise before the morning rush?"],
  ["Lock", "Where can you leave your bike once you arrive?"],
  ["Bag", "What needs to stay dry on the way to work?"],
];
export function RidePlan() {
  const [done, setDone] = useState([false, false, false]);
  const count = done.filter(Boolean).length;
  return (
    <section className="ride-plan" aria-labelledby="ride-questions">
      <h2 id="ride-questions">Before your first ride</h2>
      <p>
        Tick each question you’ve thought through. Bring the rest to the
        workshop.
      </p>
      <div className="ride-progress" aria-hidden="true">
        <span style={{ width: (count / 3) * 100 + "%" }}>
          <svg
            viewBox="0 0 64 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            <circle cx="13" cy="25" r="11" />
            <circle cx="51" cy="25" r="11" />
            <path d="M13 25L23 10H44L31 25H13M31 25L20 5M14 5H25M51 25L41 2H49" />
          </svg>
        </span>
      </div>
      {tasks.map(([title, q], i) => (
        <label key={title}>
          <input
            type="checkbox"
            checked={done[i]}
            onChange={() => setDone(done.map((d, n) => (i === n ? !d : d)))}
          />
          <span>
            <strong>{title}</strong> {q}
          </span>
        </label>
      ))}
      <p role="status">
        {count === 3
          ? "All three covered. Bring your route to the workshop."
          : count + " of 3 covered"}
      </p>
    </section>
  );
}
