/** Title, description and social text for every public page. One place to edit and test. */
export type PageSeo = {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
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
  contact: {
    path: "/contact",
    title: "Contact Us – ActSolo.AI",
    description:
      "Get in touch with the ActSolo.AI team. Questions, feedback, or support — we're here to help actors nail their self-tapes.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy – ActSolo.AI",
    description: "Learn how ActSolo.AI collects, uses, and protects your data. Your privacy matters to us.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Service – ActSolo.AI",
    description:
      "Read the Terms of Service for ActSolo.AI — the AI scene partner for actors practicing self-tapes solo.",
  },
  login: {
    path: "/login",
    title: "Sign in – ActSolo.AI",
    description: "Sign in or create a free ActSolo.AI account to rehearse your sides with an AI scene partner.",
    noindex: true,
  },
} satisfies Record<string, PageSeo>;

export type PageKey = keyof typeof pageSeo;
