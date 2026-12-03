import { createFileRoute, Link } from "@tanstack/react-router";
import { Smile, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team — The people behind Mapple" },
      {
        name: "description",
        content:
          "Meet the team building Mapple — a shared, intelligent company brain for teams and AI tools.",
      },
      { property: "og:title", content: "Mapple Team" },
      {
        property: "og:description",
        content: "The people, culture, and areas behind Mapple.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Team,
});

const areas = [
  {
    area: "Product & Design",
    members: [
      {
        name: "Ava",
        role: "Product",
        blurb: "Keeps the company brain useful, honest, and simple.",
      },
      {
        name: "Noah",
        role: "Design",
        blurb: "Turns complex knowledge into calm, clear interfaces.",
      },
    ],
  },
  {
    area: "Engineering",
    members: [
      {
        name: "Mia",
        role: "Platform",
        blurb: "Builds the connections and systems that keep knowledge flowing.",
      },
      { name: "Leo", role: "AI & Retrieval", blurb: "Makes answers relevant, grounded, and fast." },
    ],
  },
  {
    area: "Go-to-market & Customer",
    members: [
      { name: "Zoe", role: "Customer", blurb: "Helps teams get value from Mapple from day one." },
      { name: "Sam", role: "Operations", blurb: "Keeps things running smoothly as we grow." },
    ],
  },
];

function Team() {
  return (
    <>
      <PageHero
        eyebrow="Team"
        title={
          <>
            Curious humans,
            <br />
            <span className="text-solar-gradient">building company memory.</span>
          </>
        }
        sub="We’re a small, focused crew obsessed with one problem: company knowledge shouldn’t vanish when tools change or people move on. We take the work seriously — ourselves, not too much."
      />

      <section className="px-4 py-12">
        <Reveal className="glass mx-auto max-w-5xl rounded-[32px] p-8 sm:p-10">
          <div className="flex items-start gap-4">
            <span className="glass-strong flex size-12 items-center justify-center rounded-2xl">
              <Smile className="size-5 text-solar" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="display text-3xl text-foreground">How we work</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
                We like clear writing, honest answers, and shipping things people can trust. Expect
                thoughtful debates, fast feedback, and a healthy respect for both craft and
                practicality. (Yes, we do get unreasonably excited about well-cited answers.)
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Remote-friendly", "Early access stage", "Building in 2026"].map((t) => (
              <div
                key={t}
                className="rounded-2xl border border-glass-border bg-glass px-4 py-3 text-center text-[14px] text-foreground/90"
              >
                {t}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl space-y-10">
          {areas.map((group, gi) => (
            <div key={group.area}>
              <Reveal>
                <p className="eyebrow">{group.area}</p>
                <h2 className="display mt-3 text-3xl text-silver-gradient sm:text-4xl">
                  {group.area}
                </h2>
              </Reveal>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.members.map((m, i) => (
                  <Reveal key={m.name} delay={(gi + i) * 60} className="glass rounded-[28px] p-7">
                    <div className="bg-solar-gradient glow-solar flex size-16 items-center justify-center rounded-2xl text-xl font-semibold text-primary-foreground">
                      {m.name.slice(0, 1)}
                    </div>
                    <h3 className="mt-6 text-[20px] font-medium text-foreground">{m.name}</h3>
                    <p className="mt-1 text-[13px] text-solar">{m.role}</p>
                    <p className="mt-3 text-[14px] text-muted-foreground">{m.blurb}</p>
                  </Reveal>
                ))}
                <Reveal
                  delay={(gi + 2) * 60}
                  className="glass flex flex-col justify-center rounded-[28px] p-7 border-dashed"
                >
                  <p className="text-[15px] font-medium text-foreground">You, maybe?</p>
                  <p className="mt-2 text-[14px] text-muted-foreground">
                    We’re growing the team across product, engineering, and customer roles.
                  </p>
                  <Button asChild variant="glass" size="sm" className="mt-4 w-fit">
                    <Link to="/careers">
                      View careers <ArrowRight />
                    </Link>
                  </Button>
                </Reveal>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-24 text-center">
        <Reveal className="glass mx-auto max-w-3xl rounded-[36px] px-8 py-16">
          <h2 className="display text-4xl text-silver-gradient sm:text-5xl">
            Want to build with us?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            See open roles and what it’s like to work at Mapple.
          </p>
          <Button asChild size="lg" variant="solar" className="mt-8">
            <Link to="/careers">Explore careers</Link>
          </Button>
        </Reveal>
      </section>
    </>
  );
}
