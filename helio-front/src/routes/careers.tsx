import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, MapPin, Briefcase, Quote, Building } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Work at Mapple" },
      {
        name: "description",
        content:
          "Explore careers at Mapple: our story, benefits, teams, locations, and open roles building the company brain.",
      },
      { property: "og:title", content: "Careers at Mapple" },
      {
        property: "og:description",
        content: "Join Mapple and help teams and AI tools work from trusted company knowledge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Careers,
});

const benefits = [
  "Meaningful work building knowledge infrastructure teams rely on",
  "Remote-friendly collaboration with flexible working practices",
  "Competitive compensation and growth opportunities (role-dependent)",
  "Learning budget and time to deepen craft",
  "Health and wellness support (details provided per location/role)",
  "Early-stage impact with ownership and autonomy",
];

const openings = [
  {
    dept: "Engineering",
    roles: [
      "Senior Full-stack Engineer — Knowledge Platform",
      "AI/Retrieval Engineer — Grounded Answers",
    ],
  },
  { dept: "Product & Design", roles: ["Product Designer — Trust & Workflows"] },
  { dept: "Go-to-market", roles: ["Founding Solutions/Customer Engineer"] },
];

const testimonials = [
  {
    quote:
      "I get to work on a problem that’s both technically deep and genuinely useful — helping companies stop losing what they know.",
    name: "Team member",
    role: "Engineering",
  },
  {
    quote:
      "We care about clarity and trust. That shows up in how we build the product and how we work together.",
    name: "Team member",
    role: "Product",
  },
];

function Careers() {
  return (
    <>
      <PageHero
        eyebrow="Careers"
        title={
          <>
            Help build the
            <br />
            <span className="text-solar-gradient">company brain.</span>
          </>
        }
        sub="We’re on a mission to make company knowledge durable, connected, and trustworthy — for people and for AI tools."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Company story</p>
            <h2 className="display mt-4 text-3xl text-foreground">Why we started</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">
              Mapple began with a simple frustration: companies create enormous amounts of knowledge,
              but it ends up scattered across tools, threads, and people’s memories. Teams waste
              time searching, and AI tools answer without full, reliable context.
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
              We’re building Mapple to change that — a shared, continuously updated knowledge layer
              that understands relationships, remembers changes, and delivers answers you can trace
              to sources. The motivation isn’t just better search; it’s giving organizations a
              memory they can trust.
            </p>
          </Reveal>
          <Reveal delay={80} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">At a glance (2026)</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { label: "Stage", value: "Early access" },
                { label: "Team", value: "Small & growing" },
                { label: "Focus", value: "Company brain" },
                {
                  label: "Open roles",
                  value: `${openings.reduce((n, d) => n + d.roles.length, 0)} listed`,
                },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-glass-border bg-glass p-4">
                  <p className="text-[12px] text-muted-foreground">{s.label}</p>
                  <p className="mt-1 text-[18px] font-medium text-foreground">{s.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-muted-foreground">
              Information kept current as the team grows — details confirmed during hiring.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <Heart className="size-4" /> Benefits
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">What you can expect</h2>
            <ul className="mt-6 space-y-3">
              {benefits.map((b) => (
                <li key={b} className="flex gap-3 text-[14px] text-foreground/90">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-solar" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={80} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <MapPin className="size-4" /> Locations
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Where we work</h2>
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-glass-border bg-glass p-4">
                <p className="flex items-center gap-2 text-[15px] font-medium text-foreground">
                  <Building className="size-4 text-solar" /> Remote-friendly
                </p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  We collaborate across locations with async-friendly practices and regular syncs.
                </p>
              </div>
              <div className="rounded-2xl border border-glass-border bg-glass p-4">
                <p className="text-[15px] font-medium text-foreground">Office hubs</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Hub locations and in-person options will be shared as they’re established.
                  Role-specific location details are included in each listing.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <p className="text-[13px] font-medium text-foreground">Employee perspectives</p>
              {testimonials.map((t) => (
                <div key={t.quote} className="rounded-2xl border border-glass-border bg-glass p-4">
                  <Quote className="size-4 text-solar" />
                  <p className="mt-2 text-[14px] text-foreground/90">“{t.quote}”</p>
                  <p className="mt-2 text-[12px] text-muted-foreground">
                    {t.name} · {t.role}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <Reveal className="mx-auto max-w-6xl">
          <p className="flex items-center gap-2 eyebrow">
            <Briefcase className="size-4" /> Open roles
          </p>
          <h2 className="display mt-3 text-4xl text-silver-gradient sm:text-5xl">Job openings</h2>
        </Reveal>
        <div className="mx-auto mt-8 grid max-w-6xl gap-4">
          {openings.map((dept, i) => (
            <Reveal key={dept.dept} delay={i * 70} className="glass rounded-[28px] p-6 sm:p-8">
              <p className="text-[13px] font-medium text-solar">{dept.dept}</p>
              <div className="mt-4 grid gap-3">
                {dept.roles.map((role) => (
                  <div
                    key={role}
                    className="flex flex-col gap-3 rounded-2xl border border-glass-border bg-glass p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p className="text-[15px] font-medium text-foreground">{role}</p>
                    <Button asChild variant="glass" size="sm">
                      <Link to="/access">Apply / express interest</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-4 max-w-6xl px-1 text-[13px] text-muted-foreground">
          Don’t see a perfect fit? Reach out via the access/contact form — we’d still love to hear
          from you.
        </p>
      </section>
    </>
  );
}
