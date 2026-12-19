import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/content/seo";
import { canonicalUrl } from "@/routes/siteRoutes";
import { serializeJsonLd } from "@/lib/schema";

/** Everything a page contributes to <head>. */
export type HeadEntry = {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: unknown | null;
};

type MetaTag = { attr: "name" | "property"; key: string; content: string };

export function metaTags(e: HeadEntry): MetaTag[] {
  const ogTitle = e.ogTitle ?? e.title;
  const ogDescription = e.ogDescription ?? e.description;
  const image = e.ogImage ?? DEFAULT_OG_IMAGE;
  const tags: MetaTag[] = [
    { attr: "name", key: "description", content: e.description },
    { attr: "property", key: "og:type", content: e.type ?? "website" },
    { attr: "property", key: "og:site_name", content: SITE_NAME },
    { attr: "property", key: "og:url", content: canonicalUrl(e.path) },
    { attr: "property", key: "og:title", content: ogTitle },
    { attr: "property", key: "og:description", content: ogDescription },
    { attr: "property", key: "og:image", content: image },
    { attr: "name", key: "twitter:card", content: "summary_large_image" },
    { attr: "name", key: "twitter:title", content: ogTitle },
    { attr: "name", key: "twitter:description", content: ogDescription },
    { attr: "name", key: "twitter:image", content: image },
  ];
  if (e.noindex) tags.push({ attr: "name", key: "robots", content: "noindex, nofollow" });
  return tags;
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Head markup for the build-time prerender. */
export function renderHeadHtml(e: HeadEntry): string {
  const lines = [
    `<title>${escapeText(e.title)}</title>`,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl(e.path))}" />`,
    ...metaTags(e).map((t) => `<meta ${t.attr}="${t.key}" content="${escapeAttr(t.content)}" />`),
  ];
  if (e.jsonLd) lines.push(`<script type="application/ld+json" data-seo="jsonld">${serializeJsonLd(e.jsonLd)}</script>`);
  return lines.join("\n    ");
}

/** Apply a page's head tags in the browser; the returned function puts the previous head back. */
export function applyHead(e: HeadEntry): () => void {
  const restores: Array<() => void> = [];
  const prevTitle = document.title;
  document.title = e.title;
  restores.push(() => {
    document.title = prevTitle;
  });

  const upsert = (selector: string, create: () => HTMLElement, set: (el: HTMLElement) => void) => {
    let el = document.head.querySelector(selector) as HTMLElement | null;
    const created = !el;
    if (!el) {
      el = create();
      document.head.appendChild(el);
    }
    const snapshot = el.cloneNode() as HTMLElement;
    set(el);
    const target = el;
    restores.push(() => {
      if (created) target.remove();
      else
        Array.from(snapshot.attributes).forEach((a) => target.setAttribute(a.name, a.value));
    });
  };

  upsert(
    'link[rel="canonical"]',
    () => {
      const l = document.createElement("link");
      l.rel = "canonical";
      return l;
    },
    (el) => el.setAttribute("href", canonicalUrl(e.path)),
  );

  metaTags(e).forEach((t) =>
    upsert(
      `meta[${t.attr}="${t.key}"]`,
      () => {
        const m = document.createElement("meta");
        m.setAttribute(t.attr, t.key);
        return m;
      },
      (el) => el.setAttribute("content", t.content),
    ),
  );

  // A page without noindex must not inherit one from the page before it.
  if (!e.noindex) {
    const robots = document.head.querySelector('meta[name="robots"]');
    if (robots && robots.getAttribute("content")?.includes("noindex")) {
      const prev = robots.getAttribute("content")!;
      robots.setAttribute("content", "index, follow");
      restores.push(() => robots.setAttribute("content", prev));
    }
  }

  // Replace any JSON-LD already present (from the prerendered page or a previous route).
  const existing = Array.from(document.head.querySelectorAll('script[type="application/ld+json"]'));
  existing.forEach((s) => s.remove());
  let added: HTMLScriptElement | null = null;
  if (e.jsonLd) {
    added = document.createElement("script");
    added.type = "application/ld+json";
    added.setAttribute("data-seo", "jsonld");
    added.text = JSON.stringify(e.jsonLd);
    document.head.appendChild(added);
  }
  restores.push(() => {
    added?.remove();
    existing.forEach((s) => document.head.appendChild(s));
  });

  return () => restores.reverse().forEach((r) => r());
}
