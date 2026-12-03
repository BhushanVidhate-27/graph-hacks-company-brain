import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { request } from "@/lib/helio-api";
import { api } from "@/lib/api";
import { Share2, Twitter, Linkedin, Link2, Tag, MessageSquare, Send } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/blog-post")({
  head: () => ({
    meta: [
      { title: "Why every company needs a brain — Mapple Blog" },
      {
        name: "description",
        content:
          "Company knowledge is scattered across tools and people. Here’s why a shared, verified company brain matters — for teams and AI tools.",
      },
      { property: "og:title", content: "Why every company needs a brain" },
      {
        property: "og:description",
        content: "A practical look at company memory, trust, and AI-ready knowledge.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogPost,
});

const related = [
  {
    title: "How Mapple works: from scattered to connected",
    to: "/how-it-works",
    desc: "Connect, understand, remember, and answer with sources.",
  },
  {
    title: "Trust: answers you can trace",
    to: "/trust",
    desc: "Citations, conflicts, stale flags, and permissions.",
  },
  {
    title: "Brains: Personal, Company, and Agent",
    to: "/brains",
    desc: "The right context for people, teams, and AI agents.",
  },
];

function BlogPost() {
  const [subscribed, setSubscribed] = useState(false);
  const [comment, setComment] = useState("");
  const [comments] = useState<{ name: string; text: string; when: string }[]>([]);

  const onSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const address =
      e.currentTarget.querySelector<HTMLInputElement>('input[type="email"]')?.value || "";
    try {
      await request("/api/contact", {
        name: "Journal updates request",
        email: address,
        message: "Please contact me about Mapple journal updates.",
      });
      setSubscribed(true);
      toast.success("Your updates request was delivered.");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const onComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const me = await api.auth.me();
      if (!me.authenticated || !me.user) {
        toast.error("Log in to send feedback, or use the contact page.");
        return;
      }
      await request("/api/contact", {
        name: me.user.name,
        email: me.user.email,
        message: "Journal feedback: " + comment.trim(),
      });
      setComment("");
      toast.success("Your feedback was delivered to the team.");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <article className="px-4 pt-32 pb-20 sm:pt-40">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_260px]">
        <div>
          <header className="max-w-3xl">
            <p className="eyebrow">Blog · Company knowledge</p>
            <h1 className="display mt-4 text-[44px] leading-[1.05] text-silver-gradient sm:text-7xl">
              Why every company needs a brain
            </h1>
            <p className="mt-5 text-xl text-muted-foreground">
              Company knowledge is everywhere — and nowhere. A shared, verified memory changes how
              teams and AI tools work together.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-[13px] text-muted-foreground">
              <Link to="/about" className="flex items-center gap-3 hover:text-foreground">
                <span className="bg-solar-gradient flex size-10 items-center justify-center rounded-full text-sm font-semibold text-primary-foreground">
                  H
                </span>
                <span>
                  <span className="block text-foreground">Mapple Team</span>
                  <span className="block">Product & Research</span>
                </span>
              </Link>
              <span>·</span>
              <time dateTime="2026-11-16">16 November 2026</time>
              <span>·</span>
              <span>6 min read</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["Company brain", "Knowledge", "AI tools", "Trust"].map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-muted-foreground"
                >
                  <Tag className="size-3 text-solar" /> {t}
                </span>
              ))}
            </div>
          </header>

          <Reveal className="mt-10 overflow-hidden rounded-[32px] glass">
            <img
              src="/media/brain.svg"
              alt="The Mapple anatomical brain point cloud"
              className="mask-radial mx-auto aspect-[4/3] w-full max-w-2xl object-contain mix-blend-screen"
            />
          </Reveal>

          <Reveal className="prose-like mt-10 max-w-3xl space-y-5 text-[17px] leading-relaxed text-muted-foreground">
            <p>
              Ask ten people where an important decision lives and you’ll get ten different answers:
              a doc, a Slack thread, a ticket, a slide deck, or “check with Priya.” The information
              exists — but it’s scattered, disconnected, and fragile.
            </p>
            <h2 className="display pt-4 text-3xl text-foreground">
              The cost of scattered knowledge
            </h2>
            <p>
              When knowledge is fragmented, teams lose time searching, repeat work, and make
              decisions without full context. New hires ramp slowly. And when people move on,
              hard-won understanding often leaves with them.
            </p>
            <h2 className="display pt-4 text-3xl text-foreground">Why chatbots aren’t enough</h2>
            <p>
              Pasting documents into a chatbot can answer simple questions, but companies need more
              than ad-hoc Q&A. They need relationships between people, projects, customers, and
              decisions; memory that evolves over time; and answers that show their sources, flag
              conflicts, and respect permissions.
            </p>
            <h2 className="display pt-4 text-3xl text-foreground">
              A brain for people and AI tools
            </h2>
            <p>
              That’s the idea behind Mapple: a centralized, continuously updated company brain. It
              connects the tools you already use and provides the same trusted context to your team
              and to AI tools like ChatGPT, Claude, Cursor, and custom agents. Not another silo —
              knowledge infrastructure.
            </p>
            <p>
              The goal is simple: when someone asks a question, the company should be able to answer
              — clearly, consistently, and with receipts.
            </p>
          </Reveal>

          <Reveal className="glass mt-12 max-w-3xl rounded-[28px] p-6 sm:p-8">
            <p className="eyebrow">From Mapple</p>
            <h3 className="display mt-3 text-3xl text-foreground">Give your company a memory</h3>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Mapple connects your knowledge sources and delivers verified, source-backed answers to
              your team and AI tools.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="solar">
                <Link to="/access">Get early access</Link>
              </Button>
              <Button asChild variant="glass">
                <Link to="/features">Explore features</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal className="mt-12 max-w-3xl">
            <h3 className="display text-3xl text-silver-gradient">Related articles</h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.to}
                  to={r.to}
                  className="glass rounded-[22px] p-5 transition-colors hover:bg-glass-strong"
                >
                  <p className="text-[15px] font-medium text-foreground">{r.title}</p>
                  <p className="mt-2 text-[13px] text-muted-foreground">{r.desc}</p>
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal className="glass mt-12 max-w-3xl rounded-[28px] p-6 sm:p-8">
            <p className="eyebrow">Subscribe</p>
            <h3 className="display mt-3 text-3xl text-foreground">Get new posts</h3>
            {subscribed ? (
              <p className="mt-3 text-[15px] text-muted-foreground">
                Your request was delivered. The team will respond about updates.
              </p>
            ) : (
              <form onSubmit={onSubscribe} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Input
                  type="email"
                  required
                  placeholder="you@company.com"
                  className="h-11 rounded-xl border-glass-border bg-glass"
                />
                <Button type="submit" variant="glass">
                  Subscribe
                </Button>
              </form>
            )}
          </Reveal>

          <Reveal className="glass mt-8 max-w-3xl rounded-[28px] p-6 sm:p-8">
            <p className="flex items-center gap-2 eyebrow">
              <MessageSquare className="size-4" /> Comments
            </p>
            <div className="mt-5 space-y-3">
              {comments.map((c, i) => (
                <div key={i} className="rounded-2xl border border-glass-border bg-glass p-4">
                  <p className="text-[13px] font-medium text-foreground">
                    {c.name} <span className="font-normal text-muted-foreground">· {c.when}</span>
                  </p>
                  <p className="mt-1 text-[14px] text-muted-foreground">{c.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={onComment} className="mt-4 flex gap-2">
              <Input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Send feedback to Mapple…"
                className="h-11 rounded-xl border-glass-border bg-glass"
              />
              <Button type="submit" variant="glass" size="icon" aria-label="Send feedback">
                <Send className="size-4" />
              </Button>
            </form>
          </Reveal>
        </div>

        <aside className="hidden lg:block">
          <div className="glass sticky top-28 rounded-[24px] p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-foreground">
              <Share2 className="size-4 text-solar" /> Share
            </p>
            <div className="mt-3 grid gap-2">
              <a
                href="https://twitter.com/intent/tweet"
                className="flex items-center gap-2 rounded-xl bg-glass px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground"
              >
                <Twitter className="size-4" /> X / Twitter
              </a>
              <a
                href="https://linkedin.com"
                className="flex items-center gap-2 rounded-xl bg-glass px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground"
              >
                <Linkedin className="size-4" /> LinkedIn
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    typeof window !== "undefined" ? window.location.href : "",
                  );
                  toast.success("Link copied");
                }}
                className="flex items-center gap-2 rounded-xl bg-glass px-3 py-2 text-left text-[13px] text-muted-foreground hover:text-foreground"
              >
                <Link2 className="size-4" /> Copy link
              </button>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
