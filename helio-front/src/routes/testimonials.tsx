import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, Quote, PlayCircle, ExternalLink } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Testimonials — What teams say about Mapple" },
      {
        name: "description",
        content:
          "Customer stories and early feedback on how Mapple helps teams find trusted company knowledge faster.",
      },
      { property: "og:title", content: "Mapple Testimonials" },
      {
        property: "og:description",
        content: "Social proof and stories from teams using Mapple as their company brain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Testimonials,
});

const testimonials = [
  {
    quote:
      "We stopped asking ‘who knows this?’ in Slack. Finding the right decision now takes minutes instead of a day of digging.",
    name: "Amina Rahman",
    role: "Head of Operations",
    company: "Northstar Studio",
    type: "Operations · Agency",
    initials: "AR",
  },
  {
    quote:
      "The biggest win is trust. When an answer comes with sources and flags conflicts, people actually use it.",
    name: "Daniel Kim",
    role: "Engineering Manager",
    company: "LumenWorks",
    type: "Engineering · SaaS",
    initials: "DK",
  },
  {
    quote:
      "Onboarding used to depend on whoever had been here longest. Now new hires can ask the company brain and get context with receipts.",
    name: "Priya Desai",
    role: "People & Knowledge Lead",
    company: "Harbor Health",
    type: "People Ops · Healthcare",
    initials: "PD",
  },
  {
    quote:
      "Our AI tools were only as good as the fragments we pasted in. Mapple gives them consistent company context.",
    name: "Marcus Lee",
    role: "AI Enablement Lead",
    company: "Vector Commerce",
    type: "AI & IT · Retail",
    initials: "ML",
  },
  {
    quote:
      "We finally have one place where project history, customer promises, and decisions stay connected over time.",
    name: "Sofia Nguyen",
    role: "Program Director",
    company: "Crescent Consulting",
    type: "Delivery · Consulting",
    initials: "SN",
  },
  {
    quote:
      "It’s not flashy — it’s dependable. The value shows up every time someone needs an answer they can stand behind.",
    name: "Ethan Brooks",
    role: "COO",
    company: "Forge Manufacturing",
    type: "Leadership · Manufacturing",
    initials: "EB",
  },
];

const platforms = [
  {
    name: "G2",
    score: "Early access",
    note: "Verified reviews coming as public listings go live.",
    href: "/access",
  },
  {
    name: "Capterra",
    score: "Early access",
    note: "We’ll publish third-party profiles once available.",
    href: "/access",
  },
  {
    name: "Trustpilot",
    score: "Early access",
    note: "Independent review channels planned for launch.",
    href: "/access",
  },
];

function Testimonials() {
  return (
    <>
      <PageHero
        eyebrow="Testimonials"
        title={
          <>
            Trusted by teams who need
            <br />
            <span className="text-solar-gradient">answers they can trust.</span>
          </>
        }
        sub="Stories from different teams and use cases — focused on concrete outcomes, not generic praise. (Early access feedback examples shown while public reviews are being collected.)"
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal
              key={t.name}
              delay={(i % 3) * 80}
              className="glass flex flex-col rounded-[28px] p-7"
            >
              <Quote className="size-5 text-solar" />
              <p className="mt-4 flex-1 text-[16px] leading-relaxed text-foreground/95">
                “{t.quote}”
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-glass-border pt-5">
                <div className="bg-solar-gradient flex size-11 items-center justify-center rounded-full text-sm font-semibold text-primary-foreground">
                  {t.initials}
                </div>
                <div>
                  <p className="text-[14px] font-medium text-foreground">{t.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {t.role} · {t.company}
                  </p>
                  <p className="mt-0.5 text-[11px] text-solar/90">{t.type}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Video stories</p>
            <h2 className="display mt-4 text-3xl text-foreground sm:text-4xl">
              Hear it from customers
            </h2>
            <p className="mt-4 text-[16px] text-muted-foreground">
              Short video testimonials are on the way as early access customers opt in to share
              their experience on camera.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "Operations: finding decisions faster",
                "Engineering: trusted answers with sources",
                "People ops: onboarding with context",
              ].map((title) => (
                <div
                  key={title}
                  className="flex items-center gap-4 rounded-2xl border border-glass-border bg-glass p-4"
                >
                  <span className="glass-strong flex size-12 items-center justify-center rounded-xl">
                    <PlayCircle className="size-5 text-solar" />
                  </span>
                  <div>
                    <p className="text-[14px] font-medium text-foreground">{title}</p>
                    <p className="text-[12px] text-muted-foreground">Coming soon</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Review platforms</p>
            <h2 className="display mt-4 text-3xl text-foreground sm:text-4xl">
              Independent reviews
            </h2>
            <p className="mt-4 text-[16px] text-muted-foreground">
              Third-party review scores matter. We’ll highlight verified ratings from platforms like
              G2, Capterra, and Trustpilot once profiles are live.
            </p>
            <div className="mt-8 space-y-3">
              {platforms.map((p) => (
                <Link
                  key={p.name}
                  to={p.href}
                  className="flex items-center justify-between rounded-2xl border border-glass-border bg-glass p-4 transition-colors hover:bg-glass-strong"
                >
                  <div>
                    <p className="text-[15px] font-medium text-foreground">{p.name}</p>
                    <p className="text-[12px] text-muted-foreground">{p.note}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[13px] text-solar">
                    <Star className="size-4" /> {p.score}{" "}
                    <ExternalLink className="size-3.5 opacity-70" />
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal>
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">
            Be part of the first stories.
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
