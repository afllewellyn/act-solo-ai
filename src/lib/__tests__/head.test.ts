import { describe, it, expect, beforeEach } from 'vitest';
import { applyHead, metaTags, renderHeadHtml } from '@/lib/head';
import { buildPageGraph } from '@/lib/pageGraphs';
import { pageSeo } from '@/content/seo';

const entry = {
  title: 'Help & FAQ – ActSolo.AI',
  description: 'Answers about "ActSolo".',
  path: '/help',
  jsonLd: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': 'https://actsolo.ai/help#webpage' }] },
};

const q = (s: string) => document.head.querySelector(s);

describe('renderHeadHtml', () => {
  it('emits title, canonical, social tags and JSON-LD, escaped', () => {
    const html = renderHeadHtml(entry);
    expect(html).toContain('<title>Help &amp; FAQ – ActSolo.AI</title>');
    expect(html).toContain('<link rel="canonical" href="https://actsolo.ai/help" />');
    expect(html).toContain('content="Answers about &quot;ActSolo&quot;."');
    expect(html).toContain('property="og:url" content="https://actsolo.ai/help"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('type="application/ld+json"');
    expect(html).not.toContain('twitter:site');
  });

  it('adds robots noindex only when asked', () => {
    expect(renderHeadHtml(entry)).not.toContain('robots');
    expect(renderHeadHtml({ ...entry, noindex: true })).toContain('name="robots" content="noindex, nofollow"');
  });

  it('uses the page graph from the real data without breaking out of the script tag', () => {
    const html = renderHeadHtml({ ...pageSeo.help, jsonLd: buildPageGraph('help') });
    const m = html.match(/<script type="application\/ld\+json" data-seo="jsonld">([\s\S]*)<\/script>/)!;
    expect(JSON.parse(m[1])['@graph'].length).toBeGreaterThan(3);
  });

  it('drops the default og image only when a page supplies its own', () => {
    expect(metaTags(entry).find((t) => t.key === 'og:image')!.content).toBe('https://actsolo.ai/og-image.jpg');
    expect(metaTags({ ...entry, ogImage: 'https://actsolo.ai/x.jpg' }).find((t) => t.key === 'og:image')!.content).toBe('https://actsolo.ai/x.jpg');
  });
});

describe('applyHead', () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <title>Home</title>
      <meta name="description" content="Home description">
      <link rel="canonical" href="https://actsolo.ai/">
      <meta property="og:title" content="Home og">
      <script type="application/ld+json">{"static":true}</script>
    `;
  });

  it('applies tags and restores the previous head', () => {
    const restore = applyHead(entry);
    expect(document.title).toBe('Help & FAQ – ActSolo.AI');
    expect(q('meta[name="description"]')!.getAttribute('content')).toBe('Answers about "ActSolo".');
    expect((q('link[rel="canonical"]') as HTMLLinkElement).getAttribute('href')).toBe('https://actsolo.ai/help');
    expect(q('meta[property="og:url"]')!.getAttribute('content')).toBe('https://actsolo.ai/help');
    const scripts = document.head.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('data-seo')).toBe('jsonld');

    restore();
    expect(document.title).toBe('Home');
    expect(q('meta[name="description"]')!.getAttribute('content')).toBe('Home description');
    expect(q('link[rel="canonical"]')!.getAttribute('href')).toBe('https://actsolo.ai/');
    expect(q('meta[property="og:title"]')!.getAttribute('content')).toBe('Home og');
    expect(q('meta[property="og:url"]')).toBeNull();
    const after = document.head.querySelectorAll('script[type="application/ld+json"]');
    expect(after).toHaveLength(1);
    expect(after[0].textContent).toBe('{"static":true}');
  });

  it('adds noindex for a noindex page and never leaves it behind', () => {
    const restore = applyHead({ ...entry, noindex: true, jsonLd: null });
    expect(q('meta[name="robots"]')!.getAttribute('content')).toContain('noindex');
    expect(document.head.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
    restore();
    expect(q('meta[name="robots"]')).toBeNull();
  });

  it('a normal page clears a noindex left by an earlier page', () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex, nofollow">');
    const restore = applyHead(entry);
    expect(q('meta[name="robots"]')!.getAttribute('content')).toBe('index, follow');
    restore();
    expect(q('meta[name="robots"]')!.getAttribute('content')).toBe('noindex, nofollow');
  });
});
