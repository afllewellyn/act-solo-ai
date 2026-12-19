import { describe, it, expect } from 'vitest';
import { pageSeo } from '@/content/seo';
import { siteRoutes, canonicalUrl, disallowedPaths } from '@/routes/siteRoutes';

const pages = Object.values(pageSeo);

describe('page metadata', () => {
  it.each(pages.map((p) => [p.path, p] as const))('%s: title <= 60 and description <= 155 characters', (_p, page) => {
    expect(page.title.length).toBeGreaterThan(0);
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeGreaterThan(50);
    expect(page.description.length).toBeLessThanOrEqual(155);
  });

  it('has unique titles, descriptions and paths', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
  });

  it('keeps retired or unsupported wording out', () => {
    expect(JSON.stringify(pages)).not.toMatch(/lovable|record auditions|early access/i);
  });
});

describe('site routes', () => {
  it('has a metadata entry for every route, and none for the noindex ones', () => {
    const seoPaths = new Set(pages.filter((p) => !('noindex' in p && p.noindex)).map((p) => p.path));
    expect(new Set(siteRoutes.map((r) => r.path))).toEqual(seoPaths);
  });

  it('never lists a disallowed path', () => {
    siteRoutes.forEach((r) => {
      disallowedPaths.forEach((d) => expect(r.path.startsWith(d)).toBe(false));
    });
  });

  it('uses valid dates and priorities', () => {
    siteRoutes.forEach((r) => {
      expect(r.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.priority).toBeGreaterThan(0);
      expect(r.priority).toBeLessThanOrEqual(1);
    });
  });

  it('builds canonical URLs without trailing slashes', () => {
    expect(canonicalUrl('/')).toBe('https://actsolo.ai/');
    expect(canonicalUrl('/help')).toBe('https://actsolo.ai/help');
    expect(canonicalUrl('/help/')).toBe('https://actsolo.ai/help');
  });
});
