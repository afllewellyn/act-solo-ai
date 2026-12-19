import type { Faq } from "@/content/faqs";
import { buildFaqPageSchema, serializeJsonLd } from "@/lib/faqSchema";

/** Emits FAQPage JSON-LD from the same array the visible FAQ renders. */
export const FaqJsonLd = ({ faqs, id }: { faqs: Faq[]; id: string }) => (
  <script
    type="application/ld+json"
    id={id}
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildFaqPageSchema(faqs)) }}
  />
);

export default FaqJsonLd;
