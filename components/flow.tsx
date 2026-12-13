import Image from "next/image";
import { publicPath } from "@/lib/paths";

// The lettering stays legible if the visitor disables animation or scripting.
export function Lettering() {
  return (
    <svg
      className="lettering"
      viewBox="0 0 490 211"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path pathLength="1" d="M100 51C83 81 48 148 33 174" />
      <path
        pathLength="1"
        d="M14 95C19 57 155 -6 183 38C220 94 58 185 17 156C-3 142 94 131 155 136"
      />
      <path
        pathLength="1"
        d="M218 104C208 84 153 132 163 144C172 156 209 116 221 99C192 150 210 161 256 98C250 108 239 133 233 145C251 118 289 85 286 103C282 123 244 181 319 102C271 185 375 123 362 103C350 87 304 171 365 138C401 119 461 20 436 24C413 27 350 162 402 144C420 138 452 116 479 114"
      />
      <path pathLength="1" d="M331 74L336 66" />
    </svg>
  );
}
export function Flow() {
  return (
    <div className="flow">
      <Image
        className="portrait"
        src={publicPath("/daniel-portrait.webp")}
        width={1000}
        height={1500}
        alt="Daniel Christopher in a dinner jacket on a staircase"
        loading="eager"
        fetchPriority="high"
      />
      <div className="shutters" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <i key={i} style={{ animationDelay: i * 65 + "ms" }} />
        ))}
      </div>
      <div className="light-slit" aria-hidden="true" />
    </div>
  );
}
