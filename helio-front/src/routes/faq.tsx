import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, HelpCircle } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Mapple" },
      {
        name: "description",
        content:
          "Frequently asked questions about Mapple, pricing, security, integrations, and getting started.",
      },
      { property: "og:title", content: "Mapple FAQ" },
      { property: "og:description", content: "Answers to common questions about Mapple." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Faq,
});

const topics = [
  {
    id: "product",
    title: "Product",
    items: [
      {
        q: "What is Mapple?",
        a: "Mapple is a centralized, intelligent company brain — a shared, continuously updated knowledge base that connects your tools and gives teams and AI tools verified, source-backed answers.",
      },
      {
        q: "Is Mapple just another chatbot?",
        a: "No. Mapple is knowledge infrastructure. It focuses on connected context, memory over time, citations, permissions, and making the same trusted knowledge available to people and AI tools.",
      },
      {
        q: "What are the three brain types?",
        a: "Personal Brain (individual context), Company Brain (shared organizational knowledge), and Agent Brain (structured context for autonomous AI agents).",
      },
    ],
  },
  {
    id: "integrations",
    title: "Integrations & AI tools",
    items: [
      {
        q: "What sources can Mapple connect to?",
        a: "Examples include Slack, GitHub, Notion, Google Drive, CRMs, databases, and files like PDF, DOCX, PPTX, and CSV. Available integrations may expand during early access.",
      },
      {
        q: "Can my AI tools use Mapple?",
        a: "Yes — Mapple is designed to provide consistent company context to tools like ChatGPT, Claude, Cursor, Copilot, and custom agents via APIs and MCP.",
      },
      {
        q: "Do we need to migrate our data?",
        a: "No. Mapple connects to where work already happens and keeps knowledge consistent without forcing a migration.",
      },
    ],
  },
  {
    id: "trust",
    title: "Trust & security",
    items: [
      {
        q: "How do answers stay trustworthy?",
        a: "Answers are designed to be traceable to sources, with conflicts and stale information flagged, and access that respects permissions and tenant boundaries.",
      },
      {
        q: "How is data protected?",
        a: "Mapple uses encryption in transit (TLS) and at rest through underlying infrastructure, with multi-tenant separation and access controls. See the Security page for details and current status.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing & access",
    items: [
      {
        q: "How much does Mapple cost?",
        a: "Plans start at Free ($0), with Pro at $19/month and Business at $49/month during early access. Packaging may evolve as we learn from early customers.",
      },
      {
        q: "Is there a free way to try Mapple?",
        a: "Yes — you can start with the Free plan or join early access. Any trial periods or early-access terms will be stated clearly before you’re charged.",
      },
      {
        q: "What’s your refund policy?",
        a: "Refund and billing terms will be provided clearly at purchase/checkout. During early access, contact us for help with billing questions and we’ll work to resolve them fairly.",
      },
    ],
  },
];

function Faq() {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string>("all");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return topics
      .filter((t) => topic === "all" || t.id === topic)
      .map((t) => ({
        ...t,
        items: t.items.filter((i) => !term || `${i.q} ${i.a}`.toLowerCase().includes(term)),
      }))
      .filter((t) => t.items.length > 0);
  }, [q, topic]);

  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title={
          <>
            Questions,
            <br />
            <span className="text-solar-gradient">answered.</span>
          </>
        }
        sub="Find quick answers about Mapple. If you don’t see what you need, we’re easy to reach."
      />

      <section className="px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <Reveal className="glass rounded-[32px] p-6 sm:p-8">
            <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search questions (pricing, security, integrations…)"
                  className="h-12 rounded-2xl border-glass-border bg-glass pl-11"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTopic("all")}
                  className={`rounded-full px-3 py-1.5 text-[12px] ${topic === "all" ? "bg-foreground text-background" : "bg-glass text-muted-foreground"}`}
                >
                  All
                </button>
                {topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTopic(t.id)}
                    className={`rounded-full px-3 py-1.5 text-[12px] ${topic === t.id ? "bg-foreground text-background" : "bg-glass text-muted-foreground"}`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-[12px] text-muted-foreground">
              <span className="font-medium text-foreground">Topics:</span>
              {topics.map((t) => (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  className="rounded-full border border-glass-border bg-glass px-3 py-1 hover:text-foreground"
                >
                  {t.title}
                </a>
              ))}
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6">
            {filtered.length === 0 ? (
              <div className="glass rounded-[28px] p-8 text-center text-muted-foreground">
                No questions match your search. Try a different keyword or contact us.
              </div>
            ) : (
              filtered.map((t, ti) => (
                <Reveal
                  key={t.id}
                  id={t.id}
                  delay={ti * 60}
                  className="glass rounded-[28px] p-6 sm:p-8"
                >
                  <h2 className="display text-3xl text-foreground">{t.title}</h2>
                  <Accordion type="single" collapsible className="mt-4">
                    {t.items.map((item, i) => (
                      <AccordionItem key={item.q} value={`${t.id}-${i}`}>
                        <AccordionTrigger className="text-left text-[16px] text-foreground">
                          {item.q}
                        </AccordionTrigger>
                        <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
                          {item.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </Reveal>
              ))
            )}
          </div>

          <Reveal className="glass mt-8 rounded-[28px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <HelpCircle className="size-4" /> Still need help?
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Contact options</h2>
            <p className="mt-2 text-[15px] text-muted-foreground">Ordered by easiest first:</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Link
                to="/contact"
                className="rounded-2xl border border-glass-border bg-glass p-4 hover:bg-glass-strong"
              >
                <p className="text-[15px] font-medium text-foreground">1. Send a message</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Quick form — we’ll route you to the right team.
                </p>
              </Link>
              <Link
                to="/access"
                className="rounded-2xl border border-glass-border bg-glass p-4 hover:bg-glass-strong"
              >
                <p className="text-[15px] font-medium text-foreground">2. Early access request</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Best for product, onboarding, and plan questions.
                </p>
              </Link>
              <a
                href="/contact"
                className="rounded-2xl border border-glass-border bg-glass p-4 hover:bg-glass-strong"
              >
                <p className="text-[15px] font-medium text-foreground">3. Contact support</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Send a product or account question to Mapple.
                </p>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
