"use client";

import { useMemo, useState } from "react";
import { SlipPreview } from "@/components/SlipPreview";
import { formatInr } from "@/lib/money";
import { exampleSlip } from "@/lib/sample";
import { attendanceWarning, presentSlip, type PayLine, type SalaryInput } from "@/lib/salary";
import {
  PF_CEILING_BEFORE_SEP_2026,
  PF_CEILING_CURRENT,
  PT_PRESETS,
  professionalTax,
  ptPresetNote,
  type PtPreset,
} from "@/lib/statutory";

const inputClass =
  "mt-1 h-12 w-full rounded-lg border border-[#cfcabc] bg-white px-3 text-base text-ink outline-none focus:border-navy";

export function SalarySlipMaker() {
  const [slip, setSlip] = useState<SalaryInput>(exampleSlip);
  const [authorised, setAuthorised] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "xlsx" | "docx" | null>(null);
  const [error, setError] = useState("");
  const [fileNote, setFileNote] = useState("");
  const view = useMemo(() => presentSlip(slip), [slip]);
  const dayWarning = attendanceWarning(slip.workingDays, slip.daysPaid, slip.lopDays);
  const ptSuggestion =
    slip.ptPreset === "" ? null : professionalTax(slip.ptPreset, view.gross, slip.payMonth);

  function patch(partial: Partial<SalaryInput>) {
    setSlip((current) => ({ ...current, ...partial }));
  }

  function setAmount(kind: "earnings" | "deductions", id: string, raw: string, extra?: Partial<SalaryInput>) {
    const amount = raw === "" ? 0 : Number(raw);
    if (!Number.isFinite(amount)) return;
    setSlip((current) => ({
      ...current,
      ...extra,
      [kind]: current[kind].map((line) => (line.id === id ? { ...line, amount } : line)),
    }));
  }

  async function download(kind: "pdf" | "xlsx" | "docx") {
    if (!authorised) {
      setError("Tick the confirmation before you download. Generate a slip only for a real employee.");
      document.getElementById("authorise")?.scrollIntoView({ block: "center" });
      return;
    }
    setError("");
    setBusy(kind);
    try {
      const mod = await import("@/lib/clientDownload");
      const current = presentSlip(slip);
      if (kind === "pdf") await mod.downloadSalaryPdf(current, slip.payMonth, slip.payYear);
      if (kind === "xlsx") await mod.downloadSalaryXlsx(current, slip.payMonth, slip.payYear);
      if (kind === "docx") await mod.downloadSalaryDocx(current, slip.payMonth, slip.payYear);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The file could not be prepared.");
    } finally {
      setBusy(null);
    }
  }

  async function onImage(file: File | undefined, field: "logoDataUrl" | "signatureDataUrl") {
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      setFileNote("Use a PNG or JPEG.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setFileNote("Use an image under 1 MB.");
      return;
    }
    const dataUrl = await readFile(file);
    setFileNote("");
    patch({ [field]: dataUrl });
  }

  return (
    <form
      className="mt-6 pb-40 lg:pb-0"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        void download("pdf");
      }}
    >
      <p className="text-sm text-muted">
        An example is filled in so you can see the slip. Replace it with your own payroll figures. Nothing is saved,
        and nothing is uploaded.
      </p>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,440px)]">
        <div className="min-w-0 space-y-6 pb-36 lg:pb-0">
          <fieldset className="rounded-xl border border-line bg-white p-4">
            <legend className="px-1 text-base font-semibold">Company</legend>
            <label className="mt-3 block text-sm font-medium">
              Company name
              <input
                className={inputClass}
                value={slip.companyName}
                onChange={(event) => patch({ companyName: event.target.value })}
              />
            </label>
            <label className="mt-3 block text-sm font-medium">
              Address
              <textarea
                className="mt-1 min-h-24 w-full rounded-lg border border-[#cfcabc] bg-white px-3 py-2 text-base outline-none focus:border-navy"
                value={slip.companyAddress}
                onChange={(event) => patch({ companyAddress: event.target.value })}
              />
            </label>
            <label className="mt-3 block text-sm font-medium">
              Logo (PNG or JPEG)
              <input
                className="mt-1 block w-full text-base"
                type="file"
                accept="image/png,image/jpeg"
                aria-label="Company logo"
                onChange={(event) => void onImage(event.target.files?.[0], "logoDataUrl")}
              />
            </label>
            {slip.logoDataUrl ? (
              <button type="button" className="mt-2 text-sm text-navy underline" onClick={() => patch({ logoDataUrl: null })}>
                Remove logo
              </button>
            ) : null}
            {fileNote ? <p className="mt-2 text-sm text-amber-900">{fileNote}</p> : null}
          </fieldset>

          <fieldset className="rounded-xl border border-line bg-white p-4">
            <legend className="px-1 text-base font-semibold">Employee</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Text label="Employee name" value={slip.employeeName} onChange={(employeeName) => patch({ employeeName })} />
              <Text label="Employee ID" value={slip.employeeId} onChange={(employeeId) => patch({ employeeId })} />
              <Text label="Designation" value={slip.designation} onChange={(designation) => patch({ designation })} />
              <Text label="Department" value={slip.department} onChange={(department) => patch({ department })} />
              <Text label="PAN" value={slip.pan} onChange={(pan) => patch({ pan })} />
              <Text label="UAN" value={slip.uan} onChange={(uan) => patch({ uan })} />
              <Text
                label="Bank account"
                value={slip.bankAccount}
                onChange={(bankAccount) => patch({ bankAccount })}
                hint="Printed as the last four digits, masked."
              />
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-line bg-white p-4">
            <legend className="px-1 text-base font-semibold">Pay period and attendance</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="block text-sm font-medium">
                Month
                <select
                  className={inputClass}
                  aria-label="Pay month"
                  value={slip.payMonth}
                  onChange={(event) => patch({ payMonth: Number(event.target.value) })}
                >
                  {MONTH_OPTIONS.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </label>
              <NumberField label="Year" value={slip.payYear} onChange={(payYear) => patch({ payYear })} />
              <NumberField label="Working days" value={slip.workingDays} onChange={(workingDays) => patch({ workingDays })} />
              <NumberField label="Days paid" value={slip.daysPaid} onChange={(daysPaid) => patch({ daysPaid })} />
              <NumberField label="Loss of pay (LOP) days" value={slip.lopDays} onChange={(lopDays) => patch({ lopDays })} />
            </div>
            {dayWarning ? <p className="mt-3 text-sm text-amber-900">{dayWarning}</p> : null}
            <p className="mt-3 text-sm leading-6 text-muted">
              Days are printed on the slip. Amounts are not reduced for loss of pay unless you change them.
            </p>
          </fieldset>

          <LineEditor
            title="Earnings"
            lines={slip.earnings}
            shown={view.earnings}
            showYtd={slip.showYtd}
            onAmount={(id, raw) => setAmount("earnings", id, raw)}
            onYtd={(id, ytd) =>
              setSlip((current) => ({
                ...current,
                earnings: current.earnings.map((line) => (line.id === id ? { ...line, ytd } : line)),
              }))
            }
            onLabel={(id, label) =>
              setSlip((current) => ({
                ...current,
                earnings: current.earnings.map((line) => (line.id === id ? { ...line, label } : line)),
              }))
            }
            onAdd={() =>
              setSlip((current) => ({
                ...current,
                earnings: [
                  ...current.earnings,
                  { id: `earn-${crypto.randomUUID()}`, label: "Other allowance", amount: 0, ytd: 0, custom: true },
                ],
              }))
            }
            onRemove={(id) =>
              setSlip((current) => ({ ...current, earnings: current.earnings.filter((line) => line.id !== id) }))
            }
            addLabel="Add an earning"
          />

          <fieldset className="rounded-xl border border-line bg-white p-4">
            <legend className="px-1 text-base font-semibold">Deductions</legend>
            <div className="mt-3 space-y-3 rounded-lg bg-paper p-3 text-sm leading-6">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={slip.autoPf}
                  onChange={(event) => patch({ autoPf: event.target.checked })}
                />
                <span>Draft PF at 12% of basic. The amount stays editable.</span>
              </label>
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={slip.pfCapEnabled}
                    onChange={(event) => patch({ pfCapEnabled: event.target.checked })}
                  />
                  Cap PF wages at
                </label>
                <input
                  aria-label="PF wage cap"
                  className="h-12 w-32 rounded-lg border border-[#cfcabc] px-3 text-base"
                  type="number"
                  min={0}
                  step="1"
                  value={slip.pfWageCap}
                  onChange={(event) => patch({ pfWageCap: Number(event.target.value) || 0 })}
                />
                <button type="button" className="underline" onClick={() => patch({ pfWageCap: PF_CEILING_CURRENT, pfCapEnabled: true })}>
                  ₹25,000
                </button>
                <button
                  type="button"
                  className="underline"
                  onClick={() => patch({ pfWageCap: PF_CEILING_BEFORE_SEP_2026, pfCapEnabled: true })}
                >
                  ₹15,000
                </button>
              </div>
              <p className="pl-6 text-muted">
                The statutory ceiling is ₹25,000 from 17 September 2026. It was ₹15,000 before that. PF wages are not
                always the same as basic. Check the EPFO circular, then edit the cap or the amount.
              </p>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={slip.autoEsi}
                  onChange={(event) => patch({ autoEsi: event.target.checked })}
                />
                <span>Draft ESI at 0.75% of gross when gross is ₹21,000 or less. Above that, the draft is zero.</span>
              </label>
              <p className="pl-6 text-muted">
                This is the employee share. If the person is already covered and stays covered above the ceiling, turn
                this off and type the amount.
              </p>
              <label className="block font-medium">
                Professional tax state
                <select
                  className={inputClass}
                  aria-label="Professional tax state"
                  value={slip.ptPreset}
                  onChange={(event) =>
                    patch({
                      ptPreset: event.target.value as PtPreset,
                      ptManual: event.target.value === "",
                    })
                  }
                >
                  {PT_PRESETS.map((preset) => (
                    <option key={preset.id || "manual"} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-muted">{ptPresetNote(slip.ptPreset)} Reviewed December 2026. Not a filing.</p>
              {slip.ptManual && ptSuggestion !== null ? (
                <p>
                  The slab for this gross would be ₹ {formatInr(ptSuggestion)}.{" "}
                  <button type="button" className="underline" onClick={() => patch({ ptManual: false })}>
                    Use the slab
                  </button>
                </p>
              ) : null}
            </div>
            <div className="mt-4">
              <LineEditor
                bare
                title="Deduction amounts"
                lines={slip.deductions}
                shown={view.deductions}
                showYtd={slip.showYtd}
                onAmount={(id, raw) => {
                  const line = slip.deductions.find((item) => item.id === id);
                  const extra: Partial<SalaryInput> = {};
                  if (line?.key === "pf") extra.autoPf = false;
                  if (line?.key === "esi") extra.autoEsi = false;
                  if (line?.key === "pt") extra.ptManual = true;
                  setAmount("deductions", id, raw, extra);
                }}
                onYtd={(id, ytd) =>
                  setSlip((current) => ({
                    ...current,
                    deductions: current.deductions.map((line) => (line.id === id ? { ...line, ytd } : line)),
                  }))
                }
                onLabel={(id, label) =>
                  setSlip((current) => ({
                    ...current,
                    deductions: current.deductions.map((line) => (line.id === id ? { ...line, label } : line)),
                  }))
                }
                onAdd={() =>
                  setSlip((current) => ({
                    ...current,
                    deductions: [
                      ...current.deductions,
                      { id: `ded-${crypto.randomUUID()}`, label: "Other deduction", amount: 0, ytd: 0, custom: true },
                    ],
                  }))
                }
                onRemove={(id) =>
                  setSlip((current) => ({
                    ...current,
                    deductions: current.deductions.filter((line) => line.id !== id),
                  }))
                }
                addLabel="Add a deduction"
              />
            </div>
          </fieldset>

          <label className="flex items-start gap-2 rounded-xl border border-line bg-white p-4 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              checked={slip.showYtd}
              onChange={(event) => patch({ showYtd: event.target.checked })}
            />
            <span>Show year-to-date amounts. Type the cumulative figures from your payroll register.</span>
          </label>

          <details className="rounded-xl border border-line bg-white p-4">
            <summary className="cursor-pointer text-base font-semibold">More details and signatory</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Text label="ESIC / IP number" value={slip.esic} onChange={(esic) => patch({ esic })} />
              <Text label="IFSC" value={slip.ifsc} onChange={(ifsc) => patch({ ifsc })} />
              <Text label="Payment mode" value={slip.paymentMode} onChange={(paymentMode) => patch({ paymentMode })} />
              <Text label="Date of joining" value={slip.dateOfJoining} onChange={(dateOfJoining) => patch({ dateOfJoining })} />
              <Text label="Pay date" value={slip.payDate} onChange={(payDate) => patch({ payDate })} />
              <Text label="Signatory name" value={slip.signatoryName} onChange={(signatoryName) => patch({ signatoryName })} />
              <Text
                label="Signatory designation"
                value={slip.signatoryTitle}
                onChange={(signatoryTitle) => patch({ signatoryTitle })}
              />
            </div>
            <label className="mt-3 block text-sm font-medium">
              Signature (PNG or JPEG, optional)
              <input
                className="mt-1 block w-full text-base"
                type="file"
                accept="image/png,image/jpeg"
                aria-label="Signatory signature"
                onChange={(event) => void onImage(event.target.files?.[0], "signatureDataUrl")}
              />
            </label>
          </details>

          <div className="rounded-xl border border-line bg-white p-4">
            <label id="authorise" className="flex items-start gap-2 text-sm leading-6">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4"
                checked={authorised}
                onChange={(event) => {
                  setAuthorised(event.target.checked);
                  if (event.target.checked) setError("");
                }}
              />
              <span>
                I am the employer or an authorised payroll person. This slip is for a real employee, and I will check
                it before I issue it.
              </span>
            </label>
            {error ? (
              <p role="alert" data-testid="download-error" className="mt-3 text-sm text-amber-900">
                {error}
              </p>
            ) : null}
            <div
              data-testid="download-bar"
              className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 shadow-[0_-6px_20px_rgba(28,25,23,0.08)] lg:static lg:z-auto lg:mt-4 lg:rounded-xl lg:border lg:shadow-none"
            >
              <div className="flex items-center gap-3">
                <p className="min-w-0 text-sm">
                  <span className="block text-xs text-muted">Net pay</span>
                  <span className="block truncate font-semibold tabular-nums">₹ {formatInr(view.net)}</span>
                </p>
                <button
                  type="submit"
                  data-testid="download-pdf"
                  className="ml-auto h-12 shrink-0 rounded-lg bg-navy px-4 font-semibold text-white"
                >
                  {busy === "pdf" ? "Preparing…" : "Download PDF"}
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  data-testid="download-xlsx"
                  className="h-11 flex-1 rounded-lg border border-navy text-sm font-semibold text-navy"
                  onClick={() => void download("xlsx")}
                >
                  {busy === "xlsx" ? "Preparing…" : "Excel"}
                </button>
                <button
                  type="button"
                  data-testid="download-docx"
                  className="h-11 flex-1 rounded-lg border border-navy text-sm font-semibold text-navy"
                  onClick={() => void download("docx")}
                >
                  {busy === "docx" ? "Preparing…" : "Word"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:sticky lg:top-4">
          <SlipPreview slip={view} />
        </div>
      </div>
    </form>
  );
}

function Text({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} />
      {hint ? <span className="mt-1 block text-xs font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className={inputClass}
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
      />
    </label>
  );
}

function LineEditor({
  title,
  lines,
  shown,
  showYtd,
  onAmount,
  onYtd,
  onLabel,
  onAdd,
  onRemove,
  addLabel,
  bare,
}: {
  title: string;
  lines: PayLine[];
  shown: { amount: number; ytd: number }[];
  showYtd: boolean;
  onAmount: (id: string, raw: string) => void;
  onYtd: (id: string, ytd: number) => void;
  onLabel: (id: string, label: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  addLabel: string;
  bare?: boolean;
}) {
  const body = (
    <div className="space-y-3">
      {lines.map((line, index) => (
        <div key={line.id} className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-2">
          {line.custom ? (
            <input
              className={inputClass}
              aria-label={`Custom line ${index + 1} name`}
              value={line.label}
              onChange={(event) => onLabel(line.id, event.target.value)}
            />
          ) : (
            <span className="text-sm font-medium">{line.label}</span>
          )}
          <input
            className={`${inputClass} text-right tabular-nums`}
            type="number"
            inputMode="decimal"
            step="0.01"
            aria-label={`${line.label} amount`}
            value={shown[index]?.amount ?? 0}
            onChange={(event) => onAmount(line.id, event.target.value)}
          />
          {showYtd ? (
            <label className="col-span-2 text-xs text-muted">
              Year to date
              <input
                className={inputClass}
                type="number"
                inputMode="decimal"
                step="0.01"
                aria-label={`${line.label} year to date`}
                value={line.ytd}
                onChange={(event) => onYtd(line.id, Number(event.target.value) || 0)}
              />
            </label>
          ) : null}
          {line.custom ? (
            <button type="button" className="col-span-2 text-left text-sm text-navy underline" onClick={() => onRemove(line.id)}>
              Remove {line.label}
            </button>
          ) : null}
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-navy underline" onClick={onAdd}>
        {addLabel}
      </button>
    </div>
  );
  if (bare) return body;
  return (
    <fieldset className="rounded-xl border border-line bg-white p-4">
      <legend className="px-1 text-base font-semibold">{title}</legend>
      <div className="mt-3">{body}</div>
    </fieldset>
  );
}

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((label, index) => ({ label, value: index + 1 }));

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("That image could not be read."));
    reader.readAsDataURL(file);
  });
}
