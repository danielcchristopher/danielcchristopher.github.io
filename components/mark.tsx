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
        <mask
          id={uid + "cut"}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="120"
          height="80"
        >
          <rect width="120" height="80" fill="white" stroke="none" />
          <path
            d={stroke}
            stroke="black"
            strokeWidth={21}
            pathLength={1}
            style={{ strokeDasharray: "0 .706 .235 1" }}
          />
        </mask>
      </defs>
      <path
        d={stroke}
        mask={"url(#" + uid + "cut)"}
        pathLength={1}
        className="dc-base"
      />
      <path
        d={stroke}
        pathLength={1}
        style={{ strokeDasharray: "0 .65 .35 1" }}
      />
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
// A small stack of blocks with the gold one still in it. It marks every way into the game.
export function Blocks() {
  return (
    <svg className="blocks" aria-hidden="true" width="20" height="23" viewBox="0 0 20 23">
      <path d="M2 0h16v5H2zM2 12h16v5H2zM2 18h16v5H2z" />
      <path d="M7 6h16v5H7z" />
    </svg>
  );
}
