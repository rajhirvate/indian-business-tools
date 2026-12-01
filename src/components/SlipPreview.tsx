import { formatInr } from "@/lib/money";
import type { SlipView } from "@/lib/salary";

export function SlipPreview({ slip }: { slip: SlipView }) {
  const money = (value: number) => (slip.blank ? "—" : formatInr(value));

  return (
    <article
      className="overflow-hidden rounded-2xl border border-[#d9d3c8] bg-white shadow-slip"
      aria-label="Salary slip preview"
    >
      <div className="border-b-[3px] border-accent px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">Salary slip</p>
            <p className="mt-1 truncate text-lg font-semibold leading-tight text-ink">
              {slip.companyName || "Company name"}
            </p>
            {slip.companyAddress ? (
              <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted">{slip.companyAddress}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            {slip.logoDataUrl ? (
              // Company logo is the employer's own file. It sits beside the company name.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={slip.logoDataUrl} alt="" className="h-12 w-12 rounded-lg border border-line bg-white object-contain" />
            ) : (
              <span className="grid h-12 w-12 place-items-center rounded-lg bg-tint text-xs font-bold text-accent">Logo</span>
            )}
            <p className="text-right text-xs">
              <span className="block whitespace-nowrap text-[10px] uppercase text-muted">Period</span>
              <span className="whitespace-nowrap font-semibold">{slip.periodLabel || "—"}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line bg-[#fbfaf7] px-4 py-3 text-xs sm:px-5">
        <Fact term="Employee" value={slip.employeeName} />
        <Fact term="Employee ID" value={slip.employeeId} />
        <Fact term="Designation" value={slip.designation} />
        <Fact term="Department" value={slip.department} />
        <Fact term="PAN" value={slip.pan} />
        <Fact term="UAN" value={slip.uan} />
        <Fact term="Bank" value={slip.bankMasked} />
        <Fact term="Attendance" value={`${slip.daysPaid} paid · ${slip.lopDays} LOP`} />
      </div>

      <div className="grid grid-cols-2">
        <Column title="Earnings" lines={slip.earnings} money={money} ytd={slip.showYtd && !slip.blank} />
        <Column title="Deductions" lines={slip.deductions} money={money} ytd={slip.showYtd && !slip.blank} edge />
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-line bg-tint/70 px-4 py-3 sm:px-5">
        <Total label="Gross" value={money(slip.gross)} />
        <Total label="Deductions" value={money(slip.totalDeductions)} />
        <Total label="Net pay" value={money(slip.net)} emphasis />
      </div>
      <div className="px-4 py-3 sm:px-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Amount in words</p>
        <p className="mt-1 text-sm font-semibold leading-5 text-ink">{slip.blank ? "Rupees" : slip.words}</p>
        {slip.showYtd && !slip.blank ? (
          <p className="mt-2 text-xs leading-5 text-muted">
            Year to date net ₹ {formatInr(slip.netYtd)} (gross {formatInr(slip.grossYtd)}, deductions{" "}
            {formatInr(slip.deductionsYtd)})
          </p>
        ) : null}
        <div className="mt-5 flex items-end justify-end">
          <p className="border-t border-ink/30 pt-1 text-right text-xs">
            <span className="block font-semibold text-ink">{slip.signatoryName || "Authorised signatory"}</span>
            <span className="text-muted">{slip.signatoryTitle || "For the employer"}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] uppercase tracking-wide text-muted">{term}</dt>
      <dd className="truncate font-medium text-ink">{value || "—"}</dd>
    </div>
  );
}

function Column({
  title,
  lines,
  money,
  ytd,
  edge,
}: {
  title: string;
  lines: { label: string; amount: number; ytd: number }[];
  money: (value: number) => string;
  ytd: boolean;
  edge?: boolean;
}) {
  return (
    <section className={edge ? "border-l border-line" : undefined}>
      <h3 className="border-b border-line bg-[#fbfaf7] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
        {title}
      </h3>
      <ul>
        {lines.map((line, index) => (
          <li key={`${title}-${index}`} className="flex items-baseline justify-between gap-2 border-b border-line/80 px-3 py-1.5 text-xs">
            <span className="min-w-0 break-words text-ink">{line.label}</span>
            <span className="shrink-0 text-right font-medium tabular-nums">
              {money(line.amount)}
              {ytd ? <span className="mt-0.5 block text-[10px] font-normal text-muted">{formatInr(line.ytd)}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Total({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <p className="min-w-0">
      <span className="block text-[10px] uppercase tracking-wide text-muted">{label}</span>
      <span className={`block truncate tabular-nums ${emphasis ? "text-base font-semibold text-accent" : "text-sm font-medium"}`}>
        {value === "—" ? value : `₹ ${value}`}
      </span>
    </p>
  );
}
