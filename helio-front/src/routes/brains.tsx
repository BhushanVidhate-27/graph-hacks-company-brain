import { createFileRoute, Link } from "@tanstack/react-router";
import { User, Building2, Bot } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/brains")({
  head: () => ({
    meta: [
      { title: "Brains — Personal, Company, and Agent memory — Mapple" },
      {
        name: "description",
        content:
          "Mapple supports Personal, Company, and Agent brains so individuals, teams, and AI agents can work from the right context.",
      },
      { property: "og:title", content: "Mapple Brains — Three ways to remember" },
      {
        property: "og:description",
        content: "Personal, Company, and Agent brains built on shared, trusted knowledge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Brains,
});

const brains = [
  {
    icon: User,
    name: "Personal Brain",
    tagline: "Your context, carried with you.",
    body: "Keep individual knowledge, preferences, and working context in one place — so your tools and assistants can help with continuity instead of starting from zero.",
    points: ["Personal notes and context", "Individual workflows", "Private by default"],
  },
  {
    icon: Building2,
    name: "Company Brain",
    tagline: "Shared memory for the whole organization.",
    body: "A centralized, continuously updated knowledge base for decisions, discussions, documents, processes, and relationships across people, projects, customers, and teams.",
    points: [
      "Shared organizational knowledge",
      "Connected sources and relationships",
      "Verified, cited answers",
    ],
    featured: true,
  },
  {
    icon: Bot,
    name: "Agent Brain",
    tagline: "Context for autonomous work.",
    body: "Give AI agents the structured knowledge and operating context they need to act consistently — grounded in the same company truth your team relies on.",
    points: ["Agent-ready context", "Consistent knowledge via MCP/APIs", "Traceable to sources"],
  },
];

function Brains() {
  return (
    <>
      <PageHero
        eyebrow="Brains"
        title={
          <>
            Three brains.
            <br />
            <span className="text-solar-gradient">One source of truth.</span>
          </>
        }
        sub="Mapple keeps knowledge consistent for people, organizations, and AI agents — each with the right scope of context."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-3">
          {brains.map((b, i) => (
            <Reveal
              key={b.name}
              delay={i * 90}
              className={`group relative overflow-hidden rounded-[32px] p-8 sm:p-10 ${
                b.featured ? "glass-strong glow-solar lg:-mt-4 lg:mb-4" : "glass"
              }`}
            >
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-solar/10 blur-3xl opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="glass-strong flex size-12 items-center justify-center rounded-2xl">
                <b.icon className="size-5 text-solar" strokeWidth={1.6} />
              </span>
              <p className="mt-10 text-[13px] font-medium text-solar">{b.name}</p>
              <h2 className="display mt-3 text-4xl text-foreground sm:text-5xl">{b.tagline}</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{b.body}</p>
              <ul className="mt-8 space-y-3">
                {b.points.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-[14px] text-foreground/90">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-solar" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-24">
        <Reveal className="glass mx-auto max-w-4xl rounded-[36px] px-8 py-16 text-center">
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Beyond conversation.
            <br />
            <span className="text-solar-gradient">A living foundation for company knowledge.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Mapple becomes the layer your people and AI tools use to understand your company — with
            evidence-backed facts, clear relationships, and strict separation between tenants.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="solar">
              <Link to="/access">Get early access</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link to="/pricing">View pricing</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
