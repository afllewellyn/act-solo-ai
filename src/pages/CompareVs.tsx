import NewTabLink from "@/components/site/NewTabLink";
import { Camera, Clock, Eye, Laptop, Mic, Users, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Seo from "@/components/site/Seo";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import FaqSection from "@/components/site/FaqSection";
import { CompareTable, External } from "@/components/site/CompareTable";
import { pageSeo, type PageKey } from "@/content/seo";
import {
  POSITIONING,
  allCompared,
  breadcrumbsFor,
  competitorBySlug,
  formatVerifiedDate,
  rowOrder,
  type BenefitIcon,
  type CompetitorSlug,
} from "@/content/compare";
import { buildPageGraph } from "@/lib/pageGraphs";
import { trackCompareCtaClicked } from "@/lib/marketingEvents";

const seoKeys: Record<CompetitorSlug, PageKey> = {
  scenepartner: "compareScenePartner",
  coldread: "compareColdRead",
  linus: "compareLinus",
  counterpart: "compareCounterpart",
  weaudition: "compareHuman",
};

const benefitIcons: Record<BenefitIcon, LucideIcon> = {
  cue: Mic,
  voice: Users,
  eye: Eye,
  free: Wallet,
  browser: Laptop,
  camera: Camera,
  anytime: Clock,
};

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-3 pl-6 text-lg text-gray-600 marker:text-gray-400">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/** ActSolo against one tool (or, for the human-reader page, one live-reader service). */
const CompareVs = ({ slug }: { slug: CompetitorSlug }) => {
  const tool = competitorBySlug[slug];
  const key = seoKeys[slug];
  const human = tool.kind === "human";
  const others = allCompared.filter((c) => c.slug !== slug);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFFDF9]">
      <Seo {...pageSeo[key]} jsonLd={buildPageGraph(key)} />
      <SiteHeader />
      <main>
        <article>
          <header className="px-4 pb-10 pt-12 sm:px-6 md:pb-12 md:pt-16">
            <div className="container mx-auto max-w-3xl">
              <Breadcrumbs items={breadcrumbsFor(tool)} />
              <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-stone-950">
                Comparison, checked {formatVerifiedDate(tool.verifiedOn)}
              </p>
              <h1 className="mb-6 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">{tool.h1}</h1>
              <p className="text-lg text-gray-600 sm:text-xl">{tool.lead}</p>
            </div>
          </header>

          <section className="px-4 pb-16 pt-6 sm:px-6 md:pb-20" aria-labelledby="benefits-heading">
            <div className="container mx-auto max-w-6xl">
              <h2 id="benefits-heading" className="mb-10 text-center text-2xl font-bold text-gray-900 sm:text-3xl">
                {human ? "What ActSolo gives you before the session" : "What you get with ActSolo"}
              </h2>
              <ul className="grid gap-6 md:grid-cols-3 md:gap-8">
                {tool.benefits.map(({ icon, title, body }) => {
                  const Icon = benefitIcons[icon];
                  return (
                    <li key={title} className="rounded-2xl bg-white p-8 shadow-sm">
                      <div className="mb-4 w-fit rounded-xl bg-primary/10 p-3">
                        <Icon className="h-6 w-6 text-black" aria-hidden="true" />
                      </div>
                      <h3 className="mb-3 text-xl font-semibold text-gray-900">{title}</h3>
                      <p className="text-gray-600">{body}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section className="bg-white px-0 py-16 sm:px-6 md:py-20">
            <div className="container mx-auto max-w-5xl px-0 sm:px-8">
              <div className="mb-12 space-y-4 px-4 sm:px-0">
                <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">The short answer</h2>
                <p className="text-lg text-gray-600">{tool.shortAnswer}</p>
                {tool.note && <p className="text-base text-gray-600">{tool.note}</p>}
              </div>
              <h2 className="mb-8 px-4 text-2xl font-bold text-gray-900 sm:px-0 sm:text-3xl">At a glance</h2>
              <CompareTable
                tools={[tool]}
                page={tool.path}
                caption={`ActSolo compared with ${tool.name} on ${rowOrder.length} questions, with a source for each answer.`}
              />
            </div>
          </section>

          <section className="px-4 py-16 sm:px-6 md:py-20">
            <div className="container mx-auto max-w-3xl space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {human ? "Where a live human reader is stronger" : `Where ${tool.name} is stronger`}
              </h2>
              <BulletList items={tool.strongerAt} />
            </div>
          </section>

          <section className="bg-white px-4 py-16 sm:px-6 md:py-20">
            <div className="container mx-auto max-w-3xl space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Where ActSolo is stronger</h2>
              <BulletList items={tool.actSoloStrongerAt} />
            </div>
          </section>

          <section className="px-4 py-16 sm:px-6 md:py-20">
            <div className="container mx-auto max-w-4xl">
              <h2 className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">Which should you choose?</h2>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-6">
                  <h3 className="mb-4 text-xl font-semibold text-gray-900">
                    {human ? "Choose a human reader if" : `Choose ${tool.name} if`}
                  </h3>
                  <ul className="list-disc space-y-2 pl-5 text-gray-600 marker:text-gray-400">
                    {tool.chooseThemIf.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-white p-6">
                  <h3 className="mb-4 text-xl font-semibold text-gray-900">Choose ActSolo if</h3>
                  <ul className="list-disc space-y-2 pl-5 text-gray-600 marker:text-gray-400">
                    {tool.chooseActSoloIf.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white px-4 py-16 sm:px-6 md:py-20">
            <div className="container mx-auto max-w-3xl">
              <h2 className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">Questions people ask</h2>
              <FaqSection faqs={tool.faqs} page="compare" />
            </div>
          </section>

          <section className="px-4 py-20 sm:px-6 md:py-28">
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
                  <NewTabLink to="/login" onClick={() => trackCompareCtaClicked("run_lines", "/login", tool.path)}>
                    Run lines with ActSolo, free
                  </NewTabLink>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full transition-transform hover:scale-105 sm:w-auto">
                  <NewTabLink to="/compare" onClick={() => trackCompareCtaClicked("back_to_compare", "/compare", tool.path)}>
                    See all comparisons
                  </NewTabLink>
                </Button>
              </div>
            </div>
          </section>

          <section className="border-t border-gray-200 bg-white px-4 py-12 sm:px-6">
            <div className="container mx-auto max-w-3xl space-y-6">
              <div>
                <h2 className="mb-3 text-lg font-semibold text-gray-900">More comparisons</h2>
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-gray-600">
                  {others.map((c) => (
                    <li key={c.slug}>
                      <NewTabLink
                        to={c.path}
                        className="inline-block py-1 underline underline-offset-4 hover:text-gray-900"
                        onClick={() => trackCompareCtaClicked("other_comparison", c.path, tool.path)}
                      >
                        {c.crumb}
                      </NewTabLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p>
                  Compared on {formatVerifiedDate(tool.verifiedOn)}. Prices and features change; check {tool.name}&apos;s
                  site for current details.
                </p>
                <p>
                  Sources:{" "}
                  {tool.sources.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ", "}
                      <External href={s.url}>{s.label}</External>
                    </span>
                  ))}
                  .
                </p>
              </div>
            </div>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
};

export default CompareVs;
