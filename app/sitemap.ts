import { operationalProjects } from "@/lib/operational-projects";
import type { MetadataRoute } from "next";
import { publicPath } from "@/lib/paths";

export const dynamic = "force-static";

const siteUrl = "https://danielcchristopher.github.io";

const editorialUpdates = new Set([
  "",
  "/work",
  "/first-commute",
  "/spiegelruh",
  "/murmuration-redesign",
  "/cotton-and-crumb",
  "/dissertation",
  "/cv",
  "/profile",
  "/contact",
  "/olist-reconstruction",
  "/work/loan-affordability",
  "/work/decision-intelligence",
  "/work/customer-intelligence",
  "/work/process-redesign",
  "/work/predictive-analytics",
  "/work/ecommerce-bi",
  "/projects/route-and-margin",
]);

const routes = [
  "",
  "/work",
  "/first-commute",
  "/spiegelruh",
  "/murmuration-redesign",
  "/bcu",
  "/work/loan-affordability",
  "/work/decision-intelligence",
  "/work/customer-intelligence",
  "/work/process-redesign",
  "/work/predictive-analytics",
  "/work/ecommerce-bi",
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
    lastModified: new Date((route === "" || route === "/work" || route.startsWith("/work/")) ? "2026-12-14" : editorialUpdates.has(route) ? "2026-12-12" : "2026-11-07"),
    changeFrequency: route === "" ? "monthly" : "yearly",
    priority: route === "" ? 1 : route === "/work" ? 0.9 : 0.7,
  }));
}
