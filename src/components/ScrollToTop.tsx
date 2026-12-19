import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * After a link opens a new page inside the app, start at the top and put keyboard focus on the
 * page's heading. Without this the page keeps the old scroll position and focus stays on the
 * link that was clicked, so the next Tab key press jumps to the middle or bottom of the new page.
 * Back and forward keep the browser's own position, and a link to an #anchor is left alone.
 * The first page load is skipped: the browser already starts it at the top.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (navigationType === "POP" || hash) return;
    window.scrollTo(0, 0);

    // The new page may render a moment after the route changes, so look for its heading for up to a second.
    let frame = 0;
    let tries = 0;
    const focusHeading = () => {
      const target = document.querySelector<HTMLElement>("main h1, h1");
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        return;
      }
      if (tries++ < 60) frame = requestAnimationFrame(focusHeading);
    };
    frame = requestAnimationFrame(focusHeading);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, navigationType]);

  return null;
};

export default ScrollToTop;
