import { createFileRoute, Link } from "@tanstack/react-router";
import { Target, Heart, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Mapple — Our story and mission" },
      {
        name: "description",
        content:
          "Learn why Mapple exists, what we believe, and the team building a shared, intelligent company brain.",
      },
      { property: "og:title", content: "About Mapple" },
      {
        property: "og:description",
        content: "The story, mission, and people behind Mapple — the company brain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const values = [
  {
    icon: Target,
    title: "Truth over guesses",
    body: "Answers should be grounded in company knowledge, cite their sources, and surface conflicts or gaps instead of pretending certainty.",
  },
  {
    icon: Heart,
    title: "Memory with respect",
    body: "Knowledge should outlive turnover without ignoring permissions. People and AI tools only see what they’re allowed to see.",
  },
  {
    icon: Sparkles,
    title: "Infrastructure, not hype",
    body: "Mapple isn’t just another chatbot. It’s the knowledge layer that helps humans and AI understand a company consistently.",
  },
];

const team = [
  {
    name: "Product",
    role: "Vision & experience",
    bio: "Shapes how teams ask, trust, and act on company knowledge.",
  },
  {
    name: "Engineering",
    role: "Systems & intelligence",
    bio: "Builds the connections, retrieval, and memory that make Mapple reliable.",
  },
  {
    name: "Design",
    role: "Clarity & craft",
    bio: "Makes complex knowledge feel simple, calm, and usable.",
  },
  {
    name: "Customer",
    role: "Onboarding & success",
    bio: "Helps organizations connect sources, set up teams, and find value quickly.",
  },
];

const milestones = [
  {
    when: "2026",
    what: "Mapple concept defined",
    detail:
      "Set out to build a centralized, intelligent memory for companies — not just another RAG chatbot.",
  },
  {
    when: "2026",
    what: "Product direction established",
    detail:
      "Personal, Company, and Agent brains; trusted sources in; verified context out to teams and AI tools.",
  },
  {
    when: "Now",
    what: "Early access",
    detail:
      "Working with early teams to connect knowledge sources, validate answers, and refine onboarding and controls.",
  },
];

function About() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            We’re building a memory
            <br />
            <span className="text-solar-gradient">for companies.</span>
          </>
        }
        sub="Mapple exists so the knowledge a company creates doesn’t disappear into tools, threads, and turnover."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Origin story</p>
            <h2 className="display mt-4 text-4xl text-foreground">Why Mapple exists</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              Every company builds a mind of its own — decisions in docs, context in chat, customer
              history in CRMs, process in wikis, and hard-won knowledge in people’s heads. But when
              that information is scattered and disconnected, teams waste time searching and AI
              tools answer without the full picture.
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">
              We started Mapple to solve that: a shared, structured, continuously updated company
              brain that remembers what matters, understands how things relate, and gives people and
              AI tools answers they can trace back to sources.
            </p>
          </Reveal>

          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Mission</p>
            <h2 className="display mt-4 text-4xl text-foreground">What we stand for</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              Our mission is to make company knowledge durable, connected, and trustworthy — so
              organizations can move faster without losing context, and AI can be genuinely useful
              because it works from the same truth as the team.
            </p>
            <div className="mt-8 space-y-4">
              {values.map((v) => (
                <div
                  key={v.title}
                  className="flex gap-4 rounded-2xl border border-glass-border bg-glass p-4"
                >
                  <span className="glass-strong flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <v.icon className="size-4 text-solar" strokeWidth={1.6} />
                  </span>
                  <div>
                    <p className="text-[15px] font-medium text-foreground">{v.title}</p>
                    <p className="mt-1 text-[14px] text-muted-foreground">{v.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="eyebrow">Team</p>
            <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
              The people behind Mapple
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              A small, focused team building the knowledge infrastructure companies and AI tools can
              rely on.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m, i) => (
              <Reveal key={m.name} delay={i * 80} className="glass rounded-[28px] p-7">
                <div className="bg-solar-gradient glow-solar flex size-14 items-center justify-center rounded-2xl text-lg font-semibold text-primary-foreground">
                  {m.name.slice(0, 1)}
                </div>
                <h3 className="mt-6 text-[20px] font-medium text-foreground">{m.name}</h3>
                <p className="mt-1 text-[13px] text-solar">{m.role}</p>
                <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{m.bio}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Milestones</p>
            <h2 className="display mt-4 text-4xl text-foreground">Where we are</h2>
            <div className="mt-8 space-y-6">
              {milestones.map((m) => (
                <div key={m.what} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="mt-1 size-3 rounded-full bg-solar glow-solar" />
                    <span className="mt-2 h-full w-px bg-glass-border" />
                  </div>
                  <div className="pb-2">
                    <p className="text-[12px] font-medium text-solar">{m.when}</p>
                    <p className="mt-1 text-[17px] font-medium text-foreground">{m.what}</p>
                    <p className="mt-1 text-[15px] text-muted-foreground">{m.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Backers</p>
            <h2 className="display mt-4 text-4xl text-foreground">Building with focus</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              Mapple is currently in early access and focused on building a product teams can trust.
              Investor or accelerator relationships, where relevant, will be shared here as they’re
              announced.
            </p>
            <div className="mt-8 rounded-2xl border border-glass-border bg-glass p-5">
              <p className="text-[14px] text-foreground">
                Interested in partnering or following our progress?
              </p>
              <p className="mt-2 text-[14px] text-muted-foreground">
                Join early access or reach out through the access form — we’d love to hear from you.
              </p>
              <Button asChild size="lg" className="mt-5">
                <Link to="/access">Get in touch</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal>
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Help shape the company brain.
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="solar">
              <Link to="/access">Get early access</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link to="/event">Join an event</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
