import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-lg text-muted">That address is not on this site.</p>
      <p className="mt-6">
        <Link className="text-navy underline" href="/">
          Go to the salary slip maker
        </Link>
      </p>
    </main>
  );
}
