import { coverTransitions } from "@/lib/cover-transitions";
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
import { ProjectCounts } from "@/components/project-counts";

const space = localFont({
  src: "../public/fonts/space-grotesk-700.woff2",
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
});

const siteUrl = "https://danielcchristopher.github.io";

const siteDescription =
  "Meet Daniel Christopher, based in Manchester. Explore interactive tools, websites, campaigns in German and customer research, with the decisions behind each project.";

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
    apple: publicPath("/identity/avatar.png"),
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
        url: `${siteUrl}${publicPath("/identity/share.jpg")}`,
        width: 1200,
        height: 630,
        alt: "Daniel Christopher · Selected work",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Christopher | Portfolio",
    description: siteDescription,
    images: [`${siteUrl}${publicPath("/identity/share.jpg")}`],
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
      data-theme="gold"
      lang="en"
      className={`${space.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{__html:coverTransitions}}/>
        <script dangerouslySetInnerHTML={{__html:`try{if(location.pathname==='/'||location.pathname.endsWith('index.html')){if(sessionStorage.getItem('visited'))document.documentElement.dataset.return='yes';sessionStorage.setItem('visited','1')}}catch{}`}}/>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=sessionStorage.getItem('portfolio-theme');if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'gold'}catch(e){}`,
          }}
        />
      </head>
      <body className="portfolio-site">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        {children}
        <ProjectCounts />
      </body>
    </html>
  );
}
