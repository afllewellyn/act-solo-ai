import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  NOT_STATED,
  POSITIONING,
  VERIFIED_ON,
  actsolo,
  allCompared,
  breadcrumbsFor,
  compareHub,
  comparePages,
  differenceOf,
  formatVerifiedDate,
  hubVerifiedOn,
  latestDate,
  rowLabels,
  rowOrder,
  type Cell,
  type Competitor,
} from '@/content/compare';
import { pageSeo } from '@/content/seo';
import { siteRoutes } from '@/routes/siteRoutes';

const sentenceCount = (text: string) => (text.match(/[.!?](\s|$)/g) ?? []).length;
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const cells = (tool: Competitor): Cell[] => rowOrder.map((row) => tool.rows[row]);
const allText = (tool: Competitor) =>
  JSON.stringify([
    tool.h1,
    tool.shortAnswer,
    tool.lead,
    tool.benefits,
    tool.note ?? '',
    tool.strongerAt,
    tool.actSoloStrongerAt,
    tool.chooseThemIf,
    tool.chooseActSoloIf,
    tool.faqs,
    cells(tool).map((c) => (c === NOT_STATED ? c : c.value)),
  ]);

// Words that would make a page read as marketing or as an attack on a rival.
const BANNED = /lovable|VERIFY|OWNER INPUT|unlimited|best app|#1|ultra-realistic|indistinguishable|\b(worse|worst|terrible|awful|clunky|scam|inferior|useless|rip-?off)\b/i;

describe('compare rows', () => {
  it('keeps to the core questions, in one order, with one label each', () => {
    expect([...rowOrder]).toEqual([
      'whatItIs',
      'platform',
      'price',
      'respondsToCues',
      'voices',
      'recordsVideo',
      'scriptUpload',
    ]);
    expect(new Set(rowOrder.map((r) => rowLabels[r])).size).toBe(rowOrder.length);
  });

  it('answers every row for ActSolo', () => {
    rowOrder.forEach((row) => expect(actsolo[row].value.trim()).not.toBe(''));
  });

  it("describes ActSolo's own limits plainly", () => {
    expect(actsolo.price.value).toMatch(/free/i);
    expect(actsolo.recordsVideo.value).toMatch(/^No\b/);
    expect(actsolo.scriptUpload.value).toMatch(/no file upload/i);
    expect(rowLabels.voices).toBe('Choice of AI voices');
  });

  it('never claims a voice for every character', () => {
    expect(JSON.stringify(actsolo)).not.toMatch(/every character|each character|per character|multiple characters|multi-?character/i);
  });
});

describe('positioning and dates', () => {
  it('uses the two agreed lines', () => {
    expect(POSITIONING.role).toBe('ActSolo is the reader, not the recorder. Bring your own camera.');
    expect(POSITIONING.summary).toBe('Free, in your browser, best on desktop.');
  });

  it('formats a verified date without locale surprises', () => {
    expect(formatVerifiedDate('2026-12-19')).toBe('December 19, 2026');
    expect(formatVerifiedDate('2027-03-01')).toBe('March 1, 2027');
  });

  it('refuses a date that is not YYYY-MM-DD instead of printing nonsense', () => {
    ['2026-13-01', '2026-12-00', '2026-12-19T10:00:00Z', 'December 19', ''].forEach((bad) =>
      expect(() => formatVerifiedDate(bad)).toThrow(/YYYY-MM-DD/),
    );
  });

  it('takes the latest of several dates', () => {
    expect(latestDate(['2026-12-01', '2027-01-05', '2026-12-19'])).toBe('2027-01-05');
    expect(latestDate(['2026-12-19'])).toBe('2026-12-19');
  });

  it('dates every tool and the hub', () => {
    expect(isDate(VERIFIED_ON)).toBe(true);
    allCompared.forEach((t) => expect(isDate(t.verifiedOn)).toBe(true));
    expect(hubVerifiedOn).toBe(latestDate(allCompared.map((t) => t.verifiedOn)));
    allCompared.forEach((t) => expect(t.verifiedOn <= hubVerifiedOn).toBe(true));
  });
});

describe.each(allCompared.map((t) => [t.name, t] as const))('%s', (_name, tool) => {
  it('has a path under /compare and a unique slug', () => {
    expect(tool.path).toMatch(/^\/compare\/[a-z0-9-]+$/);
    expect(allCompared.filter((t) => t.slug === tool.slug)).toHaveLength(1);
    expect(allCompared.filter((t) => t.path === tool.path)).toHaveLength(1);
  });

  it('answers every row, or says "Not stated"', () => {
    rowOrder.forEach((row) => {
      const cell = tool.rows[row];
      if (cell === NOT_STATED) return;
      expect(cell.value.trim()).not.toBe('');
    });
  });

  it('links every answer to a page listed in its sources', () => {
    const urls = tool.sources.map((s) => s.url);
    expect(new Set(urls).size).toBe(urls.length);
    tool.sources.forEach((s) => {
      expect(s.label.trim()).not.toBe('');
      expect(s.url).toMatch(/^https:\/\//);
    });
    cells(tool).forEach((cell) => {
      if (cell === NOT_STATED) return;
      expect(urls).toContain(cell.sourceUrl);
      if (cell.alsoSourceUrl) expect(urls).toContain(cell.alsoSourceUrl);
    });
  });

  it('shows the hub two sources that back at least one answer', () => {
    const used = new Set<string>();
    cells(tool).forEach((cell) => {
      if (cell === NOT_STATED) return;
      used.add(cell.sourceUrl);
      if (cell.alsoSourceUrl) used.add(cell.alsoSourceUrl);
    });
    // The hub shows only the first two sources, so at least one of them must be a page a cell links.
    const shown = tool.sources.slice(0, 2);
    shown.forEach((s) => expect(s.url).toMatch(/^https:\/\//));
    expect(shown.some((s) => used.has(s.url))).toBe(true);
  });

  it('opens with a three-sentence answer', () => {
    expect(sentenceCount(tool.shortAnswer)).toBe(3);
    expect(tool.shortAnswer).toContain('ActSolo');
  });

  it('names the page in its heading', () => {
    if (tool.kind === 'app') expect(tool.h1.startsWith(`ActSolo vs ${tool.name}: `)).toBe(true);
    else expect(tool.h1).toMatch(/AI reader vs human reader/i);
  });

  it('turns its heading into a one-line difference for the hub card', () => {
    const line = differenceOf(tool);
    expect(line).toMatch(/^[A-Z]/);
    expect(tool.h1.toLowerCase()).toContain(line.slice(1).toLowerCase());
    expect(line.length).toBeGreaterThan(10);
    expect(line).not.toMatch(/^ActSolo vs /);
  });

  it('stays lean: 2 to 3 points a side, 2 to 3 reasons to choose, 4 to 5 questions', () => {
    expect(tool.strongerAt.length).toBeGreaterThanOrEqual(2);
    expect(tool.strongerAt.length).toBeLessThanOrEqual(3);
    expect(tool.actSoloStrongerAt.length).toBeGreaterThanOrEqual(2);
    expect(tool.actSoloStrongerAt.length).toBeLessThanOrEqual(3);
    expect(tool.chooseThemIf.length).toBeGreaterThanOrEqual(2);
    expect(tool.chooseThemIf.length).toBeLessThanOrEqual(3);
    expect(tool.chooseActSoloIf.length).toBeGreaterThanOrEqual(2);
    expect(tool.chooseActSoloIf.length).toBeLessThanOrEqual(3);
    expect(tool.faqs.length).toBeGreaterThanOrEqual(4);
    expect(tool.faqs.length).toBeLessThanOrEqual(5);
  });

  it('has unique, complete FAQs', () => {
    expect(new Set(tool.faqs.map((f) => f.q)).size).toBe(tool.faqs.length);
    tool.faqs.forEach((f) => {
      expect(f.q.trim().endsWith('?')).toBe(true);
      expect(f.a.trim()).not.toBe('');
    });
  });

  it('opens with a short lead and three benefits that are about ActSolo alone', () => {
    const sentences = tool.lead.split(/(?<=[.!?])\s+/);
    expect(sentences.length).toBeGreaterThanOrEqual(2);
    expect(sentences.length).toBeLessThanOrEqual(4);
    expect(tool.benefits).toHaveLength(3);
    expect(new Set(tool.benefits.map((b) => b.title)).size).toBe(3);
    tool.benefits.forEach((b) => {
      const text = `${b.title} ${b.body}`;
      expect(b.title.trim().endsWith('.')).toBe(true);
      expect(b.body.trim()).not.toBe('');
      // Benefits describe ActSolo only. Claims about the other tool belong in the sourced table.
      expect(text).not.toContain(tool.name);
      expect(text).not.toMatch(/\b(each|every|per) character/i);
      expect(text).not.toMatch(/\b(pdf|upload|import)/i);
    });
    expect(tool.lead).not.toMatch(/\b(each|every|per) character/i);
  });

  it('keeps hype, placeholders and attacks out', () => {
    expect(allText(tool)).not.toMatch(BANNED);
  });

  it("leads ActSolo's strengths with its price and never gives it a voice per character", () => {
    expect(tool.actSoloStrongerAt[0]).toMatch(/free/i);
    expect(JSON.stringify([tool.actSoloStrongerAt, tool.chooseActSoloIf])).not.toMatch(
      /every character|each character|per character|multiple characters|multi-?character/i,
    );
  });

  it('has a metadata entry that matches its path', () => {
    const seo = Object.values(pageSeo).find((p) => p.path === tool.path);
    expect(seo).toBeTruthy();
    if (tool.kind === 'app') expect(seo!.title.startsWith(`ActSolo vs ${tool.name}`)).toBe(true);
  });

  it('is in the sitemap and prerendered', () => {
    const route = siteRoutes.find((r) => r.path === tool.path);
    expect(route).toBeTruthy();
    expect(route!.prerender).toBe(true);
    expect(route!.lastmod).toBe(tool.verifiedOn);
  });
});

describe('Cold Read', () => {
  const cold = allCompared.find((t) => t.slug === 'coldread')!;

  it('tells the two apps with that name apart', () => {
    expect(cold.note).toMatch(/older app named coldRead/i);
    expect(cold.faqs.some((f) => /which cold read/i.test(f.q))).toBe(true);
  });
});

describe('the hub', () => {
  it('lists the hub first, then every head-to-head page', () => {
    expect(comparePages[0].path).toBe('/compare');
    expect(comparePages[0].priority).toBeGreaterThan(comparePages[1].priority);
    expect(comparePages.slice(1).map((p) => p.path)).toEqual(allCompared.map((t) => t.path));
  });

  it('has a metadata entry, an image and a sitemap row', () => {
    expect(pageSeo.compare.path).toBe('/compare');
    expect(pageSeo.compare.ogImage).toBe('https://actsolo.ai/og-compare.jpg');
    expect(siteRoutes.some((r) => r.path === '/compare' && r.prerender)).toBe(true);
  });

  it('ships the share image it points to', () => {
    const file = path.join(process.cwd(), 'public', 'og-compare.jpg');
    expect(existsSync(file)).toBe(true);
    const bytes = readFileSync(file);
    expect([bytes[0], bytes[1], bytes[2]]).toEqual([0xff, 0xd8, 0xff]);
    expect(bytes.length).toBeLessThan(300_000);
  });

  it('gives short answers to a few choosing questions', () => {
    expect(compareHub.choose.length).toBeGreaterThanOrEqual(3);
    expect(compareHub.choose.length).toBeLessThanOrEqual(4);
    compareHub.choose.forEach((c) => {
      expect(c.q.endsWith('?')).toBe(true);
      expect(c.a).toContain('ActSolo');
    });
    expect(JSON.stringify(compareHub)).not.toMatch(BANNED);
  });

  it('says it is a short list of questions, not a full feature list', () => {
    expect(compareHub.method).toMatch(/not a full feature list/i);
  });

  it('builds breadcrumbs that end on the page itself', () => {
    expect(breadcrumbsFor().map((b) => b.name)).toEqual(['Home', 'Compare']);
    allCompared.forEach((t) => {
      const trail = breadcrumbsFor(t);
      expect(trail.map((b) => b.name)).toEqual(['Home', 'Compare', t.crumb]);
      expect(trail[2].path).toBe(t.path);
    });
  });
});
