import type { Metadata } from "next";
import { publicPath } from "@/lib/paths";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image = { url: "/og-daniel-christopher.png", alt: "Daniel Christopher’s portfolio" },
): Metadata {
  const canonical = publicPath(path);
  const imagePath = publicPath(image.url);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | Daniel Christopher`,
      description,
      url: canonical,
      type: "website",
      siteName: "Daniel Christopher",
      locale: "en_GB",
      images: [
        {
          url: imagePath,
          width: 1200,
          height: 630,
          alt: image.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Daniel Christopher`,
      description,
      images: [imagePath],
    },
  };
}
