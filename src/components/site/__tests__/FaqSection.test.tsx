import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import posthog from 'posthog-js';
import { FaqSection } from '@/components/site/FaqSection';
import type { Faq } from '@/content/faqs';

vi.mock('posthog-js', () => ({ default: { capture: vi.fn() } }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const faqs: Faq[] = [
  { q: 'Is it free?', a: 'Yes, it is free to use.' },
  { q: 'Does it record video?', a: 'No. Use your own camera.' },
];

describe('FaqSection analytics', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.mocked(posthog.capture).mockClear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(createElement(MemoryRouter, null, createElement(FaqSection, { faqs, page: 'help' })));
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('renders every answer in the markup, collapsed', () => {
    const items = host.querySelectorAll('details');
    expect(items).toHaveLength(2);
    items.forEach((d) => expect(d.open).toBe(false));
    expect(host.textContent).toContain('Use your own camera.');
  });

  it('reports faq_expanded when an item opens, and not when it closes', () => {
    const [first] = Array.from(host.querySelectorAll('details'));
    act(() => {
      first.dispatchEvent(new Event('toggle')); // closed: should be ignored
    });
    expect(posthog.capture).not.toHaveBeenCalled();

    first.open = true;
    act(() => {
      first.dispatchEvent(new Event('toggle'));
    });
    expect(posthog.capture).toHaveBeenCalledTimes(1);
    expect(posthog.capture).toHaveBeenCalledWith('faq_expanded', { page: 'help', question: 'Is it free?' });
  });
});
