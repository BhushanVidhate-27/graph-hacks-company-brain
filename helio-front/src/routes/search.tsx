import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search — Mapple" },
      {
        name: "description",
        content: "Search Mapple pages and resources to quickly find what you need.",
      },
      { property: "og:title", content: "Search Mapple" },
      { property: "og:description", content: "Find pages, features, and resources across Mapple." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

type Result = { title: string; to: string; desc: string; category: string; tag: string };

const data: Result[] = [
  {
    title: "Features",
    to: "/features",
    desc: "Full product capabilities grouped by outcomes: connect, understand, trust, remember, and use everywhere.",
    category: "Product",
    tag: "capabilities",
  },
  {
    title: "How it works",
    to: "/how-it-works",
    desc: "Connect, understand, remember, and answer — four steps to a company brain.",
    category: "Product",
    tag: "overview",
  },
  {
    title: "Brains",
    to: "/brains",
    desc: "Personal, Company, and Agent brains built on shared, trusted knowledge.",
    category: "Product",
    tag: "brains",
  },
  {
    title: "Sources & integrations",
    to: "/sources",
    desc: "Knowledge sources in and AI tools/APIs out: Slack, GitHub, Notion, Drive, CRM, MCP and more.",
    category: "Product",
    tag: "integrations",
  },
  {
    title: "Pricing",
    to: "/pricing",
    desc: "Free, Pro ($19/mo), and Business ($49/mo) plans for early access.",
    category: "Product",
    tag: "plans",
  },
  {
    title: "Trust",
    to: "/trust",
    desc: "Cited answers, conflict and stale-info flags, and permission-aware knowledge.",
    category: "Trust",
    tag: "security",
  },
  {
    title: "Security",
    to: "/security",
    desc: "Encryption, access controls, residency, disclosure, incidents, and assessments.",
    category: "Trust",
    tag: "security",
  },
  {
    title: "Status",
    to: "/status",
    desc: "Service components, incidents, uptime metrics, and scheduled maintenance.",
    category: "Trust",
    tag: "status",
  },
  {
    title: "About",
    to: "/about",
    desc: "Mapple’s origin story, mission, values, team, and milestones.",
    category: "Company",
    tag: "company",
  },
  {
    title: "Careers",
    to: "/careers",
    desc: "Open roles, culture, benefits, and how to join the team.",
    category: "Company",
    tag: "jobs",
  },
  {
    title: "Press & media",
    to: "/press",
    desc: "Company overview, press contact, brand assets, and announcements.",
    category: "Company",
    tag: "press",
  },
  {
    title: "Blog post: Building a company brain",
    to: "/blog-post",
    desc: "Why shared, verified company memory matters for teams and AI tools.",
    category: "Resources",
    tag: "blog",
  },
  {
    title: "Waitlist",
    to: "/waitlist",
    desc: "Join the queue for early access and move up with referrals.",
    category: "Resources",
    tag: "access",
  },
  {
    title: "Compare",
    to: "/compare",
    desc: "Mapple vs generic RAG chatbots — capabilities, trade-offs, and value.",
    category: "Resources",
    tag: "compare",
  },
];

const suggestions = ["company brain", "pricing", "security", "integrations", "MCP", "early access"];
const categories = ["All", "Product", "Trust", "Company", "Resources"] as const;

function highlight(text: string, q: string) {
  if (!q.trim()) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-solar/30 px-0.5 text-foreground">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [sort, setSort] = useState<"relevance" | "az">("relevance");

  const run = (q: string) => {
    setLoading(true);
    setTimeout(() => {
      setSubmitted(q);
      setLoading(false);
    }, 350);
  };

  const results = useMemo(() => {
    const q = submitted.trim().toLowerCase();
    let r = data.filter((d) => (category === "All" ? true : d.category === category));
    if (q) r = r.filter((d) => `${d.title} ${d.desc} ${d.tag}`.toLowerCase().includes(q));
    if (sort === "az") r = [...r].sort((a, b) => a.title.localeCompare(b.title));
    return r;
  }, [submitted, category, sort]);

  return (
    <>
      <PageHero
        eyebrow="Search"
        title={
          <>
            Find what you
            <br />
            <span className="text-solar-gradient">need.</span>
          </>
        }
        sub="Search pages, features, and resources across Mapple."
      />

      <section className="px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <Reveal className="glass rounded-[32px] p-6 sm:p-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(query);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Mapple pages, features, pricing, security…"
                  className="h-12 rounded-2xl border-glass-border bg-glass pl-11 pr-4 text-[15px]"
                />
              </div>
              <Button type="submit" size="lg" variant="solar" className="sm:w-auto">
                Search
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-muted-foreground">Suggested:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQuery(s);
                    run(s);
                  }}
                  className="rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-muted-foreground hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-glass-border pt-5">
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1.5 text-[12px] transition-colors ${category === c ? "bg-foreground text-background" : "bg-glass text-muted-foreground hover:text-foreground"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-2 text-[12px] text-muted-foreground">
                <span>Sort:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as "relevance" | "az")}
                  className="rounded-full border border-glass-border bg-glass px-3 py-1.5 text-[12px] text-foreground"
                >
                  <option value="relevance">Most relevant</option>
                  <option value="az">A–Z</option>
                </select>
              </div>
            </div>
          </Reveal>

          <div className="mt-6">
            {loading ? (
              <div className="glass flex items-center justify-center gap-3 rounded-[28px] p-10 text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-solar" /> Searching…
              </div>
            ) : (
              <>
                <p className="mb-3 px-1 text-[13px] text-muted-foreground">
                  {submitted
                    ? `${results.length} result${results.length === 1 ? "" : "s"} for “${submitted}”`
                    : "Showing all pages — enter a query to search."}
                </p>
                {results.length === 0 ? (
                  <div className="glass rounded-[28px] p-8 text-center">
                    <p className="text-[17px] font-medium text-foreground">No results found</p>
                    <p className="mt-2 text-[14px] text-muted-foreground">
                      Try a different keyword, clear filters, or explore suggested searches above.
                    </p>
                    <Button asChild variant="glass" className="mt-5">
                      <Link to="/features">Browse features</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {results.map((r) => (
                      <Reveal key={r.to} className="glass rounded-[24px] p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] uppercase tracking-wide text-solar">
                              {r.category}
                            </p>
                            <Link
                              to={r.to}
                              className="mt-1 block text-[20px] font-medium text-foreground hover:underline"
                            >
                              {highlight(r.title, submitted)}
                            </Link>
                            <p className="mt-2 text-[14px] text-muted-foreground">
                              {highlight(r.desc, submitted)}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full border border-glass-border bg-glass px-3 py-1 text-[11px] text-muted-foreground">
                            {r.to}
                          </span>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
