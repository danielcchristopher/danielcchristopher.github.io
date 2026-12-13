import { useId } from "react";
export const stroke =
  "M111 18C85 5 71 22 58 41C49 54 41 64 25 64H9L19 16H32C49 16 57 36 64 46C75 64 86 70 107 59";
export function Mark() {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      className="monogram"
      width="61"
      height="40"
      viewBox="0 0 120 80"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={14}
    >
      <defs>
        <mask id={uid + "under"}>
          <path
            d={stroke}
            stroke="white"
            pathLength={1}
            style={{ strokeDasharray: ".39 1" }}
          />
        </mask>
        <filter
          id={uid + "shade"}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="2.25" />
        </filter>
      </defs>
      <path d={stroke} pathLength={1} className="dc-base" />
      <g className="dc-fold">
        <g mask={"url(#" + uid + "under)"}>
          <path
            d={stroke}
            pathLength={1}
            style={{ strokeDasharray: "0 .65 .35 1" }}
            stroke="#361A05"
            strokeWidth={16}
            opacity={0.79}
            filter={"url(#" + uid + "shade)"}
          />
        </g>
        <path
          d={stroke}
          pathLength={1}
          style={{ strokeDasharray: "0 .65 .35 1" }}
        />
      </g>
    </svg>
  );
}
export function Arrow({
  turn = 0,
  size = 20,
}: {
  turn?: number;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      style={{ rotate: turn + "deg" }}
    >
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}
