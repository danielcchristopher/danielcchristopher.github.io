import type { Metadata } from "next";
import localFont from "next/font/local";
import { publicPath } from "@/lib/paths";
import "./globals.css";
import "./bcu.css";
import "./visual-polish.css";
import "./layout-refinement.css";
import "./editorial-type.css";
import "./type-and-layout-fixes.css";
import "./operational-projects.css";
import "./portfolio.css";
import "./folio-cover.css";
import "./home-clarity.css";
import "./marketing.css";

const plex = localFont({
  src: "../public/fonts/ibm-plex-sans-variable.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-grotesk",
  display: "swap",
});
const barlow = localFont({
  src: "../public/fonts/barlow-semi-condensed-700.woff2",
  weight: "700",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});
const manrope = localFont({
  src: "../public/fonts/manrope-variable.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-brand",
  display: "swap",
  preload: false,
});

const siteUrl = "https://danielcchristopher.github.io";

const siteDescription =
  "Digital marketing backed by analytics. Campaigns, customer research and analytics projects by Daniel Christopher, a native German speaker based in Manchester.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Daniel Christopher | Portfolio",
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
  },
  openGraph: {
    title: "Daniel Christopher | Portfolio",
    description: siteDescription,
    type: "website",
    url: `${siteUrl}${publicPath("/")}`,
    siteName: "Daniel Christopher",
    locale: "en_GB",
    images: [
      {
        url: `${siteUrl}${publicPath("/og-daniel-christopher.png")}`,
        width: 1200,
        height: 630,
        alt: "Daniel Christopher · Digital marketing backed by analytics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Christopher | Portfolio",
    description: siteDescription,
    images: [`${siteUrl}${publicPath("/og-daniel-christopher.png")}`],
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plex.variable} ${barlow.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className="portfolio-site">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
