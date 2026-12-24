import { operationalProjects } from "@/lib/operational-projects";
import type { MetadataRoute } from "next";
import { publicPath } from "@/lib/paths";

export const dynamic = "force-static";

const siteUrl = "https://danielcchristopher.github.io";

const routes = [
  "",
  "/work",
  "/first-commute",
  "/spiegelruh",
  "/murmuration-redesign",
  "/bcu",
  "/credit-risk",
  "/decisions",
  "/research-case",
  "/sql",
  "/churn",
  "/powerbi",
  "/dissertation",
  "/profile",
  "/contact",
  "/cotton-and-crumb",
  "/cv",
  "/service-mix",
  "/olist-reconstruction",
  ...operationalProjects.map((project) => `/projects/${project.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${publicPath(route || "/")}`,
    lastModified: "2026-12-24",
    changeFrequency: route === "" ? "monthly" : "yearly",
    priority: route === "" ? 1 : route === "/work" ? 0.9 : 0.7,
  }));
}
