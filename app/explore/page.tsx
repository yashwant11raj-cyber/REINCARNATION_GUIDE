import type { Metadata } from "next";
import Explorer from "@/components/Explorer";

export const metadata: Metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Explore</h1>
      <p className="mt-2 text-muted">
        Search every series by tag. Notes stay within the chapters you have set.
      </p>
      <Explorer />
    </>
  );
}
