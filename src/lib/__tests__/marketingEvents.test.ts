import { beforeEach, describe, expect, it, vi } from "vitest";
import posthog from "posthog-js";
import { trackCompareCtaClicked, trackFaqExpanded, trackGuideCtaClicked } from "@/lib/marketingEvents";

vi.mock("posthog-js", () => ({ default: { capture: vi.fn() } }));

describe("marketing events", () => {
  beforeEach(() => vi.mocked(posthog.capture).mockClear());

  it("sends faq_expanded with only the page and the question", () => {
    trackFaqExpanded("help", "Is ActSolo free?");
    expect(posthog.capture).toHaveBeenCalledWith("faq_expanded", { page: "help", question: "Is ActSolo free?" });
  });

  it("sends guide_cta_clicked with the label and destination", () => {
    trackGuideCtaClicked("run_lines", "/login");
    expect(posthog.capture).toHaveBeenCalledWith("guide_cta_clicked", { cta: "run_lines", destination: "/login" });
  });

  it("sends compare_cta_clicked, adding the page only when given", () => {
    trackCompareCtaClicked("try_actsolo", "/login");
    expect(posthog.capture).toHaveBeenLastCalledWith("compare_cta_clicked", { cta: "try_actsolo", destination: "/login" });
    trackCompareCtaClicked("try_actsolo", "/login", "/compare");
    expect(posthog.capture).toHaveBeenLastCalledWith("compare_cta_clicked", {
      cta: "try_actsolo",
      destination: "/login",
      page: "/compare",
    });
  });
});
