import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">This page is not in the grimoire</h1>
      <p className="mt-2 text-muted">The address may be wrong, or the series was removed.</p>
      <Link href="/" className="mt-4 inline-block font-semibold text-accent underline">
        Back to the library
      </Link>
    </>
  );
}
