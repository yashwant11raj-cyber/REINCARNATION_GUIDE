"use client";

import { useShieldedNotes } from "@/hooks/useShieldedNotes";
import { toReading } from "@/lib/progress";
import NoteItem from "./NoteItem";
import { useProgress } from "./ProgressProvider";

export default function SeriesNotes({ slug }: { slug: string }) {
  const { ready, progress } = useProgress();
  const position = toReading(progress)[slug];
  const { data, failed, loading } = useShieldedNotes(
    ready && position ? { slug, reading: { [slug]: position } } : null,
  );

  if (!ready || !position) return null;
  if (failed) return <p role="alert" className="mt-6">Could not load notes. Refresh to try again.</p>;
  if (loading) return <p className="mt-6 text-muted">Loading notes…</p>;

  return (
    <section className="mt-6 space-y-3">
      <h2 className="font-display text-2xl font-bold">Guide notes</h2>
      {data?.notes.length === 0 && <p className="text-muted">No notes unlocked at this chapter yet.</p>}
      {data?.notes.map((note) => <NoteItem key={note.id} note={note} />)}
    </section>
  );
}
