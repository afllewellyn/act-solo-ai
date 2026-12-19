/**
 * Pure helpers for the build-time prerender: put a rendered page and its head tags
 * into the built index.html, and write the sitemap. No Node or Vite imports, so
 * they can be unit tested.
 */
import { canonicalUrl, type SiteRoute } from "@/routes/siteRoutes";

/** Head tags that every page declares itself; remove the generic copies from the template. */
const MANAGED_HEAD = [
  /\s*<title>[\s\S]*?<\/title>/gi,
  /\s*<link\s+rel="canonical"[^>]*>/gi,
  /\s*<meta\s+name="(?:description|robots)"[^>]*>/gi,
  /\s*<meta\s+property="og:(?:type|site_name|url|title|description|image)"[^>]*>/gi,
  /\s*<meta\s+name="twitter:(?:card|title|description|image)"[^>]*>/gi,
  /\s*<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,
];

export function injectPage(
  template: string,
  page: { html: string; headHtml: string; keepImagePreload?: boolean },
): string {
  let out = template;
  for (const re of MANAGED_HEAD) out = out.replace(re, "");
  // The template preloads the home page hero image; other pages do not need it.
  if (!page.keepImagePreload) out = out.replace(/\s*<link\s+rel="preload"\s+as="image"[^>]*>/gi, "");
  if (!out.includes("</head>")) throw new Error("template has no </head>");
  out = out.replace("</head>", `    ${page.headHtml}\n  </head>`);
  const root = '<div id="root"></div>';
  if (!out.includes(root)) throw new Error('template has no empty <div id="root"></div>');
  // A function replacement, so "$&" and similar in the page text are not treated as patterns.
  return out.replace(root, () => `<div id="root">${page.html}</div>`);
}

/** Where a route's HTML file goes inside the build folder. */
export function outputPathFor(routePath: string): string {
  return routePath === "/" ? "index.html" : `${routePath.replace(/^\/+|\/+$/g, "")}/index.html`;
}

export function buildSitemap(routes: SiteRoute[]): string {
  const urls = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${canonicalUrl(r.path)}</loc>\n    <lastmod>${r.lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority.toFixed(1)}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
