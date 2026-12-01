import { siteConfig } from "@/lib/site";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect width="32" height="32" rx="9" fill="#0d5c48" />
        <rect x="8" y="6.5" width="16" height="19" rx="1.6" fill="#f3f1eb" />
        <path d="M11.5 11.5h9M11.5 15h9M11.5 18.5h6" stroke="#0d5c48" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="21.5" cy="21.5" r="4.2" fill="#0d5c48" />
        <path d="M21.5 19.4v4.2M20.2 20.6h1.9a1.15 1.15 0 0 1 0 2.3h-1.5" stroke="#f3f1eb" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
      {compact ? null : (
        <span className="text-[17px] font-semibold tracking-tight text-ink">
          {siteConfig.name.split(" ")[0]} <span className="text-accent">Desk</span>
        </span>
      )}
    </span>
  );
}
