import type { VisibleNote } from "@/lib/types";

// A simple note view. Phase 4 replaces it with the two-layer cards.
export default function NoteItem({ note, showSeries }: { note: VisibleNote; showSeries?: boolean }) {
  return (
    <article className="rounded-lg border border-line bg-surface p-4">
      <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
        {showSeries && <span className="font-semibold text-accent">{note.series.title}</span>}
        <span>{note.category}</span>
        <span>{note.risk_level}</span>
        <span>
          {note.source_format} Ch. {note.min_chapter}
        </span>
      </p>
      <h3 className="font-display mt-2 text-lg font-bold break-words">{note.title}</h3>
      {note.steps.length > 0 && (
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {note.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      )}
      {note.intel && (
        <p className="mt-3 rounded-md border border-accent bg-surface-2 p-3 text-sm">
          <strong>Updated Intel (Ch. {note.intel.chapter}): </strong>
          {note.intel.text}
        </p>
      )}
    </article>
  );
}
