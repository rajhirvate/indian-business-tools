import Link from "next/link";

export function MakerCta({ children = "Make a salary slip" }: { children?: string }) {
  return (
    <p className="my-8">
      <Link
        href="/"
        className="inline-flex h-12 items-center rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accentdark"
      >
        {children}
      </Link>
    </p>
  );
}
