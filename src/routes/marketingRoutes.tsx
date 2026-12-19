import type { ReactElement } from "react";
import Landing from "@/pages/Landing";
import HelpCenter from "@/pages/HelpCenter";
import Coaching from "@/pages/Coaching";
import BestSelfTapeApp from "@/pages/BestSelfTapeApp";
import Contact from "@/pages/Contact";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Compare from "@/pages/Compare";
import CompareVs from "@/pages/CompareVs";
import { allCompared } from "@/content/compare";

/**
 * The public marketing pages. The app router and the build-time prerender both
 * read this list, so a page added here is rendered in both places.
 * Keep the paths in step with src/routes/siteRoutes.ts (a test checks this).
 */
export const marketingRoutes: Array<{ path: string; element: ReactElement }> = [
  { path: "/", element: <Landing /> },
  { path: "/help", element: <HelpCenter /> },
  { path: "/coaching", element: <Coaching /> },
  { path: "/best-ai-self-taping-app-2026", element: <BestSelfTapeApp /> },
  { path: "/compare", element: <Compare /> },
  ...allCompared.map((c) => ({ path: c.path, element: <CompareVs slug={c.slug} /> })),
  { path: "/contact", element: <Contact /> },
  { path: "/privacy", element: <Privacy /> },
  { path: "/terms", element: <Terms /> },
];
