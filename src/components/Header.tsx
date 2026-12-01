"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Logo";

const formats = [
  ["/salary-slip-format", "Salary slip format"],
  ["/salary-slip-format-in-excel", "Excel format"],
  ["/salary-slip-format-word", "Word format"],
  ["/salary-slip-format-pdf", "PDF format"],
  ["/basic-payslip-format", "Basic payslip"],
  ["/salary-slip-format-in-india", "Format in India"],
  ["/how-to-make-a-salary-slip", "How to make one"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-[#f3f1eb]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="mr-auto" aria-label="PaySlip Desk home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Tools" className="hidden items-center gap-1 md:flex">
          <NavLink href="/">Salary slip maker</NavLink>
          <details className="relative">
            <summary className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-white">
              Formats
            </summary>
            <div className="absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-line bg-white p-2 shadow-card">
              {formats.map(([href, label]) => (
                <Link key={href} href={href} className="block rounded-xl px-3 py-2 text-sm hover:bg-tint">
                  {label}
                </Link>
              ))}
            </div>
          </details>
          <NavLink href="/gst-calculator">GST calculator</NavLink>
        </nav>
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-3 text-sm font-semibold md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-white px-4 py-3 md:hidden">
          <Link href="/" className="block rounded-xl px-3 py-3 text-sm font-medium" onClick={() => setOpen(false)}>
            Salary slip maker
          </Link>
          <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">Formats</p>
          {formats.map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-xl px-3 py-2.5 text-sm" onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link href="/gst-calculator" className="block rounded-xl px-3 py-3 text-sm font-medium" onClick={() => setOpen(false)}>
            GST calculator
          </Link>
        </nav>
      ) : null}
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-white">
      {children}
    </Link>
  );
}
