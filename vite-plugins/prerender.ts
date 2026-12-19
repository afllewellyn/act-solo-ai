import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build, type Plugin, type ResolvedConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

/**
 * After the normal client build, render each marketing page to static HTML so
 * crawlers (most of which do not run JavaScript) get the real page: title,
 * canonical, headings, FAQ answers and JSON-LD. The browser still boots the full
 * app and replaces this markup. Also writes sitemap.xml from the route list.
 *
 * It runs inside `vite build`, with no browser, so it works wherever the site is built.
 * If rendering fails the plain single-page build is left as it is and a warning is printed.
 */
export function prerender(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "actsolo-prerender",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        if (config.build.ssr || config.mode === "development") return;
        const root = config.root;
        const outDir = path.resolve(root, config.build.outDir);
        const templatePath = path.join(outDir, "index.html");
        if (!fs.existsSync(templatePath)) return;

        const ssrDir = path.resolve(root, "node_modules/.cache/actsolo-prerender");
        try {
          await build({
            root,
            configFile: false,
            logLevel: "warn",
            mode: config.mode,
            plugins: [react()],
            resolve: { alias: { "@": path.resolve(root, "src") } },
            publicDir: false,
            ssr: { noExternal: true },
            build: {
              ssr: path.resolve(root, "src/entry-prerender.tsx"),
              outDir: ssrDir,
              emptyOutDir: true,
              rollupOptions: { output: { format: "es", entryFileNames: "entry-prerender.mjs" } },
            },
          });

          const mod = (await import(pathToFileURL(path.join(ssrDir, "entry-prerender.mjs")).href)) as {
            render: (p: string) => { html: string; head: unknown };
            renderHeadHtml: (head: unknown) => string;
            siteRoutes: Array<{ path: string; prerender: boolean }>;
            buildSitemap: (routes: unknown[]) => string;
            injectPage: (template: string, page: { html: string; headHtml: string; keepImagePreload?: boolean }) => string;
            outputPathFor: (routePath: string) => string;
          };
          const { siteRoutes, renderHeadHtml, buildSitemap, injectPage, outputPathFor } = mod;

          const template = fs.readFileSync(templatePath, "utf8");
          const written: string[] = [];
          for (const route of siteRoutes.filter((r) => r.prerender)) {
            const { html, head } = mod.render(route.path);
            if (!head) throw new Error(`${route.path} did not declare its head (missing <Seo>)`);
            if (!/<h1[\s>]/.test(html)) throw new Error(`${route.path} rendered without an <h1>`);
            const page = injectPage(template, {
              html,
              headHtml: renderHeadHtml(head),
              keepImagePreload: route.path === "/",
            });
            const target = path.join(outDir, outputPathFor(route.path));
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, page);
            // Also write /help.html next to /help/index.html: hosts differ on which one they
            // serve for the extensionless URL /help, and either one is the same page.
            if (route.path !== "/") fs.writeFileSync(path.join(outDir, `${route.path.replace(/^\/+/, "")}.html`), page);
            written.push(route.path);
          }
          fs.writeFileSync(path.join(outDir, "sitemap.xml"), buildSitemap(siteRoutes));
          config.logger.info(`\n[prerender] wrote ${written.length} pages and sitemap.xml: ${written.join(", ")}`);
        } catch (err) {
          config.logger.warn(
            `\n[prerender] FAILED, keeping the single-page build without prerendered pages: ${
              err instanceof Error ? err.stack || err.message : String(err)
            }`,
          );
          if (process.env.PRERENDER_STRICT === "1") throw err;
        } finally {
          fs.rmSync(ssrDir, { recursive: true, force: true });
        }
      },
    },
  };
}
