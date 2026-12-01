import { Breadcrumbs } from "@/components/Breadcrumbs";

export function PageHero({
  crumbs,
  title,
  lede,
}: {
  crumbs: { name: string; href: string }[];
  title: string;
  lede: string;
}) {
  return (
    <header className="border-b border-line/80 bg-white/70">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-prose text-lg leading-7 text-muted">{lede}</p>
      </div>
    </header>
  );
}
