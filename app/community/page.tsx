import type { Metadata } from "next";

export const metadata: Metadata = { title: "Community" };

export default function CommunityPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Community</h1>
      <p className="mt-2 text-muted">The series request board arrives in Phase 6.</p>
    </>
  );
}
