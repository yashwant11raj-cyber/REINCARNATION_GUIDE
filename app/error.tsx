"use client";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">The page failed to load</h1>
      <p className="mt-2 text-muted">The database may be unreachable. Check your connection and try again.</p>
      <button type="button" onClick={() => retry()}
        className="mt-4 cursor-pointer rounded-md bg-accent px-4 py-2 font-semibold text-on-accent">
        Try again
      </button>
    </>
  );
}
