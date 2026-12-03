import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, X, Minus, Quote, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare — Mapple vs generic RAG chatbots" },
      {
        name: "description",
        content:
          "See how Mapple’s company brain compares to generic RAG chatbots: relationships, memory over time, citations, permissions, and AI tool access.",
      },
      { property: "og:title", content: "Mapple Comparison" },
      {
        property: "og:description",
        content: "Mapple as knowledge infrastructure vs a generic RAG chatbot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Compare,
});

type Cell = "yes" | "no" | "partial";
const rows: { feature: string; helio: Cell; other: Cell; note: string }[] = [
  {
    feature: "Connects company sources (docs, chat, CRM, repos)",
    helio: "yes",
    other: "partial",
    note: "Many chatbots ingest files; fewer connect live work systems deeply.",
  },
  {
    feature: "Understands relationships (people, projects, decisions)",
    helio: "yes",
    other: "partial",
    note: "Mapple emphasizes linked context, not just chunks.",
  },
  {
    feature: "Remembers changes over time",
    helio: "yes",
    other: "partial",
    note: "Generic setups often answer from snapshots unless heavily engineered.",
  },
  {
    feature: "Answers cite sources",
    helio: "yes",
    other: "partial",
    note: "Citations vary widely by implementation.",
  },
  {
    feature: "Flags conflicts and stale information",
    helio: "yes",
    other: "no",
    note: "Mapple is designed to surface disagreements instead of guessing.",
  },
  {
    feature: "Permission-aware, multi-tenant knowledge",
    helio: "yes",
    other: "partial",
    note: "Possible elsewhere, but not always a first-class default.",
  },
  {
    feature: "Usable by teams and AI tools (MCP/APIs)",
    helio: "yes",
    other: "partial",
    note: "Mapple is built as shared knowledge infrastructure.",
  },
  {
    feature: "Quick Q&A on uploaded docs",
    helio: "yes",
    other: "yes",
    note: "Both can handle basic document questions.",
  },
];

function Icon({ v }: { v: Cell }) {
  if (v === "yes") return <Check className="size-4 text-solar" />;
  if (v === "no") return <X className="size-4 text-muted-foreground" />;
  return <Minus className="size-4 text-caution" />;
}

function Compare() {
  return (
    <>
      <PageHero
        eyebrow="Compare"
        title={
          <>
            Knowledge infrastructure,
            <br />
            <span className="text-solar-gradient">not just a chatbot.</span>
          </>
        }
        sub="How Mapple differs from a generic RAG chatbot. Honest trade-offs included: a simple chatbot can be faster to start for basic doc Q&A."
      />

      <section className="px-4 py-12">
        <Reveal className="glass mx-auto max-w-5xl overflow-hidden rounded-[32px]">
          <div className="grid grid-cols-[1.4fr_0.5fr_0.5fr] gap-2 border-b border-glass-border px-5 py-4 text-[13px] font-medium text-muted-foreground sm:px-8">
            <span>Decision-relevant capability</span>
            <span className="text-center text-foreground">Mapple</span>
            <span className="text-center">Generic RAG chatbot</span>
          </div>
          <div className="divide-y divide-glass-border">
            {rows.map((r) => (
              <div
                key={r.feature}
                className="grid grid-cols-[1.4fr_0.5fr_0.5fr] gap-2 px-5 py-4 sm:px-8"
              >
                <div>
                  <p className="text-[14px] text-foreground">{r.feature}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{r.note}</p>
                </div>
                <div className="flex items-start justify-center pt-1">
                  <Icon v={r.helio} />
                </div>
                <div className="flex items-start justify-center pt-1">
                  <Icon v={r.other} />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <p className="mx-auto mt-4 max-w-5xl px-2 text-center text-[12px] text-muted-foreground">
          Comparison reflects typical generic RAG chatbot setups; specific products vary.
        </p>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Where Mapple excels</p>
            <h2 className="display mt-4 text-3xl text-foreground">Built for company context</h2>
            <ul className="mt-6 space-y-3 text-[15px] text-muted-foreground">
              {[
                "Connects sources and relationships so answers reflect how work actually happens.",
                "Keeps knowledge current over time instead of relying on one-off uploads.",
                "Treats trust as core: citations, conflict/stale flags, and permission-aware access.",
                "Serves the same verified knowledge to teams and AI tools via chat, APIs, and MCP.",
              ].map((d) => (
                <li key={d} className="flex gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-solar" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Honest trade-off</p>
            <h2 className="display mt-4 text-3xl text-foreground">When a simple bot is enough</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              If you only need quick Q&A over a small, static set of documents, a lightweight RAG
              chatbot can be simpler to spin up. Mapple is designed for organizations that need
              shared, continuously updated, permission-aware knowledge across many sources, people,
              and AI tools.
            </p>
            <div className="mt-6 rounded-2xl border border-glass-border bg-glass p-5">
              <Quote className="size-4 text-solar" />
              <p className="mt-3 text-[15px] text-foreground">
                “We didn’t need another chat window — we needed one version of company truth our
                tools could all use.”
              </p>
              <p className="mt-2 text-[13px] text-muted-foreground">
                Early access team perspective
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <Reveal className="glass mx-auto max-w-5xl rounded-[32px] p-8 sm:p-10">
          <p className="eyebrow">Pricing perspective</p>
          <h2 className="display mt-4 text-3xl text-foreground">
            Compare value, not just a chat box
          </h2>
          <p className="mt-4 max-w-3xl text-[16px] text-muted-foreground">
            Generic chatbots may look cheaper upfront, but Mapple’s value comes from shared
            infrastructure: connected sources, memory over time, trust controls, and consistent
            context for your team and AI tools. Mapple plans start at{" "}
            <span className="text-foreground">$0</span>, with{" "}
            <span className="text-foreground">$19/mo Pro</span> and{" "}
            <span className="text-foreground">$49/mo Business</span>.
          </p>
          <Button asChild size="lg" variant="glass" className="mt-6">
            <Link to="/pricing">
              See pricing details <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal>
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Try the company-brain approach.
          </h2>
          <div className="mt-10">
            <Button asChild size="lg" variant="solar">
              <Link to="/access">Get early access</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
