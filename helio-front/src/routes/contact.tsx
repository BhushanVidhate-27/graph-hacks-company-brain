import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { request } from "@/lib/helio-api";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  LifeBuoy,
  Briefcase,
  Twitter,
  Linkedin,
  Github,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Mapple" },
      {
        name: "description",
        content:
          "Get in touch with Mapple for support, sales, partnerships, or press. We’re here to help.",
      },
      { property: "og:title", content: "Contact Mapple" },
      { property: "og:description", content: "Reach the Mapple team — support, sales, and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      await request("/api/contact", {
        name: form.querySelector<HTMLInputElement>("#c-name")?.value || "",
        email: form.querySelector<HTMLInputElement>("#c-email")?.value || "",
        message:
          (form.querySelector<HTMLSelectElement>("#c-topic")?.value || "Enquiry") +
          "\n\n" +
          (form.querySelector<HTMLTextAreaElement>("#c-msg")?.value || ""),
      });
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The message could not be delivered.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Say hello.
            <br />
            <span className="text-solar-gradient">We actually reply.</span>
          </>
        }
        sub="Questions, support, sales, partnerships — pick the path that fits and we’ll point you to the right human (or brain)."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-3">
          <Reveal className="glass rounded-[28px] p-7">
            <LifeBuoy className="size-6 text-solar" />
            <h2 className="mt-6 text-[20px] font-medium text-foreground">Support</h2>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Help with access, setup, or using Mapple.
            </p>
            <a
              href="mailto:contact.helio.brain@gmail.com"
              className="mt-4 inline-block text-[14px] text-solar hover:underline"
            >
              contact.helio.brain@gmail.com
            </a>
            <p className="mt-1 text-[12px] text-muted-foreground">
              (Placeholder during early access)
            </p>
          </Reveal>
          <Reveal delay={80} className="glass rounded-[28px] p-7">
            <Briefcase className="size-6 text-solar" />
            <h2 className="mt-6 text-[20px] font-medium text-foreground">Sales & partnerships</h2>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Plans, onboarding, integrations, or partner programs.
            </p>
            <a
              href="mailto:contact.helio.brain@gmail.com"
              className="mt-4 inline-block text-[14px] text-solar hover:underline"
            >
              contact.helio.brain@gmail.com
            </a>
            <p className="mt-1 text-[12px] text-muted-foreground">For Business and custom needs</p>
          </Reveal>
          <Reveal delay={160} className="glass rounded-[28px] p-7">
            <MessageCircle className="size-6 text-solar" />
            <h2 className="mt-6 text-[20px] font-medium text-foreground">Press & general</h2>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Media enquiries or anything else.
            </p>
            <a
              href="mailto:contact.helio.brain@gmail.com"
              className="mt-4 inline-block text-[14px] text-solar hover:underline"
            >
              contact.helio.brain@gmail.com
            </a>
            <p className="mt-1 text-[12px] text-muted-foreground">
              See also{" "}
              <Link to="/press" className="text-solar hover:underline">
                Press & media
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <h2 className="display text-3xl text-foreground">Send a message</h2>
            {sent ? (
              <div className="mt-8 rounded-2xl border border-glass-border bg-glass p-6 text-center animate-in fade-in">
                <p className="text-[18px] font-medium text-foreground">Message received.</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  We’ll get back to you as soon as we can.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-8 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="c-name">Name</Label>
                    <Input
                      id="c-name"
                      required
                      placeholder="Jane Appleseed"
                      className="h-11 rounded-xl border-glass-border bg-glass"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-email">Work email</Label>
                    <Input
                      id="c-email"
                      type="email"
                      required
                      placeholder="jane@company.com"
                      className="h-11 rounded-xl border-glass-border bg-glass"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-topic">I need help with</Label>
                  <select
                    id="c-topic"
                    className="h-11 w-full rounded-xl border border-glass-border bg-glass px-3 text-[14px] text-foreground"
                  >
                    <option>Support</option>
                    <option>Sales / pricing</option>
                    <option>Partnerships</option>
                    <option>Press</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-msg">Message</Label>
                  <Textarea
                    id="c-msg"
                    required
                    rows={5}
                    placeholder="Tell us what you’re looking for…"
                    className="rounded-xl border-glass-border bg-glass"
                  />
                </div>
                {error && (
                  <p className="notice error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" size="lg" variant="solar" disabled={busy}>
                  Send message
                </Button>
              </form>
            )}
          </Reveal>

          <div className="grid gap-4">
            <Reveal delay={80} className="glass rounded-[32px] p-7">
              <h2 className="text-[18px] font-medium text-foreground">Other ways to reach us</h2>
              <div className="mt-5 space-y-4 text-[14px]">
                <p className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="size-4 text-solar" /> contact.helio.brain@gmail.com{" "}
                  <span className="text-[12px]">(general)</span>
                </p>
                <p className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="size-4 text-solar" /> +1 (000) 000-0000{" "}
                  <span className="text-[12px]">(placeholder)</span>
                </p>
                <p className="flex items-start gap-3 text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-solar" /> Remote-first · early
                  access. Office/hub details shared as they’re announced.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { href: "https://twitter.com", icon: Twitter, label: "X / Twitter" },
                  { href: "https://linkedin.com", icon: Linkedin, label: "LinkedIn" },
                  { href: "https://github.com", icon: Github, label: "GitHub" },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] text-muted-foreground hover:text-foreground"
                  >
                    <s.icon className="size-4" /> {s.label}
                  </a>
                ))}
              </div>
            </Reveal>
            <Reveal delay={140} className="glass rounded-[32px] p-7">
              <h2 className="text-[18px] font-medium text-foreground">Quick links</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { to: "/access", label: "Early access" },
                  { to: "/faq", label: "FAQ" },
                  { to: "/status", label: "Status" },
                  { to: "/security", label: "Security" },
                ].map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="glass rounded-full px-4 py-2 text-[13px] text-muted-foreground hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
