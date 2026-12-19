import NewTabLink from "@/components/site/NewTabLink";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/content/faqs";
import { trackFaqExpanded, type MarketingPage } from "@/lib/marketingEvents";

const Answer = ({ faq }: { faq: Faq }) => {
  const { a, link } = faq;
  const at = link ? a.indexOf(link.text) : -1;
  if (!link || at < 0) return <>{a}</>;
  return (
    <>
      {a.slice(0, at)}
      <NewTabLink to={link.href} label={`${link.text} (opens in a new tab)`} className="underline underline-offset-2 hover:text-gray-900">
        {link.text}
      </NewTabLink>
      {a.slice(at + link.text.length)}
    </>
  );
};

/**
 * FAQ list built on native <details>, so every answer is in the page HTML even
 * when collapsed and the items work by keyboard without extra code.
 */
export const FaqSection = ({ faqs, page, className = "" }: { faqs: Faq[]; page: MarketingPage; className?: string }) => (
  <div className={`divide-y divide-gray-200 border-y border-gray-200 ${className}`}>
    {faqs.map((f) => (
      <details
        key={f.q}
        className="group py-1"
        onToggle={(e) => {
          if (e.currentTarget.open) trackFaqExpanded(page, f.q);
        }}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-left text-lg font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span>{f.q}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <p className="pb-4 text-gray-600">
          <Answer faq={f} />
        </p>
      </details>
    ))}
  </div>
);

export default FaqSection;
