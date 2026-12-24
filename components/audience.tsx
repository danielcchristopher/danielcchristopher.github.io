"use client";
import { Flock } from "./flock";
import { useState } from "react";
import Image from "next/image";
import { publicPath } from "@/lib/paths";
import { NativeLink } from "./native-link";

const screens = [
  {
    label: "Staff",
    image: "/covers/murmuration.webp",
    href: "/murmuration/",
    alt: "Reviewing membership applications on the staff landing page",
  },
  {
    label: "Members",
    image: "/og-members.jpg",
    href: "/murmuration/members.html",
    alt: "Finding a credit union on the member landing page",
  },
];
export function Audience({ detailed = false }: { detailed?: boolean }) {
  const [index, select] = useState(0);
  const screen = screens[index];
  return (
    <figure>
      <div className="audience">
        <Image
          className="pier"
          fill
          alt=""
          src={publicPath("/murmuration/assets/brighton-murmuration-1000.webp")}
        />
        <Flock side={index} />
        <NativeLink href={screen.href} className="scene murmuration" aria-label="Explore the Murmuration website">
          <Image
            src={publicPath(screen.image)}
            key={screen.label}
            width={index ? 1080 : 1200}
            height={index ? 648 : 675}
            alt={screen.alt}
          />
        </NativeLink>
        <div
          className="choice"
          data-cue="flight"
          role="group"
          aria-label="Compare the two landing pages"
          data-alt={index === 1}
        >
          {screens.map(({ label }, i) => (
            <button
              key={label}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {detailed && (
        <nav
          aria-label="Explore this journey"
          className="flight-paths"
          aria-live="polite"
        >
          <div key={index}>
            {index ? (
              <>
                <NativeLink href="/murmuration/members.html#loan-title">
                  Plan a loan
                </NativeLink>
                <NativeLink href="/murmuration/members.html#cta-title">
                  Find a credit union
                </NativeLink>
              </>
            ) : (
              <>
                <NativeLink href="/murmuration/platform.html">
                  See the platform
                </NativeLink>
                <NativeLink href="/murmuration/switching.html">
                  Plan a switch
                </NativeLink>
              </>
            )}
          </div>
        </nav>
      )}
      <figcaption className="visually-hidden" aria-live="polite">
        {screen.alt} · West Pier photo by Hamish Duncan
        <noscript>
          {" · "}
          <NativeLink href="/murmuration/members.html">
            Open the member page
          </NativeLink>
        </noscript>
      </figcaption>
    </figure>
  );
}
