import Link from "next/link";
import { siteConfig } from "@/lib/site";

const guides = [
  ["/salary-slip-format", "Salary slip format"],
  ["/salary-slip-format-in-excel", "Excel format"],
  ["/salary-slip-format-word", "Word format"],
  ["/salary-slip-format-pdf", "PDF format"],
  ["/basic-payslip-format", "Basic payslip"],
  ["/salary-slip-format-in-india", "Format in India"],
  ["/how-to-make-a-salary-slip", "How to make one"],
] as const;

export function Header() {
  return (
    <header className="no-print border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-semibold text-navy">
          {siteConfig.name}
        </Link>
        <nav aria-label="Tools" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium">
          <Link href="/" className="hover:text-navy">
            Salary slip
          </Link>
          <Link href="/salary-slip-format-in-excel" className="hover:text-navy">
            Excel
          </Link>
          <Link href="/gst-calculator" className="hover:text-navy">
            GST calculator
          </Link>
          <details className="relative">
            <summary className="cursor-pointer rounded px-1 py-1 hover:text-navy">Guides</summary>
            <div className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-line bg-white p-2 shadow-lg">
              {guides.map(([href, label]) => (
                <Link key={href} href={href} className="block rounded px-2 py-2 hover:bg-paper">
                  {label}
                </Link>
              ))}
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}
