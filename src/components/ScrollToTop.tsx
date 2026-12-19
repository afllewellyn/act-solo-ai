import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Start each page opened from a link at its top. Without this the new page keeps the old
 * scroll position, so a footer link opens the next page near its bottom. Back and forward
 * keep the browser's own position, and a link to an #anchor is left alone.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP" || hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);

  return null;
};

export default ScrollToTop;
