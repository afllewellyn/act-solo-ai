import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { StaticRouter } from 'react-router-dom/server';
import { homeFaqs, helpFaqGroups, helpFaqs, coachingFaqs, type Faq } from '@/content/faqs';
import { buildFaqPageSchema, serializeJsonLd } from '@/lib/faqSchema';
import { FaqSection } from '@/components/site/FaqSection';
import { FaqJsonLd } from '@/components/site/FaqJsonLd';

const sets: Array<[string, Faq[]]> = [
  ['home', homeFaqs],
  ['help', helpFaqs],
  ['coaching', coachingFaqs],
];

const text = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

describe('faq data', () => {
  it.each(sets)('%s: has unique questions and non-empty answers', (_n, faqs) => {
    expect(faqs.length).toBeGreaterThan(0);
    expect(new Set(faqs.map((f) => f.q)).size).toBe(faqs.length);
    faqs.forEach((f) => {
      expect(f.q.trim()).not.toBe('');
      expect(f.a.trim()).not.toBe('');
    });
  });

  it.each(sets)('%s: link text is part of the answer and the href is internal', (_n, faqs) => {
    faqs.filter((f) => f.link).forEach((f) => {
      expect(f.a).toContain(f.link!.text);
      expect(f.link!.href.startsWith('/')).toBe(true);
    });
  });

  it('has the agreed counts', () => {
    expect(homeFaqs).toHaveLength(9);
    expect(helpFaqGroups).toHaveLength(7);
    expect(coachingFaqs).toHaveLength(5);
  });

  it.each(sets)('%s: contains no placeholder or retired claims', (_n, faqs) => {
    const all = JSON.stringify(faqs);
    expect(all).not.toMatch(/VERIFY|OWNER INPUT|early access|lovable|record auditions|every character|each character|upload a PDF|text-to-speech/i);
  });
});

describe('faq schema parity', () => {
  it.each(sets)('%s: JSON-LD equals the visible text word for word', (_n, faqs) => {
    const schema = buildFaqPageSchema(faqs);
    expect(schema['@type']).toBe('FAQPage');
    expect(schema.mainEntity).toHaveLength(faqs.length);

    const html = renderToStaticMarkup(createElement(StaticRouter, { location: '/' }, createElement(FaqSection, { faqs })));
    const visible = text(html);
    schema.mainEntity.forEach((item, i) => {
      expect(item.name).toBe(faqs[i].q);
      expect(item.acceptedAnswer.text).toBe(faqs[i].a);
      expect(visible).toContain(faqs[i].q);
      expect(visible).toContain(faqs[i].a);
    });
  });

  it('serialises safely inside a script tag', () => {
    const out = serializeJsonLd({ a: '</script><b>' });
    expect(out).not.toContain('</script>');
    expect(JSON.parse(out).a).toBe('</script><b>');
  });

  it('renders a parseable script element', () => {
    const html = renderToStaticMarkup(createElement(FaqJsonLd, { faqs: coachingFaqs, id: 'x' }));
    const m = html.match(/<script type="application\/ld\+json" id="x">([\s\S]*)<\/script>/);
    expect(m).not.toBeNull();
    expect(JSON.parse(m![1]).mainEntity).toHaveLength(coachingFaqs.length);
  });
});
