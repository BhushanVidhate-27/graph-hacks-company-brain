import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden px-4 pb-12 pt-28 text-center sm:pt-32">
      <div
        className="grid-lines pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-4xl">
        <p className="eyebrow animate-rise">{eyebrow}</p>
        <h1 className="display mt-4 text-5xl text-silver-gradient animate-rise [animation-delay:120ms] sm:text-7xl md:text-[88px]">
          {title}
        </h1>
        {sub && (
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground animate-rise [animation-delay:240ms] sm:text-xl">
            {sub}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
