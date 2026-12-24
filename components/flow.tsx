import { lettering } from "@/lib/lettering";

// The name writes itself in gold with the first paint. It needs no script.
export function Lettering() {
  return (
    <svg
      className="lettering"
      viewBox="0 0 490 211"
      fill="none"
      stroke="url(#ink)"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="60" y2="211">
        <stop stopColor="#fff1cf" />
        <stop offset=".45" stopColor="#ecc47c" />
        <stop offset="1" stopColor="#b98638" />
      </linearGradient>
      {lettering.map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
      <g className="glint">
        {lettering.slice(0, 3).map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}
