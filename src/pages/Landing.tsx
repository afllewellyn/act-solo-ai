import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Clock, Eye, Mic, Target, Users, Zap } from "lucide-react";
import actorHeadshotImg from "@/assets/actor-headshot.jpg";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import VoiceSoundboard from "@/components/site/VoiceSoundboard";
import FaqSection from "@/components/site/FaqSection";
import { homeFaqs } from "@/content/faqs";
import Seo from "@/components/site/Seo";
import { pageSeo } from "@/content/seo";
import { buildPageGraph } from "@/lib/pageGraphs";

const HOME_DESCRIPTION =
  "The free AI scene partner and self-tape reader for actors. Rehearse sides solo and get your reader's lines on cue, right in your browser.";

const Landing = () => {
  return <div className="min-h-screen bg-[#FFFDF9] overflow-x-clip">
      <Seo {...pageSeo.home} jsonLd={buildPageGraph("home")} />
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
              <p className="text-lg sm:text-xl text-gray-600 mb-8 text-left">Sides arrive late and you don't have a reader? ActSolo.AI listens for your cue and answers in real time, with an AI voice you choose and a teleprompter that keeps your eyes near the lens. Rehearse and tape solo without breaking flow.</p>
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
                alt="Black-and-white photo of an actor seen from behind, with a page of script in front of him"
                className="rounded-3xl shadow-2xl w-full object-cover aspect-[3/4]"
                src="/images/3ab4d7e5-4b52-482a-befb-3ffd1a49772a-1280.webp" srcSet="/images/3ab4d7e5-4b52-482a-befb-3ffd1a49772a-768.webp 768w, /images/3ab4d7e5-4b52-482a-befb-3ffd1a49772a-1280.webp 1280w, /images/3ab4d7e5-4b52-482a-befb-3ffd1a49772a-1920.webp 1920w" sizes="(min-width: 1024px) 1216px, 240vw"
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
                title: "Pick Your Scene Partner's Voice.",
                body: "Choose from a selection of AI voices, preview them, and rehearse the scene with the one that fits.",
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
          <p className="mt-10 text-center">
            <Link to="/compare" className="font-medium text-gray-900 underline underline-offset-4 hover:text-gray-600">
              Compare ActSolo with other AI reader apps →
            </Link>
          </p>
          <p className="mt-3 text-center text-gray-600">
            Not sure which kind of reader you need? Read the{" "}
            <Link to="/best-ai-self-taping-app-2026" className="underline underline-offset-4 hover:text-gray-900">
              guide to choosing a self-tape reader
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Built for the Real Problem - Image Left, Text Right */}
      <section className="py-20 md:py-32 px-4 sm:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image Left */}
            <div className="relative">
              <img alt="Black-and-white photo of a person holding a film clapperboard" className="rounded-2xl shadow-xl w-full object-cover object-top aspect-[4/3]" src="/images/94ee3c69-f424-4746-89b0-3003b9147218-1280.webp" srcSet="/images/94ee3c69-f424-4746-89b0-3003b9147218-768.webp 768w, /images/94ee3c69-f424-4746-89b0-3003b9147218-1280.webp 1280w, /images/94ee3c69-f424-4746-89b0-3003b9147218-1920.webp 1920w" sizes="(min-width: 1024px) 750px, 135vw" />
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
                <Clock className="h-8 w-8 text-white" />
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Perform Under Deadline Pressure</h2>
              </div>
              <h3 className="text-xl font-semibold text-white/80 mb-6">Get from script to scene fast</h3>
              <p className="text-lg text-white/70 mb-6">ActSolo is built for speed when the clock is real.</p>
              <div className="space-y-3">
                <ul className="text-white/70 space-y-3">
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 mt-0.5 flex-shrink-0 text-white" />
                    <span>Paste your script, format it, and start immediately</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-white mt-0.5 flex-shrink-0" />
                    <span>Real-time cue detection to keep the scene moving</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-white mt-0.5 flex-shrink-0" />
                    <span>No scheduling, no favors, no waiting on a reader</span>
                  </li>
                </ul>
              </div>
            </div>
            {/* Image Right */}
            <div className="relative order-first lg:order-last">
              <img alt="Smartphone mounted on a tripod with studio lights behind it" className="rounded-2xl shadow-xl w-full object-cover aspect-[4/3]" src="/images/ae4cedfc-4789-44ae-b2fb-1a93f4cf3b6b-1280.webp" srcSet="/images/ae4cedfc-4789-44ae-b2fb-1a93f4cf3b6b-768.webp 768w, /images/ae4cedfc-4789-44ae-b2fb-1a93f4cf3b6b-1280.webp 1280w, /images/ae4cedfc-4789-44ae-b2fb-1a93f4cf3b6b-1920.webp 1920w" sizes="(min-width: 1024px) 750px, 135vw" />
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
              <img src={actorHeadshotImg} alt="Anna Cameron, with pink hair, facing a man in a denim jacket on a rooftop at sunset" className="rounded-2xl shadow-xl w-full object-cover aspect-[4/3]" />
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
              <img src="https://images.squarespace-cdn.com/content/v1/630bad25b4306e0ea902c91a/3dd0b3e8-4c6b-4d7f-b9fe-e12ab6c222f7/Copy+of+Coney2c.jpg?format=1500w" alt="Anna Cameron smiling in a T-shirt that says 'Babe you got this'" className="rounded-2xl shadow-xl w-full object-cover aspect-[3/4]" />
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
          <FaqSection faqs={homeFaqs} page="home" />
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