import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Route, Routes } from "react-router-dom";
import { HeadProvider } from "@/components/site/Seo";
import type { HeadEntry } from "@/lib/head";
import { marketingRoutes } from "@/routes/marketingRoutes";
import { renderHeadHtml } from "@/lib/head";
import { siteRoutes } from "@/routes/siteRoutes";
import { buildSitemap, injectPage, outputPathFor } from "@/prerender/template";

// Re-exported so the Vite plugin (which cannot resolve the "@/" alias) uses the same code as the app.
export { renderHeadHtml, siteRoutes, buildSitemap, injectPage, outputPathFor };

/**
 * Build-time entry: renders one marketing page to HTML and returns the head tags
 * the page declared. Only the pages themselves are rendered (no auth, query or
 * toast providers), because nothing here needs them.
 */
export function render(path: string): { html: string; head: HeadEntry | null } {
  const collector: { entries: HeadEntry[] } = { entries: [] };
  const html = renderToString(
    <HeadProvider collector={collector}>
      <StaticRouter location={path}>
        <Routes>
          {marketingRoutes.map((r) => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
        </Routes>
      </StaticRouter>
    </HeadProvider>,
  );
  return { html, head: collector.entries[0] ?? null };
}
