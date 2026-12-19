import { describe, it, expect, beforeEach } from 'vitest';
import { setSocialMeta } from '@/lib/seo';

describe('setSocialMeta', () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <meta property="og:title" content="Home">
      <meta property="og:description" content="Home desc">
      <meta name="twitter:title" content="Home">
    `;
  });

  it('sets og and twitter title/description and restores them', () => {
    const restore = setSocialMeta('Coaching', 'Coaching desc');
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe('Coaching');
    expect(document.querySelector('meta[name="twitter:description"]')?.getAttribute('content')).toBe('Coaching desc');
    restore();
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe('Home');
    expect(document.querySelector('meta[property="og:description"]')?.getAttribute('content')).toBe('Home desc');
    // twitter:description did not exist before, so it is removed again
    expect(document.querySelector('meta[name="twitter:description"]')).toBeNull();
  });
});
