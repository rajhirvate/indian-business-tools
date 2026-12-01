import Link from "next/link";

export function MakerCta({ children = "Make a salary slip" }: { children?: string }) {
  return (
    <p className="my-6">
      <Link
        href="/"
        className="inline-flex h-12 items-center rounded-lg bg-navy px-4 font-semibold text-white hover:bg-navydark"
      >
        {children}
      </Link>
    </p>
  );
}
