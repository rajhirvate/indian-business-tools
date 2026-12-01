export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="mt-12" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-2xl font-semibold text-ink">
        Questions
      </h2>
      <div className="mt-4 space-y-6">
        {items.map((item) => (
          <article key={item.q}>
            <h3 className="text-lg font-semibold text-ink">{item.q}</h3>
            <p className="mt-1 text-[17px] leading-7 text-muted">{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
