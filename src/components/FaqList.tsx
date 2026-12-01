export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="mt-12" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-ink">
        Questions
      </h2>
      <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white px-4 shadow-card">
        {items.map((item) => (
          <details key={item.q} className="group py-1">
            <summary className="flex cursor-pointer items-center justify-between gap-4 py-3 text-left">
              <span className="text-base font-semibold text-ink">{item.q}</span>
              <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-tint text-accent group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="max-w-prose pb-4 text-[17px] leading-7 text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
