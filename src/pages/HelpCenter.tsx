import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { setCanonical, setSocialMeta } from "@/lib/seo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger } from
"@/components/ui/accordion";

const HELP_TITLE = "Help & FAQ – ActSolo.AI";
const HELP_DESCRIPTION =
  "Answers about ActSolo.AI: adding scripts, Rehearsal Mode, assigning voices, devices and browsers, and recording your self-tape.";
const DEFAULT_DESCRIPTION =
  "The free AI scene partner and self-tape reader for actors. Rehearse sides solo and get your reader's lines on cue, right in your browser.";

const HelpCenter = () => {
  useEffect(() => {
    document.title = HELP_TITLE;
    const restoreSocial = setSocialMeta(HELP_TITLE, HELP_DESCRIPTION);
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", HELP_DESCRIPTION);
    }
    const restoreCanonical = setCanonical("/help");
    const faqs: { q: string; a: string }[] = [
      { q: "How do I get started with ActSolo?", a: "Getting started is simple: create a free account, then head to the Manage Scripts page to add your first script. Paste or type your script content into the rich text editor, format it using bold and italic styles, and you're ready to start rehearsing." },
      { q: "How do I add a script?", a: "After signing in, go to the Manage Scripts page and click \"Add Script.\" You can paste your script content directly or type it in using the rich text editor. Use italic formatting for lines you want the AI to read aloud (scene partner lines) and bold formatting for your own lines to practice." },
      { q: "What script format should I use?", a: "No special format is required. Simply use the rich text editor to style your script. Mark scene partner lines in italic — these will be read aloud by the AI voice during rehearsal. Mark your own lines in bold so you know when it's your turn. Everything else (stage directions, notes) can be left as regular text." },
      { q: "How does Rehearsal Mode work?", a: "In Rehearsal Mode, ActSolo acts as your scene partner. It listens while you speak your lines and, when you finish, answers in character with the other parts in the AI voice you chose. Your script stays on screen with the current line held near the top of the screen, so you can keep your eyes up. Allow microphone access when your browser asks, and adjust the AI's speaking speed in the settings." },
      { q: "How do I assign roles for rehearsal?", a: "When you start a rehearsal, you'll be prompted to assign roles. Select which character you want to play, and ActSolo will voice the other characters' lines for you." },
      { q: "Can I choose different voices for characters?", a: "Yes! During the role assignment step before rehearsal, you can select from a variety of voices for each character. This helps you distinguish between scene partners and makes rehearsal feel more natural." },
      { q: "How do I manage and edit my scripts?", a: "The Manage Scripts page is your hub for all your scripts. From there you can add new scripts, edit existing ones using the rich text editor, or delete scripts you no longer need. All changes are saved automatically to your account." },
      { q: "Can I practice offline?", a: "No. ActSolo needs an internet connection to generate voices and save your scripts." },
      { q: "Which browsers and devices work best?", a: "ActSolo is a web app. It works best on a desktop or laptop and also runs on phones and tablets. Use a current version of Chrome, Safari, Firefox or Edge, and make sure your device's audio is on." },
      { q: "Is ActSolo free?", a: "Yes. ActSolo is free to use." },
      { q: "How do I delete my account?", a: "To delete your account and all associated data, please contact us through our contact page. We'll process your request within 48 hours." }
    ];
    const faqScript = document.createElement("script");
    faqScript.type = "application/ld+json";
    faqScript.id = "faq-jsonld-help";
    faqScript.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a }
      }))
    });
    document.head.appendChild(faqScript);
    return () => {
      document.title = "ActSolo.AI — AI Scene Partner & Self-Tape Reader for Actors";
      restoreSocial();
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute("content", DEFAULT_DESCRIPTION);
      }
      document.getElementById("faq-jsonld-help")?.remove();
      restoreCanonical();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFDF9]">
      <header className="border-b border-gray-200 bg-[#FFFDF9]">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <img src="/actsolo-logo-color.png" alt="ActSolo" className="h-8" />
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Help & FAQ</h1>
        <p className="text-gray-600 mb-12">
          Find answers to common questions and learn how to get the most out of ActSolo.
        </p>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="getting-started" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How do I get started with ActSolo?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              Getting started is simple: create a free account, then head to the Manage Scripts page to add your first script. Paste or type your script content into the rich text editor, format it using bold and italic styles, and you're ready to start rehearsing.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="upload" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How do I add a script?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              After signing in, go to the Manage Scripts page and click "Add Script." You can paste your script content directly or type it in using the rich text editor. Use <strong>italic</strong> formatting for lines you want the AI to read aloud (scene partner lines) and <strong>bold</strong> formatting for your own lines to practice.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="format" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">What script format should I use?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              No special format is required. Simply use the rich text editor to style your script. Mark scene partner lines in <em>italic</em> — these will be read aloud by the AI voice during rehearsal. Mark your own lines in <strong>bold</strong> so you know when it's your turn. Everything else (stage directions, notes) can be left as regular text.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rehearsal" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How does Rehearsal Mode work?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              In Rehearsal Mode, ActSolo acts as your scene partner. It listens while you speak your lines and, when you finish, answers in character with the other parts in the AI voice you chose. Your script stays on screen with the current line held near the top of the screen, so you can keep your eyes up. Allow microphone access when your browser asks, and adjust the AI's speaking speed in the settings.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="roles" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How do I assign roles for rehearsal?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              When you start a rehearsal, you'll be prompted to assign roles. Select which character you want to play, and ActSolo will voice the other characters' lines for you.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="voices" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">Can I choose different voices for characters?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              Yes! During the role assignment step before rehearsal, you can select from a variety of voices for each character. This helps you distinguish between scene partners and makes rehearsal feel more natural.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="manage" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How do I manage and edit my scripts?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              The Manage Scripts page is your hub for all your scripts. From there you can add new scripts, edit existing ones using the rich text editor, or delete scripts you no longer need. All changes are saved automatically to your account.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="offline" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">Can I practice offline?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              No. ActSolo needs an internet connection to generate voices and save your scripts.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="audio" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">Which browsers and devices work best?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              ActSolo is a web app. It works best on a desktop or laptop and also runs on phones and tablets. Use a current version of Chrome, Safari, Firefox or Edge, and make sure your device's audio is on.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="free" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">Is ActSolo free?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              Yes. ActSolo is free to use.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="delete-account" className="border-gray-200">
            <AccordionTrigger className="text-gray-900">How do I delete my account?</AccordionTrigger>
            <AccordionContent className="text-gray-600">
              To delete your account and all associated data, please contact us through our <Link to="/contact" className="hover:underline text-secondary">contact page</Link>. We'll process your request within 48 hours.
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="mt-12 p-6 bg-white rounded-lg border border-gray-200 text-center">
          <h3 className="font-semibold text-gray-900 mb-2">Still need help?</h3>
          <p className="text-gray-600 mb-4">Our support team is here to assist you.</p>
          <Link to="/contact">
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-10 px-4 py-2 bg-primary-foreground text-primary">
              Contact Support
            </button>
          </Link>
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center gap-6 text-sm text-gray-500 mb-4">
            <Link to="/coaching" className="hover:text-gray-900">Coaching</Link>
            <Link to="/terms" className="hover:text-gray-900">Terms</Link>
            <Link to="/privacy" className="hover:text-gray-900">Privacy</Link>
            <Link to="/contact" className="hover:text-gray-900">Contact</Link>
            <Link to="/help" className="hover:text-gray-900">Help</Link>
          </div>
          <p className="text-sm text-gray-500">© 2025 ActSolo.AI. All rights reserved.</p>
        </div>
      </footer>
    </div>);

};

export default HelpCenter;