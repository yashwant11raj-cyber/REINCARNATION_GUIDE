import type { VisibleNote } from "@/lib/types";

const risk: Record<string, string> = {
  Safe: "bg-teal-700 text-white",
  "High Mana Cost": "bg-amber-400 text-black",
  "Fatal if Failed": "bg-red-700 text-white",
};

export default function NoteBadges({ note, showSeries }: { note: VisibleNote; showSeries?: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
      {showSeries && <span className="font-semibold text-accent">{note.series.title}</span>}
      <span className="rounded-full border border-line px-2 py-0.5">{note.category}</span>
      <span className={`rounded-md px-2 py-0.5 font-bold ${risk[note.risk_level] ?? ""}`}>
        {note.risk_level}
      </span>
      <span>
        {note.source_format} Ch. {note.min_chapter}
      </span>
    </p>
  );
}
