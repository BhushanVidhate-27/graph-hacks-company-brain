import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Mapple" },
      {
        name: "description",
        content: "Insights on company knowledge, trust, and AI-ready context from the Mapple team.",
      },
      { property: "og:title", content: "Mapple Blog" },
      {
        property: "og:description",
        content: "Thinking and updates on building the company brain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Blog,
});

const posts = [
  {
    title: "Why every company needs a brain",
    desc: "Scattered knowledge, trust, and why shared memory matters for teams and AI tools.",
    date: "2026-11-16",
    tag: "Company brain",
    to: "/blog-post",
    featured: true,
  },
  {
    title: "What makes an answer trustworthy?",
    desc: "Citations, conflicts, stale flags, and permission-aware knowledge — the ingredients of trust.",
    date: "2026-11-02",
    tag: "Trust",
    to: "/blog-post",
  },
  {
    title: "Connecting the tools you already use",
    desc: "How Mapple brings Slack, GitHub, Notion, Drive, CRM, and files into one context.",
    date: "2026-10-20",
    tag: "Integrations",
    to: "/blog-post",
  },
  {
    title: "Personal, Company, and Agent brains",
    desc: "Three scopes of memory, one consistent source of truth.",
    date: "2026-10-05",
    tag: "Product",
    to: "/blog-post",
  },
  {
    title: "Giving AI tools company context",
    desc: "Why MCP and APIs matter when every assistant needs the same verified knowledge.",
    date: "2026-09-18",
    tag: "AI tools",
    to: "/blog-post",
  },
];

const tags = ["All", "Company brain", "Trust", "Integrations", "Product", "AI tools"];

function Blog() {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");
  const [page, setPage] = useState(1);
  const [subscribed, setSubscribed] = useState(false);
  const perPage = 4;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (tag === "All" || p.tag === tag) &&
        (!term || `${p.title} ${p.desc} ${p.tag}`.toLowerCase().includes(term)),
    );
  }, [q, tag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);
  const featured = posts.find((p) => p.featured);

  const onSub = (e: FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    toast.success("Subscribed to blog updates.");
  };

  return (
    <>
      <PageHero
        eyebrow="Blog"
        title={
          <>
            Thinking on
            <br />
            <span className="text-solar-gradient">company memory.</span>
          </>
        }
        sub="Insights from the Mapple team on knowledge, trust, and building AI-ready company context."
      />

      {featured && (
        <section className="px-4 py-8">
          <Reveal className="glass mx-auto grid max-w-6xl gap-6 overflow-hidden rounded-[32px] p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[12px] font-medium text-solar">Featured · {featured.tag}</p>
              <Link
                to={featured.to}
                className="display mt-3 block text-4xl text-foreground hover:underline sm:text-5xl"
              >
                {featured.title}
              </Link>
              <p className="mt-4 text-[16px] text-muted-foreground">{featured.desc}</p>
              <p className="mt-4 text-[13px] text-muted-foreground">
                {new Date(featured.date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <Button asChild variant="glass" className="mt-6">
                <Link to={featured.to}>Read post</Link>
              </Button>
            </div>
            <div className="rounded-[24px] bg-solar-gradient/20 p-6 flex items-center justify-center">
              <div className="text-center">
                <p className="display text-6xl text-solar-gradient">Mapple</p>
                <p className="mt-2 text-[14px] text-muted-foreground">Company brain insights</p>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_280px]">
          <div>
            <div className="glass mb-6 rounded-[24px] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search posts…"
                    className="h-11 rounded-xl border-glass-border bg-glass pl-10"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTag(t);
                        setPage(1);
                      }}
                      className={`rounded-full px-3 py-1.5 text-[12px] ${tag === t ? "bg-foreground text-background" : "bg-glass text-muted-foreground"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {pageItems.map((p, i) => (
                <Reveal key={p.title} delay={(i % 2) * 70} className="glass rounded-[24px] p-6">
                  <p className="text-[11px] uppercase tracking-wide text-solar">{p.tag}</p>
                  <Link
                    to={p.to}
                    className="mt-2 block text-[22px] font-medium leading-tight text-foreground hover:underline"
                  >
                    {p.title}
                  </Link>
                  <p className="mt-3 text-[14px] text-muted-foreground">{p.desc}</p>
                  <p className="mt-4 text-[12px] text-muted-foreground">
                    {new Date(p.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </Reveal>
              ))}
            </div>

            {pageItems.length === 0 && (
              <div className="glass rounded-[24px] p-8 text-center text-muted-foreground">
                No posts match your search.
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-2">
              <Button
                variant="glass"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="px-3 text-[13px] text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="glass"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-[24px] p-5">
              <p className="text-[14px] font-medium text-foreground">Subscribe</p>
              <p className="mt-2 text-[13px] text-muted-foreground">
                Get new posts and Mapple updates in your inbox.
              </p>
              {subscribed ? (
                <p className="mt-3 text-[13px] text-solar">You’re subscribed.</p>
              ) : (
                <form onSubmit={onSub} className="mt-3 space-y-2">
                  <Input
                    type="email"
                    required
                    placeholder="you@company.com"
                    className="h-10 rounded-xl border-glass-border bg-glass"
                  />
                  <Button type="submit" variant="glass" size="sm" className="w-full">
                    Subscribe
                  </Button>
                </form>
              )}
            </div>
            <div className="glass rounded-[24px] p-5">
              <p className="text-[14px] font-medium text-foreground">Popular topics</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {tags
                  .filter((t) => t !== "All")
                  .map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTag(t);
                        setPage(1);
                      }}
                      className="rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-muted-foreground hover:text-foreground"
                    >
                      {t}
                    </button>
                  ))}
              </div>
            </div>
            <div className="glass rounded-[24px] p-5">
              <p className="text-[14px] font-medium text-foreground">Quick links</p>
              <div className="mt-3 grid gap-2 text-[13px]">
                <Link to="/features" className="text-muted-foreground hover:text-foreground">
                  Features
                </Link>
                <Link to="/pricing" className="text-muted-foreground hover:text-foreground">
                  Pricing
                </Link>
                <Link to="/access" className="text-muted-foreground hover:text-foreground">
                  Early access
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
