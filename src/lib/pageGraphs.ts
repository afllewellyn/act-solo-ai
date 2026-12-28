import { breadcrumbsFor, competitorBySlug, hubVerifiedOn, type CompetitorSlug } from "@/content/compare";
import { coachingFaqs, helpFaqs, homeFaqs } from "@/content/faqs";
import { pageSeo, type PageKey } from "@/content/seo";
import {
  articleNode,
  breadcrumbNode,
  faqPageNode,
  graph,
  ids,
  organizationNode,
  serviceNode,
  softwareApplicationNode,
  webPageNode,
  websiteNode,
} from "@/lib/schema";

const ARTICLE = {
  headline: "The Best AI Self-Taping App in 2026",
  datePublished: "2026-10-08",
  dateModified: "2026-12-19",
};

/** Which page key shows which tool. */
const compareSlugs: Partial<Record<PageKey, CompetitorSlug>> = {
  compareScenePartner: "scenepartner",
  compareColdRead: "coldread",
  compareLinus: "linus",
  compareCounterpart: "counterpart",
  compareHuman: "weaudition",
};

const crumbs = (key: PageKey, name: string) => [
  { name: "Home", path: "/" },
  { name, path: pageSeo[key].path },
];

/** One JSON-LD @graph per public page, or null when the page carries no schema. */
export function buildPageGraph(key: PageKey) {
  const page = pageSeo[key];
  const base = [organizationNode(), websiteNode()];
  const web = (type?: string, about?: string) =>
    webPageNode({ path: page.path, name: page.title, description: page.description, type, about });

  const slug = compareSlugs[key];
  if (slug) {
    const tool = competitorBySlug[slug];
    return graph(
      ...base,
      webPageNode({ path: page.path, name: page.title, description: page.description, dateModified: tool.verifiedOn, author: true }),
      breadcrumbNode(page.path, breadcrumbsFor(tool)),
      faqPageNode(page.path, tool.faqs),
    );
  }

  switch (key) {
    case "compare":
      return graph(
        ...base,
        webPageNode({
          path: page.path,
          name: page.title,
          description: page.description,
          type: "CollectionPage",
          dateModified: hubVerifiedOn,
          author: true,
        }),
        breadcrumbNode(page.path, breadcrumbsFor()),
      );
    case "home":
      return graph(...base, softwareApplicationNode(), web("WebPage", ids.software), faqPageNode(page.path, homeFaqs));
    case "help":
      return graph(...base, web(), breadcrumbNode(page.path, crumbs(key, "Help & FAQ")), faqPageNode(page.path, helpFaqs));
    case "coaching":
      return graph(
        ...base,
        web(),
        breadcrumbNode(page.path, crumbs(key, "Acting Coaching")),
        serviceNode(page.path),
        faqPageNode(page.path, coachingFaqs),
      );
    case "guide":
      return graph(
        ...base,
        web(),
        breadcrumbNode(page.path, crumbs(key, ARTICLE.headline)),
        articleNode({ path: page.path, description: page.description, ...ARTICLE }),
      );
    case "contact":
      return graph(...base, web("ContactPage"), breadcrumbNode(page.path, crumbs(key, "Contact")));
    case "privacy":
      return graph(...base, web(), breadcrumbNode(page.path, crumbs(key, "Privacy Policy")));
    case "terms":
      return graph(...base, web(), breadcrumbNode(page.path, crumbs(key, "Terms of Service")));
    default:
      return null;
  }
}
