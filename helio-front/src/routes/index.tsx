import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  Mail,
  MessageSquare,
  Table2,
  Database,
  Presentation,
  Users,
  Quote,
  Link2,
  ShieldQuestion,
  History,
  Sparkles,
} from "lucide-react";
import { AskDemo } from "@/components/site/AskDemo";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mapple — Technology that redefines how your company remembers" },
      {
        name: "description",
        content:
          "Mapple brings your company's knowledge, signals, and context into one living brain — so teams and AI can find trusted answers fast.",
      },
      { property: "og:title", content: "Mapple — Your company, remembered." },
      {
        property: "og:description",
        content:
          "A cinematic, intelligent company brain that connects scattered knowledge into one trusted source.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const heroChips = [
  { label: "Q3 board review", cls: "left-[7%] top-[26%]", d: "0s" },
  { label: "Client · Northwind", cls: "right-[8%] top-[22%]", d: "-3s" },
  { label: "Pricing decision", cls: "left-[10%] bottom-[24%]", d: "-5s" },
  { label: "Onboarding wiki", cls: "right-[10%] bottom-[22%]", d: "-1.5s" },
];

const fragments = [
  { icon: FileText, label: "final_v7_REAL.pdf", cls: "left-[4%] top-[8%]", r: "-6deg" },
  { icon: Mail, label: "Re: Re: Fwd: decision?", cls: "left-[34%] top-[0%]", r: "3deg" },
  { icon: Table2, label: "Sheet3 (copy)", cls: "right-[6%] top-[12%]", r: "5deg" },
  { icon: MessageSquare, label: "#general · 2,481 unread", cls: "left-[12%] top-[52%]", r: "4deg" },
  { icon: Database, label: "erp_export_old.csv", cls: "right-[14%] top-[56%]", r: "-4deg" },
  { icon: Presentation, label: "Strategy deck (draft)", cls: "left-[40%] top-[78%]", r: "-2deg" },
  { icon: Users, label: "Ask Priya — she left", cls: "right-[2%] top-[84%]", r: "6deg" },
];

const pillars = [
  {
    icon: Link2,
    title: "Connected.",
    body: "Signals, docs, and decisions linked into one living context.",
    span: "md:col-span-2",
  },
  { icon: Quote, title: "Cited.", body: "Every answer shows where it came from.", span: "" },
  {
    icon: ShieldQuestion,
    title: "Honest.",
    body: "Gaps and conflicts are surfaced, not guessed away.",
    span: "",
  },
  {
    icon: History,
    title: "Lasting.",
    body: "People change. Company memory stays.",
    span: "md:col-span-2",
  },
];

function Home() {
  return (
    <div className="relative text-white">
      {/* HERO - orb / transformative */}
      <section className="relative z-10 flex min-h-[100svh] items-center justify-center overflow-hidden px-4">
        {heroChips.map((c) => (
          <div
            key={c.label}
            className={`animate-drift absolute z-20 hidden rounded-full border border-white/12 bg-black/35 px-4 py-2 text-[12px] text-white/70 backdrop-blur-xl lg:block ${c.cls}`}
            style={{ animationDelay: c.d }}
          >
            <span className="mr-2 inline-block size-1.5 rounded-full bg-[rgb(255,59,48)] align-middle shadow-[0_0_10px_rgba(255,59,48,0.9)]" />
            {c.label}
          </div>
        ))}
        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <p className="animate-rise text-xs tracking-[0.35em] text-solar-soft/80 uppercase">
            Mapple · Company Brain
          </p>
          <h1 className="animate-rise mt-5 text-[52px] font-semibold leading-[0.95] tracking-tight [animation-delay:120ms] sm:text-7xl md:text-[112px]">
            <span className="bg-gradient-to-b from-white via-white to-white/60 bg-clip-text text-transparent">
              Technology that
            </span>
            <br />
            <span className="bg-gradient-to-r from-solar-soft via-solar to-solar bg-clip-text text-transparent">
              redefines memory.
            </span>
          </h1>
          <p className="animate-rise mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-white/70 [animation-delay:260ms] sm:text-xl">
            Mapple unifies your company’s data, signals, and decisions into one living intelligence —
            so teams and AI can interact with trusted knowledge, instantly.
          </p>
          <div className="animate-rise mt-10 flex flex-wrap items-center justify-center gap-3 [animation-delay:380ms] sm:gap-4">
            <Button
              asChild
              size="lg"
              className="min-w-[170px] rounded-full bg-white text-black hover:bg-white/90 border-0"
            >
              <Link to="/access">Get started</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="min-w-[170px] rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/how-it-works">
                See how it works <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
      </section>

      {/* REDEFINED INTERACTION / SIGNALS */}
      <section className="relative z-10 px-4 py-28 sm:py-36">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <Reveal>
            <p className="text-xs tracking-[0.3em] text-solar-soft/75 uppercase">
              Redefine interaction
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Systems that understand
              <br />
              <span className="text-white/55">signals, not just files.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
              Bring documents, conversations, decisions, and context into one connected field. Mapple
              turns scattered inputs into a coherent company memory your people and tools can reason
              over.
            </p>
          </Reveal>
          <Reveal delay={120} className="relative">
            <div className="rounded-[28px] border border-white/10 bg-black/30 p-6 backdrop-blur-xl sm:p-8">
              <div className="mb-5 flex items-center gap-2 text-sm text-solar-soft/80">
                <Sparkles className="size-4" /> Live knowledge signals
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {fragments.slice(0, 6).map((f, i) => (
                  <div
                    key={f.label}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[13px] text-white/70"
                    style={{ opacity: 0.55 + (i % 3) * 0.15 }}
                  >
                    <f.icon className="size-4 text-solar/90" />
                    <span className="truncate">{f.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 h-px bg-gradient-to-r from-solar/40 via-white/20 to-solar/40" />
              <p className="mt-4 text-sm text-white/55">
                Disconnected noise, ready to be organized.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* STARFIELD / SCALE */}
      <section className="relative z-10 px-4 py-28 sm:py-36">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-xs tracking-[0.35em] text-solar-soft/70 uppercase">
            Across the universe of work
          </p>
          <h2 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-6xl md:text-7xl">
            One memory,
            <br />
            <span className="bg-gradient-to-r from-solar-soft via-white to-solar-soft bg-clip-text text-transparent">
              every signal in orbit.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
            From quick questions to critical decisions, Mapple keeps context connected across teams,
            tools, and time — like a navigable map of what your company knows.
          </p>
        </Reveal>
      </section>

      {/* DATA WAVE / ASK */}
      <section className="relative z-10 px-4 py-24 sm:py-32">
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(ellipse_at_bottom,rgba(255,59,48,0.18),transparent_60%),radial-gradient(ellipse_at_30%_100%,rgba(255,59,48,0.14),transparent_55%)]"
          aria-hidden="true"
        />
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs tracking-[0.3em] text-solar-soft/80 uppercase">
            Knowledge in motion
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Just ask.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/65">
            Ask in plain words and get answers drawn from your company’s own knowledge — with
            sources you can trust.
          </p>
        </Reveal>
        <Reveal delay={120} className="relative mt-14">
          <div className="mx-auto max-w-4xl rounded-[32px] border border-white/10 bg-black/30 p-2 backdrop-blur-xl sm:p-3">
            <AskDemo />
          </div>
        </Reveal>
      </section>

      {/* PILLARS / CORE TRUST */}
      <section className="relative z-10 px-4 py-28 sm:py-32">
        <div className="mx-auto max-w-5xl">
          <Reveal className="text-center">
            <p className="text-xs tracking-[0.3em] text-solar-soft/75 uppercase">Built on trust</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Not a chatbot.
              <br />
              <span className="bg-gradient-to-r from-solar-soft to-solar bg-clip-text text-transparent">
                A company memory.
              </span>
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal
                key={p.title}
                delay={i * 90}
                className={`group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-md sm:p-10 ${p.span}`}
              >
                <div
                  className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gradient-to-br from-solar/20 to-solar/20 blur-3xl opacity-60 transition-opacity duration-700 group-hover:opacity-100"
                  aria-hidden="true"
                />
                <p.icon className="size-7 text-solar" strokeWidth={1.5} />
                <h3 className="mt-12 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  {p.title}
                </h3>
                <p className="mt-3 text-[17px] text-white/65">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA - clean/usable */}
      <section className="relative z-10 px-4 pb-28 pt-10 sm:pb-36">
        <Reveal className="mx-auto max-w-4xl overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-black/40 p-10 text-center backdrop-blur-xl sm:p-16">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,59,48,0.18),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(255,59,48,0.14),transparent_45%)]"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl md:text-7xl">
              Bring every signal
              <br />
              into one clear system.
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70">
              Move from scattered information to a usable company brain — organized, searchable, and
              ready for your team and AI.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-gradient-to-r from-solar to-solar text-black hover:opacity-90 border-0 px-8"
              >
                <Link to="/access">Start free / Get access</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white px-8"
              >
                <Link to="/how-it-works">Book a walkthrough</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
