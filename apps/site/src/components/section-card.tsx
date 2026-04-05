export function SectionCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="glass-panel rounded-[1.75rem] p-6 md:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-muted md:text-base">{body}</p>
    </article>
  );
}
