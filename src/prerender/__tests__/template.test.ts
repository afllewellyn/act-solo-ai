import { describe, it, expect } from 'vitest';
import { buildSitemap, injectPage, outputPathFor } from '@/prerender/template';
import { siteRoutes } from '@/routes/siteRoutes';
import { marketingRoutes } from '@/routes/marketingRoutes';
import fs from 'node:fs';
import path from 'node:path';

const template = fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8');

describe('injectPage', () => {
  const page = {
    html: '<h1>Help</h1><p>Price is $& more $1</p>',
    headHtml: '<title>Help</title>\n    <link rel="canonical" href="https://actsolo.ai/help" />\n    <script type="application/ld+json" data-seo="jsonld">{}</script>',
  };

  it('puts the page into #root and its head tags before </head>', () => {
    const out = injectPage(template, page);
    expect(out).toContain('<div id="root"><h1>Help</h1><p>Price is $& more $1</p></div>');
    expect(out.indexOf('<title>Help</title>')).toBeLessThan(out.indexOf('</head>'));
  });

  it('leaves exactly one title, canonical, description and JSON-LD block', () => {
    const out = injectPage(template, { ...page, headHtml: page.headHtml + '\n<meta name="description" content="d" />' });
    expect(out.match(/<title>/g)).toHaveLength(1);
    expect(out.match(/rel="canonical"/g)).toHaveLength(1);
    expect(out.match(/name="description"/g)).toHaveLength(1);
    expect(out.match(/application\/ld\+json/g)).toHaveLength(1);
    expect(out).not.toContain('twitter:site');
  });

  it('keeps tags it does not manage', () => {
    const out = injectPage(template, page);
    expect(out).toContain('googletagmanager');
    expect(out).toContain('name="viewport"');
    expect(out).toContain('google-site-verification');
    expect(out).toContain('src="/src/main.tsx"');
  });

  it('keeps the hero image preload only when asked', () => {
    expect(injectPage(template, page)).not.toContain('rel="preload"');
    expect(injectPage(template, { ...page, keepImagePreload: true })).toContain('rel="preload"');
  });

  it('throws on a template it cannot fill', () => {
    expect(() => injectPage('<html></html>', page)).toThrow();
    expect(() => injectPage('<html><head></head><body></body></html>', page)).toThrow();
  });
});

describe('routes and sitemap', () => {
  it('maps routes to files', () => {
    expect(outputPathFor('/')).toBe('index.html');
    expect(outputPathFor('/help')).toBe('help/index.html');
    expect(outputPathFor('/best-ai-self-taping-app-2026')).toBe('best-ai-self-taping-app-2026/index.html');
  });

  it('builds a sitemap with every route, canonical URLs and lastmod', () => {
    const xml = buildSitemap(siteRoutes);
    siteRoutes.forEach((r) => {
      expect(xml).toContain(`<lastmod>${r.lastmod}</lastmod>`);
    });
    expect(xml).toContain('<loc>https://actsolo.ai/</loc>');
    expect(xml).toContain('<loc>https://actsolo.ai/help</loc>');
    expect(xml).not.toContain('/login');
    expect(xml.match(/<url>/g)).toHaveLength(siteRoutes.length);
  });

  it('prerenders exactly the pages the app serves as marketing routes', () => {
    expect(marketingRoutes.map((r) => r.path).sort()).toEqual(siteRoutes.filter((r) => r.prerender).map((r) => r.path).sort());
  });
});
