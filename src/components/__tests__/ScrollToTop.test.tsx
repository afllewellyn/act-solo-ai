import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from 'react-router-dom';
import ScrollToTop from '../ScrollToTop';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let navigate: NavigateFunction;
const Grab = () => {
  navigate = useNavigate();
  return null;
};

let container: HTMLDivElement;
let root: Root;

const mount = async () => {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/a']}>
        <ScrollToTop />
        <Grab />
        <Routes>
          <Route path="/a" element={<main><h1>Page A</h1></main>} />
          <Route path="/b" element={<main><h1>Page B</h1></main>} />
        </Routes>
      </MemoryRouter>,
    );
  });
};
// Navigate, let React render the new page, then give the heading search a few animation frames.
const go = async (to: string | number) => {
  await act(async () => {
    (navigate as (t: string | number) => void)(to);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 80));
  });
};
const heading = (name: string) => [...container.querySelectorAll('h1')].find((h) => h.textContent === name)!;

describe('ScrollToTop', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('leaves the first page load alone', async () => {
    await mount();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 80));
    });
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
  });

  it('moves focus to the heading of the page a link opens, and scrolls to the top', async () => {
    await mount();
    expect(window.scrollTo).not.toHaveBeenCalled();
    await go('/b');
    const h1 = heading('Page B');
    expect(document.activeElement).toBe(h1);
    expect(h1.getAttribute('tabindex')).toBe('-1');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('leaves a link to an #anchor alone', async () => {
    await mount();
    await go('/b#part');
    expect(document.activeElement).not.toBe(heading('Page B'));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('leaves back and forward to the browser', async () => {
    await mount();
    await go('/b');
    vi.mocked(window.scrollTo).mockClear();
    (document.activeElement as HTMLElement | null)?.blur();
    await go(-1);
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(heading('Page A'));
  });
});
