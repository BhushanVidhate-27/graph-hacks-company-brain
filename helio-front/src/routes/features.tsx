import { createFileRoute, Link } from "@tanstack/react-router";
import { Plug, Network, ShieldCheck, Search, History, Bot, Quote, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { AskDemo } from "@/components/site/AskDemo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — What Mapple can do" },
      {
        name: "description",
        content:
          "Explore Mapple’s capabilities: connect sources, understand relationships, remember changes, and deliver verified answers to teams and AI tools.",
      },
      { property: "og:title", content: "Mapple Features" },
      {
        property: "og:description",
        content: "A full view of Mapple’s company-brain capabilities and outcomes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Features,
});

const groups = [
  {
    id: "connect",
    icon: Plug,
    title: "Bring knowledge together",
    intro: "Connect the places where company knowledge already lives, without forcing a migration.",
    features: [
      {
        title: "Connect your everyday tools",
        desc: "Link sources like Slack, GitHub, Notion, Google Drive, CRM systems, and files so you can ask questions across them in one place.",
        benefit:
          "Spend less time hunting through tabs and more time acting on what your company already knows.",
        proof:
          "“When answers live in one place, onboarding stops feeling like detective work.” — Early access operator",
      },
      {
        title: "Support common file formats",
        desc: "Bring in documents and data from PDF, DOCX, PPTX, CSV, and other business files your teams already use.",
        benefit: "Keep important context usable even when it’s buried in attachments and exports.",
        proof:
          "“The value is that old docs and spreadsheets finally become part of the conversation.” — Knowledge lead",
      },
    ],
  },
  {
    id: "understand",
    icon: Network,
    title: "Understand relationships",
    intro: "Turn scattered information into connected company context.",
    features: [
      {
        title: "Link people, projects, and decisions",
        desc: "See how employees, customers, projects, departments, and decisions relate instead of treating every document as isolated.",
        benefit:
          "Get answers that reflect how your organization actually works, not just keyword matches.",
        proof:
          "“It’s the relationships between things that make answers useful.” — Product manager",
      },
      {
        title: "Hybrid retrieval",
        desc: "Combine semantic search, knowledge-graph relationships, and keyword retrieval to find relevant, contextual information.",
        benefit:
          "Improve recall and relevance when questions are nuanced or span multiple systems.",
        proof: "“We need more than vector search — we need context.” — Engineering lead",
      },
    ],
  },
  {
    id: "trust",
    icon: ShieldCheck,
    title: "Answer with evidence",
    intro: "Make company knowledge useful because it can be trusted.",
    features: [
      {
        title: "Cited answers",
        desc: "Get responses that point back to the underlying sources so you can verify claims quickly.",
        benefit: "Move faster with confidence because every important answer can be checked.",
        proof: "“A source link turns an AI answer into something I can actually use.” — Team lead",
      },
      {
        title: "Conflicts, gaps, and permissions",
        desc: "Surface disagreements between sources, flag stale information, and respect who is allowed to see what.",
        benefit:
          "Avoid confident-but-wrong answers and keep sensitive knowledge appropriately scoped.",
        proof: "“The honest ‘sources disagree’ moment is what builds trust.” — Operations manager",
      },
    ],
  },
  {
    id: "memory",
    icon: History,
    title: "Remember over time",
    intro: "Keep company knowledge current as work changes.",
    features: [
      {
        title: "Continuously updated context",
        desc: "Capture changes to decisions, documents, and discussions so knowledge stays connected to what’s happening now.",
        benefit: "Reduce the cost of outdated answers and repeated explanations.",
        proof: "“Decisions evolve — the system needs to remember that.” — Founder",
      },
      {
        title: "Knowledge that lasts",
        desc: "Preserve important context when people move roles or leave, within the permissions your organization sets.",
        benefit: "Protect institutional memory instead of losing it during transitions.",
        proof: "“Every goodbye shouldn’t take a piece of the company with it.” — People ops",
      },
    ],
  },
  {
    id: "agents",
    icon: Bot,
    title: "Power teams and AI tools",
    intro: "Use Mapple as knowledge infrastructure, not just a chat interface.",
    features: [
      {
        title: "One context for people and AI",
        desc: "Give your team and AI tools like ChatGPT, Claude, Cursor, Copilot, and custom agents access to the same verified company knowledge.",
        benefit:
          "Keep answers consistent across tools instead of each assistant working from different fragments.",
        proof:
          "“We don’t want five copilots with five versions of the truth.” — AI enablement lead",
      },
      {
        title: "APIs and MCP access",
        desc: "Expose Mapple’s knowledge through APIs and MCP so agents and workflows can retrieve trusted context where they operate.",
        benefit: "Build smarter automations and assistants on top of a reliable knowledge layer.",
        proof:
          "“The real win is making company knowledge reusable everywhere.” — Platform engineer",
      },
    ],
  },
];

function Features() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        title={
          <>
            Everything your
            <br />
            <span className="text-solar-gradient">company brain</span> can do.
          </>
        }
        sub="Grouped by the jobs Mapple helps you accomplish — connect knowledge, understand it, trust it, remember it, and use it anywhere."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-6">
          {groups.map((g, gi) => (
            <Reveal key={g.id} delay={(gi % 2) * 80} className="glass rounded-[32px] p-8 sm:p-10">
              <div className="flex items-start gap-4">
                <span className="glass-strong flex size-12 shrink-0 items-center justify-center rounded-2xl">
                  <g.icon className="size-5 text-solar" strokeWidth={1.6} />
                </span>
                <div>
                  <h2 className="display text-3xl text-foreground sm:text-4xl">{g.title}</h2>
                  <p className="mt-2 max-w-2xl text-[16px] text-muted-foreground">{g.intro}</p>
                </div>
              </div>

              <div className="mt-8 grid gap-4 lg:grid-cols-2">
                {g.features.map((f) => (
                  <div
                    key={f.title}
                    className="rounded-[24px] border border-glass-border bg-glass p-6"
                  >
                    <h3 className="text-[20px] font-medium text-foreground">{f.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                      {f.desc}
                    </p>
                    <div className="mt-4 rounded-2xl bg-glass-strong px-4 py-3">
                      <p className="text-[12px] font-medium text-solar">Outcome</p>
                      <p className="mt-1 text-[14px] text-foreground/90">{f.benefit}</p>
                    </div>
                    <div className="mt-4 flex gap-3 text-[13px] text-muted-foreground">
                      <Quote className="mt-0.5 size-4 shrink-0 text-solar" />
                      <p>{f.proof}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-16">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">In action</p>
          <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
            Ask once. Get context.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            A quick look at how Mapple answers with connected sources.
          </p>
        </Reveal>
        <Reveal delay={120} className="mt-12">
          <AskDemo />
        </Reveal>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal>
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Ready to give your company a brain?
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="solar">
              <Link to="/access">Get early access</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link to="/pricing">
                View pricing <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
