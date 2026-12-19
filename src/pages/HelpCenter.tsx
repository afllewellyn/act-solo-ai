import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { setCanonical, setSocialMeta } from "@/lib/seo";
import FaqSection from "@/components/site/FaqSection";
import FaqJsonLd from "@/components/site/FaqJsonLd";
import { helpFaqGroups, helpFaqs } from "@/content/faqs";

const HELP_TITLE = "Help & FAQ – ActSolo.AI";
const HELP_DESCRIPTION =
  "Answers about ActSolo.AI: adding scripts, Rehearsal Mode, choosing a voice, devices and browsers, and recording your self-tape.";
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
    return () => {
      document.title = "ActSolo.AI — AI Scene Partner & Self-Tape Reader for Actors";
      restoreSocial();
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute("content", DEFAULT_DESCRIPTION);
      }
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

        {helpFaqGroups.map((group) => (
          <section key={group.id} className="mb-10" aria-labelledby={`help-${group.id}`}>
            <h2 id={`help-${group.id}`} className="text-2xl font-semibold text-gray-900 mb-2">{group.title}</h2>
            <FaqSection faqs={group.faqs} />
          </section>
        ))}
        <FaqJsonLd faqs={helpFaqs} id="faq-jsonld-help" />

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