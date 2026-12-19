import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Check, Clock, Eye, Mic, Target, Users, Zap } from "lucide-react";
import { setCanonical } from "@/lib/seo";
import actorHeadshotImg from "@/assets/actor-headshot.jpg";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import VoiceSoundboard from "@/components/site/VoiceSoundboard";

const HOME_DESCRIPTION =
  "The free AI scene partner and self-tape reader for actors. Rehearse sides solo and get your reader's lines on cue, right in your browser.";

const REPLACE_READER_ANSWER =
  "You don't have to depend on one. When a reader isn't available, or isn't a good fit, ActSolo gives you a consistent partner so the scene keeps its rhythm. For notes on your choices, book a session with a coach.";

const Landing = () => {
  useEffect(() => {
    document.title = "ActSolo.AI — AI Scene Partner & Self-Tape Reader for Actors";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", HOME_DESCRIPTION);
    const restoreCanonical = setCanonical("/");
    const faq = document.createElement("script");
    faq.type = "application/ld+json";
    faq.id = "faq-jsonld-landing";
    faq.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is ActSolo a line-learning app?",
          acceptedAnswer: { "@type": "Answer", text: "It can help you rehearse, but it's built for performance, not just memorization—specifically for self-tapes when you need a responsive partner." }
        },
        {
          "@type": "Question",
          name: "Does ActSolo replace a human reader?",
          acceptedAnswer: { "@type": "Answer", text: REPLACE_READER_ANSWER }
        },
        {
          "@type": "Question",
          name: "Is it a teleprompter?",
          acceptedAnswer: { "@type": "Answer", text: "Yes—ActSolo includes teleprompter support designed for actors, so you can stay present without breaking eye line." }
        }
      ]
    });
    document.head.appendChild(faq);
    return () => {
      document.title = "ActSolo.AI — AI Scene Partner & Self-Tape Reader for Actors";
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", HOME_DESCRIPTION);
      document.getElementById("faq-jsonld-landing")?.remove();
      restoreCanonical();
    };
  }, []);

  return <div className="min-h-screen bg-[#FFFDF9] overflow-x-hidden">
      <SiteHeader showHome={false} />

      <main>
      {/* Hero Section - Split Layout */}
      <section className="py-20 md:py-32 px-4 sm:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Text Left */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-4 text-stone-950">THE AI SCENE PARTNER & SELF-TAPE READER</p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-6 text-left text-gray-900">Your On-Demand AI Scene Partner & Self-Tape Reader</h1>
              <p className="text-lg sm:text-xl text-gray-600 mb-8 text-left">Sides arrive late and you don't have a reader? ActSolo.AI listens for your cue and answers in real time, with a different AI voice for every character and a teleprompter that keeps your eyes near the lens. Rehearse and tape solo without breaking flow.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/login">
                  <Button size="lg" className="w-full sm:w-auto group transition-transform hover:scale-105 bg-black text-white hover:bg-gray-800">
                    Run lines with AI now →
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto transition-transform hover:scale-105">
                    See how it works
                  </Button>
                </Link>
              </div>
              <p className="mt-4 text-sm text-gray-500">Free · Runs in your browser · Best on desktop</p>
              <VoiceSoundboard />
            </div>
            {/* Image Right */}
            <div className="relative order-first lg:order-last">
              <img
                alt="Anna Cameron smiling and holding a movie clapper with Cameraon Creative written on it"
                className="rounded-3xl shadow-2xl w-full object-cover aspect-[3/4]"
                src="/images/3ab4d7e5-4b52-482a-befb-3ffd1a49772a.png"
                width={900}
                height={1200}
                {...({ fetchpriority: "high" } as Record<string, string>)}
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-white">
        <div className="container mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-wider mb-3 text-center text-gray-900">Why ActSolo</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-12 text-center text-gray-900">
            What Other Reader Apps Don't Do
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Mic,
                title: "A Reader That Listens, Not Just a Timer That Waits.",
                body: "Real-time conversational voice. ActSolo hears you finish your line and answers in character right away. No buttons, no awkward pauses.",
              },
              {
                icon: Users,
                title: "Multi-Character Casting in Seconds.",
                body: "Give every character in your scene their own AI voice, so you always know who you're reacting to.",
              },
              {
                icon: Eye,
                title: "Stay in the Scene Without Breaking Eye Contact.",
                body: "A teleprompter built for actors keeps your line near the lens, so you stay present instead of looking down at sides.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-[#FFFDF9] rounded-2xl p-8 shadow-sm">
                <div className="p-3 bg-primary/10 rounded-xl w-fit mb-4">
                  <Icon className="h-6 w-6 text-black" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for the Real Problem - Image Left, Text Right */}
      <section className="py-20 md:py-32 px-4 sm:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image Left */}
            <div className="relative">
              <img alt="Movie script with highlighter and pen" className="rounded-2xl shadow-xl w-full object-cover object-top aspect-[4/3]" src="/images/94ee3c69-f424-4746-89b0-3003b9147218.png" />
            </div>
            {/* Text Right */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-3 text-gray-900">The Problem</p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
                The Self-Tape Reader That Never Cancels on You
              </h2>
              <p className="text-lg text-gray-600 mb-6">You know the moment:</p>
              <ul className="text-lg text-gray-600 space-y-3 mb-6">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-black mt-1 flex-shrink-0" />
                  <span>Sides arrive late.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-black mt-1 flex-shrink-0" />
                  <span>Deadline is tomorrow</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-black mt-1 flex-shrink-0" />
                  <span>Your reliable reader isn't available</span>
                </li>
              </ul>
              <p className="text-lg text-gray-600 font-semibold">
                Most rehearsal apps help you memorize. Auditions demand something else: presence, timing, and reaction.
                ActSolo is built for that.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Deliver a Confident... - Full Width Centered */}
      <section className="py-20 md:py-32 px-4 sm:px-6 bg-black">
        <div className="container mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-white uppercase tracking-wider mb-3">The Solution</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
            Deliver a Performance Ready Self-Tape Solo
          </h2>
          <p className="text-lg mt-6 max-w-2xl mx-auto text-white/70">
            ActSolo.AI is designed to remove the friction that shows up on camera so you can focus on the performance
            that books the role.
          </p>
        </div>
      </section>

      {/* Feature 1: Perform Under Deadline Pressure - Text Left, Image Right */}
      <section className="py-20 md:py-32 px-4 sm:px-6 bg-black">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Text Left */}
            <div>
              
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-8 w-8 text-foreground" />
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Perform Under Deadline Pressure</h2>
              </div>
              <h3 className="text-xl font-semibold text-foreground/80 mb-6">Get from script to scene fast</h3>
              <p className="text-lg text-muted-foreground mb-6">ActSolo is built for speed when the clock is real.</p>
              <div className="space-y-3">
                <ul className="text-muted-foreground space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 mt-0.5 flex-shrink-0 text-foreground" />
                    <span>Paste your script, format it, and start immediately</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-foreground mt-0.5 flex-shrink-0" />
                    <span>Real-time cue detection to keep the scene moving</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-foreground mt-0.5 flex-shrink-0" />
                    <span>No scheduling, no favors, no waiting on a reader</span>
                  </li>
                </ul>
              </div>
            </div>
            {/* Image Right */}
            <div className="relative order-first lg:order-last">
              <img alt="Home recording setup with microphone" className="rounded-2xl shadow-xl w-full object-cover aspect-[4/3]" src="/images/ae4cedfc-4789-44ae-b2fb-1a93f4cf3b6b.png" />
            </div>
          </div>
        </div>
      </section>

      {/* How recording works */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-white">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-center text-gray-900">How recording works</h2>
          <ol className="space-y-4 text-lg text-gray-600 list-decimal pl-6">
            <li>Paste your sides and pick your scene partner's voice.</li>
            <li>Set up your phone or camera the way you normally tape. ActSolo runs on a laptop, tablet or second phone.</li>
            <li>Press Start Rehearsal. ActSolo reads the other parts while your camera records your performance.</li>
          </ol>
          <p className="mt-6 text-lg text-gray-900 font-semibold">ActSolo does not record video, so use any camera you like.</p>
        </div>
      </section>

      {/* Feature 2: Stay Present in the Scene - Image Left, Text Right */}
      <section className="py-20 md:py-32 px-4 sm:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image Left */}
            <div className="relative">
              <img src={actorHeadshotImg} alt="Actor headshot" className="rounded-2xl shadow-xl w-full object-cover aspect-[4/3]" />
            </div>
            {/* Text Right */}
            <div>
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Feature</p>
              <div className="flex items-center gap-3 mb-4">
                <Mic className="h-8 w-8 text-black" />
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Stay Present in the Scene</h2>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-6">Your tape feels responsive, not rehearsed</h3>
              <p className="text-lg text-gray-600 mb-6">
                The difference between "fine" and "bookable" is often reaction, timing, listening, and flow.
              </p>
              <div className="space-y-3">
                <p className="font-semibold text-gray-900">You'll get:</p>
                <ul className="text-gray-600 space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-black mt-0.5 flex-shrink-0" />
                    <span>A selection of AI voices that listen and respond (not simple playback)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-black mt-0.5 flex-shrink-0" />
                    <span>Natural turn-taking so your performance stays alive</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-black mt-0.5 flex-shrink-0" />
                    <span>Adjustable AI speaking speed to match the scene</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature 3: Control the Outcome - Text Left, Image Right */}
      <section className="py-20 md:py-32 px-4 sm:px-6 bg-secondary">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Text Left */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Target className="h-8 w-8 text-primary" />
                <h2 className="text-2xl sm:text-3xl font-bold text-primary">Control the Outcome</h2>
              </div>
              <h3 className="text-xl font-semibold mb-6 text-primary">Fewer takes, stronger submissions</h3>
              <p className="text-lg mb-6 text-primary">
                ActSolo is built to protect your energy and raise your floor - especially when you're taping alone.
              </p>
              <div className="space-y-3">
                <ul className="text-gray-600 space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-primary">Teleprompter support without breaking eye line</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-primary">A consistent scene partner every time</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-primary">Repeat scenes smoothly until you have the take you want</span>
                  </li>
                </ul>
              </div>
            </div>
            {/* Image Right */}
            <div className="relative order-first lg:order-last">
              <img src="https://images.squarespace-cdn.com/content/v1/630bad25b4306e0ea902c91a/3dd0b3e8-4c6b-4d7f-b9fe-e12ab6c222f7/Copy+of+Coney2c.jpg?format=1500w" alt="Anna Cameron smiling with a shirt that says 'babe you've got this'" className="rounded-2xl shadow-xl w-full object-cover aspect-[3/4]" />
            </div>
          </div>
        </div>
      </section>

      {/* Who ActSolo Is For - Cards Layout */}
      <section className="py-20 md:py-32 px-4 sm:px-6 text-secondary bg-secondary">
        <div className="container mx-auto max-w-6xl">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3 text-center">Who It's For</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-12 text-center text-primary">ActSolo Is For</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Users className="h-6 w-6 text-black" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Working / Striving Actors</h3>
              </div>
              <p className="text-gray-600">
                You're auditioning often, balancing life, and taping when you can - usually alone. ActSolo helps you
                deliver a stronger tape without dependence on anyone else.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Zap className="h-6 w-6 text-black" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Self-Tape Pros</h3>
              </div>
              <p className="text-gray-600">
                Bring your own camera, lighting and setup. ActSolo reads the other parts while your phone or camera
                records, so your tape looks the way you want.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Coaching Banner */}
      <section className="py-14 md:py-16 px-4 sm:px-6 bg-black">
        <div className="container mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-white uppercase tracking-wider mb-3">COACHING</p>
          <p className="text-2xl sm:text-3xl font-bold text-white mb-6">Want a human eye on your self-tape?</p>
          <Button asChild size="lg" className="bg-white text-black hover:bg-gray-100 transition-transform hover:scale-105">
            <Link to="/coaching">Explore coaching →</Link>
          </Button>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 md:py-32 px-4 sm:px-6 bg-white">
        <div className="container mx-auto max-w-3xl">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3 text-center">FAQ</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-10 text-center text-gray-900">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left text-lg font-medium text-gray-900">
                Is ActSolo a line-learning app?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                It can help you rehearse, but it's built for performance, not just memorization—specifically for
                self-tapes when you need a responsive partner.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left text-lg font-medium text-gray-900">
                Does ActSolo replace a human reader?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                You don't have to depend on one. When a reader isn't available, or isn't a good fit, ActSolo gives you
                a consistent partner so the scene keeps its rhythm. For notes on your choices,{" "}
                <Link to="/coaching" className="underline">book a session with a coach</Link>.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left text-lg font-medium text-gray-900">
                Is it a teleprompter?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                Yes—ActSolo includes teleprompter support designed for actors, so you can stay present without breaking
                eye line.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 md:py-32 px-4 sm:px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Get Started</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-gray-900">
            Submit Something You're Proud Of
          </h2>
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            When you're not scrambling for a reader, you don't settle. You commit. And that confidence shows up on
            camera.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto group transition-transform hover:scale-105">
                Make your next self tape stronger →
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto transition-transform hover:scale-105">
                Learn how it works
              </Button>
            </Link>
          </div>
        </div>
      </section>

      </main>

      <SiteFooter />
    </div>;
};
export default Landing;