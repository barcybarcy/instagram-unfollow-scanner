import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="glass-panel rounded-[2.5rem] px-6 py-10 md:px-10 md:py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-highlight">{eyebrow}</p>
      <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl md:leading-[1.05]">
        {title}
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-muted md:text-lg">{description}</p>
      {children ? <div className="mt-8">{children}</div> : null}
    </section>
  );
}
