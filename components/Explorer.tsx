"use client";

import Link from "next/link";
import { useState } from "react";
import { useShieldedNotes } from "@/hooks/useShieldedNotes";
import { toReading } from "@/lib/progress";
import { CATEGORIES, type Category } from "@/lib/types";
import NoteItem from "./NoteItem";
import { useProgress } from "./ProgressProvider";

export default function Explorer() {
  const { ready, progress } = useProgress();
  const [category, setCategory] = useState<Category>();
  const { data, failed, loading } = useShieldedNotes(
    ready ? { reading: toReading(progress), category } : null,
  );

  return (
    <>
      <div role="group" aria-label="Filter by tag" className="mt-4 flex flex-wrap gap-2">
        {[undefined, ...CATEGORIES].map((option) => (
          <button
            key={option ?? "All"}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${
              category === option ? "border-accent bg-accent text-on-accent" : "border-line"
            }`}
          >
            {option ?? "All"}
          </button>
        ))}
      </div>

      {failed && <p role="alert" className="mt-6">Could not load notes. Refresh to try again.</p>}
      {!failed && loading && <p className="mt-6 text-muted">Loading notes…</p>}
      {data && data.notes.length + data.locked.length === 0 && (
        <p className="mt-6 text-muted">Nothing unlocked for this tag yet.</p>
      )}

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {data?.notes.map((note) => <NoteItem key={note.id} note={note} showSeries />)}
        {data?.locked.map((series) => (
          <article key={series.slug} className="rounded-lg border border-line bg-surface p-4">
            {/* Placeholder bars only: the real text is never sent to the browser */}
            <div aria-hidden="true" className="space-y-2 blur-sm select-none">
              <div className="h-3 w-1/3 rounded bg-muted/40" />
              <div className="h-5 w-4/5 rounded bg-muted/60" />
              <div className="h-3 w-full rounded bg-muted/40" />
            </div>
            <p className="mt-3 text-sm">
              Reading {series.title}?{" "}
              <Link href={`/series/${series.slug}`} className="font-semibold text-accent underline">
                Set your chapter to unlock.
              </Link>
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
