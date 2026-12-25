import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { publicPath } from "@/lib/paths";

/** Networks keep a preview under its address, so new pictures need a new number. */
export const sharePictures = "?v=2";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = publicPath(path);
  // A shared link shows the page's own first screen, when there is a picture of it.
  const own = `/share/${path.split("/").filter(Boolean).join("-")}.jpg`;
  const imagePath = publicPath(existsSync(join(process.cwd(), "public", own)) ? own : "/identity/share.jpg") + sharePictures;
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
          alt: `${title}, by Daniel Christopher`,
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
