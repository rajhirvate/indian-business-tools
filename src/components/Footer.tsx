import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm leading-6 text-muted">
        <p>
          Generate a salary slip only for real employment, from records you are allowed to use. {siteConfig.name} is a
          format and a calculator. It does not file PF, ESI, professional tax, TDS or GST, and a download is not a
          government certificate.
        </p>
        <nav aria-label="Footer" className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/about" className="hover:text-ink">
            About
          </Link>
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Link href="/contact" className="hover:text-ink">
            Contact
          </Link>
          <Link href="/" className="hover:text-ink">
            Salary slip maker
          </Link>
          <Link href="/gst-calculator" className="hover:text-ink">
            GST calculator
          </Link>
          <Link href="/salary-slip-format" className="hover:text-ink">
            Salary slip format
          </Link>
        </nav>
        <p className="mt-4">© 2026 {siteConfig.name}</p>
      </div>
    </footer>
  );
}
