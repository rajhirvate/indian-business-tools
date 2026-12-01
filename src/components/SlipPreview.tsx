import { formatInr } from "@/lib/money";
import type { SlipView } from "@/lib/salary";

export function SlipPreview({ slip }: { slip: SlipView }) {
  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white shadow-sm" aria-label="Salary slip preview">
      <div className="flex items-start justify-between gap-3 bg-navy px-4 py-3 text-white">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-white/80">Salary slip</p>
          <p className="truncate text-sm font-semibold">{slip.periodLabel || "Pay period"}</p>
        </div>
        {slip.logoDataUrl ? (
          // The logo is the company's own upload. It is decorative next to the company name.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={slip.logoDataUrl} alt="" className="h-10 w-10 rounded bg-white object-contain" />
        ) : null}
      </div>
      <div className="px-4 py-4">
        <p className="text-lg font-semibold leading-snug text-navy">{slip.companyName || "Company name"}</p>
        {slip.companyAddress ? (
          <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-muted">{slip.companyAddress}</p>
        ) : null}
        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
          <Fact term="Employee" value={slip.employeeName} />
          <Fact term="ID" value={slip.employeeId} />
          <Fact term="Designation" value={slip.designation} />
          <Fact term="Department" value={slip.department} />
          <Fact term="PAN" value={slip.pan} />
          <Fact term="UAN" value={slip.uan} />
          <Fact term="Bank" value={slip.bankMasked} />
          <Fact term="Days" value={`${slip.daysPaid} paid · ${slip.lopDays} LOP`} />
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Lines title="Earnings" lines={slip.earnings} blank={slip.blank} ytd={slip.showYtd} />
          <Lines title="Deductions" lines={slip.deductions} blank={slip.blank} ytd={slip.showYtd} />
        </div>
        <div className="mt-4 rounded-lg bg-paper px-3 py-3">
          <div className="grid grid-cols-3 gap-2 text-sm">
            <Total label="Gross" value={slip.blank ? "—" : formatInr(slip.gross)} />
            <Total label="Deductions" value={slip.blank ? "—" : formatInr(slip.totalDeductions)} />
            <Total label="Net pay" value={slip.blank ? "—" : formatInr(slip.net)} emphasis testId="net-pay" />
          </div>
          <p className="mt-3 text-sm font-semibold leading-5 text-ink" data-testid="net-words">
            {slip.blank ? "Rupees" : slip.words}
          </p>
          {slip.showYtd && !slip.blank ? (
            <p className="mt-2 text-xs leading-5 text-muted">
              Year to date: gross {formatInr(slip.grossYtd)}, deductions {formatInr(slip.deductionsYtd)}, net{" "}
              {formatInr(slip.netYtd)}
            </p>
          ) : null}
        </div>
        <p className="mt-4 text-right text-sm text-ink">{slip.signatoryName || "Authorised signatory"}</p>
        {slip.signatoryTitle ? <p className="text-right text-xs text-muted">{slip.signatoryTitle}</p> : null}
      </div>
    </article>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{term}</dt>
      <dd className="truncate font-medium">{value || "—"}</dd>
    </div>
  );
}

function Lines({
  title,
  lines,
  blank,
  ytd,
}: {
  title: string;
  lines: { label: string; amount: number; ytd: number }[];
  blank?: boolean;
  ytd: boolean;
}) {
  return (
    <section className="min-w-0">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      <ul className="mt-1">
        {lines.map((line, index) => (
          <li key={`${title}-${index}`} className="flex items-baseline justify-between gap-1 border-b border-line/80 py-1 text-sm">
            <span className="min-w-0 break-words">{line.label}</span>
            <span className="shrink-0 text-right tabular-nums">
              {blank ? "—" : formatInr(line.amount)}
              {ytd ? <span className="mt-0.5 block text-[10px] text-muted">{formatInr(line.ytd)}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Total({
  label,
  value,
  emphasis,
  testId,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  testId?: string;
}) {
  return (
    <p className="min-w-0">
      <span className="block text-xs text-muted">{label}</span>
      <span className={`block truncate tabular-nums ${emphasis ? "font-semibold text-navy" : "font-medium"}`} data-testid={testId}>
        {value === "—" ? value : `₹ ${value}`}
      </span>
    </p>
  );
}
