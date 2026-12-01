"use client";

import { useMemo, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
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

const inputClass = "field";

export function SalarySlipMaker({ intro }: { intro?: ReactNode }) {
  const [slip, setSlip] = useState<SalaryInput>(exampleSlip);
  const [authorised, setAuthorised] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "xlsx" | "docx" | null>(null);
  const [error, setError] = useState("");
  const [fileNote, setFileNote] = useState("");
  const [logoName, setLogoName] = useState("");
  const [signatureName, setSignatureName] = useState("");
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
    if (!file) return false;
    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      setFileNote("Use a PNG or JPEG.");
      return false;
    }
    if (file.size > 1024 * 1024) {
      setFileNote("Use an image under 1 MB.");
      return false;
    }
    const dataUrl = await readFile(file);
    setFileNote("");
    patch({ [field]: dataUrl });
    return true;
  }

  return (
    <form
      className="pb-36 lg:pb-0"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        void download("pdf");
      }}
    >
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]">
        <div className="min-w-0 space-y-5">
          {intro}
          <div className="lg:hidden">
            <details className="rounded-2xl border border-line bg-white shadow-card">
              <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-semibold">
                <span>Preview slip</span>
                <span className="tabular-nums text-accent">₹ {formatInr(view.net)}</span>
              </summary>
              <div className="border-t border-line p-3">
                <SlipPreview slip={view} />
              </div>
            </details>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-semibold text-accent">Sample figures</span>
            <p className="text-sm text-muted">Replace them with your payroll. Nothing is saved or uploaded.</p>
          </div>
          <fieldset className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
            <legend className="px-1 text-base font-semibold">
              <Step n="1" /> Company
            </legend>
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
                className="field"
                value={slip.companyAddress}
                onChange={(event) => patch({ companyAddress: event.target.value })}
              />
            </label>
            <ImageDrop
              title="Upload logo"
              hint="PNG or JPG, under 1 MB"
              inputLabel="Company logo"
              fileName={logoName}
              onFile={(file) => {
                void onImage(file, "logoDataUrl").then((ok) => {
                  if (ok && file) setLogoName(file.name);
                });
              }}
              onClear={() => {
                setLogoName("");
                patch({ logoDataUrl: null });
              }}
            />
            {fileNote ? <p className="mt-2 text-sm text-amber-900">{fileNote}</p> : null}
          </fieldset>

          <fieldset className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
            <legend className="px-1 text-base font-semibold">
              <Step n="2" /> Employee
            </legend>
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

          <fieldset className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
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
            step="3"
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

          <fieldset className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
            <legend className="px-1 text-base font-semibold">
              <Step n="4" /> Deductions
            </legend>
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
                  className="field mt-0 w-32"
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

          <label className="flex items-start gap-2 rounded-2xl border border-line bg-white p-4 text-sm shadow-card">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              checked={slip.showYtd}
              onChange={(event) => patch({ showYtd: event.target.checked })}
            />
            <span>Show year-to-date amounts. Type the cumulative figures from your payroll register.</span>
          </label>

          <details className="rounded-2xl border border-line bg-white p-4 shadow-card">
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
            <ImageDrop
              title="Upload signature"
              hint="PNG or JPG, optional, under 1 MB"
              inputLabel="Signatory signature"
              fileName={signatureName}
              onFile={(file) => {
                void onImage(file, "signatureDataUrl").then((ok) => {
                  if (ok && file) setSignatureName(file.name);
                });
              }}
              onClear={() => {
                setSignatureName("");
                patch({ signatureDataUrl: null });
              }}
            />
          </details>

          <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
            <p className="text-base font-semibold">
              <Step n="5" /> Download
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              The PDF, Word and Excel files are created on this device. We do not receive the slip.
            </p>
            <label id="authorise" className="mt-3 flex items-start gap-2 text-sm leading-6">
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
              className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 shadow-[0_-8px_24px_rgba(18,32,43,0.08)] backdrop-blur lg:static lg:z-auto lg:mt-4 lg:rounded-2xl lg:border lg:bg-tint/50 lg:shadow-none"
            >
              <div className="flex items-center gap-3">
                <p className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Net pay</span>
                  <span className="block truncate text-base font-semibold tabular-nums text-accent" data-testid="net-pay">
                    ₹ {formatInr(view.net)}
                  </span>
                  <span className="block max-w-[12rem] truncate text-xs text-muted" data-testid="net-words">
                    {view.words}
                  </span>
                </p>
                <button
                  type="submit"
                  data-testid="download-pdf"
                  className="ml-auto h-12 shrink-0 rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accentdark"
                >
                  {busy === "pdf" ? "Preparing…" : "Download PDF"}
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  data-testid="download-xlsx"
                  className="h-11 flex-1 rounded-xl border border-accent text-sm font-semibold text-accent"
                  onClick={() => void download("xlsx")}
                >
                  {busy === "xlsx" ? "Preparing…" : "Excel"}
                </button>
                <button
                  type="button"
                  data-testid="download-docx"
                  className="h-11 flex-1 rounded-xl border border-accent text-sm font-semibold text-accent"
                  onClick={() => void download("docx")}
                >
                  {busy === "docx" ? "Preparing…" : "Word"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden min-w-0 self-start lg:sticky lg:top-20 lg:block">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Live payslip</p>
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

function ImageDrop({
  title,
  hint,
  inputLabel,
  fileName,
  onFile,
  onClear,
}: {
  title: string;
  hint: string;
  inputLabel: string;
  fileName: string;
  onFile: (file: File | undefined) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      className="mt-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onFile(event.dataTransfer.files?.[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        tabIndex={-1}
        aria-label={inputLabel}
        className="sr-only"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-accent/40 bg-tint/50 px-4 py-3 text-left hover:border-accent"
      >
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-accent">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 12.5V4.5M9 4.5 6.2 7.3M9 4.5l2.8 2.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.5 12.5v1.2A1.3 1.3 0 0 0 4.8 15h8.4a1.3 1.3 0 0 0 1.3-1.3v-1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <span>
          <span className="block text-sm font-semibold text-ink">{title}</span>
          <span className="block text-xs text-muted">{hint}</span>
        </span>
      </button>
      {fileName ? (
        <p className="mt-2 flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate text-ink">{fileName}</span>
          <button
            type="button"
            className="shrink-0 font-semibold text-accent"
            onClick={() => {
              if (inputRef.current) inputRef.current.value = "";
              onClear();
            }}
          >
            Remove
          </button>
        </p>
      ) : null}
    </div>
  );
}

function Step({ n }: { n: string }) {
  return (
    <span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-tint px-1.5 text-xs font-semibold text-accent">
      {n}
    </span>
  );
}

function MoneyInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted" aria-hidden="true">
        ₹
      </span>
      <input {...props} className={`${inputClass} pl-7 text-right tabular-nums`} />
    </div>
  );
}

function LineEditor({
  step,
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
  step?: string;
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
          <MoneyInput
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
      <button type="button" className="mt-1 text-sm font-semibold text-accent" onClick={onAdd}>
        + {addLabel}
      </button>
    </div>
  );
  if (bare) return body;
  return (
    <fieldset className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <legend className="px-1 text-base font-semibold">
        {step ? <Step n={step} /> : null}
        {title}
      </legend>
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
