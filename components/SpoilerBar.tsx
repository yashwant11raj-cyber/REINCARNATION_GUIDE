"use client";

import { useState } from "react";
import type { SeriesProgress } from "@/lib/progress";
import type { Format } from "@/lib/types";
import { useProgress } from "./ProgressProvider";

export default function SpoilerBar({ slug, formats }: { slug: string; formats: Format[] }) {
  const { ready, progress } = useProgress();
  if (!ready) return <p className="mt-6 text-sm text-muted">Loading your Spoiler Shield…</p>;

  const saved = progress[slug];
  // The key resets the form when the saved value changes, even from another tab
  return <Form key={JSON.stringify(saved)} slug={slug} formats={formats} saved={saved} />;
}

function Form({ slug, formats, saved }: { slug: string; formats: Format[]; saved?: SeriesProgress }) {
  const { save, remove } = useProgress();
  // Web Novel is only preselected when a series has nothing else
  const fallback = formats.find((format) => format !== "Web Novel") ?? formats[0];
  const initial = saved && formats.includes(saved.format) ? saved.format : fallback;
  const [format, setFormat] = useState<Format>(initial);
  const [chapter, setChapter] = useState(String(saved?.chapters[initial] ?? ""));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(chapter);
    if (chapter !== "" && Number.isFinite(value) && value >= 0) save(slug, format, value);
  }

  const field = "rounded-md border border-line bg-bg px-3 py-2 text-base text-text";

  return (
    <form
      onSubmit={submit}
      aria-label="Spoiler Shield"
      className="sticky top-0 z-10 mt-6 rounded-lg border border-accent bg-surface-2 p-3 shadow-md"
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-muted">
          Format
          <select
            value={format}
            onChange={(event) => {
              const next = event.target.value as Format;
              setFormat(next);
              setChapter(String(saved?.chapters[next] ?? ""));
            }}
            className={field}
          >
            {formats.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          Current chapter
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            required
            value={chapter}
            onChange={(event) => setChapter(event.target.value)}
            className={`${field} w-28`}
          />
        </label>
        <button type="submit" className="cursor-pointer rounded-md bg-accent px-4 py-2 font-semibold text-on-accent">
          Set shield
        </button>
        {saved && (
          <button type="button" onClick={() => remove(slug)} className="cursor-pointer px-2 py-2 text-sm text-muted underline">
            Stop tracking
          </button>
        )}
      </div>
      <p role="status" className="mt-2 text-sm">
        {saved
          ? `Shield set: ${saved.format}, chapter ${saved.chapters[saved.format]}.`
          : "Set your format and chapter to unlock notes."}
      </p>
    </form>
  );
}
