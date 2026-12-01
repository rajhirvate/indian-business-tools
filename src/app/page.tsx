import { FaqList } from "@/components/FaqList";
import { JsonLd, faqLd } from "@/components/JsonLd";
import { PaidTierCard } from "@/components/PaidTierCard";
import { SalarySlipMaker } from "@/components/SalarySlipMaker";
import { siteConfig } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

const title = "Free Salary Slip Maker for India — PDF, Excel and Word";
const description =
  "Make a salary slip in the browser. Add your logo, PF, ESI and professional tax, and download PDF, Word or Excel. No signup and no watermark.";

export const metadata = pageMeta(title, description, "/");

const faqs = [
  {
    q: "Is the salary slip maker free?",
    a: "Yes. There is no account, no payment and no watermark. PDF, Word and Excel are created on your device.",
  },
  {
    q: "Do you store what I type?",
    a: "No. The slip is calculated in your browser. Refresh the page and it is gone, apart from the example that loads when you arrive. There is no account and no analytics.",
  },
  {
    q: "Is the PDF an official salary slip?",
    a: "It becomes your company's salary slip only if you are the employer or an authorised payroll person and the figures match what you actually paid. A download by itself is not a government certificate.",
  },
  {
    q: "Can I add a company logo?",
    a: "Yes. Choose a PNG or JPEG under 1 MB. It is embedded in the preview, the PDF and the Word file. It is not uploaded to a server.",
  },
  {
    q: "Does it calculate PF, ESI and professional tax?",
    a: "It can draft them. PF is 12% of basic, with a wage cap you can set at ₹25,000 (from 17 September 2026) or ₹15,000 (the earlier ceiling). ESI is 0.75% of gross when gross is ₹21,000 or less. Professional tax has state presets, including Maharashtra's February amount. Every figure stays editable. Check it against your challan before you issue the slip.",
  },
];

const trusts = ["No signup", "No watermark", "Data stays in your browser", "Free PDF, Excel and Word"];

export default function HomePage() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${siteConfig.name} salary slip maker`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          url: siteConfig.url,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description,
          inLanguage: "en-IN",
          browserRequirements: "Requires a modern web browser. Files are generated on the device.",
        }}
      />
      <JsonLd data={faqLd(faqs)} />
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-6 sm:pt-8">
        <SalarySlipMaker
          intro={
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">For Indian payroll</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-[2.75rem] sm:leading-tight">
                Free salary slip maker
              </h1>
              <p className="mt-3 max-w-xl text-lg leading-7 text-muted">
                A clean payslip with your logo and net pay in words. Download PDF, Word or Excel. No account, and the
                numbers never leave this browser.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {trusts.map((item) => (
                  <li key={item} className="rounded-full border border-line bg-white px-3 py-1 text-sm font-medium text-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          }
        />
        <ol className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          <li className="rounded-2xl border border-line bg-white px-4 py-3">
            <span className="font-semibold text-accent">1.</span> Enter the company and the employee.
          </li>
          <li className="rounded-2xl border border-line bg-white px-4 py-3">
            <span className="font-semibold text-accent">2.</span> Check earnings, deductions and the words.
          </li>
          <li className="rounded-2xl border border-line bg-white px-4 py-3">
            <span className="font-semibold text-accent">3.</span> Confirm, then download the file.
          </li>
        </ol>
      </section>
      <section className="mx-auto max-w-6xl px-4">
        <div className="max-w-prose">
          <PaidTierCard />
          <h2 className="mt-12 text-2xl font-semibold tracking-tight">Formats</h2>
          <ul className="mt-4 grid gap-2 text-[17px] sm:grid-cols-2">
            <FormatLink href="/salary-slip-format">Salary slip format</FormatLink>
            <FormatLink href="/salary-slip-format-in-excel">Excel, with formulas</FormatLink>
            <FormatLink href="/salary-slip-format-word">Word format</FormatLink>
            <FormatLink href="/salary-slip-format-pdf">PDF format</FormatLink>
            <FormatLink href="/basic-payslip-format">Basic payslip</FormatLink>
            <FormatLink href="/salary-slip-format-in-india">What an Indian slip should show</FormatLink>
            <FormatLink href="/how-to-make-a-salary-slip">How to make one</FormatLink>
            <FormatLink href="/gst-calculator">GST calculator</FormatLink>
          </ul>
          <FaqList items={faqs} />
        </div>
      </section>
    </main>
  );
}

function FormatLink({ href, children }: { href: string; children: string }) {
  return (
    <li>
      <Link href={href} className="text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
        {children}
      </Link>
    </li>
  );
}
