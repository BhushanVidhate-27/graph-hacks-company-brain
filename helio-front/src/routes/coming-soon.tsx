import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { request } from "@/lib/helio-api";
import { Sparkles, Calendar, Twitter, Linkedin, Github, Mail } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming soon — Mapple" },
      {
        name: "description",
        content:
          "Mapple is building a shared, intelligent company brain. Sign up for early access and launch updates.",
      },
      { property: "og:title", content: "Mapple — Coming soon" },
      {
        property: "og:description",
        content: "A company brain for teams and AI tools. Get early access updates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComingSoon,
});

function ComingSoon() {
  const [done, setDone] = useState(false);

  const [busy, setBusy] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await request("/api/contact", {
        name: "Product updates request",
        email: String(fields.get("email") || ""),
        message: "Please contact me about Mapple product availability and future updates.",
      });
      setDone(true);
      toast.success("Your request was delivered.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Coming soon"
        title={
          <>
            A company brain,
            <br />
            <span className="text-solar-gradient">almost ready.</span>
          </>
        }
        sub="We’re building Mapple — a centralized, continuously updated knowledge layer that helps teams and AI tools work from the same trusted context."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <Sparkles className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-8 text-4xl text-foreground">What’s coming</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">
              Mapple connects the tools your company already uses, understands relationships between
              people, projects, and decisions, remembers how knowledge changes, and delivers answers
              backed by sources — for your team and for AI tools like ChatGPT, Claude, Cursor, and
              custom agents.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Shared Company, Personal, and Agent brains",
                "Integrations with Slack, GitHub, Notion, Drive, CRM & files",
                "Evidence-backed answers with citations and conflict flags",
                "MCP/API access so AI tools use consistent company context",
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-glass-border bg-glass p-4 text-[14px] text-foreground/90"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-glass-border bg-glass p-4">
              <Calendar className="size-5 text-solar" />
              <div>
                <p className="text-[13px] font-medium text-foreground">Timeline</p>
                <p className="text-[14px] text-muted-foreground">
                  Early access rolling out through <span className="text-foreground">2026</span>{" "}
                  (phased cohorts).
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="glass-strong glow-solar rounded-[32px] p-8 sm:p-10">
            <h2 className="display text-3xl text-foreground">Get early access</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Sign up for early access, launch updates, and a chance to join the first cohorts.
            </p>
            {done ? (
              <div className="mt-8 rounded-2xl border border-glass-border bg-glass p-6 text-center animate-in fade-in">
                <p className="text-[18px] font-medium text-foreground">You’re on the list.</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  We’ll share updates and early access details soon.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-8 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cs-email" className="text-[13px] text-muted-foreground">
                    Work email
                  </Label>
                  <Input
                    id="cs-email"
                    name="email"
                    type="email"
                    required
                    placeholder="jane@company.com"
                    className="h-12 rounded-2xl border-glass-border bg-glass px-4 text-[15px]"
                  />
                </div>
                <Button type="submit" size="lg" variant="solar" className="w-full" disabled={busy}>
                  Request product updates
                </Button>
                <p className="text-center text-[12px] text-muted-foreground">
                  Incentive: early access invites, product updates, and launch announcements.
                </p>
              </form>
            )}

            <div className="mt-8 border-t border-glass-border pt-6">
              <p className="text-[13px] font-medium text-foreground">Follow progress</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { icon: Twitter, label: "X / Twitter", href: "https://twitter.com" },
                  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
                  { icon: Github, label: "GitHub", href: "https://github.com" },
                  { icon: Mail, label: "Contact", href: "/access" },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <s.icon className="size-4" /> {s.label}
                  </a>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-muted-foreground">
                (Social profiles are placeholders until official channels are announced.)
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal>
          <Button asChild size="lg" variant="glass">
            <Link to="/">Back to home</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
