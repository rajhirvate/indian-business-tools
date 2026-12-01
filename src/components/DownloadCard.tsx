export function DownloadCard({
  href,
  ext,
  title,
  note,
}: {
  href: string;
  ext: "XLSX" | "DOCX" | "PDF";
  title: string;
  note: string;
}) {
  return (
    <a
      href={href}
      download
      className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card transition hover:border-accent"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-tint text-[11px] font-bold tracking-wide text-accent">
        {ext}
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-ink group-hover:text-accent">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{note}</span>
      </span>
    </a>
  );
}
