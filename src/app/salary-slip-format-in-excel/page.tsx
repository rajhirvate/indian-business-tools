import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqList } from "@/components/FaqList";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/JsonLd";
import { MakerCta } from "@/components/MakerCta";
import { SalarySlipMaker } from "@/components/SalarySlipMaker";
import { pageMeta } from "@/lib/seo";
import { SIMPLE_FORMULAS, STANDARD_FORMULAS } from "@/lib/sheetFormulas";

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Excel format", href: "/salary-slip-format-in-excel" },
];

const faqs = [
  {
    q: "Does the Excel salary slip use formulas?",
    a: "Yes. Gross is =SUM(B13:B18). Total deductions are =SUM(E13:E18). Net pay is =ROUND(B19-E19,2). The amount in words is =Calc!B20, which rebuilds the words from the net. Change basic, and the words change. There is no macro.",
  },
  {
    q: "Does Excel calculate PF and ESI for me?",
    a: "The standard file has example formulas, and they are labelled as examples. PF is 12% of basic, capped at the ceiling on the Instructions sheet (₹25,000 from 17 September 2026, or type 15000 for an earlier month). ESI is 0.75% of gross only when gross is within ₹21,000. Professional tax is a number you type, because the slab depends on the state. Check every statutory figure before you issue the slip.",
  },
  {
    q: "Will the amount in words work in Google Sheets and LibreOffice?",
    a: "Yes. The words use SUM, ROUND, MIN, IF, INT, MOD, TRIM and VLOOKUP. Those functions behave the same in Excel, LibreOffice Calc and Google Sheets.",
  },
  {
    q: "Is the HRA formula a rule?",
    a: "No. The cell is =ROUND(B13*0.4,2), which is 40% of basic, only as a worked example. Type your own HRA over it if your structure is different.",
  },
  {
    q: "Do I need an account to download it?",
    a: "No. The file downloads directly. The sample is for March 2026. Replace it before you use it.",
  },
];

export const metadata = pageMeta(
  "Salary Slip Format in Excel with Formulas (Free Download)",
  "Download a free Indian salary slip in Excel. SUM, net pay and amount in words are live formulas. The sample is for 2026. No signup.",
  "/salary-slip-format-in-excel",
);

export default function ExcelFormatPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd data={faqLd(faqs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
        Salary slip format in Excel
      </h1>
      <p className="mt-3 max-w-3xl text-lg leading-7 text-muted">
        A real .xlsx file. Totals, net pay and the amount in words are formulas. The sample month is March 2026. Blue
        cells are inputs.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className="inline-flex h-12 items-center rounded-lg bg-navy px-4 font-semibold text-white" href="/downloads/salary-slip-format-india.xlsx" download>
          Download standard Excel
        </a>
        <a className="inline-flex h-12 items-center rounded-lg border border-navy px-4 font-semibold text-navy" href="/downloads/salary-slip-format-simple.xlsx" download>
          Download basic Excel
        </a>
      </div>
      <section className="mt-8 max-w-3xl">
        <h2 className="text-2xl font-semibold">Formulas in the standard file</h2>
        <p className="mt-2 text-[17px] leading-7">
          Gross earnings use <code>=SUM(B13:B18)</code>. Total deductions use <code>=SUM(E13:E18)</code>. Net pay is{" "}
          <code>=ROUND(B19-E19,2)</code>. The words are not typed. The cell is <code>=Calc!B20</code>.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-3">Result</th>
                <th className="py-2 pr-3">Cell</th>
                <th className="py-2">Formula</th>
              </tr>
            </thead>
            <tbody>
              {STANDARD_FORMULAS.map((item) => (
                <tr key={item.cell} className="border-b border-line/70">
                  <td className="py-2 pr-3">{item.result}</td>
                  <td className="py-2 pr-3 font-mono">{item.cell}</td>
                  <td className="py-2 font-mono text-xs">{item.formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[17px] leading-7">
          The basic file is shorter. Its formulas are{" "}
          {SIMPLE_FORMULAS.map((item) => item.formula).join(", ")}. Earnings and deductions on that file are inputs.
          Use it when you do not want a statutory example sitting in the sheet.
        </p>
        <h2 className="mt-8 text-2xl font-semibold">How the words are built</h2>
        <p className="mt-2 text-[17px] leading-7">
          The Calc sheet splits the net into rupees and paise, then into crore, lakh, thousand, hundreds and the last
          two digits. Each piece is looked up on the Words sheet, which lists 0 to 99. The sentence is "Rupees … Only",
          with paise only when there are paise. It runs up to ₹999 crore. Open the file, change basic in B13, and the
          words on the slip change with it.
        </p>
        <p className="mt-3 text-[17px] leading-7">
          To prorate basic by days paid yourself, type <code>=ROUND(B13/B10*E10,2)</code> over the basic cell. B10 is
          working days and E10 is days paid. The file does not do that unless you ask it to. A logo is easier in the
          online maker or in Word; this workbook keeps the company name as text so the formulas stay easy to read.
        </p>
        <p className="mt-3 text-sm text-muted">
          PF wages are not always equal to basic. The ceiling cell is Instructions!B12. ESI uses Instructions!B13.
          Reviewed December 2026.
        </p>
      </section>
      <h2 className="mt-12 text-2xl font-semibold">Or fill this month online</h2>
      <SalarySlipMaker />
      <div className="max-w-3xl">
        <p className="mt-8 text-[17px] leading-7">
          See also the <Link className="text-navy underline" href="/salary-slip-format">full format</Link>, the{" "}
          <Link className="text-navy underline" href="/basic-payslip-format">basic payslip</Link>, and the{" "}
          <Link className="text-navy underline" href="/gst-calculator">GST calculator</Link>.
        </p>
        <MakerCta>Make a salary slip</MakerCta>
        <FaqList items={faqs} />
      </div>
    </main>
  );
}
