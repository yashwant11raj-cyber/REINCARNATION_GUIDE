import type { Metadata } from "next";

export const metadata: Metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Explore</h1>
      <p className="mt-2 text-muted">The multi-series tag explorer arrives in Phase 3.</p>
    </>
  );
}
