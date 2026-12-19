import posthog from "posthog-js";

/**
 * PostHog events for the public marketing pages. Properties are limited to
 * fixed, public strings (page name, FAQ question text, CTA label, destination
 * path). Never pass user content such as script text.
 */

export type MarketingPage = "home" | "help" | "coaching" | "guide" | "compare";

export function trackFaqExpanded(page: MarketingPage, question: string) {
  posthog.capture("faq_expanded", { page, question });
}

export function trackGuideCtaClicked(cta: string, destination: string) {
  posthog.capture("guide_cta_clicked", { cta, destination });
}

/** Wired up when the /compare pages ship; exported and tested now so the event name is settled. */
export function trackCompareCtaClicked(cta: string, destination: string, page?: string) {
  posthog.capture("compare_cta_clicked", { cta, destination, ...(page ? { page } : {}) });
}
