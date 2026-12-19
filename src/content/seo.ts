/** Title, description and social text for every public page. One place to edit and test. */
export type PageSeo = {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  /** Absolute URL of a 1200 by 630 image. Pages without one use DEFAULT_OG_IMAGE. */
  ogImage?: string;
  noindex?: boolean;
};

export const SITE_NAME = "ActSolo.AI";
export const DEFAULT_OG_IMAGE = "https://actsolo.ai/og-image.jpg";

export const pageSeo = {
  home: {
    path: "/",
    title: "ActSolo.AI — AI Scene Partner & Self-Tape Reader for Actors",
    description:
      "The free AI scene partner and self-tape reader for actors. Rehearse sides solo and get your reader's lines on cue, right in your browser.",
    ogTitle: "ActSolo.AI — AI Scene Partner & Self-Tape Reader",
    ogDescription: "Your free AI scene partner & self-tape reader. Rehearse sides solo, right in your browser.",
  },
  help: {
    path: "/help",
    title: "Help & FAQ – ActSolo.AI",
    description:
      "Answers about ActSolo.AI: adding scripts, Rehearsal Mode, choosing a voice, devices and browsers, and recording your self-tape.",
  },
  coaching: {
    path: "/coaching",
    title: "Acting Coaching – ActSolo.AI",
    description:
      "Practice with AI, then polish with a human. Book one-on-one online acting coaching for auditions and self-tapes.",
  },
  guide: {
    path: "/best-ai-self-taping-app-2026",
    title: "The Best AI Self-Taping App in 2026 – ActSolo.AI",
    description:
      "How to choose an AI scene partner and self-tape reader in 2026: line-learning apps vs. human reader services vs. real-time conversational AI.",
  },
  compare: {
    path: "/compare",
    title: "AI Scene Partner and Self-Tape Reader Apps Compared (2026)",
    description:
      "Compare ActSolo, ScenePartner, Cold Read, Linus, Counterpart and WeAudition on price, platform, voices, in-app recording and script upload.",
    ogImage: "https://actsolo.ai/og-compare.jpg",
  },
  compareScenePartner: {
    path: "/compare/actsolo-vs-scenepartner",
    title: "ActSolo vs ScenePartner: Free Reader or Built-In Recording",
    description:
      "ActSolo is free and runs in your browser. ScenePartner imports PDFs and records in its iOS app. See features, prices and limits, checked December 2026.",
  },
  compareColdRead: {
    path: "/compare/actsolo-vs-coldread",
    title: "ActSolo vs Cold Read: Free Browser Reader or iOS App",
    description:
      "ActSolo is free and runs in your browser. Cold Read, per its listing, works offline and records in the app. Compare prices, features and limits.",
  },
  compareLinus: {
    path: "/compare/actsolo-vs-linus",
    title: "ActSolo vs Linus: Free to Use or Pay by Pass or Plan",
    description:
      "ActSolo is free and runs in your browser. Linus adds PDF upload, a voice for each character and in-app recording, with a small free tier and paid plans.",
  },
  compareCounterpart: {
    path: "/compare/actsolo-vs-counterpart",
    title: "ActSolo vs Counterpart: Free Browser Reader or Apple App",
    description:
      "ActSolo is free and runs in your browser. Counterpart is an Apple app that imports PDFs and plays the other roles in your own, a friend's or an AI voice.",
  },
  compareHuman: {
    path: "/compare/ai-reader-vs-human-reader",
    title: "AI Reader vs Human Reader for Self-Tapes: When to Use Each",
    description:
      "When to use an AI reader like ActSolo and when to book a live human reader such as WeAudition: cost, availability, notes, recording and privacy.",
  },
  contact: {
    path: "/contact",
    title: "Contact Us – ActSolo.AI",
    description:
      "Send the ActSolo.AI team a question, a piece of feedback or a support request.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy – ActSolo.AI",
    description: "What ActSolo.AI collects and why, how your scripts are stored, and how to delete your account.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Service – ActSolo.AI",
    description:
      "The Terms of Service for ActSolo.AI, the AI scene partner for actors rehearsing self-tapes solo.",
  },
  login: {
    path: "/login",
    title: "Sign in – ActSolo.AI",
    description: "Sign in or create a free ActSolo.AI account to rehearse your sides with an AI scene partner.",
    noindex: true,
  },
} satisfies Record<string, PageSeo>;

export type PageKey = keyof typeof pageSeo;
