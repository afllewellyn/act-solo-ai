/* eslint-disable @typescript-eslint/no-explicit-any -- JSON-LD from the head entry is inspected loosely on purpose */
import { describe, it, expect } from 'vitest';
import { render } from '@/entry-prerender';
import { AUTHOR } from '@/lib/schema';
import {
  NOT_STATED,
  allCompared,
  breadcrumbsFor,
  compareHub,
  differenceOf,
  hubVerifiedOn,
  rowOrder,
  type Competitor,
} from '@/content/compare';
import { pageSeo, type PageKey } from '@/content/seo';

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const visible = (html: string) =>
  decode(
    html
      .replace(/<!--.*?-->/g, '')
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' '),
  );
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const tbody = (html: string) => html.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0] ?? '';
const keyFor = (path: string) => (Object.keys(pageSeo) as PageKey[]).find((k) => pageSeo[k].path === path)!;
const graphNodes = (head: { jsonLd?: unknown } | null): any[] => (head?.jsonLd as any)?.['@graph'] ?? [];
const main = (html: string) => html.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? '';
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// An opening <a> tag, reading past any quoted attribute value (class names can hold a ">").
const A_OPEN = '<a\\b(?:[^>"]|"[^"]*")*';
/** True when the HTML has a link to `href` whose text is exactly `label`. */
const hasLink = (html: string, href: string, label: string) =>
  new RegExp(`${A_OPEN}\\bhref="${escapeRe(href)}"(?:[^>"]|"[^"]*")*>\\s*${escapeRe(label)}(?:<span class="sr-only">[^<]*</span>)?\\s*</a>`).test(html);
/** True when the HTML has a card link to `href` whose first line is `label`. */
const hasCard = (html: string, href: string, label: string) =>
  new RegExp(`${A_OPEN}\\bhref="${escapeRe(href)}"(?:[^>"]|"[^"]*")*><span[^>]*>${escapeRe(label)}</span>`).test(html);
/** Every link tag that opens a new tab. Each one must carry its own rel, not just the page as a whole. */
const newTabTags = (html: string) => (html.match(new RegExp(`${A_OPEN}>`, 'g')) ?? []).filter((t) => /target="_blank"/.test(t));

/** Links inside the page content (not the site header or footer) that would open in the same tab. */
const sameTabLinks = (html: string) =>
  (main(html).match(new RegExp(`${A_OPEN}>`, 'g')) ?? []).filter((t) => /\bhref="/.test(t) && !/target="_blank"/.test(t));

/** Readers see answers only: no check date, no source line and no link out to a vendor. */
const expectNoDatesOrSources = (html: string, text: string) => {
  expect(text).not.toMatch(/Comparison, checked|Compared on|Source:|Sources|Every source/);
  expect(text).not.toMatch(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d\d/);
  // The author's own site is the one outside link these pages may show.
  expect(main(html).split(`href="${AUTHOR.url}"`).join('')).not.toMatch(/href="https?:/);
};

/** The author link is the only one that may add "author" to its rel. */
const expectOwnRel = (tag: string) =>
  expect(tag).toContain(tag.includes(`href="${AUTHOR.url}"`) ? 'rel="noopener noreferrer author"' : 'rel="noopener noreferrer"');

/** A visible byline sits between the heading and the intro, and links the author's name. */
const expectByline = (html: string, intro: string) => {
  const between = html.slice(html.indexOf('</h1>'), html.indexOf('<p class="text-lg'));
  expect(visible(between)).toContain(`By ${AUTHOR.name}`);
  expect(visible(between)).toContain(', maker of ActSolo.AI');
  expect(between).toContain(`href="${AUTHOR.url}"`);
  expect(visible(html.slice(html.indexOf('<p class="text-lg')))).toContain(intro);
};

describe('/compare (hub)', () => {
  const { html, head } = render('/compare');
  const text = visible(html);

  it('declares its own head and schema', () => {
    expect(head?.title).toBe(pageSeo.compare.title);
    expect(head?.description).toBe(pageSeo.compare.description);
    expect(head?.path).toBe('/compare');
    expect(head?.ogImage).toBe('https://actsolo.ai/og-compare.jpg');
    const types = graphNodes(head).map((n) => n['@type']);
    expect(types).toContain('CollectionPage');
    expect(types).toContain('BreadcrumbList');
    expect(types).not.toContain('FAQPage');
  });

  it('has one h1 and breadcrumbs, with no date or source links', () => {
    expect(count(html, /<h1[\s>]/g)).toBe(1);
    expect(text).toContain(compareHub.h1);
    expectNoDatesOrSources(html, text);
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-current="page"');
  });

  it('names the author under the heading', () => {
    expectByline(html, compareHub.intro);
  });

  it('shows one keyboard-reachable table with a row per question', () => {
    expect(count(html, /<table[\s>]/g)).toBe(1);
    expect(html).toMatch(/role="region"[^>]*tabindex="0"|tabindex="0"[^>]*role="region"/);
    expect(html).toContain('<caption');
    expect(count(tbody(html), /<tr[\s>]/g)).toBe(rowOrder.length);
    expect(count(html, /scope="col"/g)).toBe(allCompared.length + 2);
    allCompared.forEach((t) => expect(text).toContain(t.name));
  });

  it('shows a card for every head-to-head page, with its one-line difference', () => {
    allCompared.forEach((t) => {
      expect(hasCard(html, t.path, t.crumb)).toBe(true);
      expect(text).toContain(differenceOf(t));
    });
    expect(html).toContain('href="/best-ai-self-taping-app-2026"');
  });

  it('opens every link in the page in a new tab, each with its own rel', () => {
    const tags = newTabTags(html);
    expect(tags.length).toBeGreaterThan(0);
    tags.forEach(expectOwnRel);
    expect(sameTabLinks(html)).toEqual([]);
  });

  it('answers the choosing questions in the page text', () => {
    compareHub.choose.forEach((c) => {
      expect(text).toContain(c.q);
      expect(text).toContain(c.a);
    });
  });

  it('has no FAQ accordion and no stray brand', () => {
    expect(count(html, /<details[\s>]/g)).toBe(0);
    expect(html).not.toMatch(/lovable/i);
  });
});

describe.each(allCompared.map((t) => [t.crumb, t] as const))('%s (render)', (_crumb, tool: Competitor) => {
  const { html, head } = render(tool.path);
  const text = visible(html);
  const key = keyFor(tool.path);

  it('declares its own head', () => {
    expect(head?.title).toBe(pageSeo[key].title);
    expect(head?.description).toBe(pageSeo[key].description);
    expect(head?.path).toBe(tool.path);
  });

  it('has one h1 and a short answer, with no date or source links', () => {
    expect(count(html, /<h1[\s>]/g)).toBe(1);
    expect(text).toContain(tool.h1);
    expect(text).toContain(tool.shortAnswer);
    expect(text).toContain(`Prices and features change; check ${tool.name}'s site for current details.`);
    expectNoDatesOrSources(html, text);
    if (tool.note) expect(text).toContain(tool.note);
  });

  it('names the author under the heading', () => {
    expectByline(html, tool.lead);
  });

  it('shows a table with a row per question', () => {
    expect(count(html, /<table[\s>]/g)).toBe(1);
    expect(count(tbody(html), /<tr[\s>]/g)).toBe(rowOrder.length);
    expect(html).toContain('<caption');
  });

  it('opens every link in the page in a new tab, each with its own rel', () => {
    const tags = newTabTags(html);
    expect(tags.length).toBeGreaterThan(0);
    tags.forEach(expectOwnRel);
    expect(sameTabLinks(html)).toEqual([]);
  });

  it('shows the lead and the three benefits near the top', () => {
    expect(text).toContain(tool.lead);
    const benefits = html.match(/<section[^>]*aria-labelledby="benefits-heading"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(benefits).not.toBe('');
    expect(count(benefits, /<li\b/g)).toBe(3);
    tool.benefits.forEach((b) => {
      expect(visible(benefits)).toContain(b.title);
      expect(visible(benefits)).toContain(b.body);
    });
    expect(html.indexOf('benefits-heading')).toBeLessThan(html.indexOf('<caption'));
  });

  it('shows the breadcrumb trail ending on this page', () => {
    const nav = html.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).not.toBe('');
    breadcrumbsFor(tool).forEach((crumb) => expect(visible(nav)).toContain(crumb.name));
    expect(nav).toContain('aria-current="page"');
    expect(hasLink(nav, '/compare', 'Compare')).toBe(true);
  });

  it('lists where each side is stronger and who should choose which', () => {
    const heading = tool.kind === 'human' ? 'Where a live human reader is stronger' : `Where ${tool.name} is stronger`;
    expect(text).toContain(heading);
    expect(text).toContain('Where ActSolo is stronger');
    expect(text).toContain('Which should you choose?');
    [...tool.strongerAt, ...tool.actSoloStrongerAt, ...tool.chooseThemIf, ...tool.chooseActSoloIf].forEach((line) =>
      expect(text).toContain(line),
    );
  });

  it('shows every FAQ answer in the HTML, in native details elements', () => {
    expect(count(html, /<details[\s>]/g)).toBe(tool.faqs.length);
    tool.faqs.forEach((f) => {
      expect(text).toContain(f.q);
      expect(text).toContain(f.a);
    });
  });

  it('puts the same FAQ in the schema, word for word', () => {
    const faq = graphNodes(head).find((n) => n['@type'] === 'FAQPage');
    expect(faq).toBeTruthy();
    expect(faq.mainEntity).toHaveLength(tool.faqs.length);
    faq.mainEntity.forEach((q: any, i: number) => {
      expect(q.name).toBe(tool.faqs[i].q);
      expect(q.acceptedAnswer.text).toBe(tool.faqs[i].a);
    });
  });

  it('dates the page and its breadcrumb trail in the schema', () => {
    const nodes = graphNodes(head);
    const page = nodes.find((n) => n['@type'] === 'WebPage');
    expect(page.dateModified).toBe(tool.verifiedOn);
    const crumbs = nodes.find((n) => n['@type'] === 'BreadcrumbList');
    expect(crumbs.itemListElement.map((i: any) => i.name)).toEqual(breadcrumbsFor(tool).map((b) => b.name));
  });

  it('asks for the sign-up and points back to the hub, in the page itself', () => {
    const body = main(html);
    expect(hasLink(body, '/login', 'Run lines with ActSolo, free')).toBe(true);
    expect(hasLink(body, '/compare', 'See all comparisons')).toBe(true);
    expect(html).not.toMatch(/lovable/i);
  });
});
