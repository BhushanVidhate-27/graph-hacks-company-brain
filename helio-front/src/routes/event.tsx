import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Clock, Globe, MapPin, Ticket } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/event")({
  head: () => ({
    meta: [
      { title: "Mapple Early Access Briefing — Event" },
      {
        name: "description",
        content:
          "Join the Mapple Early Access Briefing: a live online session on building a company brain with shared, verified knowledge for teams and AI tools.",
      },
      { property: "og:title", content: "Mapple Early Access Briefing" },
      {
        property: "og:description",
        content:
          "A live online briefing on Mapple’s company brain — what it is, who it’s for, and how to get early access.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventPage,
});

const agenda = [
  {
    time: "10:00",
    title: "Welcome & the problem",
    detail: "Why company knowledge gets lost across tools, teams, and AI.",
  },
  {
    time: "10:15",
    title: "Mapple overview",
    detail: "Company, Personal, and Agent brains — one trusted knowledge layer.",
  },
  {
    time: "10:30",
    title: "How it works",
    detail: "Connect sources, understand relationships, remember changes, answer with citations.",
  },
  {
    time: "10:45",
    title: "Trust & security",
    detail: "Permissions, conflicts, stale info, and evidence-backed answers.",
  },
  {
    time: "10:55",
    title: "Early access & Q&A",
    detail: "Onboarding, integrations, pricing direction, and open questions.",
  },
];

const hosts = [
  {
    name: "Mapple Product Team",
    role: "Host · Product & vision",
    bio: "Walks through the company brain concept, product direction, and how Mapple fits into real team workflows.",
  },
  {
    name: "Mapple Engineering Team",
    role: "Presenter · Architecture",
    bio: "Explains how Mapple connects sources, keeps knowledge structured over time, and serves trusted context to people and AI tools.",
  },
  {
    name: "Mapple Customer Team",
    role: "Facilitator · Early access",
    bio: "Covers onboarding, connected apps, team setup, and what early access participants can expect.",
  },
];

function EventPage() {
  return (
    <>
      <PageHero
        eyebrow="Event"
        title={
          <>
            Mapple Early Access
            <br />
            <span className="text-solar-gradient">Briefing</span>
          </>
        }
        sub="A live online session for teams exploring a shared, verified company brain."
      />

      <section className="px-4 py-8">
        <Reveal className="glass-strong mx-auto grid max-w-5xl gap-4 rounded-[32px] p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
          <Info icon={CalendarDays} label="Date" value="Thursday, 18 June 2026" />
          <Info icon={Clock} label="Time" value="10:00 – 11:15 AM IST (UTC+5:30)" />
          <Info icon={Globe} label="Platform" value="Live online (Zoom)" />
          <Info icon={Ticket} label="Price" value="Free · limited seats" />
        </Reveal>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">About this event</p>
            <h2 className="display mt-4 text-4xl text-foreground sm:text-5xl">
              What Mapple is building — and why
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              Company knowledge is scattered across docs, chats, tickets, CRMs, and people’s heads.
              Mapple brings it into one centralized, continuously updated company brain so teams and
              AI tools can get contextual answers backed by sources.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-glass-border bg-glass p-4">
                <p className="text-[13px] font-medium text-foreground">Who it’s for</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Founders, operators, knowledge managers, engineering leaders, and teams adopting
                  AI tools who need consistent company context.
                </p>
              </div>
              <div className="rounded-2xl border border-glass-border bg-glass p-4">
                <p className="text-[13px] font-medium text-foreground">What you’ll get</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  A clear view of Mapple’s product direction, integrations, trust model, and how to
                  join early access for your organization.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Register</p>
            <h2 className="display mt-4 text-3xl text-foreground">Save your spot</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Free registration. We’ll send joining details and reminders by email.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-caution/30 bg-caution/10 px-3 py-1.5 text-[12px] text-caution">
              <Ticket className="size-3.5" /> Limited early-access seats available
            </div>
            <Button asChild size="lg" variant="solar" className="mt-8 w-full">
              <Link to="/access">Register for early access</Link>
            </Button>
            <p className="mt-4 text-[12px] text-muted-foreground">
              Can’t attend live? Register to receive the recap and next session dates.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="eyebrow">Agenda</p>
            <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">Schedule</h2>
          </Reveal>
          <div className="mt-10 grid gap-3">
            {agenda.map((item, i) => (
              <Reveal
                key={item.time}
                delay={(i % 3) * 70}
                className="glass grid gap-3 rounded-[24px] p-5 sm:grid-cols-[120px_1fr] sm:items-start sm:p-6"
              >
                <p className="text-[13px] font-medium text-solar">{item.time} IST</p>
                <div>
                  <h3 className="text-[18px] font-medium text-foreground">{item.title}</h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="eyebrow">Speakers & hosts</p>
            <h2 className="display mt-4 text-4xl text-silver-gradient sm:text-6xl">
              Meet the team
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {hosts.map((h, i) => (
              <Reveal key={h.name} delay={i * 90} className="glass rounded-[28px] p-7">
                <div className="bg-solar-gradient glow-solar flex size-14 items-center justify-center rounded-2xl text-lg font-semibold text-primary-foreground">
                  {h.name
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </div>
                <h3 className="mt-6 text-[20px] font-medium text-foreground">{h.name}</h3>
                <p className="mt-1 text-[13px] text-solar">{h.role}</p>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{h.bio}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-24">
        <Reveal className="glass mx-auto max-w-4xl rounded-[36px] px-8 py-16 text-center">
          <MapPin className="mx-auto size-6 text-solar" strokeWidth={1.6} />
          <h2 className="display mt-6 text-4xl text-silver-gradient sm:text-6xl">Online event</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Join from anywhere. The session will be hosted live on{" "}
            <span className="text-foreground">Zoom</span> — the joining link will be emailed to
            registered attendees before the event (all times shown in IST, UTC+5:30).
          </p>
          <Button asChild size="lg" className="mt-10">
            <Link to="/access">Register now</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="glass flex size-10 shrink-0 items-center justify-center rounded-xl">
        <Icon className="size-4 text-solar" strokeWidth={1.6} />
      </span>
      <div>
        <p className="text-[12px] text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-[14px] font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}
