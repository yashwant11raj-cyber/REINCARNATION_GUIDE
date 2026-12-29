"use client";

import { useLinkStatus } from "next/link";

// Put inside a <Link> with "relative": shows that a tap was received while the page loads.
export default function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span role="status" className="absolute inset-x-1 bottom-0 h-1 animate-pulse rounded bg-accent">
      <span className="sr-only">Loading</span>
    </span>
  );
}
