import NewTabLink from "@/components/site/NewTabLink";
import { Button } from "@/components/ui/button";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Seo from "@/components/site/Seo";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import CompareTable from "@/components/site/CompareTable";
import { pageSeo } from "@/content/seo";
import {
  POSITIONING,
  allCompared,
  breadcrumbsFor,
  compareHub,
  differenceOf,
  formatVerifiedDate,
  hubVerifiedOn,
  rowOrder,
} from "@/content/compare";
import { buildPageGraph } from "@/lib/pageGraphs";
import { trackCompareCtaClicked } from "@/lib/marketingEvents";

/** /compare: one table of ActSolo and five tools, with a page for each head-to-head. */
const Compare = () => (
  <div className="min-h-screen overflow-x-hidden bg-[#FFFDF9]">
    <Seo {...pageSeo.compare} jsonLd={buildPageGraph("compare")} />
    <SiteHeader />
    <main>
      <article>
        <header className="px-4 py-16 sm:px-6 md:py-24">
          <div className="container mx-auto max-w-3xl">
            <Breadcrumbs items={breadcrumbsFor()} />
            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-stone-950">
              Comparison, checked {formatVerifiedDate(hubVerifiedOn)}
            </p>
            <h1 className="mb-6 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">{compareHub.h1}</h1>
            <p className="text-lg text-gray-600 sm:text-xl">{compareHub.intro}</p>
          </div>
        </header>

        <section className="bg-white px-4 py-16 sm:px-6 md:py-20">
          <div className="container mx-auto max-w-3xl">
            <h2 className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">How to choose</h2>
            <dl className="space-y-6">
              {compareHub.choose.map((item) => (
                <div key={item.q}>
                  <dt className="text-lg font-semibold text-gray-900">{item.q}</dt>
                  <dd className="mt-1 text-lg text-gray-600">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="px-0 py-16 sm:px-6 md:py-20">
          <div className="container mx-auto max-w-7xl px-0 sm:px-8">
            <h2 className="mb-8 px-4 text-2xl font-bold text-gray-900 sm:px-0 sm:text-3xl">The tools side by side</h2>
            <CompareTable
              tools={allCompared}
              linkNames
              cellSources={false}
              page={compareHub.path}
              caption={`ActSolo and ${allCompared.length} other tools compared on ${rowOrder.length} questions. The last row links each tool's sources.`}
            />
            <p className="mt-4 px-4 text-sm text-gray-600 sm:px-0">
              Scroll sideways to see every tool. Each tool name links to its own comparison with ActSolo, where every
              answer links to its source.
            </p>
          </div>
        </section>

        <section className="bg-white px-4 py-16 sm:px-6 md:py-20">
          <div className="container mx-auto max-w-4xl">
            <h2 className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">Head-to-head comparisons</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {allCompared.map((tool) => (
                <li key={tool.slug}>
                  <NewTabLink
                    to={tool.path}
                    className="block h-full rounded-2xl border border-gray-200 bg-[#FFFDF9] p-6 transition-colors hover:border-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                    onClick={() => trackCompareCtaClicked("head_to_head", tool.path, compareHub.path)}
                  >
                    <span className="block text-lg font-semibold text-gray-900">{tool.crumb}</span>
                    <span className="mt-1 block text-gray-600">{differenceOf(tool)}</span>
                  </NewTabLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 md:py-20">
          <div className="container mx-auto max-w-3xl space-y-4 text-lg text-gray-600">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">How we compared</h2>
            <p>{compareHub.method}</p>
            <p>
              For how the three kinds of reader tool differ, read{" "}
              <NewTabLink
                to="/best-ai-self-taping-app-2026"
                className="underline underline-offset-4 hover:text-gray-900"
                onClick={() => trackCompareCtaClicked("guide", "/best-ai-self-taping-app-2026", compareHub.path)}
              >
                the guide to choosing an AI self-tape reader
              </NewTabLink>
              .
            </p>
          </div>
        </section>

        <section className="bg-white px-4 py-20 sm:px-6 md:py-28">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">Try ActSolo</h2>
            <p className="mb-2 text-lg text-gray-600">{POSITIONING.summary}</p>
            <p className="mb-10 text-lg text-gray-600">{POSITIONING.role}</p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="w-full bg-black text-white transition-transform hover:scale-105 hover:bg-gray-800 sm:w-auto"
              >
                <NewTabLink to="/login" onClick={() => trackCompareCtaClicked("run_lines", "/login", compareHub.path)}>
                  Run lines with ActSolo, free
                </NewTabLink>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full transition-transform hover:scale-105 sm:w-auto">
                <NewTabLink to="/coaching" onClick={() => trackCompareCtaClicked("coaching", "/coaching", compareHub.path)}>
                  Want a human coach too?
                </NewTabLink>
              </Button>
            </div>
          </div>
        </section>
      </article>
    </main>
    <SiteFooter />
  </div>
);

export default Compare;
