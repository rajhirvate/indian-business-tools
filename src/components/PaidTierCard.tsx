export function PaidTierCard() {
  return (
    <aside className="mt-10 rounded-2xl border border-dashed border-accent/40 bg-white p-5 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Coming soon</p>
      <h2 className="mt-1 text-lg font-semibold text-ink">Need bulk payslips for your whole team?</h2>
      <p className="mt-2 max-w-prose text-[17px] leading-7 text-muted">
        A paid desk for saved company details and a month of slips in one go. This tool stays free: no signup, no
        watermark and no ads.
      </p>
    </aside>
  );
}
