import { createContext, useContext, useEffect, type ReactNode } from "react";
import { applyHead, type HeadEntry } from "@/lib/head";

type Collector = { entries: HeadEntry[] };

const HeadContext = createContext<Collector | null>(null);

/** Server-side only: collects what pages put in <head> while rendering. */
export const HeadProvider = ({ collector, children }: { collector: Collector; children: ReactNode }) => (
  <HeadContext.Provider value={collector}>{children}</HeadContext.Provider>
);

/**
 * Declares a page's head tags. During the build-time prerender it records them;
 * in the browser it applies them, and puts the previous head back on unmount.
 */
export const Seo = (entry: HeadEntry) => {
  const collector = useContext(HeadContext);
  if (collector) collector.entries.push(entry);

  const { title, description, path, ogTitle, ogDescription, ogImage, type, noindex, jsonLd } = entry;
  const jsonKey = jsonLd ? JSON.stringify(jsonLd) : "";
  useEffect(
    () => applyHead({ title, description, path, ogTitle, ogDescription, ogImage, type, noindex, jsonLd }),
    // jsonKey stands in for the jsonLd object so a new object with the same content does not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [title, description, path, ogTitle, ogDescription, ogImage, type, noindex, jsonKey],
  );
  return null;
};

export default Seo;
