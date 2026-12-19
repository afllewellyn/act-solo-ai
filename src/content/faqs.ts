/**
 * Single source of truth for FAQ text on the marketing pages.
 * Answers are plain text so the visible copy and the FAQPage schema are the same string.
 * If `link` is set, `link.text` must be a substring of `a`; it is rendered as a link in place.
 */
export type Faq = {
  q: string;
  a: string;
  link?: { text: string; href: string };
};

export type FaqGroup = {
  id: string;
  title: string;
  faqs: Faq[];
};

export const homeFaqs: Faq[] = [
  {
    q: "Is ActSolo free?",
    a: "Yes. ActSolo is free to use. Create an account, add your sides and start rehearsing.",
  },
  {
    q: "Do I need to download an app?",
    a: "No. ActSolo is a web app that runs in your browser. It works best on a desktop or laptop, and it also works on phones and tablets.",
  },
  {
    q: "Can I record my self-tape in ActSolo?",
    a: "No. ActSolo reads the other parts but does not record video. Record on a second device, such as a phone or camera, while ActSolo runs on your laptop or tablet.",
  },
  {
    q: "Are my scripts private?",
    a: "Your scripts are saved to your account. We don't read them, and other users can't see them. Your script text goes to our voice provider only while you rehearse, so your scene partner can respond in real time.",
  },
  {
    q: "Is ActSolo a line-learning app?",
    a: "It helps you rehearse, and it's built for self-tapes, where you need a partner that answers when you finish a line.",
  },
  {
    q: "Does ActSolo replace a human reader?",
    a: "You don't have to depend on one. When a reader isn't available, or isn't a good fit, ActSolo gives you a consistent partner so the scene keeps its rhythm. For notes on your choices, book a session with a coach.",
    link: { text: "book a session with a coach", href: "/coaching" },
  },
  {
    q: "Is it a teleprompter?",
    a: "Yes. ActSolo includes teleprompter support designed for actors, so you can stay present without breaking eye line.",
  },
  {
    q: "How is ActSolo different from other AI reader apps?",
    a: "ActSolo is free to use, runs in your browser and is built to be the reader while you record on your own camera. Some other apps record video in the app, import PDFs or sell subscriptions. See how ActSolo compares with ScenePartner, Cold Read, Linus and Counterpart.",
    link: { text: "See how ActSolo compares with ScenePartner, Cold Read, Linus and Counterpart", href: "/compare" },
  },
  {
    q: "What do I need to get started?",
    a: "An account, your sides, and a second device if you want to record your tape.",
  },
];

export const helpFaqGroups: FaqGroup[] = [
  {
    id: "getting-started",
    title: "Getting started",
    faqs: [
      {
        q: "How do I get started with ActSolo?",
        a: "Getting started is simple: create a free account, then head to the Manage Scripts page to add your first script. Paste or type your script content into the rich text editor, format it using bold and italic styles, and you're ready to start rehearsing.",
      },
    ],
  },
  {
    id: "scripts",
    title: "Scripts",
    faqs: [
      {
        q: "How do I add a script?",
        a: "After signing in, go to the Manage Scripts page and click \"Add Script.\" You can paste your script content directly or type it in using the rich text editor. Use italic formatting for lines you want the AI to read aloud (scene partner lines) and bold formatting for your own lines to practice.",
      },
      {
        q: "What script format should I use?",
        a: "No special format is required. Simply use the rich text editor to style your script. Mark scene partner lines in italic, and the AI voice will read them aloud during rehearsal. Mark your own lines in bold so you know when it's your turn. Everything else (stage directions, notes) can be left as regular text.",
      },
      {
        q: "How do I manage and edit my scripts?",
        a: "The Manage Scripts page is your hub for all your scripts. From there you can add new scripts, edit existing ones using the rich text editor, or delete scripts you no longer need. All changes are saved automatically to your account.",
      },
    ],
  },
  {
    id: "rehearsal",
    title: "Rehearsal",
    faqs: [
      {
        q: "How does Rehearsal Mode work?",
        a: "In Rehearsal Mode, ActSolo acts as your scene partner. It listens while you speak your lines and, when you finish, answers in character with the other parts in the AI voice you chose. Your script stays on screen with the current line held near the top of the screen, so you can keep your eyes up. Allow microphone access when your browser asks, and adjust the AI's speaking speed in the settings.",
      },
      {
        q: "How do I set my role for rehearsal?",
        a: "ActSolo reads your role from the formatting in your script. Make your lines bold and your scene partner's lines italic. ActSolo reads the italic lines aloud while you speak the bold ones, and plain text is treated as stage notes.",
      },
      {
        q: "Can I choose the AI voice?",
        a: "Yes. Before you start, open the rehearsal settings, preview the voices and choose your scene partner's voice. Your choice is saved with the script.",
      },
    ],
  },
  {
    id: "devices",
    title: "Devices and browsers",
    faqs: [
      {
        q: "Which browsers and devices work best?",
        a: "ActSolo is a web app. It works best on a desktop or laptop and also runs on phones and tablets. Use a current version of Chrome, Safari, Firefox or Edge, and make sure your device's audio is on.",
      },
      {
        q: "Can I practice offline?",
        a: "No. ActSolo needs an internet connection to generate voices and save your scripts.",
      },
    ],
  },
  {
    id: "recording",
    title: "Recording your tape",
    faqs: [
      {
        q: "How do I record my self-tape?",
        a: "ActSolo does not record video. Set up a phone or camera to record, and run ActSolo on a second device such as a laptop or tablet so it can read the other parts. Start your camera, then start the scene in ActSolo.",
      },
    ],
  },
  {
    id: "privacy-account",
    title: "Privacy and account",
    faqs: [
      {
        q: "Are my scripts private?",
        a: "Your scripts are saved to your account. We don't read them, and other users can't see them. Your script text goes to our voice provider only while you rehearse, so your scene partner can respond in real time.",
      },
      {
        q: "Is ActSolo free?",
        a: "Yes. ActSolo is free to use.",
      },
      {
        q: "How do I delete my account?",
        a: "To delete your account and all associated data, please contact us through our contact page. We'll process your request within 48 hours.",
        link: { text: "contact page", href: "/contact" },
      },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    faqs: [
      {
        q: "Why can't I hear the AI voice?",
        a: "Check that your device volume is up, the right audio output is selected and the browser tab is not muted. Reload the page and try again. On a phone, try a desktop browser.",
      },
      {
        q: "Why isn't ActSolo hearing me?",
        a: "Allow microphone access when your browser asks, or enable it in the site settings for actsolo.ai. Check that the right microphone is selected, then reload.",
      },
    ],
  },
];

export const helpFaqs: Faq[] = helpFaqGroups.flatMap((g) => g.faqs);

// Two more coaching questions ("What happens in a session?" and "Should I send my
// self-tape before the session?") are held back until the owner supplies the answers.
export const coachingFaqs: Faq[] = [
  {
    q: "Do I need to use ActSolo to book coaching?",
    a: "No. Coaching is open to any actor, but ActSolo users can arrive with scenes already rehearsed.",
  },
  {
    q: "How are sessions held?",
    a: "Sessions are held virtually, so you can book from anywhere.",
  },
  {
    q: "Who is coaching for?",
    a: "Actors preparing for theatre, TV, film, or commercial auditions. Sessions can also cover singing, modeling, and your brand overview.",
  },
  {
    q: "What does a session cost?",
    a: "$150 for a one-hour virtual session with Anna Cameron.",
  },
  {
    q: "How do I book, and what is the cancellation policy?",
    a: "Booking is handled by Cameraon Creative through the Book a session button. You can reschedule up to 24 hours ahead. Cancellations inside 24 hours may be non-refundable, and no booking is guaranteed.",
  },
];
