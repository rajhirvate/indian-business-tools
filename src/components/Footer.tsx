import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            Free salary slips and a GST calculator for Indian businesses. The figures stay in your browser.
          </p>
        </div>
        <FooterCol title="Tools">
          <FooterLink href="/">Salary slip maker</FooterLink>
          <FooterLink href="/gst-calculator">GST calculator</FooterLink>
          <FooterLink href="/how-to-make-a-salary-slip">How to make a slip</FooterLink>
        </FooterCol>
        <FooterCol title="Formats">
          <FooterLink href="/salary-slip-format">Salary slip format</FooterLink>
          <FooterLink href="/salary-slip-format-in-excel">Excel with formulas</FooterLink>
          <FooterLink href="/salary-slip-format-word">Word</FooterLink>
          <FooterLink href="/salary-slip-format-pdf">PDF</FooterLink>
          <FooterLink href="/basic-payslip-format">Basic payslip</FooterLink>
          <FooterLink href="/salary-slip-format-in-india">Format in India</FooterLink>
        </FooterCol>
        <FooterCol title="Company">
          <FooterLink href="/about">About</FooterLink>
          <FooterLink href="/privacy">Privacy</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
        </FooterCol>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm leading-6 text-muted">
          <p>
            Generate a salary slip only for real employment, from records you are allowed to use. {siteConfig.name} is a
            format and a calculator. It does not file PF, ESI, professional tax, TDS or GST, and a download is not a
            government certificate.
          </p>
          <p className="mt-3">© 2026 {siteConfig.name}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</h2>
      <div className="mt-3 flex flex-col gap-2">{children}</div>
    </nav>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="text-sm text-ink hover:text-accent">
      {children}
    </Link>
  );
}
