import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Mail, Newspaper, Image as ImageIcon, FileText, BarChart3 } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import mappleLogo from "@/assets/helio-logo.png";

export const Route = createFileRoute("/press")({
  head: () => ({
    meta: [
      { title: "Press & Media — Mapple" },
      {
        name: "description",
        content:
          "Press resources for Mapple: company overview, media contact, brand assets, key facts, and announcements.",
      },
      { property: "og:title", content: "Mapple Press & Media" },
      {
        property: "og:description",
        content: "Resources for journalists and creators covering Mapple, the company brain.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Press,
});

const coverage: { outlet: string; headline: string; href: string }[] = [];
const releases = [
  {
    date: "2026",
    title: "Mapple opens early access for its company brain platform",
    summary:
      "Mapple announced early access for teams looking to connect company knowledge sources and deliver verified, source-backed answers to people and AI tools.",
  },
];

function Press() {
  return (
    <>
      <PageHero
        eyebrow="Press & Media"
        title={
          <>
            Resources for
            <br />
            <span className="text-solar-gradient">covering Mapple.</span>
          </>
        }
        sub="Facts, assets, and contacts for journalists, analysts, and creators. Built to be easy to reference and share accurately."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Company overview</p>
            <h2 className="display mt-4 text-3xl text-foreground">Ready-to-use description</h2>
            <div className="mt-5 rounded-2xl border border-glass-border bg-glass p-5 text-[15px] leading-relaxed text-foreground/90">
              <p>
                <strong>Mapple</strong> is building a centralized, intelligent company brain — a
                shared, continuously updated knowledge base that connects information from tools
                like Slack, GitHub, Notion, Google Drive, CRMs, and business files. Mapple helps
                teams and AI tools (including ChatGPT, Claude, Cursor, and custom agents via
                APIs/MCP) get contextual answers grounded in company knowledge and traced back to
                sources. Founded to solve the problem of scattered, disconnected organizational
                knowledge, Mapple is in early access in 2026.
              </p>
            </div>
            <p className="mt-3 text-[12px] text-muted-foreground">
              You’re welcome to use the paragraph above as a factual reference; please contact us
              for the latest details.
            </p>
          </Reveal>

          <Reveal delay={80} className="glass rounded-[32px] p-8 sm:p-10">
            <Mail className="size-6 text-solar" strokeWidth={1.6} />
            <h2 className="display mt-6 text-3xl text-foreground">Press contact</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              For media enquiries, interviews, or fact checks:
            </p>
            <a
              href="/contact"
              className="mt-4 inline-flex rounded-full border border-glass-border bg-glass px-4 py-2 text-[14px] text-foreground hover:bg-glass-strong"
            >
              Contact Mapple
            </a>
            <p className="mt-3 text-[12px] text-muted-foreground">
              (Placeholder during early access — reach us via the access form with “Press” in your
              message.)
            </p>
            <Button asChild variant="glass" className="mt-6">
              <Link to="/access">Contact via form</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <BarChart3 className="size-4" /> Key statistics
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Notable numbers</h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { label: "Stage", value: "Early access" },
                { label: "Founded / building", value: "2026" },
                { label: "Brain types", value: "Personal, Company, Agent" },
                { label: "Focus", value: "Verified company knowledge" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-glass-border bg-glass p-4">
                  <p className="text-[12px] text-muted-foreground">{s.label}</p>
                  <p className="mt-1 text-[18px] font-medium text-foreground">{s.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-muted-foreground">
              Customer counts, revenue milestones, and team size details will be shared as they’re
              publicly announced.
            </p>
          </Reveal>

          <Reveal delay={80} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <Newspaper className="size-4" /> Press coverage
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Media mentions</h2>
            {coverage.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-glass-border bg-glass p-5 text-[15px] text-muted-foreground">
                Coverage will be listed here as it’s published. For interviews or early briefings,
                <Link to="/contact" className="text-foreground underline">
                  contact Mapple
                </Link>
                .
                <div className="mt-4 flex flex-wrap gap-2">
                  {["Publication logo", "Publication logo", "Publication logo"].map((p, i) => (
                    <span
                      key={i}
                      className="glass-strong rounded-full px-3 py-1.5 text-[11px] text-muted-foreground"
                    >
                      {p} (placeholder)
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <ul className="mt-6 space-y-3">
                {coverage.map((c) => (
                  <li
                    key={c.headline}
                    className="rounded-2xl border border-glass-border bg-glass p-4"
                  >
                    <p className="text-[12px] text-solar">{c.outlet}</p>
                    <a
                      href={c.href}
                      className="mt-1 block text-[15px] text-foreground hover:underline"
                    >
                      {c.headline}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <ImageIcon className="size-4" /> Brand assets
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Logos & visuals</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Downloadable assets for press use. Light/dark logo variants and additional formats
              (SVG/PNG) will be provided in the full press kit.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-glass-border bg-glass p-4">
                <img src={mappleLogo} alt="Mapple logo" className="h-16 w-auto object-contain" />
                <p className="mt-3 text-[13px] font-medium text-foreground">Mapple logo (PNG)</p>
                <p className="text-[12px] text-muted-foreground">
                  Primary mark · transparent/dark contexts
                </p>
                <a
                  href={mappleLogo}
                  download
                  className="mt-3 inline-flex items-center gap-2 text-[13px] text-solar hover:underline"
                >
                  <Download className="size-4" /> Download
                </a>
              </div>
              <div className="rounded-2xl border border-glass-border bg-background p-4">
                <img
                  src={mappleLogo}
                  alt="Mapple logo on light background"
                  className="h-16 w-auto object-contain"
                />
                <p className="mt-3 text-[13px] font-medium text-foreground">Light/dark variants</p>
                <p className="text-[12px] text-muted-foreground">
                  Additional logo versions, screenshots, and founder headshots available on request.
                </p>
                <Link
                  to="/access"
                  className="mt-3 inline-flex items-center gap-2 text-[13px] text-solar hover:underline"
                >
                  Request press kit
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="flex items-center gap-2 eyebrow">
              <FileText className="size-4" /> Press releases
            </p>
            <h2 className="display mt-3 text-3xl text-foreground">Recent announcements</h2>
            <div className="mt-6 space-y-3">
              {releases.map((r) => (
                <article
                  key={r.title}
                  className="rounded-2xl border border-glass-border bg-glass p-5"
                >
                  <p className="text-[12px] text-solar">{r.date}</p>
                  <h3 className="mt-1 text-[17px] font-medium text-foreground">{r.title}</h3>
                  <p className="mt-2 text-[14px] text-muted-foreground">{r.summary}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
