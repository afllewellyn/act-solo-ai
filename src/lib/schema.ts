import type { Faq } from "@/content/faqs";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/content/seo";
import { COACHING_BOOKING_URL, COACHING_PRICE_USD } from "@/content/coaching";
import { SITE_URL, canonicalUrl } from "@/routes/siteRoutes";

/** JSON-LD builders. Every node has a stable @id so nodes can point at each other. */
export type JsonLdNode = { "@type": string | string[]; "@id": string; [key: string]: unknown };

export const ids = {
  organization: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  software: `${SITE_URL}/#software`,
  webpage: (path: string) => `${canonicalUrl(path)}#webpage`,
  breadcrumb: (path: string) => `${canonicalUrl(path)}#breadcrumb`,
  faq: (path: string) => `${canonicalUrl(path)}#faq`,
  article: (path: string) => `${canonicalUrl(path)}#article`,
  service: (path: string) => `${canonicalUrl(path)}#service`,
};

export const AUTHOR = { name: "Andrew F. Llewellyn", url: "https://www.andrewfllewellyn.com/" };

const authorNode = () => ({ "@type": "Person", "@id": `${AUTHOR.url}#person`, name: AUTHOR.name, url: AUTHOR.url });

export const organizationNode = (): JsonLdNode => ({
  "@type": "Organization",
  "@id": ids.organization,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/actsolo-logo-color.png` },
});

export const websiteNode = (): JsonLdNode => ({
  "@type": "WebSite",
  "@id": ids.website,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  description: "AI scene partner & self-tape reader for actors who need to nail self-tapes solo",
  inLanguage: "en",
  publisher: { "@id": ids.organization },
});

export const webPageNode = (opts: {
  path: string;
  name: string;
  description: string;
  type?: string;
  about?: string;
  /** Date the page's facts were last checked (YYYY-MM-DD), when the page shows one. */
  dateModified?: string;
  author?: boolean;
}): JsonLdNode => ({
  "@type": opts.type ?? "WebPage",
  "@id": ids.webpage(opts.path),
  url: canonicalUrl(opts.path),
  name: opts.name,
  description: opts.description,
  inLanguage: "en",
  isPartOf: { "@id": ids.website },
  ...(opts.about ? { about: { "@id": opts.about } } : {}),
  ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
  ...(opts.author ? { author: authorNode() } : {}),
});

export const breadcrumbNode = (path: string, crumbs: Array<{ name: string; path: string }>): JsonLdNode => ({
  "@type": "BreadcrumbList",
  "@id": ids.breadcrumb(path),
  itemListElement: crumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: canonicalUrl(c.path),
  })),
});

export const softwareApplicationNode = (): JsonLdNode => ({
  "@type": "SoftwareApplication",
  "@id": ids.software,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description:
    "A free web app that works as an AI scene partner and self-tape reader for actors. It runs in your browser and works best on desktop.",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  audience: { "@type": "PeopleAudience", audienceType: "Actors" },
  publisher: { "@id": ids.organization },
});

export const serviceNode = (path: string): JsonLdNode => ({
  "@type": "Service",
  "@id": ids.service(path),
  name: "One-on-one online acting coaching",
  serviceType: "Acting coaching",
  description:
    "A one-hour virtual coaching session built around your next audition: audition prep, monologue selection, self-tape review, and a brand overview.",
  provider: {
    "@type": "Person",
    name: "Anna Cameron",
    worksFor: { "@type": "Organization", name: "Cameraon Creative" },
  },
  offers: {
    "@type": "Offer",
    price: COACHING_PRICE_USD,
    priceCurrency: "USD",
    url: COACHING_BOOKING_URL,
    description: "One-hour virtual session",
  },
});

export const articleNode = (opts: {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
}): JsonLdNode => ({
  "@type": "Article",
  "@id": ids.article(opts.path),
  headline: opts.headline,
  description: opts.description,
  url: canonicalUrl(opts.path),
  image: DEFAULT_OG_IMAGE,
  datePublished: opts.datePublished,
  dateModified: opts.dateModified,
  mainEntityOfPage: { "@id": ids.webpage(opts.path) },
  author: authorNode(),
  publisher: { "@id": ids.organization },
});

/** FAQPage built from the same strings the page shows. */
export const faqPageNode = (path: string, faqs: Faq[]): JsonLdNode => ({
  "@type": "FAQPage",
  "@id": ids.faq(path),
  isPartOf: { "@id": ids.webpage(path) },
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

export const graph = (...nodes: JsonLdNode[]) => ({ "@context": "https://schema.org", "@graph": nodes });

/** Serialise JSON-LD so it can never close the surrounding script tag. */
export const serializeJsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");
