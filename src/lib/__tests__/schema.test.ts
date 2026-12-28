/* eslint-disable @typescript-eslint/no-explicit-any -- JSON-LD fixtures are inspected loosely on purpose */
import { describe, it, expect } from 'vitest';
import { buildPageGraph } from '@/lib/pageGraphs';
import { serializeJsonLd } from '@/lib/schema';
import { pageSeo, type PageKey } from '@/content/seo';
import { coachingFaqs, helpFaqs, homeFaqs } from '@/content/faqs';

const keys = Object.keys(pageSeo) as PageKey[];
const indexable = keys.filter((k) => !('noindex' in pageSeo[k] && pageSeo[k].noindex));

type Node = Record<string, any>;
const nodes = (k: PageKey): Node[] => (buildPageGraph(k) as any)['@graph'];
const find = (k: PageKey, type: string) => nodes(k).find((n) => [].concat(n['@type']).includes(type as never));

const collectRefs = (value: unknown, out: string[] = []): string[] => {
  if (Array.isArray(value)) value.forEach((v) => collectRefs(v, out));
  else if (value && typeof value === 'object') {
    const o = value as Node;
    if (Object.keys(o).length === 1 && typeof o['@id'] === 'string') out.push(o['@id']);
    else Object.values(o).forEach((v) => collectRefs(v, out));
  }
  return out;
};

describe('page graphs', () => {
  it('login has no schema', () => {
    expect(buildPageGraph('login')).toBeNull();
  });

  it.each(indexable)('%s: round-trips as JSON with unique ids and resolvable references', (k) => {
    const g = buildPageGraph(k)!;
    expect(g['@context']).toBe('https://schema.org');
    const parsed = JSON.parse(serializeJsonLd(g));
    const list: Node[] = parsed['@graph'];
    const idList = list.map((n) => n['@id']);
    expect(new Set(idList).size).toBe(idList.length);
    list.forEach((n) => {
      expect(n['@type']).toBeTruthy();
      expect(n['@id']).toMatch(/^https:\/\/actsolo\.ai\//);
    });
    collectRefs(list).forEach((ref) => expect(idList).toContain(ref));
  });

  it.each(indexable)('%s: carries Organization, WebSite and a WebPage with the right url', (k) => {
    expect(find(k, 'Organization')).toBeTruthy();
    expect(find(k, 'WebSite')).toBeTruthy();
    const types = ['WebPage', 'ContactPage', 'CollectionPage'];
    const page = nodes(k).find((n) => types.includes(n['@type']))!;
    expect(page.url).toBe(`https://actsolo.ai${pageSeo[k].path === '/' ? '/' : pageSeo[k].path}`);
    expect(page.name).toBe(pageSeo[k].title);
  });

  it('never uses deprecated or unsupported markup', () => {
    const all = JSON.stringify(indexable.map((k) => buildPageGraph(k)));
    expect(all).not.toMatch(/HowTo|aggregateRating|"review"|lovable/i);
  });

  it('FAQPage matches the visible FAQ data on home, help and coaching only', () => {
    const expected: Array<[PageKey, { q: string; a: string }[]]> = [['home', homeFaqs], ['help', helpFaqs], ['coaching', coachingFaqs]];
    expected.forEach(([k, faqs]) => {
      const faq = find(k, 'FAQPage')!;
      expect(faq.mainEntity).toHaveLength(faqs.length);
      faq.mainEntity.forEach((q: Node, i: number) => {
        expect(q.name).toBe(faqs[i].q);
        expect(q.acceptedAnswer.text).toBe(faqs[i].a);
      });
    });
    (['guide', 'compare', 'contact', 'privacy', 'terms'] as PageKey[]).forEach((k) => expect(find(k, 'FAQPage')).toBeUndefined());
  });

  it('home describes a free web app', () => {
    const app = find('home', 'SoftwareApplication')!;
    expect(app.applicationCategory).toBe('MultimediaApplication');
    expect(app.operatingSystem).toBe('Web');
    expect(app.offers.price).toBe('0');
    expect(app.offers.priceCurrency).toBe('USD');
    expect(app.audience.audienceType).toBe('Actors');
  });

  it('coaching service matches the page price', () => {
    const svc = find('coaching', 'Service')!;
    expect(svc.offers.price).toBe('150');
    expect(svc.offers.priceCurrency).toBe('USD');
    expect(svc.provider.name).toBe('Anna Cameron');
    expect(JSON.stringify(coachingFaqs)).toContain('$150');
  });

  it('guide article has dates in order and an author', () => {
    const a = find('guide', 'Article')!;
    expect(a.datePublished <= a.dateModified).toBe(true);
    expect(a.author['@type']).toBe('Person');
    expect(a.author.name).toBe('Andrew F. Llewellyn');
    expect(a.headline).toBe('The Best AI Self-Taping App in 2026');
  });

  it('every compare page names the author', () => {
    (['compare', 'compareScenePartner', 'compareColdRead', 'compareLinus', 'compareCounterpart', 'compareHuman'] as PageKey[]).forEach(
      (k) => {
        const page = find(k, k === 'compare' ? 'CollectionPage' : 'WebPage')!;
        expect(page.author.name).toBe('Andrew F. Llewellyn');
      },
    );
  });

  it('inner pages have a breadcrumb that starts at Home', () => {
    (['help', 'coaching', 'guide', 'compare', 'contact', 'privacy', 'terms'] as PageKey[]).forEach((k) => {
      const b = find(k, 'BreadcrumbList')!;
      expect(b.itemListElement[0].name).toBe('Home');
      expect(b.itemListElement[0].item).toBe('https://actsolo.ai/');
      expect(b.itemListElement[1].item).toBe(`https://actsolo.ai${pageSeo[k].path}`);
    });
    expect(find('home', 'BreadcrumbList')).toBeUndefined();
  });
});
