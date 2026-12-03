import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, Percent, Share2, Wallet, FileText, CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/affiliates")({
  head: () => ({
    meta: [
      { title: "Affiliates — Partner with Mapple" },
      {
        name: "description",
        content:
          "Join the Mapple affiliate program: who it’s for, how commissions work, and how to apply.",
      },
      { property: "og:title", content: "Mapple Affiliate Program" },
      {
        property: "og:description",
        content: "Earn by referring teams to Mapple — simple steps, clear rewards.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Affiliates,
});

const steps = [
  { n: "1", title: "Apply", body: "Tell us about your audience and how you plan to share Mapple." },
  {
    n: "2",
    title: "Get your link & resources",
    body: "Receive a tracked referral link, messaging guidance, and creative assets.",
  },
  {
    n: "3",
    title: "Share Mapple",
    body: "Recommend Mapple to teams who need a shared, trusted company brain.",
  },
  {
    n: "4",
    title: "Earn rewards",
    body: "Get paid for qualified referrals based on the commission structure below.",
  },
];

function Affiliates() {
  return (
    <>
      <PageHero
        eyebrow="Affiliates"
        title={
          <>
            Share Mapple.
            <br />
            <span className="text-solar-gradient">Earn for referrals.</span>
          </>
        }
        sub="A partner program for creators, consultants, and communities helping teams make company knowledge usable for people and AI."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-3">
          <Reveal className="glass rounded-[28px] p-8">
            <Gift className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-8 text-3xl text-foreground">Who it’s for</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Consultants, agencies, community leaders, creators, and operators who work with teams
              struggling with scattered knowledge, onboarding, or AI tool context.
            </p>
          </Reveal>
          <Reveal delay={90} className="glass-strong glow-solar rounded-[28px] p-8 lg:col-span-2">
            <Percent className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-8 text-3xl text-foreground">Commission & rewards</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Clear, simple rewards (final terms confirmed during program onboarding):
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "20% recurring commission for 12 months on paid referrals (Pro/Business)",
                "Paid monthly once referrals meet the minimum payout threshold",
                "Attribution via tracked referral links with a standard cookie window",
                "Bonuses for qualified partners and high-performing referrals (when available)",
              ].map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-3 rounded-2xl border border-glass-border bg-glass p-4 text-[14px] text-foreground/90"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-solar" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12px] text-muted-foreground">
              Note: Program details may be refined during early access; approved affiliates receive
              written terms before promoting.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <Reveal className="mx-auto max-w-6xl">
          <p className="eyebrow">How it works</p>
          <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
            Four simple steps
          </h2>
        </Reveal>
        <div className="mx-auto mt-10 grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 80} className="glass rounded-[28px] p-7">
              <span className="bg-solar-gradient flex size-10 items-center justify-center rounded-full text-sm font-semibold text-primary-foreground">
                {s.n}
              </span>
              <h3 className="mt-6 text-[20px] font-medium text-foreground">{s.title}</h3>
              <p className="mt-2 text-[14px] text-muted-foreground">{s.body}</p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120} className="glass mx-auto mt-6 max-w-6xl rounded-[28px] p-6 sm:p-8">
          <p className="text-[13px] font-medium text-foreground">Tracking & setup (example flow)</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              "Apply → receive approval and your unique referral link",
              "Share your link in content, newsletters, or client recommendations",
              "Track referred signups/conversions in your partner dashboard (provided at onboarding)",
            ].map((t) => (
              <div
                key={t}
                className="rounded-2xl border border-glass-border bg-glass p-4 text-[13px] text-muted-foreground"
              >
                {t}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <FileText className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-8 text-3xl text-foreground">Resources provided</h2>
            <ul className="mt-6 space-y-3">
              {[
                "Tracked referral links and basic conversion guidance",
                "Product overview copy, positioning notes, and FAQs",
                "Logos, brand assets, and lightweight banners/visuals",
                "Launch updates you can share with your audience",
              ].map((r) => (
                <li key={r} className="flex items-start gap-3 text-[14px] text-foreground/90">
                  <Share2 className="mt-0.5 size-4 shrink-0 text-solar" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <Wallet className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-8 text-3xl text-foreground">Partner proof</h2>
            <p className="mt-4 text-[15px] text-muted-foreground">
              We’re onboarding founding affiliates during early access. Early partner outcomes and
              testimonials will be shared here as the program matures.
            </p>
            <div className="mt-6 rounded-2xl border border-glass-border bg-glass p-5">
              <p className="text-[15px] text-foreground">
                “Teams I advise are desperate for reliable company context — a clear, source-backed
                product is easy to recommend.”
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground">
                Example partner perspective (early access)
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal className="glass mx-auto max-w-3xl rounded-[36px] px-8 py-16">
          <h2 className="display text-4xl text-silver-gradient sm:text-6xl">Apply to partner</h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            Tell us about your audience and we’ll follow up with program details and next steps.
          </p>
          <Button asChild size="lg" variant="solar" className="mt-10">
            <Link to="/access">Apply / get in touch</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
