import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Database, MessagesSquare, KanbanSquare, Building2, Plug } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/sources")({
  head: () => ({
    meta: [
      { title: "Sources — Everything Mapple connects to" },
      {
        name: "description",
        content:
          "Documents, databases, email, chat, project tools, CRM, ERP, HR, finance and internal APIs — Mapple learns from wherever knowledge lives.",
      },
      { property: "og:title", content: "Mapple Sources — If it holds knowledge, Mapple learns it" },
      {
        property: "og:description",
        content: "Files, data, conversations and business systems — all in one company brain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sources,
});

const groups = [
  { icon: MessagesSquare, title: "Conversations", items: ["Slack", "Email", "Meetings"] },
  { icon: KanbanSquare, title: "Work & docs", items: ["Notion", "GitHub", "Wikis", "Projects"] },
  { icon: FileText, title: "Files", items: ["PDF", "DOCX", "PPTX", "CSV", "Docs"] },
  { icon: Database, title: "Data", items: ["Google Drive", "Databases", "Warehouses"] },
  { icon: Building2, title: "Business systems", items: ["CRM", "ERP", "HR", "Finance"] },
  {
    icon: Plug,
    title: "AI tools & APIs",
    items: ["ChatGPT", "Claude", "Cursor", "Copilot", "MCP / APIs"],
  },
];

function Sources() {
  return (
    <>
      <PageHero
        eyebrow="Sources"
        title={
          <>
            Bring knowledge in.
            <br />
            <span className="text-solar-gradient">Use it everywhere.</span>
          </>
        }
        sub="Connect the tools your company runs on — and give your AI tools the same trusted context."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => (
            <Reveal
              key={g.title}
              delay={(i % 3) * 90}
              className="glass group rounded-[28px] p-8 transition-colors duration-500 hover:bg-glass-strong"
            >
              <span className="glass-strong flex size-12 items-center justify-center rounded-2xl">
                <g.icon className="size-5 text-solar" strokeWidth={1.6} />
              </span>
              <h2 className="display mt-10 text-3xl text-foreground">{g.title}</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <span
                    key={it}
                    className="rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-muted-foreground"
                  >
                    {it}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-24">
        <Reveal className="glass mx-auto max-w-4xl rounded-[36px] px-8 py-16 text-center">
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Your tools stay.
            <br />
            Your knowledge connects.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground">
            No migration. Mapple reads where work already happens and keeps company knowledge
            consistent across your team and AI tools.
          </p>
          <Button asChild size="lg" className="mt-10">
            <Link to="/access">Get early access</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
