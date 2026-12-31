import { coverTransitions } from "@/lib/cover-transitions";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { sharePictures } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import "./globals.css";
import "./bcu.css";
import "./visual-polish.css";
import "./layout-refinement.css";
import "./editorial-type.css";
import "./type-and-layout-fixes.css";
import "./operational-projects.css";
import "./portfolio.css";

import "./marketing.css";
import "./studio.css";
import "./motion.css";
import "./curiosity.css";
import "./gold.css";
import "./prism.css";
import "./silk.css";
import "./scroll-score.css";
import "./sequence.css";
import "./studies.css";
import "./finish.css";
import "./stage.css";
import { Seen } from "@/components/visit";
import { KeepPlace } from "@/components/keep-place";
import { ProjectCounts } from "@/components/project-counts";

const manrope = localFont({
  src: "../public/fonts/manrope-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-brand",
  display: "swap",
});

const siteUrl = "https://danielcchristopher.github.io";

const siteDescription =
  "Daniel Christopher, Manchester. Campaigns, websites, apps, research, data work and German copy, with the evidence behind each project and a game to play.";

// Dark from the very first moment, before any style has arrived.
export const viewport: Viewport = { themeColor: "#0b0a09", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Daniel Christopher | Campaigns, websites, apps and data",
    template: "%s | Daniel Christopher",
  },
  description: siteDescription,
  alternates: {
    canonical: publicPath("/"),
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: publicPath("/favicon.svg"),
    apple: publicPath("/identity/avatar.png"),
  },
  openGraph: {
    title: "Daniel Christopher | Campaigns, websites, apps and data",
    description: siteDescription,
    type: "website",
    url: `${siteUrl}${publicPath("/")}`,
    siteName: "Daniel Christopher",
    locale: "en_GB",
    images: [
      {
        url: `${siteUrl}${publicPath("/identity/share.jpg")}${sharePictures}`,
        width: 1200,
        height: 630,
        alt: "Daniel Christopher · Selected work",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Christopher | Campaigns, websites, apps and data",
    description: siteDescription,
    images: [`${siteUrl}${publicPath("/identity/share.jpg")}${sharePictures}`],
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Daniel Christopher",
  url: `${siteUrl}${publicPath("/")}`,
  sameAs: ["https://www.linkedin.com/in/daniel-christopher-3a42a0254"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Manchester",
    addressCountry: "GB",
  },
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "Manchester Metropolitan University",
    },
    { "@type": "CollegeOrUniversity", name: "Birmingham City University" },
  ],
  knowsLanguage: ["en", "de"],
  knowsAbout: [
    "Campaign planning",
    "Copywriting in English and German",
    "Web design",
    "Prototyping",
    "Survey research",
    "SQL",
    "Power BI",
    "DAX",
    "Excel",
    "SPSS",
    "SAS Enterprise Miner",
    "Regression analysis",
    "Credit risk",
    "Customer analytics",
    "Digital marketing",
    "Content strategy",
  ],
};

// Pictures below the first screen (see stage.css) wait until it has loaded, or until someone scrolls.
// Safari that has just been started may load a page before its window has any height. The page grows afterwards, so a link to a section is followed again, for four seconds or until someone touches the page.
const firstThingsFirst = `{const go=()=>{document.documentElement.dataset.loaded=""};addEventListener("load",()=>setTimeout(go,300));addEventListener("scroll",go,{once:true});if(!innerHeight&&location.hash){const land=()=>document.getElementById(location.hash.slice(1))?.scrollIntoView(),stop=()=>removeEventListener("resize",land);addEventListener("resize",land);addEventListener("pointerdown",stop,{once:true});setTimeout(stop,4000)}}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      data-theme="gold"
      lang="en"
      className={manrope.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{__html:coverTransitions}}/>
        <script dangerouslySetInnerHTML={{ __html: firstThingsFirst }} />
      </head>
      <body className="portfolio-site">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        {children}
        <ProjectCounts />
        <Seen />
        <KeepPlace />
      </body>
    </html>
  );
}
