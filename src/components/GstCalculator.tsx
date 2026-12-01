"use client";

import { useMemo, useState, type ReactNode } from "react";
import { GST_RATES, gstSummaryText, summariseGst, type GstLineInput, type GstMode, type GstSupply } from "@/lib/gst";
import { formatInr } from "@/lib/money";

const inputClass = "field";

export function GstCalculator({ intro }: { intro?: ReactNode }) {
  const [mode, setMode] = useState<GstMode>("add");
  const [supply, setSupply] = useState<GstSupply>("intra");
  const [lines, setLines] = useState<GstLineInput[]>([
    { id: "consulting", description: "Consulting", amount: 10000, rate: 18 },
  ]);
  const [copyNote, setCopyNote] = useState("");
  const summary = useMemo(() => summariseGst(lines, mode, supply), [lines, mode, supply]);

  function update(id: string, partial: Partial<GstLineInput>) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...partial } : line)));
  }

  async function copySummary() {
    const text = gstSummaryText(summary, mode, supply);
    try {
      await navigator.clipboard.writeText(text);
      setCopyNote("Copied.");
    } catch {
      setCopyNote("Copy was blocked by the browser. Select the summary and copy it yourself.");
    }
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
      <div className="min-w-0 space-y-6">
      {intro}
      <form className="no-print space-y-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5" onSubmit={(event) => event.preventDefault()}>
        <fieldset>
          <legend className="text-sm font-semibold">What do you have?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="flex items-start gap-2 rounded-xl border border-line bg-paper/60 p-3 text-sm">
              <input type="radio" name="gst-mode" checked={mode === "add"} onChange={() => setMode("add")} />
              <span>Amount is before GST. Add tax.</span>
            </label>
            <label className="flex items-start gap-2 rounded-xl border border-line bg-paper/60 p-3 text-sm">
              <input type="radio" name="gst-mode" checked={mode === "remove"} onChange={() => setMode("remove")} />
              <span>Amount already includes GST. Remove it.</span>
            </label>
          </div>
        </fieldset>
        <label className="block text-sm font-medium">
          Supply
          <select
            className={inputClass}
            aria-label="Supply type"
            value={supply}
            onChange={(event) => setSupply(event.target.value as GstSupply)}
          >
            <option value="intra">Intra-state — CGST and SGST</option>
            <option value="inter">Inter-state — IGST</option>
          </select>
        </label>
        <div className="space-y-4">
          {lines.map((line, index) => {
            const known = (GST_RATES as readonly number[]).includes(line.rate);
            return (
              <fieldset key={line.id} className="rounded-2xl border border-line bg-paper/40 p-3">
                <legend className="px-1 text-sm font-semibold">Line {index + 1}</legend>
                <label className="mt-2 block text-sm font-medium">
                  Description
                  <input
                    className={inputClass}
                    aria-label={`Line ${index + 1} description`}
                    value={line.description}
                    onChange={(event) => update(line.id, { description: event.target.value })}
                  />
                </label>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-medium">
                    {mode === "add" ? "Taxable value" : "Amount including GST"}
                    <input
                      className={inputClass}
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      aria-label={`Line ${index + 1} amount`}
                      value={line.amount}
                      onChange={(event) => update(line.id, { amount: Number(event.target.value) || 0 })}
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    GST rate
                    <select
                      className={inputClass}
                      aria-label={`Line ${index + 1} GST rate`}
                      value={known ? String(line.rate) : "custom"}
                      onChange={(event) => {
                        const value = event.target.value;
                        update(line.id, { rate: value === "custom" ? 7.5 : Number(value) });
                      }}
                    >
                      {GST_RATES.map((rate) => (
                        <option key={rate} value={rate}>
                          {rate}%
                        </option>
                      ))}
                      <option value="custom">Custom rate</option>
                    </select>
                  </label>
                </div>
                {!known ? (
                  <label className="mt-3 block text-sm font-medium">
                    Custom rate (%)
                    <input
                      className={inputClass}
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min={0}
                      aria-label={`Line ${index + 1} custom rate`}
                      value={line.rate}
                      onChange={(event) => update(line.id, { rate: Number(event.target.value) || 0 })}
                    />
                  </label>
                ) : null}
                {lines.length > 1 ? (
                  <button
                    type="button"
                    className="mt-3 text-sm text-navy underline"
                    onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}
                  >
                    Remove line
                  </button>
                ) : null}
              </fieldset>
            );
          })}
        </div>
        <button
          type="button"
          className="text-sm font-semibold text-accent"
          onClick={() =>
            setLines((current) => [
              ...current,
              { id: `line-${crypto.randomUUID()}`, description: "", amount: 0, rate: 18 },
            ])
          }
        >
        Add a line
      </button>
      </form>
      </div>

      <aside className="self-start rounded-2xl border border-line bg-white p-5 shadow-slip lg:sticky lg:top-20" aria-live="polite">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">Invoice</p>
        <h2 className="mt-1 text-lg font-semibold">Summary</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <Row term="Taxable value" value={summary.taxable} testId="gst-taxable" />
          <Row term="GST" value={summary.gst} testId="gst-tax" />
          {supply === "intra" ? (
            <>
              <Row term="CGST" value={summary.cgst} testId="gst-cgst" />
              <Row term="SGST" value={summary.sgst} testId="gst-sgst" />
            </>
          ) : (
            <Row term="IGST" value={summary.igst} testId="gst-igst" />
          )}
          <div className="border-t border-line pt-2">
            <Row term="Invoice total" value={summary.total} testId="gst-total" strong />
          </div>
        </dl>
        <p className="mt-3 text-sm font-semibold leading-6" data-testid="gst-words">
          {summary.words}
        </p>
        <div className="no-print mt-4 flex flex-wrap gap-2">
          <button type="button" className="h-12 rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accentdark" onClick={() => void copySummary()}>
            Copy summary
          </button>
          <button type="button" className="h-12 rounded-xl border border-accent px-4 font-semibold text-accent" onClick={() => window.print()}>
            Print
          </button>
        </div>
        {copyNote ? <p className="no-print mt-2 text-sm text-muted">{copyNote}</p> : null}
        <pre className="sr-only" data-testid="gst-summary">
          {gstSummaryText(summary, mode, supply)}
        </pre>
      </aside>
    </div>
  );
}

function Row({ term, value, testId, strong }: { term: string; value: number; testId: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted">{term}</dt>
      <dd className={`tabular-nums ${strong ? "text-base font-semibold text-accent" : "font-medium"}`} data-testid={testId}>
        ₹ {formatInr(value)}
      </dd>
    </div>
  );
}
