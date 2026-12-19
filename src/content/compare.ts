/**
 * Single source of truth for the /compare pages: the comparison table, the page
 * copy and the FAQs. The hub, the head-to-head pages, the sitemap and the schema
 * all read from here, so a fact is written once.
 *
 * Rules for every competitor fact (see AUDIT.md, Phase 4):
 * - It comes from the vendor's own App Store listing, website, pricing page or
 *   help center, opened on `verifiedOn`. Never from a review site or a review.
 * - Every cell links its source, or reads "Not stated". Never a guess.
 * - The table covers the core questions only: what it is, platform, price, cues,
 *   voices, recording and script upload. It is not a full feature list.
 * - Where a vendor's own pages disagree on a detail (a voice count, say), the cell
 *   leaves that detail out instead of picking one.
 * - Differences are stated as differences. No logos, screenshots or review quotes.
 *
 * Plain data with no React imports, so the build can read it too. For the same reason it imports
 * other files by relative path: the build reads this file without the `@/` alias.
 */
import type { Faq } from "@/content/faqs";
import { COACHING_PRICE_USD } from "./coaching";

export const NOT_STATED = "Not stated" as const;

/** The comparison rows, in the order they appear on every page. */
export const rowOrder = [
  "whatItIs",
  "platform",
  "price",
  "respondsToCues",
  "voices",
  "recordsVideo",
  "scriptUpload",
] as const;

export type RowKey = (typeof rowOrder)[number];

export const rowLabels: Record<RowKey, string> = {
  whatItIs: "What it is",
  platform: "Platform",
  price: "Price and free option",
  respondsToCues: "Responds to your cues",
  voices: "Choice of AI voices",
  recordsVideo: "Records video in the app",
  scriptUpload: "Script upload",
};

export type Source = { label: string; url: string };

/** One competitor cell: what the vendor says, and where it says it. */
export type Cell = { value: string; sourceUrl: string; alsoSourceUrl?: string } | typeof NOT_STATED;

/** ActSolo's own cells come from AUDIT.md and the owner. They link to the page that backs them. */
export type ActSoloCell = { value: string; href?: string; linkText?: string };

export type CompetitorSlug = "scenepartner" | "coldread" | "linus" | "counterpart" | "weaudition";

/** Which icon the page shows beside a benefit. */
export type BenefitIcon = "cue" | "voice" | "eye" | "free" | "browser" | "camera" | "anytime";

export type Benefit = { icon: BenefitIcon; title: string; body: string };

export type Competitor = {
  slug: CompetitorSlug;
  /** "app" pages are ActSolo vs one app; "human" is the AI reader vs live human reader page. */
  kind: "app" | "human";
  path: string;
  /** Short name used in headings and sentences. */
  name: string;
  /** Breadcrumb and link label, for example "ActSolo vs ScenePartner". */
  crumb: string;
  vendor: string;
  /** Date the facts were read from the vendor's own pages (YYYY-MM-DD). */
  verifiedOn: string;
  /**
   * Every page a cell or a line of copy draws on. Put the vendor's website and App Store
   * listing first: the hub shows only the first two.
   */
  sources: Source[];
  h1: string;
  /** Three sentences: what each is, who each suits, the main difference. */
  shortAnswer: string;
  /** Optional line under the short answer, for example to tell two apps apart. */
  note?: string;
  /** Two to four sentences under the short answer: the actor's situation, then how ActSolo fits it. */
  lead: string;
  /** Three things an actor gets from ActSolo, about ActSolo only. No claims about the other tool. */
  benefits: Benefit[];
  rows: Record<RowKey, Cell>;
  /** 2 to 3 specific, fair points. */
  strongerAt: string[];
  /** Points backed by confirmed facts only, 2 to 3. */
  actSoloStrongerAt: string[];
  chooseThemIf: string[];
  chooseActSoloIf: string[];
  /** 4 to 5 questions. */
  faqs: Faq[];
};

export const VERIFIED_ON = "2026-12-19";

/** The two lines used on every comparison page. */
export const POSITIONING = {
  role: "ActSolo is the reader, not the recorder. Bring your own camera.",
  summary: "Free, in your browser, best on desktop.",
};

const COACHING_LINE =
  `ActSolo's site also offers one-on-one coaching: a one-hour virtual session for $${COACHING_PRICE_USD}, booked through Cameraon Creative.`;

export const actsolo: Record<RowKey, ActSoloCell> = {
  whatItIs: {
    value:
      "A free AI scene partner with a teleprompter, in your browser. It reads the other parts while you film on your own camera.",
  },
  platform: {
    value: "Web app, best on desktop, also mobile and tablet",
    href: "/help",
    linkText: "Help center",
  },
  price: { value: "Free to use" },
  respondsToCues: { value: "Yes. It listens while you speak and answers when you finish your line." },
  voices: { value: "Yes. Preview the voices, pick one for each script and set the speaking speed." },
  recordsVideo: { value: "No. Record on a second device, such as a phone or camera." },
  scriptUpload: { value: "Paste or type; no file upload" },
};

// ScenePartner ---------------------------------------------------------------
const SP_SITE = "https://scenepartner.club/";
const SP_PRICING = "https://scenepartner.club/pricing";
const SP_APP = "https://apps.apple.com/us/app/scenepartner-self-tape-reader/id6737419907";
const SP_PLAY = "https://play.google.com/store/apps/details?id=com.scenepartner.app";

const scenepartner: Competitor = {
  slug: "scenepartner",
  kind: "app",
  path: "/compare/actsolo-vs-scenepartner",
  name: "ScenePartner",
  crumb: "ActSolo vs ScenePartner",
  vendor: "Gumball, LLC",
  verifiedOn: VERIFIED_ON,
  sources: [
    { label: "ScenePartner website", url: SP_SITE },
    { label: "App Store listing", url: SP_APP },
    { label: "Pricing page", url: SP_PRICING },
    { label: "Google Play listing", url: SP_PLAY },
  ],
  h1: "ActSolo vs ScenePartner: a free reader or a reader that also records",
  shortAnswer:
    "ActSolo is a free AI reader that runs in your browser, and ScenePartner is an AI reader for the web and iOS whose iOS app also records. ActSolo suits actors who film on their own camera, and ScenePartner suits actors who want to import a PDF and record in the same app. The main difference is that ScenePartner imports, records and edits, with a free plan of 3 auditions, while ActSolo only reads and is free to use.",
  lead:
    "You have the sides, the deadline and a camera you already know how to use. What's missing is a reader who answers when you finish your line. ActSolo is that reader. It's free, it runs in your browser, and there is nothing to install before you start.",
  benefits: [
    {
      icon: "free",
      title: "Run Your Lines Without Paying First.",
      body:
        "ActSolo is free to use. Open it, paste your sides and rehearse tonight's scene without picking a plan.",
    },
    {
      icon: "cue",
      title: "A Reader That Answers When You Finish.",
      body:
        "ActSolo listens while you speak and replies as soon as you finish your line, so you rehearse the scene and not the controls.",
    },
    {
      icon: "camera",
      title: "Film on the Camera You Already Use.",
      body:
        "ActSolo reads the other parts while you film on your own phone or camera, so the tape looks the way you set it up.",
    },
  ],
  rows: {
    whatItIs: {
      value:
        "An AI reader that hears you and answers on cue. Its iOS app also records self-tapes, and friends can read the other parts.",
      sourceUrl: SP_APP,
    },
    platform: {
      value: "Web app and iOS app. Its Google Play listing shows an Android app too.",
      sourceUrl: SP_SITE,
      alsoSourceUrl: SP_PLAY,
    },
    price: {
      value:
        "Free plan: 3 auditions, scripts up to 10 pages. On its website, Plus is $14.99 a month and Pro is $34.99 a month, or $12.99 and $29.99 a month on its yearly option. The iOS app lists $19.99 and $44.99 a month.",
      sourceUrl: SP_PRICING,
      alsoSourceUrl: SP_APP,
    },
    respondsToCues: {
      value: "Yes. Its site says it listens for your cue and answers in real time.",
      sourceUrl: SP_SITE,
    },
    voices: {
      value: "Yes. Its site says you can choose a reader voice or invite friends to record their lines.",
      sourceUrl: SP_SITE,
    },
    recordsVideo: {
      value:
        "Yes. Its site says you can rehearse and shoot your auditions in one app, and its iOS release notes list multiple takes, a slate and a video editor.",
      sourceUrl: SP_SITE,
      alsoSourceUrl: SP_APP,
    },
    scriptUpload: {
      value:
        "Yes. Its site says you can upload a PDF, and its pricing page lists scripts up to 10 pages on Free and Plus and up to 150 on Pro.",
      sourceUrl: SP_PRICING,
      alsoSourceUrl: SP_SITE,
    },
  },
  strongerAt: [
    "Its iOS app records, and its release notes list multiple takes, a slate, and an editor that trims your video and adjusts volume and lighting.",
    "It imports your sides from a PDF, so you don't paste them in.",
    "Its site says friends can record their lines once, so you rehearse with their real voices.",
  ],
  actSoloStrongerAt: [
    "ActSolo is free to use. ScenePartner's free plan covers 3 auditions, and its paid plans start at $12.99 a month on its yearly option, or $14.99 month to month, on its website.",
    COACHING_LINE,
  ],
  chooseThemIf: [
    "You want to record, trim and save the tape in the same app.",
    "Your sides arrive as PDFs and you'd rather import them than paste them.",
    "You want a friend's real voice reading the other parts.",
  ],
  chooseActSoloIf: [
    "You want a free reader and will film on your own camera.",
    "You're happy to paste or type your sides into a browser.",
    "You'd like to book a coach for notes on the same site.",
  ],
  faqs: [
    {
      q: "Is ActSolo or ScenePartner free?",
      a: "ActSolo is free to use. ScenePartner has a free plan with 3 auditions and scripts up to 10 pages. Its paid plans start at $12.99 a month on its yearly option or $14.99 month to month on its website, and the iOS app lists higher prices.",
    },
    {
      q: "Can I record my self-tape in ActSolo or ScenePartner?",
      a: "ScenePartner's iOS app records, and its release notes list multiple takes, a slate and a video editor. ActSolo does not record video, so you film on a second device, such as a phone or camera, while ActSolo reads the other parts.",
    },
    {
      q: "Can I upload a PDF script to ActSolo or ScenePartner?",
      a: "ScenePartner's site says you can upload a PDF. ActSolo takes pasted or typed text and has no file upload.",
    },
    {
      q: "Do ActSolo and ScenePartner both answer when I finish my line?",
      a: "Yes. ActSolo listens while you speak and answers when you finish your line. ScenePartner's site says it listens for your cue and answers in real time.",
    },
    {
      q: "Do ActSolo and ScenePartner both run in a browser?",
      a: "Both have a web app. ActSolo is browser-only and works best on a desktop or laptop. ScenePartner also has an iOS app and a Google Play listing.",
    },
  ],
};

// Cold Read ------------------------------------------------------------------
const CR_APP = "https://apps.apple.com/us/app/cold-read-actor-rehearsal/id6759092894";

const coldread: Competitor = {
  slug: "coldread",
  kind: "app",
  path: "/compare/actsolo-vs-coldread",
  name: "Cold Read",
  crumb: "ActSolo vs Cold Read",
  vendor: "Meta Innovation Limited",
  verifiedOn: VERIFIED_ON,
  sources: [{ label: "App Store listing", url: CR_APP }],
  h1: "ActSolo vs Cold Read: a free browser reader or an iOS app with recording",
  shortAnswer:
    "ActSolo is a free AI reader that runs in your browser, and Cold Read: Actor Rehearsal is an AI reader app for iPhone and iPad. ActSolo suits actors on a laptop who film on their own camera, and Cold Read suits actors who want to rehearse and record in one app. The main difference is that, per its listing, Cold Read records in the app and works offline, while ActSolo needs a connection and is free to use.",
  note: "This page covers Cold Read: Actor Rehearsal from Meta Innovation Limited. A separate, older app named coldRead is published by a different developer, so check the developer name before you download.",
  lead:
    "If you rehearse at a desk, a browser is the simplest place to do it. ActSolo opens on your laptop or desktop with no download, reads the other parts and keeps your line near the lens. Cold Read is an Apple app, so the comparison below comes down to where and how you like to work.",
  benefits: [
    {
      icon: "browser",
      title: "Open It on the Laptop in Front of You.",
      body:
        "ActSolo runs in your browser and works best on desktop. There is nothing to download before you start.",
    },
    {
      icon: "eye",
      title: "Stay in the Scene Without Breaking Eye Contact.",
      body:
        "A teleprompter built for actors keeps your line near the lens, so you stay present instead of looking down at sides.",
    },
    {
      icon: "free",
      title: "Rehearse Without a Subscription.",
      body:
        "ActSolo is free to use, so tonight's sides cost you nothing to run.",
    },
  ],
  rows: {
    whatItIs: {
      value:
        "An iPhone and iPad rehearsal app that listens for your final word and plays the next line, and can record your audition.",
      sourceUrl: CR_APP,
    },
    platform: {
      value: "iPhone, iPad, Mac with Apple silicon and Apple Vision",
      sourceUrl: CR_APP,
    },
    price: {
      value: "Free to download. Its listing shows in-app subscriptions at $9.99 a month or $79.99 a year.",
      sourceUrl: CR_APP,
    },
    respondsToCues: {
      value: "Yes. The listing says it listens for your final word and plays the next line automatically.",
      sourceUrl: CR_APP,
    },
    voices: {
      value: "You can adjust the reader's pitch and speed. The listing does not say whether you can choose a voice.",
      sourceUrl: CR_APP,
    },
    recordsVideo: {
      value: "Yes. The listing says you can record auditions directly in the app.",
      sourceUrl: CR_APP,
    },
    scriptUpload: NOT_STATED,
  },
  strongerAt: [
    "Its listing says it needs no internet connection, so you can rehearse offline.",
    "Its listing says it records auditions in the app and has a built-in teleprompter.",
    "You can adjust the reader's pitch and speed. ActSolo has a speed control but no pitch control.",
  ],
  actSoloStrongerAt: [
    "ActSolo is free to use. Cold Read is free to download, and its listing shows in-app subscriptions at $9.99 a month or $79.99 a year.",
    "ActSolo runs in a browser on a laptop or desktop. Cold Read's listing names iPhone, iPad, Macs with Apple silicon and Apple Vision.",
    COACHING_LINE,
  ],
  chooseThemIf: [
    "You rehearse somewhere without a reliable connection.",
    "You want to record the tape in the same app as the reader.",
    "You want to adjust the reader's pitch as well as its speed.",
  ],
  chooseActSoloIf: [
    "You want a free reader and will film on your own camera.",
    "You work on a laptop or desktop in a browser.",
    "You'd like to book a coach for notes on the same site.",
  ],
  faqs: [
    {
      q: "Which Cold Read app does this page cover?",
      a: "This page covers Cold Read: Actor Rehearsal from Meta Innovation Limited. A separate, older app named coldRead is published by a different developer, so check the developer name on the App Store before you download.",
    },
    {
      q: "Is ActSolo or Cold Read free?",
      a: "ActSolo is free to use. Cold Read is free to download, and its listing shows in-app subscriptions at $9.99 a month or $79.99 a year.",
    },
    {
      q: "Can I use ActSolo or Cold Read offline?",
      a: "Cold Read's listing says no internet is required. ActSolo needs an internet connection to generate voices and save your scripts.",
    },
    {
      q: "Can I record my self-tape in ActSolo or Cold Read?",
      a: "Cold Read's listing says it records auditions in the app. ActSolo does not record video, so you film on a second device, such as a phone or camera, while ActSolo reads the other parts.",
    },
    {
      q: "Do ActSolo and Cold Read both have a teleprompter?",
      a: "Yes. Cold Read's listing says it has a built-in teleprompter. ActSolo's teleprompter holds the current line near the top of the screen so you can keep your eyes up.",
    },
  ],
};

// Linus ----------------------------------------------------------------------
const LN_SITE = "https://www.getlinus.app/";
const LN_PRICING = "https://www.getlinus.app/pricing";
const LN_APP = "https://apps.apple.com/us/app/linus-learn-lines-self-tape/id6742599484";
const LN_HELP_TYPES = "https://www.getlinus.app/help/upload/what-file-types-work-best-with-linus";
const LN_HELP_LIMITS = "https://www.getlinus.app/help/upload/what-are-linus-upload-limits";

const linus: Competitor = {
  slug: "linus",
  kind: "app",
  path: "/compare/actsolo-vs-linus",
  name: "Linus",
  crumb: "ActSolo vs Linus",
  vendor: "Actors Kit Pty Ltd",
  verifiedOn: VERIFIED_ON,
  sources: [
    { label: "Linus website", url: LN_SITE },
    { label: "App Store listing", url: LN_APP },
    { label: "Pricing page", url: LN_PRICING },
    { label: "Help: file types", url: LN_HELP_TYPES },
    { label: "Help: upload limits", url: LN_HELP_LIMITS },
  ],
  h1: "ActSolo vs Linus: free to use, or pay by the pass or plan",
  shortAnswer:
    "ActSolo is a free AI reader that runs in your browser, and Linus is a line-learning, rehearsal and self-tape app for iPhone, iPad, Android and the web. ActSolo suits actors who want a free reader and will film on their own camera, and Linus suits actors who want to upload a PDF, give each character a voice and record in the same app. The main difference is that Linus offers all three and, beyond a small free tier, charges by the pass or subscription, while ActSolo only reads and is free to use.",
  lead:
    "Some self-tapes need a reader tonight and nothing else. With ActSolo you paste the sides, preview the AI voices, choose the one that fits the scene and start. It's free to use. Linus does more in one app, so the comparison below shows what you get for its price.",
  benefits: [
    {
      icon: "voice",
      title: "Pick Your Scene Partner's Voice.",
      body:
        "Preview the AI voices, choose the one that fits the scene and set how fast it speaks.",
    },
    {
      icon: "cue",
      title: "A Reader That Listens, Not Just a Timer That Waits.",
      body:
        "ActSolo hears you finish your line and answers right away.",
    },
    {
      icon: "free",
      title: "No Plan to Choose.",
      body:
        "ActSolo is free to use, so there is no pass or subscription between you and the scene.",
    },
  ],
  rows: {
    whatItIs: {
      value: "An app for learning lines, rehearsing and recording self-tapes.",
      sourceUrl: LN_APP,
    },
    platform: {
      value: "iPhone, iPad, Android and web",
      sourceUrl: LN_APP,
    },
    price: {
      value:
        "Free to try with a 1-page scene and up to 10 lines. Pro is $9.99 a month or $99.99 a year, Premium is $19.99 a month or $199.99 a year, and passes start at $1.99 for 3 days.",
      sourceUrl: LN_PRICING,
      alsoSourceUrl: LN_SITE,
    },
    respondsToCues: {
      value: "Yes. The listing says it listens while you speak and waits until you finish before the next line.",
      sourceUrl: LN_APP,
    },
    voices: {
      value: "Yes. Assign voices to the other characters, or record their lines in your own voice.",
      sourceUrl: LN_APP,
    },
    recordsVideo: {
      value: "Yes. Record with the front or rear camera, with hands-free voice commands.",
      sourceUrl: LN_APP,
    },
    scriptUpload: {
      value:
        "Yes. It accepts PDF uploads, and its help center says Pro allows up to 10 pages per upload and Premium has no page limit.",
      sourceUrl: LN_HELP_TYPES,
      alsoSourceUrl: LN_HELP_LIMITS,
    },
  },
  strongerAt: [
    "You can give each character a different voice, or record their lines in your own voice.",
    "It has an in-app self-tape studio with front and rear cameras, hands-free voice commands, and takes you can review and share.",
    "It takes PDF uploads, and its help center says scanned scripts can work if they are saved as a PDF.",
  ],
  actSoloStrongerAt: [
    "ActSolo is free to use. Linus's free version covers a 1-page scene with up to 10 lines, passes start at $1.99 for 3 days, and subscriptions start at $9.99 a month or $99.99 a year.",
    COACHING_LINE,
  ],
  chooseThemIf: [
    "You want one app to learn lines, rehearse and record the tape.",
    "You want a different voice for each character.",
    "You work from PDF sides and rehearse on a phone.",
  ],
  chooseActSoloIf: [
    "You want a free reader and will film on your own camera.",
    "You work on a laptop or desktop in a browser.",
    "You'd like to book a coach for notes on the same site.",
  ],
  faqs: [
    {
      q: "Is ActSolo or Linus free?",
      a: "ActSolo is free to use. Linus lets you try it free with a 1-page scene and up to 10 lines. After that it sells passes from $1.99 for 3 days and subscriptions from $9.99 a month or $99.99 a year.",
    },
    {
      q: "Can I record my self-tape in ActSolo or Linus?",
      a: "Linus records self-tapes in the app. ActSolo does not record video, so you film on a second device, such as a phone or camera, while ActSolo reads the other parts.",
    },
    {
      q: "Can I upload a PDF script to ActSolo or Linus?",
      a: "Linus accepts PDF uploads, and its help center says scanned scripts can work if they are saved as a PDF. ActSolo takes pasted or typed text and has no file upload.",
    },
    {
      q: "Can each character have a different voice in ActSolo or Linus?",
      a: "In Linus, yes: you can assign voices to the other characters or record their lines yourself. ActSolo uses one AI voice per script, which you choose from a selection.",
    },
    {
      q: "Which devices do ActSolo and Linus run on?",
      a: "ActSolo runs in a browser and works best on a desktop or laptop. Linus has apps for iPhone, iPad and Android as well as a web app, and its listing says it works best online.",
    },
  ],
};

// Counterpart ----------------------------------------------------------------
const CP_SITE = "https://counterpart.actor/";
const CP_APP = "https://apps.apple.com/us/app/counterpart-learn-lines-tape/id6755987894";

const counterpart: Competitor = {
  slug: "counterpart",
  kind: "app",
  path: "/compare/actsolo-vs-counterpart",
  name: "Counterpart",
  crumb: "ActSolo vs Counterpart",
  vendor: "Counterpart",
  verifiedOn: VERIFIED_ON,
  sources: [
    { label: "Counterpart website", url: CP_SITE },
    { label: "App Store listing", url: CP_APP },
  ],
  h1: "ActSolo vs Counterpart: a free browser reader or an Apple app with PDF import",
  shortAnswer:
    "ActSolo is a free AI reader that runs in your browser, and Counterpart is an Apple app for line learning and self-tapes. ActSolo suits actors who want a free reader on a laptop, and Counterpart suits actors who want PDF import and their own or a friend's recorded voice as the reader. The main difference is that Counterpart offers both and charges a subscription, while ActSolo reads pasted text in an AI voice and is free to use.",
  lead:
    "Not every actor rehearses on an Apple device, and not every scene needs more than a reader. ActSolo runs in your browser on desktop, mobile and tablet, listens for the end of your line and answers in the AI voice you chose. Counterpart is an Apple app that also imports PDFs, and the comparison below sets out the difference.",
  benefits: [
    {
      icon: "browser",
      title: "Use the Device You Have.",
      body:
        "ActSolo runs in your browser on desktop, mobile and tablet, and works best on desktop. No app store is involved.",
    },
    {
      icon: "cue",
      title: "Your Reader Answers on Cue.",
      body:
        "ActSolo listens while you speak and replies when you finish, so the scene keeps moving at your pace.",
    },
    {
      icon: "voice",
      title: "Paste, Pick a Voice, Start.",
      body:
        "Paste or type your sides, pick a voice and press Start Rehearsal when you're ready.",
    },
  ],
  rows: {
    whatItIs: {
      value:
        "An Apple app for learning lines and taping. It listens for your cue word and plays the next line, in your own voice, a friend's or an AI voice.",
      sourceUrl: CP_APP,
    },
    platform: {
      value: "iPhone, iPad, Mac and Apple Vision",
      sourceUrl: CP_APP,
    },
    price: {
      value: "Free to download. Its listing shows subscriptions from $3.99 a month or $29.99 a year.",
      sourceUrl: CP_APP,
    },
    respondsToCues: {
      value: "Yes. It listens for a cue word, by default the last word of your line, then plays the next line.",
      sourceUrl: CP_APP,
    },
    voices: {
      value: "Yes. Your own recorded voice, a friend's voice or AI text-to-speech.",
      sourceUrl: CP_APP,
    },
    recordsVideo: {
      value:
        "Its site says you record your self-tape while it plays the other roles. It doesn't say the video is captured inside the app.",
      sourceUrl: CP_SITE,
    },
    scriptUpload: {
      value: "Yes. PDF import, including scanned pages, up to 10 pages at a time.",
      sourceUrl: CP_APP,
    },
  },
  strongerAt: [
    "Its listing says it imports a PDF script, including scanned pages, up to 10 pages at a time.",
    "You can use your own recorded voice or a friend's as the reader. A friend can record their lines in a browser with no download or account.",
  ],
  actSoloStrongerAt: [
    "ActSolo is free to use. Counterpart is free to download, and its listing shows subscriptions from $3.99 a month or $29.99 a year.",
    "ActSolo runs in a browser. Counterpart's listing names iPhone, iPad, Mac and Apple Vision.",
    COACHING_LINE,
  ],
  chooseThemIf: [
    "Your sides arrive as PDFs.",
    "You want your own or a friend's recorded voice reading the other parts.",
  ],
  chooseActSoloIf: [
    "You want a free reader and will film on your own camera.",
    "You work on a laptop or desktop in a browser.",
    "You'd like to book a coach for notes on the same site.",
  ],
  faqs: [
    {
      q: "Is ActSolo or Counterpart free?",
      a: "ActSolo is free to use. Counterpart is free to download, and its listing shows subscriptions from $3.99 a month or $29.99 a year.",
    },
    {
      q: "Can I record my self-tape in ActSolo or Counterpart?",
      a: "Counterpart's site says you record your self-tape while it plays the other roles, and it doesn't spell out whether the video is captured in the app. ActSolo does not record video, so you film on a second device, such as a phone or camera, while ActSolo reads the other parts.",
    },
    {
      q: "Can I upload a PDF script to ActSolo or Counterpart?",
      a: "Counterpart's listing says it imports a PDF script, including scanned pages, up to 10 pages at a time. ActSolo takes pasted or typed text and has no file upload.",
    },
    {
      q: "Can I use my own voice or a friend's as the reader in ActSolo or Counterpart?",
      a: "In Counterpart, yes: you can use your own recorded voice, a friend's voice or AI text-to-speech. ActSolo uses an AI voice, which you choose from a selection and save with the script.",
    },
    {
      q: "How do ActSolo and Counterpart know when I've finished my line?",
      a: "Counterpart's listing says it listens for a cue word, by default the last word of your line, and then plays the next line. You can change the cue word. ActSolo listens while you speak and answers when you finish your line.",
    },
  ],
};

// WeAudition (live human readers) --------------------------------------------
const WA_SITE = "https://www.weaudition.com/";
const WA_APP = "https://apps.apple.com/us/app/weaudition/id1524960910";
const WA_PLAY = "https://play.google.com/store/apps/details?id=com.weaudition.mobile";
const WA_HELP = "https://www.weaudition.com/help_articles.php?id=help-article-";
const WA_PLATFORMS = `${WA_HELP}about-weaudition-is-weaudition-a-website-or-an-app`;
const WA_PRICING = `${WA_HELP}getting-started-how-to-join-membership-pricing-and-plans`;
const WA_TRIAL = `${WA_HELP}membership-billing-and-cancellation-does-weaudition-currently-offer-a-free-trial`;
const WA_ACCENT = `${WA_HELP}finding-a-reader-can-i-find-a-reader-with-a-particular-accent`;
const WA_RECORDING = `${WA_HELP}self-tapes-how-self-tape-recording-rehearsing-and-scriptscroll-work`;
const WA_UPLOAD = `${WA_HELP}scripts-uploading-and-sharing-scripts-sides-in-a-session`;
const WA_COACHING = `${WA_HELP}finding-a-reader-coaching-notes-vs-straight-reads`;

const weaudition: Competitor = {
  slug: "weaudition",
  kind: "human",
  path: "/compare/ai-reader-vs-human-reader",
  name: "WeAudition",
  crumb: "AI reader vs human reader",
  vendor: "WeAudition Inc",
  verifiedOn: VERIFIED_ON,
  sources: [
    { label: "WeAudition website", url: WA_SITE },
    { label: "App Store listing", url: WA_APP },
    { label: "Google Play listing", url: WA_PLAY },
    { label: "Help: platforms", url: WA_PLATFORMS },
    { label: "Help: pricing", url: WA_PRICING },
    { label: "Help: free trial", url: WA_TRIAL },
    { label: "Help: accent search", url: WA_ACCENT },
    { label: "Help: self-tape recording", url: WA_RECORDING },
    { label: "Help: sharing sides", url: WA_UPLOAD },
    { label: "Help: coaching and notes", url: WA_COACHING },
  ],
  h1: "AI reader vs human reader for self-tapes: when to use each",
  shortAnswer:
    "An AI reader like ActSolo is free software that reads the other parts, and a human reader, such as those on WeAudition, is a live person who reads opposite you over video. ActSolo suits solo run-throughs, and a human reader suits the takes where you want a person's choices and notes. The main difference is that you start ActSolo yourself, while a human reader is a person you connect with through a paid membership, as on WeAudition.",
  lead:
    "A live reader brings choices you can't script, and ActSolo brings a reader who is there whenever the sides land. Use ActSolo to learn the scene and find your timing, then book a person for the takes where you want their notes. This page sets out what each is good for.",
  benefits: [
    {
      icon: "anytime",
      title: "A Reader Who Never Cancels.",
      body:
        "ActSolo is there when sides arrive late. Open it, press Start Rehearsal and run the scene when you're ready.",
    },
    {
      icon: "free",
      title: "Run It Before You Book Anyone.",
      body:
        "ActSolo is free to use, so you can learn the scene and find your timing first, and spend a paid session on choices and notes.",
    },
    {
      icon: "cue",
      title: "Rehearse at Your Own Pace.",
      body:
        "ActSolo needs no other person, so you can rerun a scene without asking anyone for their time.",
    },
  ],
  rows: {
    whatItIs: {
      value: "A membership service that connects you with live human readers over video.",
      sourceUrl: WA_APP,
    },
    platform: {
      value: "Website, iOS app and an Android app on Google Play.",
      sourceUrl: WA_PLAY,
      alsoSourceUrl: WA_PLATFORMS,
    },
    price: {
      value:
        "No free trial, though its help center says new members can ask for a refund soon after signing up. Membership is $14.99 a month or $149 a year, and sales tax may apply. Each reader sets a session rate or reads for free.",
      sourceUrl: WA_PRICING,
      alsoSourceUrl: WA_TRIAL,
    },
    respondsToCues: {
      value: "A live person reads the other parts with you.",
      sourceUrl: WA_APP,
    },
    voices: {
      value: "Not applicable. Readers are people, and you can search for one by accent.",
      sourceUrl: WA_ACCENT,
    },
    recordsVideo: {
      value: "Yes. The recording has your video, your audio and your reader's audio, not the reader's video.",
      sourceUrl: WA_RECORDING,
    },
    scriptUpload: {
      value: "Yes. Attach a PDF of your sides to the session.",
      sourceUrl: WA_UPLOAD,
    },
  },
  strongerAt: [
    "A live person reads the other parts, and many readers also offer performance notes and audition coaching, according to its help center.",
    "You choose your reader, and you can search for one by accent.",
    "It records the tape in the app with your reader's voice, and its release notes say you can change the reader's volume afterwards.",
  ],
  actSoloStrongerAt: [
    "ActSolo is free to use. WeAudition has no free trial. Membership is $14.99 a month or $149 a year, and each reader sets a session rate or reads for free.",
    "ActSolo needs no other person. You press Start Rehearsal when you're ready, and you can rerun a scene without asking anyone for their time.",
  ],
  chooseThemIf: [
    "You want a person's choices and notes.",
    "You need a particular accent or type of reader.",
    "You want to record your tape in the app with your reader's voice.",
  ],
  chooseActSoloIf: [
    "You want a free reader for solo run-throughs.",
    "You want to rehearse on your own, without connecting to another person.",
    "You'd like to book a coach for notes after you rehearse.",
  ],
  faqs: [
    {
      q: "When is a human reader the better choice?",
      a: "A human reader is the better choice when you want a person's choices and notes, or a particular accent. ActSolo gives you a consistent partner for solo run-throughs. For notes on your performance, ActSolo's site also offers coaching sessions.",
    },
    {
      q: "How much does a live reader cost?",
      a: "On WeAudition, membership is $14.99 a month or $149 a year, and sales tax may apply. There is no free trial, though its help center says new members can ask for a refund soon after signing up. Each reader sets a session rate or reads for free. ActSolo is free to use.",
    },
    {
      q: "Can I use ActSolo and a human reader together?",
      a: "Yes. You can rehearse alone with ActSolo, then work with a human reader or a coach for a final run.",
    },
    {
      q: "Are my scripts private with a human reader?",
      a: "A human reader sees your script during the session. WeAudition's help center says scripts uploaded to it are never shared with or used to train AI models, and are removed after the session. With ActSolo, your scripts are saved to your account, we don't read them, and other users can't see them. Your script text goes to our voice provider only while you rehearse.",
    },
    {
      q: "Does ActSolo record my tape?",
      a: "No. ActSolo reads the other parts but does not record video. Film on a second device, such as a phone or camera, while ActSolo runs on your laptop or tablet.",
    },
  ],
};

/** The four head-to-head apps, in the order the hub lists them. */
export const competitors: Competitor[] = [scenepartner, coldread, linus, counterpart];

/** The live human reader service shown beside them. It has its own page. */
export const humanReader: Competitor = weaudition;

/** Every tool in the hub table, in order. */
export const allCompared: Competitor[] = [...competitors, humanReader];

export const compareHub = {
  path: "/compare",
  h1: "AI Scene Partner and Self-Tape Reader Apps Compared (2026)",
  intro:
    "ActSolo and five other reader tools, compared on price, platform, cues, voices, recording and script upload. Every fact comes from the tool's own App Store listing, website or help center, read on the date shown. Where those pages don't say, the cell reads \"Not stated\".",
  /** How to choose, as short questions that point at a row of the table. */
  choose: [
    {
      q: "Do you need to record inside the app?",
      a: "ScenePartner, Cold Read, Linus and WeAudition say they record in the app. Counterpart's site says you record your self-tape while it plays the other roles. ActSolo does not record, so you film on a second device.",
    },
    {
      q: "Do your sides arrive as PDFs?",
      a: "ScenePartner, Linus and Counterpart import PDFs, and WeAudition lets you attach a PDF of your sides to a session. Cold Read's listing doesn't say. ActSolo takes pasted or typed text.",
    },
    {
      q: "What can you spend?",
      a: "ActSolo is free to use. ScenePartner has a free plan, Linus has a limited free version, and Cold Read and Counterpart are free to download with in-app subscriptions. WeAudition has no free trial. All five charge for plans, passes or subscriptions.",
    },
    {
      q: "Which device will you use?",
      a: "ActSolo runs in a browser and works best on desktop. ScenePartner, Linus and WeAudition also run on the web. Cold Read and Counterpart list Apple devices only.",
    },
  ],
  method:
    "We opened each tool's own App Store listing, website and help pages on the date shown and recorded what they say. We did not use review sites or user reviews. We kept to a short list of questions about rehearsing and taping, so this is not a full feature list. Prices and features change, so check each tool's own pages for current details.",
};

export const competitorBySlug: Record<CompetitorSlug, Competitor> = {
  scenepartner,
  coldread,
  linus,
  counterpart,
  weaudition,
};

/** Pages for the sitemap. The date follows the facts: updating verifiedOn updates lastmod. */
/** The most recent of several YYYY-MM-DD dates. Dates in that form sort correctly as text. */
export const latestDate = (dates: string[]): string => [...dates].sort().pop() ?? VERIFIED_ON;

export const comparePages: Array<{ path: string; lastmod: string; priority: number }> = [
  {
    path: compareHub.path,
    lastmod: latestDate(allCompared.map((c) => c.verifiedOn)),
    priority: 0.9,
  },
  ...allCompared.map((c) => ({ path: c.path, lastmod: c.verifiedOn, priority: 0.7 })),
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-12-19" -> "December 19, 2026" (no locale or time zone surprises). */
export function formatVerifiedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = match ? Number(match[2]) : 0;
  const day = match ? Number(match[3]) : 0;
  if (!match || month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`formatVerifiedDate expects a YYYY-MM-DD date, got "${iso}"`);
  }
  return `${MONTHS[month - 1]} ${day}, ${match[1]}`;
}

/** Latest verification date across all tools, for the hub. */
export const hubVerifiedOn = comparePages[0].lastmod;

/** Breadcrumb trail for a compare page. The page and its schema both read this, so they match. */
export function breadcrumbsFor(tool?: Competitor): Array<{ name: string; path: string }> {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Compare", path: compareHub.path },
  ];
  return tool ? [...trail, { name: tool.crumb, path: tool.path }] : trail;
}

/** The text after the colon in a page heading, with a capital letter: the one-line difference. */
export function differenceOf(tool: Competitor): string {
  const at = tool.h1.indexOf(": ");
  const after = at < 0 ? tool.h1 : tool.h1.slice(at + 2);
  const text = after.trim() === "" ? tool.h1 : after;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
