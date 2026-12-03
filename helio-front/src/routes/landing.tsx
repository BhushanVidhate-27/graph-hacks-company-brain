import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Quote, Shield, Zap, Search, HelpCircle } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { AskDemo } from "@/components/site/AskDemo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/landing")({
  head: () => ({
    meta: [
      { title: "Mapple — Give your company a brain" },
      {
        name: "description",
        content:
          "Mapple connects your company’s knowledge so teams and AI tools get verified answers with sources. Start early access today.",
      },
      { property: "og:title", content: "Mapple — Give your company a brain" },
      {
        property: "og:description",
        content:
          "Stop searching across tools. Ask Mapple and get answers backed by your company’s knowledge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const benefits = [
  {
    icon: Search,
    title: "Find answers in seconds",
    body: "Ask in plain words across docs, chats, tickets, and systems instead of hunting through tools.",
  },
  {
    icon: Shield,
    title: "Trust every answer",
    body: "See sources, spot conflicts, and know when information is stale or permission-limited.",
  },
  {
    icon: Zap,
    title: "Power your AI tools",
    body: "Give ChatGPT, Claude, Cursor, and agents the same verified company context your team uses.",
  },
];

const faqs = [
  {
    q: "Is Mapple just another chatbot?",
    a: "No. Mapple is knowledge infrastructure — a shared, continuously updated company brain that connects sources, understands relationships, and provides evidence-backed answers to people and AI tools.",
  },
  {
    q: "Do we have to migrate our data?",
    a: "No. Mapple connects to where work already happens (Slack, GitHub, Notion, Google Drive, CRM, files, and more) and keeps knowledge consistent.",
  },
  {
    q: "How do you handle trust and permissions?",
    a: "Answers are designed to be traceable to sources, with conflicts and stale information flagged. Access respects existing permissions and tenant boundaries.",
  },
  {
    q: "How much does it cost?",
    a: "Plans start at $0 (Free), with Pro at $19/month and Business at $49/month during early access. See pricing for details.",
  },
];

function Landing() {
  return (
    <>
      <section className="relative overflow-hidden px-4 pt-32 pb-20 sm:pt-40">
        <div
          className="grid-lines pointer-events-none absolute inset-0 opacity-30"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10">
            <p className="eyebrow animate-rise">Mapple · Company Brain</p>
            <h1 className="display mt-5 text-[52px] animate-rise [animation-delay:100ms] sm:text-7xl">
              <span className="text-silver-gradient">Stop searching your company.</span>
              <br />
              <span className="text-solar-gradient">Start asking it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground animate-rise [animation-delay:220ms]">
              Mapple turns scattered docs, conversations, and systems into one living company brain —
              so your team and AI tools get verified answers with sources.
            </p>
            <div className="mt-9 flex flex-wrap gap-3 animate-rise [animation-delay:340ms]">
              <Button asChild size="lg" variant="solar">
                <Link to="/access">Get early access</Link>
              </Button>
              <Button asChild size="lg" variant="glass">
                <Link to="/how-it-works">
                  See how it works <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground animate-rise [animation-delay:420ms]">
              {["Cited answers", "Permission-aware", "Works with your AI tools"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-solar" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          <Reveal delay={120} className="relative">
            <div className="glass-strong glow-solar overflow-hidden rounded-[36px] p-4">
              <img
                src="/media/brain.svg"
                alt="The Mapple anatomical brain point cloud"
                className="mask-radial mx-auto aspect-[4/3] w-full max-w-md object-contain mix-blend-screen"
              />
              <div className="glass mt-2 rounded-[24px] p-4">
                <p className="text-[13px] text-muted-foreground">Example outcome</p>
                <p className="mt-1 text-[15px] text-foreground">
                  “Why did we change pricing last spring?” → answered in seconds with board notes,
                  churn data, and the decision thread.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-12">
        <Reveal className="glass mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 rounded-[28px] px-6 py-5">
          <span className="text-[13px] text-muted-foreground">
            Built for teams that need trusted knowledge:
          </span>
          {["Startups", "SaaS", "Operations", "Engineering", "Consulting", "People teams"].map(
            (n) => (
              <span
                key={n}
                className="rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-foreground/85"
              >
                {n}
              </span>
            ),
          )}
        </Reveal>
      </section>

      <section className="px-4 py-20">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Why Mapple</p>
          <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
            Outcomes, not just features
          </h2>
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-3">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 90} className="glass rounded-[28px] p-8">
              <b.icon className="size-6 text-solar" strokeWidth={1.6} />
              <h3 className="mt-8 text-[22px] font-medium text-foreground">{b.title}</h3>
              <p className="mt-3 text-[15px] text-muted-foreground">{b.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-16">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">See it in action</p>
          <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
            Ask your company brain
          </h2>
        </Reveal>
        <Reveal delay={120} className="mt-12">
          <AskDemo />
        </Reveal>
        <div className="mt-10 text-center">
          <Button asChild size="lg" variant="solar">
            <Link to="/access">Start with early access</Link>
          </Button>
        </div>
      </section>

      <section className="px-4 py-20">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <Quote className="size-5 text-solar" />
            <p className="mt-4 text-[20px] leading-relaxed text-foreground">
              “The difference is trust — answers come back with sources, and when things conflict,
              Mapple tells us instead of guessing.”
            </p>
            <p className="mt-5 text-[14px] text-muted-foreground">
              Early access perspective · Knowledge & operations lead
            </p>
          </Reveal>
          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <HelpCircle className="size-4" /> Objections & FAQs
            </p>
            <div className="mt-6 space-y-4">
              {faqs.map((f) => (
                <div key={f.q} className="rounded-2xl border border-glass-border bg-glass p-4">
                  <p className="text-[15px] font-medium text-foreground">{f.q}</p>
                  <p className="mt-2 text-[14px] text-muted-foreground">{f.a}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-24">
        <Reveal className="glass mx-auto max-w-4xl rounded-[36px] px-8 py-16 text-center">
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Give your team and AI tools one source of truth.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Join early access and start building a company brain that remembers, connects, and
            cites.
          </p>
          <Button asChild size="lg" variant="solar" className="mt-10">
            <Link to="/access">Get early access</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
