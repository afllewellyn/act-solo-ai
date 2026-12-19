import { comparePages } from "../content/compare";

/**
 * Public pages that search engines should see. Plain data with no React imports,
 * so the build (sitemap, prerender) and the app read the same list.
 */
export const SITE_URL = "https://actsolo.ai";

export type SiteRoute = {
  path: string;
  /** Date of the last real content change (YYYY-MM-DD). */
  lastmod: string;
  changefreq: "weekly" | "monthly" | "yearly";
  priority: number;
  /** Render this page to static HTML at build time. */
  prerender: boolean;
};

export const siteRoutes: SiteRoute[] = [
  { path: "/", lastmod: "2026-12-19", changefreq: "weekly", priority: 1.0, prerender: true },
  { path: "/help", lastmod: "2026-12-19", changefreq: "monthly", priority: 0.7, prerender: true },
  { path: "/coaching", lastmod: "2026-12-19", changefreq: "monthly", priority: 0.8, prerender: true },
  { path: "/best-ai-self-taping-app-2026", lastmod: "2026-12-19", changefreq: "monthly", priority: 0.8, prerender: true },
  // The compare pages take their lastmod from the date their facts were checked.
  ...comparePages.map((p) => ({
    path: p.path,
    lastmod: p.lastmod,
    changefreq: "monthly" as const,
    priority: p.priority,
    prerender: true,
  })),
  { path: "/contact", lastmod: "2026-10-10", changefreq: "yearly", priority: 0.5, prerender: true },
  { path: "/privacy", lastmod: "2026-12-19", changefreq: "yearly", priority: 0.3, prerender: true },
  { path: "/terms", lastmod: "2026-10-08", changefreq: "yearly", priority: 0.3, prerender: true },
];

/** Canonical URL for a path: site origin plus path, no trailing slash (except the home page). */
export function canonicalUrl(path: string): string {
  const clean = path === "/" ? "/" : path.replace(/\/+$/, "");
  return `${SITE_URL}${clean}`;
}

/** Paths that must not be crawled (app screens and the sign-in page). */
export const disallowedPaths = ["/login", "/manage-scripts", "/practice/", "/test-engine"];
